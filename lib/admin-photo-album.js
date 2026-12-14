export function readAlbumBasics(formData) {
  const name = String(formData.get("name") || "").trim();
  const slug = String(formData.get("slug") || "").trim();
  const status = String(formData.get("status") || "DRAFT");

  if (!name) return { field: "name", error: "请填写相册名称。" };
  if (!slug || /[/\\]/.test(slug) || slug === "." || slug === "..") {
    return { field: "slug", error: "请填写网址最后一段，例如「默」或 ottawa，不要填完整链接。" };
  }
  return { name, slug, status };
}

export function albumSaveError(error) {
  if (error?.code === "P2002") {
    const target = error.meta?.target;
    if (target?.includes("slug")) return { field: "slug", error: "这个网址已被其他相册使用，请换一个。" };
    if (target?.includes("name")) return { field: "name", error: "相册名称已存在，请换一个名称。" };
    return { error: "相册名称或网址已存在，请检查后重试。" };
  }
  return { error: "相册保存失败，请稍后重试。" };
}
