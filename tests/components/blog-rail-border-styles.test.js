import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("blog rail border styles", () => {
  it("frames the left blog rail with a shared thin frame on a transparent surface", () => {
    const stylesheet = fs.readFileSync(path.join(process.cwd(), "app/papermod-custom.css"), "utf8");

    expect(stylesheet).toMatch(/\.blog-rail\s*\{[^}]*padding:\s*clamp\(0\.9rem,[^}]*border:\s*1px\s+solid\s+var\(--frame-border\);[^}]*border-radius:\s*var\(--frame-radius\);[^}]*background:\s*transparent;[^}]*box-shadow:\s*var\(--frame-shadow\);/s);
  });
});
