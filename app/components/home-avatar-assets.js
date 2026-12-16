import { getImageProps } from "next/image";
import day from "../../public/images/home/avatar-cats-pencil-day.webp";
import night from "../../public/images/home/avatar-cats-pencil-night.webp";

// The button is at most 344 CSS pixels. Use the original artwork on dense displays.
function avatarImage(image) {
  const { props } = getImageProps({ src: image, alt: "", width: 344, height: 344 });
  return { small: props.srcSet?.split(" ")[0] ?? props.src, large: image.src };
}

export const avatarImages = { day: avatarImage(day), night: avatarImage(night) };

// Match the CSS breakpoint. On narrow screens the scaled button is about 200px.
export const largeAvatarQuery = "(min-resolution: 2.1dppx), (min-width: 481px) and (min-resolution: 1.25dppx)";

// An async script can run while stylesheets are loading. A parser-blocking inline
// script would wait for them, and a media-only preload ignores saved overrides.
export const avatarPreload = `data:text/javascript,${encodeURIComponent(`
  (() => {
    if (location.pathname !== "/") return;
    let theme;
    try { theme = localStorage.getItem("pref-theme"); } catch {}
    const dark = theme === "dark" || (theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
    const images = ${JSON.stringify(avatarImages)};
    const source = images[dark ? "night" : "day"];
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.fetchPriority = "high";
    link.href = matchMedia("${largeAvatarQuery}").matches ? source.large : source.small;
    document.head.appendChild(link);
  })();
`)}`;
