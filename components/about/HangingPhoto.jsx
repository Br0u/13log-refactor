import React from "react";
import Image from "next/image";
import styles from "../../app/about/about.module.css";

export default function HangingPhoto({ photo, index }) {
  return (
    <figure className={styles.photo} data-format={index < 2 ? "wide" : index === 2 ? "group" : "portrait"}>
      <a href="/photos/random" className={styles.print} aria-label={`${photo.caption}，查看相册`} draggable={false}>
        <Image src={photo.imageUrl} alt={photo.caption} width={photo.width} height={photo.height}
          unoptimized loading="lazy" draggable={false} />
      </a>
    </figure>
  );
}
