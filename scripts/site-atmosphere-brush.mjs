// Offline compositing. Subject masks use coordinates in the *uncropped* photo;
// the quiet area for text is measured in the final desktop, card or mobile frame.
const tau = 2 * Math.PI;
const luminance = (r, g, b) => .2126 * r + .7152 * g + .0722 * b;

function smooth(low, high, value) {
  const t = Math.max(0, Math.min(1, (value - low) / (high - low)));
  return t * t * (3 - 2 * t);
}

function band(value, center, radius) {
  return 1 - smooth(radius * .55, radius, Math.abs(value - center));
}

// The creek bends twice under the branches before widening in the foreground.
const creekBanks = [[.25,.55], [.38,.52], [.48,.49], [.60,.36], [.66,.42], [.70,.59], [.77,.47], [.87,.31], [1,.17]];
function creekMask(x, y) {
  if (y < creekBanks[0][0]) return 0;
  const i = creekBanks.findIndex(([depth]) => depth >= y);
  const [y1, x1] = creekBanks[Math.max(1, i)];
  const [y0, x0] = creekBanks[Math.max(0, i - 1)];
  return band(x, x0 + (x1 - x0) * (y - y0) / (y1 - y0), .085 + y * .10);
}

const materials = {
  lake: (x, y, r, g, b) =>
    smooth(.550, .562, y) * smooth(3, 22, Math.min(g - r, b - r)),
  shore: (x, y, r, g, b) =>
    smooth(.401, .432, y) * (1 - smooth(.66, .72, y)) * smooth(7, 29, b - r) * smooth(14, 46, g),
  stream: (x, y, r, g, b) =>
    creekMask(x, y) * smooth(-11, 10, b - r) * smooth(-12, 5, b - g) * smooth(29, 105, b),
  quartz: (x, y, r, g, b) =>
    band(y, .43, .18) * smooth(92, 160, r) * smooth(-40, -6, r - b) * (1 - smooth(23, 48, g - r)),
  moss: (x, y, r, g, b) =>
    band(y, .65 - .33 * x, .087) * smooth(0, 35, g - b) * smooth(-24, 3, g - r) * smooth(22, 83, g),
  thaw: (x, y, r, g, b) =>
    smooth(.53, .63, y) * smooth(9, 49, b - r) * smooth(61, 138, b),
  cloud: (x, y, r, g, b) =>
    (1 - smooth(.38, .49, y)) * smooth(60, 155, Math.min(r, g, b)),
};

// Soft travelling light follows the river downhill or skims the cloud bank.
// Only highlights inside the material mask receive it.
const movingLight = {
  stream: { x: -.55, y: 2.8, amplitude: 11 },
  quartz: { x: 1.4, y: .55, amplitude: 7 },
  thaw: { x: .95, y: -.40, amplitude: 4 },
  cloud: { x: .85, y: .28, amplitude: 5 },
};

const leafPigments = {
  needle: (r, g, b) => smooth(-8, 8, g - r) * smooth(-3, 10, g - b),
  amber: (r, g, b) => smooth(5, 36, r - g) * smooth(4, 26, g - b),
  silhouette: (r, g, b) => 1 - smooth(55, 125, luminance(r, g, b)),
};

function prepareFoliage(photo, crop, foliage, textCenter) {
  const { width, height, data } = photo;
  const leafMask = new Float32Array(width * height);
  const pigment = leafPigments[foliage.pigment];
  const pixels = [];
  const scale = width / (800 * crop.width);
  const reach = Math.max(1, Math.round(2 * scale));
  for (let y = 0; y < height; y++) {
    const sy = crop.y + (y + .5) / height * crop.height;
    for (let x = 0; x < width; x++) {
      const sx = crop.x + (x + .5) / width * crop.width;
      let crown = 0;
      for (const [cx, cy, rx, ry] of foliage.crowns) {
        const radius = ((sx - cx) / rx) ** 2 + ((sy - cy) / ry) ** 2;
        crown = Math.max(crown, 1 - smooth(.32, 1, radius));
      }
      if (!crown) continue;
      const p = y * width + x, i = 4 * p;
      leafMask[p] = crown * pigment(data[i], data[i+1], data[i+2]);
    }
  }
  for (let y = reach; y < height - reach; y++) {
    for (let x = reach; x < width - reach; x++) {
      const p = y * width + x;
      // Give the moving outline support on both sides of a needle or leaf tip.
      // Otherwise a sky-coloured pixel next to it would stay pinned in place.
      let coverage = 0;
      for (let dy = -reach; dy <= reach; dy += reach) {
        for (let dx = -reach; dx <= reach; dx += reach) coverage += leafMask[p + dy * width + dx];
      }
      const mask = smooth(.015, .62, coverage / 9);
      if (!mask) continue;
      const u = (x + .5) / width;
      const sx = crop.x + u * crop.width, sy = crop.y + (y + .5) / height * crop.height;
      const edge = smooth(.12, .45, Math.abs(u - textCenter));
      const weight = mask * (.61 + .39 * edge);
      const amplitude = weight * foliage.travel * scale;
      const lag = tau * (.78 * sx + .39 * sy + .09 * Math.sin(12 * sy - 6 * sx));
      pixels.push({ x, y, offset: 4 * p, amplitude, weight, sinLag: Math.sin(lag), cosLag: Math.cos(lag) });
    }
  }
  return pixels;
}

// Bend the photographed needles and their ink marks together. Both harmonics
// return to the original pose at the seam; the phase delay carries the gust
// from one cluster to the next without translating an entire tree.
function swayFoliage(pixels, frame, still, ascii, anchor, phase, inkStrength) {
  const { width, height } = frame;
  const angle = tau * phase;
  const sin = Math.sin(angle), cos = Math.cos(angle) - 1;
  const flutter = .14 * Math.sin(2 * angle);
  for (const { x, y, offset, amplitude, weight, sinLag, cosLag } of pixels) {
    const bend = .80 * (sin * cosLag + cos * sinLag) + flutter * sinLag;
    const lift = .26 * (cos * cosLag - sin * sinLag) + .17 * bend;
    const sx = Math.max(0, Math.min(width - 1, x - amplitude * bend));
    const sy = Math.max(0, Math.min(height - 1, y - amplitude * lift));
    const left = Math.min(Math.floor(sx), width - 2), top = Math.min(Math.floor(sy), height - 2);
    const fx = sx - left, fy = sy - top;
    const a = 4 * (top * width + left), b = a + 4 * width;
    for (let c = 0; c < 3; c++) {
      const upper = still[a+c] * (1 - fx) + still[a+4+c] * fx;
      const lower = still[b+c] * (1 - fx) + still[b+4+c] * fx;
      const moved = upper * (1 - fy) + lower * fy;
      const turningInk = weight * inkStrength * (ascii[offset+c] - anchor[offset+c]);
      frame.data[offset+c] += moved - still[offset+c] + turningInk;
    }
  }
}

// Sparse horizontal nicks lie on actual ripple crests. Neighbouring nicks catch
// light in sequence; they never cross the planks, rocks or the island silhouette.
function reflectionStrokes(photo, weight) {
  const { width, height, data } = photo;
  const strokes = [];
  const lightAt = (p) => luminance(data[p*4], data[p*4+1], data[p*4+2]);
  function noise(x, y) {
    const bits = Math.imul(x + 1, 73856093) ^ Math.imul(y + 1, 19349663);
    return (Math.imul(bits ^ (bits >>> 15), 2246822519) >>> 0) / 4294967296;
  }
  for (let row = 5; row < height - 5; row += 4) {
    for (let col = 2; col < width - 10; col += 9) {
      const seed = noise(col, row);
      const x = col + Math.round(3 * seed), y = row + Math.floor(3 * noise(row, col));
      const p = y * width + x;
      if (weight[p] < .15 || seed > .76) continue;
      const ridge = lightAt(p) - (lightAt(p - 2 * width) + lightAt(p + 2 * width)) / 2;
      if (ridge < 1) continue;
      const length = 2 + Math.round(4 * noise(col + 5, row));
      const phase = tau * (1.5 * x / width + .24 * Math.sin(8 * y / height) + .19 * noise(y, 2));
      const depth = Math.min(1, ridge / 26) * (.6 + .4 * seed);
      for (let j = 0; j < length; j++) {
        const pixel = p + j;
        if (weight[pixel] > .12) strokes.push({ offset: pixel * 4, phase, amount: depth * weight[pixel] * (j === 0 || j === length - 1 ? .65 : 1) });
      }
    }
  }
  return strokes;
}

export function makeLandscapeBrush({ photo, anchor, scene, art, crop, dark }) {
  const { width, height, data } = photo;
  const still = new ImageData(width, height);
  const frame = new ImageData(width, height);
  const weight = new Float32Array(width * height);
  const active = [];
  const lightField = movingLight[art.material];
  const lightCos = lightField && new Float32Array(weight.length);
  const lightSin = lightField && new Float32Array(weight.length);
  const home = scene === "home";
  const tint = (art.colors || ["#f3eee2", "#101b27"])[Number(dark)];
  const paper = tint.match(/\w\w/g).map(channel => parseInt(channel, 16));
  const mask = materials[art.material];
  const isCard = scene === "rail" || scene === "scroll";
  const textCenter = !isCard && width > height && ["posts", "links", "photos"].includes(scene) ? .61 : .5;
  const leaves = art.foliage && prepareFoliage(photo, crop, art.foliage, textCenter);
  const quiet = { playzone: .72, about: .64, scroll: .32 }[scene] ?? .12;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x, i = p * 4;
      const u = (x + .5) / width, v = (y + .5) / height;
      const sx = crop.x + u * crop.width, sy = crop.y + v * crop.height;
      const r = data[i], g = data[i+1], b = data[i+2];
      const light = luminance(r, g, b);
      const edge = smooth(.13, .47, Math.abs(u - textCenter));
      const subject = mask(sx, sy, r, g, b);
      // Retain the moss tuft as the experiment's focus; reading surfaces
      // reserve their strongest moving marks for the margins.
      weight[p] = subject * (home ? 1 : quiet + (1 - quiet) * edge);
      if (weight[p] > .003) {
        active.push(p);
        if (lightField) {
          const angle = tau * (sx * lightField.x + sy * lightField.y);
          const amount = weight[p] * lightField.amplitude * smooth(35, 190, light) * (dark ? .7 : 1);
          lightCos[p] = amount * Math.cos(angle);
          lightSin[p] = amount * Math.sin(angle);
        }
      }
      const sky = 1 - smooth(.525, .548, sy);
      const wash = home ? .435 + .10 * sky + .055 * (1-edge) * sky : art.wash[Number(dark)] + .085 * (1-edge);
      const fixedInk = sky * (.13 + .27 * edge) + (1 - sky) * (.43 + .31 * subject);
      const nightInk = sky * (.12 + .09 * edge) + (1 - sky) * (.29 + .18 * subject);
      for (let c = 0; c < 3; c++) {
        const original = data[i+c], ink = anchor.data[i+c] - original;
        if (home && dark) {
          still.data[i+c] = [12,21,32][c] + [.20,.247,.275][c]*light + (original-light)*(.13+.08*subject)
            + subject*[2,5,8][c] + .2142*ink*nightInk;
        } else if (home) {
          still.data[i+c] = (.84*original + .16*light)*(1-wash) + [245,239,223][c]*wash + .2142*ink*fixedInk;
        } else {
          const fixed = art.strength * (.27 + .34*edge + .28*subject);
          still.data[i+c] = ((original*.87 + light*.13) + fixed*ink)*(1-wash) + paper[c]*wash;
        }
      }
      still.data[i+3] = 255;
    }
  }
  frame.data.set(still.data);
  const ripples = ["lake", "shore"].includes(art.material) ? reflectionStrokes(photo, weight) : [];
  const shine = dark ? [30,37,41] : [30,32,30];
  let strength = home ? (dark ? .103 : .201) : art.strength * (dark ? .41 : .55);
  if (art.material === "cloud") strength *= .24;
  return (ascii, phase) => {
    if (leaves) frame.data.set(still.data);
    const cos = Math.cos(tau * phase), sin = Math.sin(tau * phase);
    for (const p of active) {
      const i = p * 4, opacity = strength * weight[p];
      const light = lightField ? lightCos[p] * cos + lightSin[p] * sin : 0;
      for (let c = 0; c < 3; c++) {
        frame.data[i+c] = still.data[i+c] + opacity * (ascii.data[i+c] - anchor.data[i+c]) + light;
      }
    }
    for (const { offset, phase: angle, amount } of ripples) {
      const wave = .5 + .5 * Math.cos(angle - tau * phase);
      const glint = (wave ** 3 - .14) * amount;
      for (let c = 0; c < 3; c++) frame.data[offset+c] += glint * shine[c];
    }
    if (leaves) swayFoliage(leaves, frame, still.data, ascii.data, anchor.data, phase, dark ? .037 : .060);
    return frame;
  };
}
