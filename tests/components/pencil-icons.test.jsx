import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PencilThemeIcons, ShortcutIcon } from "../../app/components/PencilIcons";

describe("pencil icons", () => {
  it("keeps the three shortcuts distinct without changing their accessible names", () => {
    const icons = ["book", "portrait", "camera"].map((name) =>
      renderToStaticMarkup(<ShortcutIcon name={name} />)
    );
    expect(new Set(icons).size).toBe(3);
    for (const icon of icons) {
      expect(icon).toContain('aria-hidden="true"');
      expect(icon).toContain("<path");
    }
  });

  it("provides a normalized drawing path for both theme states", () => {
    const markup = renderToStaticMarkup(<PencilThemeIcons />);
    expect(markup).toContain('aria-hidden="true"');
    for (const state of ["moon", "sun"]) {
      expect(markup).toContain(`class="theme-sketch__${state}"><path pathLength="1"`);
    }
  });
});
