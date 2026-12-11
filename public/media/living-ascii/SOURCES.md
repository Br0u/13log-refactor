# 13log 动效素材

使用 [Yusen 的 living-ascii](https://github.com/yusen-dev/living-ascii/tree/510bd644e88d37a40a0143e8c926ad989f60da32) 离线渲染。这里只存放站内素材生成的视频和封面。

| 素材 | 原图 | 渲染 |
| --- | --- | --- |
| 林间 | `public/images/gallery/R0001640.jpg` | 同一裁切导出原片、流动与 ASCII，保留原片色调。两段视频均为 12 秒、24 fps。 |
| 关于页卷轴整幅画面 | 《四月的空氣》的林间溪流 | 展卷后开始循环。纹理和色彩经过压淡，便于阅读卷中书法。 |
| 首页猫头像 | `public/images/home/avatar-cats-ink-v2.png` 与 `avatar-cats-ink-night-v2.png` | 保留原画和透明轮廓，导出昼夜两张带笔触的静态 WebP。 |
| 全站背景和文章侧栏 | 《四月的空氣》的七张原片，位于 `public/images/gallery/gal01/` | 用「林间」的 living-ascii 字符笔触处理整幅照片。首页用湖上栈桥，文章和侧栏用远岸，友链用岩面，关于用林溪，实验用覆苔枝条，相册用融雪溪流，后台、独立项目和 404 用雪地。 |

原片、裁切位置和昼夜调色在 `scripts/site-atmosphere-art.mjs`。桌面和手机按各自画幅取景，再对整张背景渲染。侧栏介绍卡和卷轴单独取景。

背景视频统一为 9 秒、20 fps，首尾复用同一个编码帧。页面自动循环，视频准备期间和系统开启减少动态效果时显示对应静帧。

重渲染需要上述版本的 living-ascii 环境（含 Three.js）、Chrome、Playwright 和带 H.264 编码器的 FFmpeg。可让 `ATMOSPHERE_PLAYWRIGHT_MODULE` 指向项目外已经安装的 Playwright。脚本在临时目录中生成视频，再写入 `site/`。

```sh
node scripts/render-site-atmosphere.mjs /path/to/living-ascii
node scripts/render-site-atmosphere.mjs /path/to/living-ascii photos rail
node scripts/render-site-atmosphere.mjs /path/to/living-ascii avatar
```
