# 素材来源与处理

| 归档素材 | 可确认的来源 | 页面用途 |
| --- | --- | --- |
| `source/logos-01.mp4` | 反方向的梦，《LOGOS-01 · 存在（动态效果）》[原帖](https://www.xiaohongshu.com/discovery/item/6a98f3ae00000000280310dc) | 在约 0.6 秒、6.9 秒取两张帧图，经 SVG 裁切和遮罩用于开场星球和最终场景。 |
| `source/event-title-full.png` | 原工作区的同名参考图 | 个人图标取人物姿态与辅助几何线条，手绘遮挡部分，移除字和背景。 |
| `source/DXTR-Denimals.jpg` | 原工作区 `DXTR - Denimals.jpg` | 从黑白图案集中提取项目、GitHub 外圈与博客的轮廓，转为透明 SVG。 |
| Feather `github.svg` | [Feather 项目源文件](https://github.com/feathericons/feather/blob/main/icons/github.svg)，MIT | 中央小猫替换参考图纹章中的蜜蜂。许可随 [图标文件](../site-media/nav-emblems-svg/LICENSE-feather.txt) 保留。 |

文字 `UNIVERSE`、`ESTABLISH`、`PolyMe` 由本机衬线字体转为路径。仓库不分发字体文件。原视频、截图、对应帧和图标参考图属于第三方素材，本项目没有为这些素材授予新的分发许可。公开分享前需确认对应素材的授权范围。

## 可选的生成工具

日常运行直接读取已生成的素材。生成工具从项目根目录运行，会更新对应的输出文件。

- 字形路径需要 `opentype.js`。在安装了 Baskerville 和 Garamond 的 Windows 上运行 `node tools/build-lettering.cjs`。字体路径见脚本开头，可按实际安装位置修改。
- 图标轮廓提取需要 Python、NumPy 和 OpenCV。运行 `python tools/trace-emblem-icons.py` 生成轮廓数据，再运行 `node tools/build-emblem-svg.cjs` 输出 SVG 与预览。第二步需要 `@resvg/resvg-js`。
- 可在项目根目录用 `npm install --no-save --package-lock=false opentype.js @resvg/resvg-js` 安装可选的 Node.js 生成依赖。Python 依赖可在虚拟环境中用 `python -m pip install numpy opencv-python` 安装。

`previews/` 记录浏览器中的桌面和竖屏状态以及浏览器检查结果。开屏保留的实验版本和与当前画面无关的素材仍在原工作目录中。
