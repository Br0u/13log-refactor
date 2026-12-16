import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";

describe("home page atmosphere markup", () => {
  it("uses the full-screen photograph behind the homepage content", () => {
    const source = fs.readFileSync(path.join(process.cwd(), "app/page.js"), "utf8");
    const avatarSource = fs.readFileSync(
      path.join(process.cwd(), "app/components/HomeAvatar.jsx"),
      "utf8",
    );
    expect(source).toContain('className="profile profile--atmosphere"');
    expect(source).toContain('import HomeAvatar from "./components/HomeAvatar";');
    expect(source).toContain("<HomeAvatar images={avatarImages} largeQuery={largeAvatarQuery} />");
    expect(source).toContain('<SiteAtmosphere scene="home" placement="home" />');
    expect(source).not.toContain("<HomeBackgroundDepth />");
    expect(source).not.toContain("<HomeAtmosphereLayer />");
    expect(source).not.toContain("HomeRainLayer");
    expect(source).not.toContain("profile--rainy-mask");
    expect(source).not.toContain("HomeRainOverlaySlot");
    expect(source).not.toContain('className="profile-avatar-note"');
    expect(source).not.toContain('/images/home/curious-cats-fallen-flower-base.png');
    expect(source).not.toContain('/images/home/curious-cats-fallen-flower-cat.png');
    expect(source).not.toContain('/images/home/curious-cats-wilted-flower-cat.png');
    expect(source).toContain("花似伊，柳似伊");
    expect(source).toContain("Books · Life");
    expect(source).toContain("button-inner\">Posts");
    expect(source).toContain("button-inner\">About");
    expect(source).toContain("button-inner\">Photos");

    expect(avatarSource).toContain('className="profile-avatar pixel-cat-summon"');
    expect(avatarSource).toContain('aria-label="叫小猫出门"');
  });

  it.each(["day", "hover", "night"])("keeps the %s cat illustration transparent", async (pose) => {
    const image = sharp(`public/images/home/avatar-cats-pencil-${pose}.webp`);
    expect(await image.metadata()).toMatchObject({ width: 720, height: 720, hasAlpha: true });
    const alpha = await image.extractChannel("alpha").raw().toBuffer();
    expect(alpha[0]).toBe(0);
    expect(alpha[alpha.length - 1]).toBe(0);
  });

  it("keeps the site-native Photos shortcut", () => {
    const source = fs.readFileSync(path.join(process.cwd(), "app/page.js"), "utf8");
    expect(source).toContain('<Link className="button" href="/photos/">');
    expect(source).not.toContain('href="/photos/index.html"');
  });

  it("does not retain the old rain implementation in client enhancements", () => {
    const enhancementsSource = fs.readFileSync(
      path.join(process.cwd(), "app/components/ClientEnhancements.js"),
      "utf8",
    );
    const packageSource = fs.readFileSync(path.join(process.cwd(), "package.json"), "utf8");
    const packageLockSource = fs.readFileSync(
      path.join(process.cwd(), "package-lock.json"),
      "utf8",
    );

    expect(enhancementsSource).not.toContain("@arayui/rainy-day");
    expect(enhancementsSource).not.toContain("HomeRainOverlaySlot");
    expect(enhancementsSource).not.toContain("profile__rain-stage");
    expect(packageSource).not.toContain("@arayui/rainy-day");
    expect(packageLockSource).not.toContain("@arayui/rainy-day");
    expect(packageLockSource).not.toContain('"node_modules/three"');
  });
});
