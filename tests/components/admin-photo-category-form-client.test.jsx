// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import AdminPhotoCategoryForm from "../../components/admin/AdminPhotoCategoryForm";

afterEach(cleanup);

const album = { name: "默", slug: "默", description: "冬日" };
const input = (name) => screen.getByRole("textbox", { name });
const preview = (label) => screen.getByRole("button", { name: `编辑${label}` });
const fill = (el, value) => fireEvent.change(el, { target: { value } });

describe("album editor", () => {
  it("keeps unconfirmed IME input in the field and previews only committed text", () => {
    const { container } = render(<AdminPhotoCategoryForm initialValue={{ ...album, indexDescription: "清晨" }} />);
    const field = input("列表简介");
    const description = preview("列表简介");
    fireEvent.compositionStart(field);
    for (const draft of ["清晨h", "清晨he", "清晨hebian"]) {
      fireEvent.input(field, { target: { value: draft }, isComposing: true });
      expect(field.value).toBe(draft);
      expect(description.textContent).toBe("清晨");
    }
    fireEvent.compositionEnd(field, { target: { value: "清晨河边" } });
    expect(description.textContent).toBe("清晨河边");
    expect(new FormData(container.querySelector("form")).get("indexDescription")).toBe("清晨河边");
    fill(field, "清晨河边。");
    expect(description.textContent).toBe("清晨河边。");
  });

  it("leaves the default date order blank and shows a saved manual order", () => {
    const { unmount } = render(<AdminPhotoCategoryForm initialValue={{ ...album, sortOrder: 0 }} />);
    const sort = screen.getByRole("spinbutton", { name: "相册排序" });
    expect(sort.value).toBe("");
    expect(sort.placeholder).toContain("最新创建");
    unmount();
    render(<AdminPhotoCategoryForm initialValue={{ ...album, sortOrder: -2 }} />);
    expect(screen.getByRole("spinbutton", { name: "相册排序" }).value).toBe("-2");
  });

  it("shows defaults without filling optional inputs, then updates independent titles and descriptions", () => {
    render(<AdminPhotoCategoryForm initialValue={album} />);
    expect(input("封面标题").value).toBe("");
    expect(input("详情简介").value).toBe("");
    expect(preview("封面标题").textContent).toBe("「默」");
    expect(preview("详情标题").textContent).toBe("默");
    fill(input(/相册名称/), "初雪");
    expect(preview("封面标题").textContent).toBe("「初雪」");
    expect(preview("详情标题").textContent).toBe("初雪");
    expect(preview("网址标识").textContent).toBe("/photos/默");

    fill(input("通用简介"), "  雪落下  ");
    expect(preview("列表简介").textContent).toBe("雪落下");
    expect(preview("详情简介").textContent).toBe("雪落下");
    fill(input("封面标题"), "  第一行  \n\n第二行 ");
    fill(input("详情标题"), "详情页");
    fill(input("列表简介"), "封面简介");
    fill(input("详情简介"), "照片上方的文字");
    expect([...preview("封面标题").children].map((node) => node.textContent)).toEqual(["第一行", "第二行"]);
    expect(preview("详情标题").textContent).toBe("详情页");
    expect(preview("列表简介").textContent).toBe("封面简介");
    expect(preview("详情简介").textContent).toBe("照片上方的文字");
    fill(input("列表简介"), "");
    expect(preview("列表简介").textContent).toBe("雪落下");
    expect(preview("详情简介").textContent).toBe("照片上方的文字");
  });

  it("matches preview clicks and highlighted text to the correct fields without submitting", () => {
    const action = vi.fn();
    render(<AdminPhotoCategoryForm action={action} initialValue={{ ...album, albumAnnotation: "Ottawa" }} />);
    for (const label of ["封面小字", "封面标题", "列表简介", "详情标题", "详情简介", "网址标识"]) {
      const button = preview(label);
      fireEvent.click(button);
      expect(document.activeElement).toBe(input(new RegExp(label)));
      expect(button.dataset.active).toBe("true");
    }
    fireEvent.focus(input("通用简介"));
    expect(preview("列表简介").dataset.active).toBe("true");
    expect(preview("详情简介").dataset.active).toBe("true");
    expect(action).not.toHaveBeenCalled();
  });

  it("uses presets only for matching slugs and omits empty annotations and detail copy", () => {
    render(<AdminPhotoCategoryForm initialValue={{ name: "新相册", slug: "again" }} />);
    expect(preview("封面标题").textContent).toBe("「告诉你吧，世界我—不—相—信！」");
    expect(preview("详情标题").textContent).toBe("再一次，也可以");
    fill(input(/网址标识/), "new");
    expect(preview("网址标识").textContent).toBe("/photos/new");
    expect(preview("详情标题").textContent).toBe("新相册");
    expect(preview("列表简介").textContent).toBe("进入这一册照片，沿着留白慢慢往下看。");
    expect(screen.queryByRole("button", { name: "编辑详情简介" })).toBeNull();
    expect(screen.queryByRole("button", { name: "编辑封面小字" })).toBeNull();
    expect(screen.getByText("首张照片将作为封面")).toBeTruthy();
  });

  it("keeps unsaved copy and focuses the offending field after a rejected save", async () => {
    const action = vi.fn(async () => ({ error: "网址重复", field: "slug" }));
    const { container } = render(<AdminPhotoCategoryForm action={action} initialValue={album} />);
    fill(input("详情简介"), "保留这段文字");
    fireEvent.submit(container.querySelector("form"));
    expect((await screen.findByRole("alert")).textContent).toBe("网址重复");
    expect(document.activeElement).toBe(input(/网址标识/));
    expect(input("详情简介").value).toBe("保留这段文字");
    const data = action.mock.calls[0][1];
    expect(data.get("coverTitle")).toBe("");
    expect(data.get("detailDescription")).toBe("保留这段文字");
    fill(input(/网址标识/), "new");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("creates readable slugs until a manual override and previews the path during quick create", () => {
    render(<AdminPhotoCategoryForm mode="quick-create" />);
    fill(input(/相册名称/), "冬日 Ottawa");
    expect(input(/网址标识/).value).toBe("冬日-ottawa");
    expect(screen.getByText("/photos/冬日-ottawa")).toBeTruthy();
    fill(input(/网址标识/), "winter");
    fill(input(/相册名称/), "初雪");
    expect(input(/网址标识/).value).toBe("winter");
    expect(screen.queryByText("实时预览")).toBeNull();
  });
});
