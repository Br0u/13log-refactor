import React from "react";
import Link from "next/link";
import SiteAtmosphere from "../../components/SiteAtmosphere";
import ForestStudy from "./ForestStudy";
import styles from "./linjian.module.css";

export const metadata = {
  title: "林间 | 13log",
  description: "同一片林梢的原片、流动与 ASCII 三种呈现。",
};

export default function LinjianPage() {
  return (
    <article className={styles.study}>
      <SiteAtmosphere scene="paper" placement="feature" />
      <Link href="/playzone" className={styles.back}>← 返回 Playzone</Link>
      <header className={styles.heading}>
        <h1>林间</h1>
        <p>风过林梢，近看是字符。</p>
      </header>
      <ForestStudy />
    </article>
  );
}
