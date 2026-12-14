"use client";

import React, { useActionState, useEffect, useId, useRef, useState } from "react";
import { getAlbumTextLines, PHOTO_ALBUM_COPY, resolveAlbumCopy } from "../../lib/photo-album-copy";
import AdminSubmitButton from "./AdminSubmitButton";
import "./AdminPhotoCategoryForm.css";

const INITIAL_FORM_STATE = { error: "" };

function noopAction(previousState) {
  return previousState;
}

function slugify(value) {
  return value.trim().toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

function initialFields(album) {
  return {
    name: album?.name || "",
    slug: album?.slug || "",
    description: album?.description || "",
    albumAnnotation: album?.albumAnnotation || "",
    displayTitle: album?.displayTitle || "",
    coverTitle: album?.coverTitle || "",
    indexDescription: album?.indexDescription || "",
    detailDescription: album?.detailDescription || "",
    status: album?.status || "DRAFT",
    sortOrder: album?.sortOrder || "",
  };
}

function AlbumInput({ rows, value, onChange, ...props }) {
  const Control = rows ? "textarea" : "input";
  // Keep IME candidates local so that only confirmed text updates the preview.
  const [draft, setDraft] = useState(null);
  return (
    <Control
      {...props}
      rows={rows}
      value={draft ?? value}
      onCompositionStart={(event) => setDraft(event.currentTarget.value)}
      onCompositionEnd={(event) => {
        setDraft(null);
        onChange(event);
      }}
      onChange={(event) => {
        if (draft !== null || event.nativeEvent.isComposing) setDraft(event.currentTarget.value);
        else onChange(event);
      }}
    />
  );
}

function AlbumPreview({ values, coverImageUrl, active, preset, copy }) {
  const annotation = values.albumAnnotation.trim();
  const detail = copy.detailDescriptionLines;

  function text(field, label, content, className, inheritedFrom) {
    const inherits = !preset && !values[field].trim() && active === inheritedFrom;
    return (
      <button
        type="button"
        className={`album-preview__text ${className}`}
        data-active={active === field || inherits || undefined}
        aria-description={content.join(" ")}
        aria-label={`编辑${label}`}
        title={`编辑${label}`}
        onClick={(event) => event.currentTarget.form.elements.namedItem(field)?.focus()}
      >
        {content.map((line, index) => <span key={index}>{line}</span>)}
      </button>
    );
  }

  return (
    <aside className="album-preview" aria-label="实时预览">
      <div className="album-preview__heading">
        <h2>实时预览</h2>
        <p>点击预览文字，跳到对应输入框。</p>
      </div>
      <section className="album-preview__index" aria-label="相册列表预览">
        <div className="album-preview__bar">
          <h3>相册列表</h3>
          <span>/photos</span>
        </div>
        <div className="album-preview__cover">
          <div className="photo-album-card__body">
            {annotation || active === "albumAnnotation"
              ? text("albumAnnotation", "封面小字", [annotation || "封面小字"], "photo-album-card__annotation")
              : null}
            {text("coverTitle", "封面标题", copy.coverTitleLines, "photo-album-card__title", "name")}
            {text("indexDescription", "列表简介", copy.indexDescriptionLines, "photo-album-card__description", "description")}
          </div>
          {coverImageUrl ? (
            <div className="photo-album-card__cover">
              <img src={coverImageUrl} alt="相册封面" decoding="async" />
            </div>
          ) : (
            <div className="album-preview__empty">首张照片将作为封面</div>
          )}
        </div>
      </section>
      <section className="album-preview__detail" aria-label="相册详情预览">
        <div className="album-preview__bar">
          <h3>相册详情</h3>
          {text("slug", "网址标识", [`/photos/${values.slug.trim() || "…"}`], "album-preview__url")}
        </div>
        {text("displayTitle", "详情标题", [copy.displayName], "album-preview__title", "name")}
        {detail.length || active === "detailDescription" || (active === "description" && !preset)
          ? text("detailDescription", "详情简介", detail.length ? detail : ["详情简介"], "photo-album-page__description", "description")
          : null}
      </section>
    </aside>
  );
}

export default function AdminPhotoCategoryForm({
  action,
  initialValue = null,
  formState: controlledFormState = null,
  successMessage = "",
  submitLabel = "Save category",
  pendingLabel = "Saving...",
  mode = "full",
  coverImageUrl = "",
}) {
  const [formState, formAction] = useActionState(action || noopAction, INITIAL_FORM_STATE);
  const response = controlledFormState || formState;
  const [dismissed, setDismissed] = useState(null);
  const currentState = dismissed === response ? null : response;
  const isQuickCreate = mode === "quick-create";
  const formRef = useRef(null);
  const prefix = useId();
  const [values, setValues] = useState(() => initialFields(initialValue));
  const [slugDirty, setSlugDirty] = useState(Boolean(initialValue?.slug));
  const [active, setActive] = useState("");
  const slug = values.slug.trim();
  const preset = Object.hasOwn(PHOTO_ALBUM_COPY, slug.toLowerCase());
  const copy = resolveAlbumCopy({
    ...getAlbumTextLines(values),
    displayTitle: values.displayTitle.trim(),
    name: values.name.trim() || "相册名称",
    slug,
    description: values.description.trim(),
  });

  const { defaults } = copy;
  const hasBothTitles = values.coverTitle.trim() && values.displayTitle.trim();
  const hasBothDescriptions = values.indexDescription.trim() && values.detailDescription.trim();

  let nameHint = "标题留空时，默认使用相册名称。";
  if (isQuickCreate) nameHint = "创建后可补充文案和上传照片。";
  else if (preset || hasBothTitles) nameHint = "当前仅用于后台管理。";

  let descriptionHint = "列表和详情未单独填写简介时，都会使用这段文字。";
  if (preset) descriptionHint = "此相册有预设文案。要替换它，请填写下方对应的标题和简介。";
  else if (hasBothDescriptions) descriptionHint = "两页已有独立简介。清空其中一页的简介，即可改用通用简介。";

  useEffect(() => {
    if (currentState?.field) formRef.current?.elements.namedItem(currentState.field)?.focus();
  }, [currentState]);

  function handleChange(event) {
    const { name, value } = event.target;
    if (!currentState?.field || name === currentState.field) setDismissed(response);
    if (name === "slug") setSlugDirty(Boolean(value));
    setValues((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "name" && isQuickCreate && !slugDirty ? { slug: slugify(value) } : {}),
    }));
  }

  function field(name, label, { hint, rows, ...props } = {}) {
    const id = `${prefix}-${name}`;
    const error = currentState?.field === name && currentState.error;
    return (
      <div className="album-field">
        <label htmlFor={id}>{label}{props.required && <small>必填</small>}</label>
        <AlbumInput
          id={id}
          name={name}
          value={values[name]}
          onChange={handleChange}
          rows={rows}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${id}-hint` : undefined}
          {...props}
        />
        {error || hint ? <small id={`${id}-hint`} role={error ? "alert" : undefined}>{error || hint}</small> : null}
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      className={`admin-post-form admin-form admin-card album-editor${isQuickCreate ? " album-editor--quick" : ""}`}
      onFocus={(event) => setActive(event.target.name)}
      onBlur={() => setActive("")}
    >
      <div className="album-editor__fields">
        <section className="album-editor__basics">
          <h2>{isQuickCreate ? "新建相册" : "基本信息"}</h2>
          <div className="album-editor__pair">
            {field("name", "相册名称", {
              required: true,
              placeholder: "例如：四月的渥太华",
              hint: nameHint,
            })}
            {field("slug", "网址标识（Slug）", {
              required: true,
              placeholder: "例如：ottawa",
              autoCapitalize: "none",
              spellCheck: false,
              hint: isQuickCreate ? `/photos/${slug || "…"}` : slug !== initialValue?.slug && initialValue?.slug
                ? "修改网址后，原链接将失效。"
                : "只填网址最后一段，支持中文。",
            })}
          </div>
          {!isQuickCreate && field("description", "通用简介", {
            rows: 2,
            placeholder: "写一段可以在两页共用的简介",
            hint: descriptionHint,
          })}
        </section>
        {!isQuickCreate && (
          <>
            <section className="album-editor__index">
              <h2>相册列表</h2>
              {field("albumAnnotation", "封面小字", {
                placeholder: "例如：Ottawa · 2026",
                hint: "显示在标题上方，留空则隐藏。",
              })}
              {field("coverTitle", "封面标题", {
                rows: 2,
                placeholder: defaults.coverTitleLines.join("\n"),
                hint: "回车可分行。留空时，默认标题会自动加上「 」。",
              })}
              {field("indexDescription", "列表简介", {
                rows: 2,
                placeholder: defaults.indexDescriptionLines.join("\n"),
                hint: "显示在封面标题下方，可分行。",
              })}
            </section>
            <section className="album-editor__detail">
              <h2>相册详情</h2>
              {field("displayTitle", "详情标题", {
                placeholder: defaults.displayName,
                hint: "打开相册后，显示在页首和浏览器标签页。",
              })}
              {field("detailDescription", "详情简介", {
                rows: 3,
                placeholder: defaults.detailDescriptionLines.join("\n") || "留空时不显示",
                hint: "显示在详情标题和第一张照片之间，可分行。",
              })}
            </section>
          </>
        )}
        <section className="album-editor__publish">
          <div className="album-editor__pair">
            <div className="album-field">
              <label htmlFor={`${prefix}-status`}>发布状态</label>
              <select id={`${prefix}-status`} name="status" value={values.status} onChange={handleChange} aria-describedby={`${prefix}-visibility`}>
                <option value="DRAFT">草稿</option>
                <option value="PUBLISHED">发布</option>
              </select>
              <small id={`${prefix}-visibility`}>{values.status === "DRAFT" ? "草稿仅后台可见。" : coverImageUrl ? "保存后在前台显示。" : "上传照片后才会在前台显示。"}</small>
            </div>
            {!isQuickCreate && field("sortOrder", "相册排序", {
              type: "number", step: 1, min: -2147483648, max: 2147483647,
              placeholder: "最新创建的在前",
              hint: "数字越小越靠前。留空按 0 处理，同值时新建的相册在前。",
            })}
          </div>
          {currentState?.error && !currentState.field ? <p className="admin-form-notice" role="alert">{currentState.error}</p> : null}
          <div className="album-editor__actions">
            <AdminSubmitButton label={submitLabel} pendingLabel={pendingLabel} />
            {successMessage && currentState && !currentState.error ? <p role="status">{successMessage}</p> : null}
          </div>
        </section>
      </div>
      {!isQuickCreate && <AlbumPreview values={values} active={active} preset={preset} copy={copy} coverImageUrl={coverImageUrl} />}
    </form>
  );
}
