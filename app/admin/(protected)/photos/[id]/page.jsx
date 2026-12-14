import React from "react";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { deletePhotoAction } from "../../../actions";
import AdminConfirmSubmitButton from "../../../../../components/admin/AdminConfirmSubmitButton";
import AdminPhotoCategoryForm from "../../../../../components/admin/AdminPhotoCategoryForm";
import AdminPhotoForm from "../../../../../components/admin/AdminPhotoForm";
import { requireAdminSession } from "../../../../../lib/admin-session";
import { albumSaveError, readAlbumBasics } from "../../../../../lib/admin-photo-album";
import { sortPhotos } from "../../../../../lib/public-photos";
import { getPhotoCategoryById, updatePhotoCategory } from "../../../../../lib/repositories/photo-categories";
import { listAdminPhotos } from "../../../../../lib/repositories/photos";

export const dynamic = "force-dynamic";

function PhotoCard({ photo }) {
  const albumId = photo.categoryId || photo.category?.id;

  return (
    <article className="admin-card admin-photo-card">
      <div className="admin-photo-card__image-wrap">
        <img
          src={photo.imageUrl}
          alt={photo.title}
          loading="lazy"
          decoding="async"
          className="admin-photo-card__image"
        />
      </div>
      <div className="admin-photo-card__body">
        <div className="admin-photo-card__header">
          <div className="admin-photo-card__meta">
            <strong>{photo.title}</strong>
            <span>{photo.category?.name || "-"}</span>
          </div>
        </div>
        {photo.caption ? <p className="admin-photo-card__caption">{photo.caption}</p> : null}
        <div className="admin-photo-card__actions">
          <Link href={`/admin/photos/album/${albumId}/${photo.id}`} className="admin-secondary-link">Edit</Link>
          <form action={deletePhotoAction.bind(null, photo.id, albumId)} className="admin-inline-form">
            <AdminConfirmSubmitButton
              label="Delete photo"
              confirmMessage="Delete this photo? This cannot be undone."
              className="admin-danger-link"
            />
          </form>
        </div>
      </div>
    </article>
  );
}

export default async function AdminPhotoAlbumPage({ params, searchParams }) {
  const { id } = await params;
  const sp = await searchParams;
  const [category, photos] = await Promise.all([
    getPhotoCategoryById(id),
    listAdminPhotos({ categoryId: id }),
  ]);

  if (!category) {
    notFound();
  }

  const cover = sortPhotos(photos)[0];

  async function updatePhotoCategoryAction(_previousState, formData) {
    "use server";
    await requireAdminSession();

    const values = readAlbumBasics(formData);
    if (values.error) return values;

    const sortOrder = Number(formData.get("sortOrder") || 0);
    if (!Number.isInteger(sortOrder) || sortOrder < -2147483648 || sortOrder > 2147483647) {
      return { field: "sortOrder", error: "请填写有效的整数排序值。" };
    }

    try {
      await updatePhotoCategory(category.id, {
        ...values,
        description: String(formData.get("description") || "").trim(),
        albumAnnotation: String(formData.get("albumAnnotation") || "").trim(),
        displayTitle: String(formData.get("displayTitle") || "").trim(),
        coverTitle: String(formData.get("coverTitle") || "").trim(),
        indexDescription: String(formData.get("indexDescription") || "").trim(),
        detailDescription: String(formData.get("detailDescription") || "").trim(),
        sortOrder,
      });
    } catch (error) {
      return albumSaveError(error);
    }

    revalidatePath("/admin/photos");
    revalidatePath(`/admin/photos/${category.id}`);
    revalidatePath("/photos");
    if (category.slug !== values.slug) {
      revalidatePath(`/photos/${encodeURIComponent(category.slug)}`);
    }
    revalidatePath(`/photos/${encodeURIComponent(values.slug)}`);
    redirect(`/admin/photos/${category.id}?updated=1`);
  }

  return (
    <section className="admin-page admin-album-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">Edit album</p>
          <h1>{category.name}</h1>
        </div>
        <a className="admin-secondary-link" href="#album-photos">上传与管理照片 ↓</a>
      </header>
      <div className="admin-page__panel">
        <AdminPhotoCategoryForm
          key={`${category.id}-${category.updatedAt?.valueOf()}`}
          action={updatePhotoCategoryAction}
          initialValue={category}
          coverImageUrl={cover?.imageUrl}
          successMessage={sp?.updated === "1" ? "相册已保存。" : ""}
          submitLabel="保存相册"
          pendingLabel="正在保存…"
        />
      </div>
      <div id="album-photos" className="admin-page__panel admin-page__panel--stacked">
        <AdminPhotoForm
          albumId={category.id}
          albumName={category.name}
          createEndpoint="/api/admin/photos"
        />
        <div className="admin-photo-grid">
          {photos.map((photo) => (
            <PhotoCard key={photo.id} photo={photo} />
          ))}
        </div>
      </div>
    </section>
  );
}
