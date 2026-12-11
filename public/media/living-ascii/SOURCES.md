# 13log 动效素材

使用 [Yusen 的 living-ascii](https://github.com/yusen-dev/living-ascii/tree/510bd644e88d37a40a0143e8c926ad989f60da32) 离线渲染。这里只存放站内素材生成的视频和封面。

| 素材 | 原图 | 渲染 |
| --- | --- | --- |
| 林间 | `public/images/gallery/R0001640.jpg` | 同一裁切导出原片、流动与 ASCII，保留原片色调。两段视频均为 12 秒、24 fps。 |
| 关于页卷轴整幅画面 | 《四月的空氣》的林间溪流 | 展卷后开始循环。纹理和色彩经过压淡，便于阅读卷中书法。 |
| 首页猫头像 | `public/images/home/avatar-cats-ink-v2.png` 与 `avatar-cats-ink-night-v2.png` | 保留原画和透明轮廓，导出昼夜两张带笔触的静态 WebP。 |
| 全站背景和文章侧栏 | 《四月的空氣》的七张原片，位于 `public/images/gallery/gal01/` | 首页湖面与文章远岸用横向短笔表现波光。关于页和卷轴的溪水沿林间河道流动，友链页的浅色石纹掠过微光，实验页的苔尖轻晃。相册页的冷光落在木道两侧的残雪上，后台、独立项目和 404 共用雪林云光。 |

原片、取景和场景配置在 `scripts/site-atmosphere-art.mjs`。离线合成器 `scripts/site-atmosphere-brush.mjs` 用原片的位置和色彩确定水面、苔尖等活动区域，在最终画幅中为文字留出安静区域。桌面、手机、侧栏和卷轴各自取景，日夜共用同一构图。

叶子的摆动按原片中的叶簇位置和颜色取样。林溪两侧的近景针叶摆幅最大，木道上方的树梢和湖中小岛的秋叶次之，栈桥远岸与雪林的松冠只微微偏转。相邻叶簇依次迎风，轮廓与字符笔触一起移动。

背景视频统一为 9 秒、20 fps，首尾复用同一个编码帧。页面自动循环，视频准备期间和系统开启减少动态效果时显示对应静帧。

重渲染需要上述版本的 living-ascii 环境（含 Three.js）、Chrome、Playwright 和带 H.264 编码器的 FFmpeg。可让 `ATMOSPHERE_PLAYWRIGHT_MODULE` 指向项目外已经安装的 Playwright。脚本在临时目录中生成视频，再写入 `site/`。

```sh
node scripts/render-site-atmosphere.mjs /path/to/living-ascii
node scripts/render-site-atmosphere.mjs /path/to/living-ascii photos rail
node scripts/render-site-atmosphere.mjs /path/to/living-ascii avatar
```
