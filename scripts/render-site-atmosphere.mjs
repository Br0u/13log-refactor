import { spawn } from "node:child_process";
import { mkdir, mkdtemp, rename, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { atmosphereAssetName, atmosphereBreakpoints, atmosphereDirectory } from "../lib/site-atmosphere.mjs";
import { artwork, avatarSources } from "./site-atmosphere-art.mjs";

const [upstreamPath, ...requested] = process.argv.slice(2);
if (!upstreamPath) {
  throw new Error("Usage: node scripts/render-site-atmosphere.mjs UPSTREAM_PATH [SCENE_NAME ...]");
}
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.ATMOSPHERE_PLAYWRIGHT_MODULE || "playwright");
const project = fileURLToPath(new URL("..", import.meta.url));
const upstream = path.resolve(upstreamPath);
const output = process.env.ATMOSPHERE_OUTPUT
  ? path.resolve(process.env.ATMOSPHERE_OUTPUT)
  : path.join(project, "public", atmosphereDirectory);
const fps = 20;
const frames = 180;
const anchorFrames = 1;
const motionFrames = frames - 2 * anchorFrames;
const origin = "https://13log-render.invalid";

const rendererPage = `<!doctype html><canvas></canvas>
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script>
<script type="module">
import * as THREE from "three";
import { loadImage, deriveMaps } from "/src/maps.js";
import { buildField } from "/src/field.js";
import { makePost } from "/src/post.js";
import { makeLandscapeBrush } from "/landscape.mjs";

const image = await loadImage("/input.png");
const options = new URL(location.href).searchParams;
const strength = Number(options.get("strength"));
const transparent = options.get("transparent") === "true";
const canvas = document.querySelector("canvas");
const renderer = new THREE.WebGLRenderer({ canvas, preserveDrawingBuffer: true });
renderer.setSize(image.width, image.height, false);
const output = document.createElement("canvas");
output.width = image.width;
output.height = image.height;
const brush = output.getContext("2d", { alpha: transparent });
const maps = deriveMaps(image);
const field = buildField(renderer, {
  image, maps, width: image.width, height: image.height,
  wind: maps.dominant, light: 2.27, amp: transparent ? .36 : .50, density: transparent ? 1.2 : 1,
});
const post = makePost(renderer, image.width, image.height, field);
function paintAscii(phase) {
  field.update((.18 + phase) % 1);
  post.renderScene(0);
  post.output("ascii");
}
let landscape;
let readAscii;
if (!transparent) {
  const sampler = document.createElement("canvas");
  sampler.width = image.width;
  sampler.height = image.height;
  const pixels = sampler.getContext("2d", { willReadFrequently: true });
  const read = source => {
    pixels.drawImage(source, 0, 0);
    return pixels.getImageData(0, 0, sampler.width, sampler.height);
  };
  readAscii = () => read(canvas);
  paintAscii(0);
  landscape = makeLandscapeBrush({ ...JSON.parse(options.get("landscape")), photo: read(image), anchor: readAscii() });
}
window.renderFrame = (phase) => {
  paintAscii(phase);
  if (landscape) {
    brush.putImageData(landscape(readAscii(), phase), 0, 0);
    return output.toDataURL("image/png").split(",")[1];
  }
  brush.globalAlpha = 1;
  brush.globalCompositeOperation = "source-over";
  brush.clearRect(0, 0, output.width, output.height);
  brush.drawImage(image, 0, 0);
  brush.globalCompositeOperation = "source-atop";
  brush.globalAlpha = strength;
  brush.drawImage(canvas, 0, 0);
  return output.toDataURL("image/png").split(",")[1];
};
</script>`;

const frameName = (frame) => `${String(frame).padStart(4, "0")}.png`;

function frameSize(scene, mobile) {
  if (scene === "rail") return mobile ? [640, 390] : [420, 640];
  if (scene === "scroll" || mobile) return [420, 760];
  return [800, 500];
}

async function prepareImage(scene, dark, mobile, inputFile) {
  if (scene === "avatar") {
    const source = path.join(project, "public", "images", "home", avatarSources[Number(dark)]);
    await sharp(source).resize(660, 660, { fit: "inside", withoutEnlargement: true }).png().toFile(inputFile);
    return;
  }
  const photo = artwork[scene];
  const source = path.join(project, "public", "images", "gallery", "gal01", photo.source);
  const image = sharp(source).autoOrient();
  const { autoOrient: { width, height } } = await image.metadata();
  const [outputWidth, outputHeight] = frameSize(scene, mobile);
  const tall = outputHeight > outputWidth;
  const [x, y] = (tall ? photo.tall : photo.wide) || [.5, .5];
  const aspect = outputWidth / outputHeight;
  const cropWidth = Math.min(width, Math.round(height * aspect));
  const cropHeight = Math.min(height, Math.round(width / aspect));
  const left = Math.round((width - cropWidth) * x);
  const top = Math.round((height - cropHeight) * y);
  await image.extract({
    left, top,
    width: cropWidth,
    height: cropHeight,
  }).resize(outputWidth, outputHeight, { fit: "fill" }).modulate({ saturation: .82 }).png().toFile(inputFile);
  return { x: left / width, y: top / height, width: cropWidth / width, height: cropHeight / height };
}

async function ffmpeg(args) {
  await new Promise((resolve, reject) => {
    const process = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: ["ignore", "ignore", "inherit"] });
    process.on("error", reject);
    process.on("close", (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)));
  });
}

async function encodeLoop(folder, dest) {
  const seconds = String(anchorFrames / fps);
  const anchor = path.join(folder, "anchor.mp4");
  const motion = path.join(folder, "motion.mp4");
  const list = path.join(folder, "segments.txt");
  const format = ["-an", "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-threads", "4"];
  // The same short encoded anchor at each end keeps decoded edge frames identical.
  await ffmpeg([
    "-loop", "1", "-framerate", String(fps), "-i", path.join(folder, "anchor.png"),
    "-frames:v", String(anchorFrames), ...format, "-g", "1", "-bf", "0", "-qp", "20", anchor,
  ]);
  await ffmpeg([
    "-framerate", String(fps), "-i", path.join(folder, "%04d.png"), ...format,
    "-bf", "0", "-crf", "19", "-maxrate", "690k", "-bufsize", "1100k", "-preset", "fast", motion,
  ]);
  await writeFile(list, `file anchor.mp4\nduration ${seconds}\nfile motion.mp4\nduration ${motionFrames / fps}\nfile anchor.mp4\nduration ${seconds}\n`);
  await ffmpeg(["-f", "concat", "-safe", "1", "-i", list, "-c", "copy", "-movflags", "+faststart", dest]);
}

const scenes = requested.length ? requested : [...Object.keys(artwork), "avatar"];
for (const scene of scenes) {
  if (scene !== "avatar" && !Object.hasOwn(artwork, scene)) throw new Error(`Unknown scene ${scene}`);
}
await mkdir(output, { recursive: true });
const temporary = await mkdtemp(path.join(tmpdir(), "13log-atmosphere-"));
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-background-networking", "--enable-webgl"],
});
try {
  const page = await browser.newPage();
  page.on("pageerror", (error) => console.error(error.message));
  let inputFile;
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === "/") return route.fulfill({ contentType: "text/html", body: rendererPage });
    if (url.pathname === "/input.png") return route.fulfill({ path: inputFile, contentType: "image/png" });
    if (url.pathname === "/landscape.mjs") return route.fulfill({ path: path.join(project, "scripts/site-atmosphere-brush.mjs"), contentType: "text/javascript" });
    if (/^\/(?:src\/[a-z0-9]+\.js|node_modules\/three\/build\/[a-z.]+\.js)$/.test(url.pathname)) {
      return route.fulfill({ path: path.join(upstream, url.pathname), contentType: "text/javascript" });
    }
    return route.abort();
  });

  for (const scene of scenes) {
    const variants = atmosphereBreakpoints[scene] ? 4 : 2;
    for (let index = 0; index < variants; index += 1) {
      const dark = index % 2 === 1;
      const mobile = index >= 2;
      const isAvatar = scene === "avatar";
      const name = isAvatar ? `avatar-cats-ascii-${dark ? "night" : "day"}.webp` : atmosphereAssetName(scene, { dark, mobile });
      const folder = path.join(temporary, name);
      await mkdir(folder);
      inputFile = path.join(folder, "input.png");
      const crop = await prepareImage(scene, dark, mobile, inputFile);
      const options = new URLSearchParams({ asset: name, transparent: isAvatar });
      if (isAvatar) {
        options.set("strength", dark ? ".47" : ".52");
      } else {
        options.set("landscape", JSON.stringify({ scene, crop, art: artwork[scene], dark }));
      }
      await page.goto(`${origin}/?${options}`);
      await page.waitForFunction(() => typeof window.renderFrame === "function");
      const anchor = await page.evaluate(() => window.renderFrame(0));
      const anchorImage = Buffer.from(anchor, "base64");
      if (isAvatar) {
        await sharp(anchorImage).webp({ quality: 87 }).toFile(path.join(project, "public", "images", "home", name));
        console.log(name);
        continue;
      }
      await writeFile(path.join(folder, "anchor.png"), anchorImage);
      for (let frame = 0; frame < motionFrames; frame += 1) {
        const phase = (frame + 1) / (motionFrames + 1);
        const png = await page.evaluate((time) => window.renderFrame(time), phase);
        await writeFile(path.join(folder, frameName(frame)), Buffer.from(png, "base64"));
      }
      const staged = path.join(temporary, `${name}.mp4`);
      await encodeLoop(folder, staged);
      await sharp(anchorImage).webp({ quality: 87 }).toFile(path.join(output, name.replace(/\.mp4$/, ".webp")));
      await rename(staged, path.join(output, name));
      await rm(folder, { recursive: true });
      console.log(name);
    }
  }
} finally {
  await browser.close();
  await rm(temporary, { recursive: true, force: true });
}
