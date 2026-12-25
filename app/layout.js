import "./globals.css";
import "./site-atmosphere.css";
import Link from "next/link";
import { getImageProps } from "next/image";
import ClientEnhancements from "./components/ClientEnhancements";
import SiteFonts from "./components/SiteFonts";
import HeaderNav from "./components/HeaderNav";
import { PencilBackArrow, PencilThemeIcons } from "./components/PencilIcons";
import PixelCatLoader from "../components/pixel-cat/PixelCatLoader";
import "../components/pixel-cat/pixel-cat.css";

const fonts = {
  mono: "https://fonts.googleapis.com/css2?family=Iosevka+Charon+Mono:ital,wght@0,300;0,400;0,500;0,700;1,300;1,400;1,500;1,700&display=swap",
  serif: "https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@300..900&display=swap",
  calligraphy: "https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&display=swap",
  caption: "https://cdn.jsdelivr.net/npm/@callmebill/lxgw-wenkai-web@latest/style.css",
};

// Offer a small browser tab icon alongside the full-size app icon.
const { props: tabIcon } = getImageProps({ src: "/icon.png", alt: "", width: 32, height: 32 });

export const metadata = {
  icons: { icon: [{ url: tabIcon.src, sizes: "64x64" }] },
  title: {
    default: "我的小小世界",
    template: "%s",
  },
  description: "",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN" dir="auto">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <noscript>
          {Object.values(fonts).map((href) => <link key={href} rel="stylesheet" href={href} />)}
        </noscript>
      </head>
      <body id="top" className="list" suppressHydrationWarning>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (localStorage.getItem("pref-theme") === "dark") {
                document.body.classList.add("dark");
              } else if (localStorage.getItem("pref-theme") === "light") {
                document.body.classList.remove("dark");
              } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
                document.body.classList.add("dark");
              }
            `,
          }}
        />
        <a className="skip-link" href="#main-content">跳到主要内容</a>
        <header className="header">
          <nav className="nav">
            <div className="logo">
              <Link href="/" accessKey="h" title="13log (Alt + H)" data-cat-logo>13log</Link>
              <div className="logo-switches">
                <button id="theme-toggle" accessKey="t" title="(Alt + T)" aria-label="Toggle theme">
                  <PencilThemeIcons />
                  <svg id="moon" xmlns="http://www.w3.org/2000/svg" width="24" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                  <svg id="sun" xmlns="http://www.w3.org/2000/svg" width="24" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="5" />
                    <line x1="12" y1="1" x2="12" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="23" />
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                    <line x1="1" y1="12" x2="3" y2="12" />
                    <line x1="21" y1="12" x2="23" y2="12" />
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                  </svg>
                </button>
              </div>
            </div>

            <HeaderNav />
          </nav>
        </header>

        <main className="main" id="main-content" tabIndex={-1}>{children}</main>

        <aside className="page-toc-rail" id="page-toc-rail" hidden aria-label="Table of Contents">
          <nav className="page-toc-rail__inner">
            <div className="page-toc-rail__title">Table of Contents</div>
            <ul className="page-toc-rail__list" id="page-toc-rail-list" />
          </nav>
        </aside>

        <footer className="footer">
          <div className="footer__badges" aria-label="Footer certifications">
            <a
              className="footer-badge"
              href="https://notbyai.fyi/"
              target="_blank"
              rel="noreferrer"
              aria-label="Human Written"
            >
              <img
                className="footer-badge__image"
                loading="lazy"
                src="/badges/written-by-human-not-by-ai-black.svg"
                alt="Written By Human, Not By AI"
              />
              <span className="footer-badge__label">/ 非 AI 创作</span>
            </a>
            <a
              className="footer-badge"
              href="https://creativecommons.org/licenses/by-nc-sa/4.0/"
              target="_blank"
              rel="license noreferrer"
              aria-label="CC BY-NC-SA"
            >
              <img
                className="footer-badge__image"
                loading="lazy"
                src="/badges/cc-by-nc-sa.svg"
                alt="Creative Commons BY-NC-SA"
              />
              <span className="footer-badge__label">/ 内容许可协议</span>
            </a>
          </div>
          <p className="footer__meta">
            13log © {new Date().getFullYear()} <Link href="/">Br0u</Link>.
          </p>
        </footer>

        <a href="#top" aria-label="go to top" title="Go to Top (Alt + G)" className="top-link" id="top-link" accessKey="g">
          <PencilBackArrow />
          <span className="top-link__label">top</span>
        </a>

        <SiteFonts fonts={fonts} />
        <ClientEnhancements />
        <PixelCatLoader />
      </body>
    </html>
  );
}
