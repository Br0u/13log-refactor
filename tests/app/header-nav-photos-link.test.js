import { NAV_ITEMS } from "../../app/components/site-navigation";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("header nav photos link", () => {
  it("points the Photos navigation item at the site-native photos index", () => {
    expect(NAV_ITEMS.find(item => item.label === "Photos")).toMatchObject({ href: "/photos", icon: "camera" });
  });

  it("disables link prefetching to avoid inflating visit logs", () => {
    const source = fs.readFileSync(path.join(process.cwd(), "app/components/HeaderNav.jsx"), "utf8");

    expect(source).toContain("prefetch={false}");
  });
});
