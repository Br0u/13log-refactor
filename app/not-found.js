import Link from "next/link";
import SiteAtmosphere from "./components/SiteAtmosphere";

export default function NotFound() {
  return (
    <section className="site-not-found">
      <SiteAtmosphere scene="paper" />
      <div>
        <h1>页面不存在</h1>
        <nav aria-label="返回站点">
          <Link href="/">返回首页</Link>
          <Link href="/posts">浏览文章</Link>
        </nav>
      </div>
      <img className="pencil-art" src="/images/pencil/lost-cat.svg" alt="" width="246" height="158" />
    </section>
  );
}
