# PolyMe

PolyMe 个人网站的开屏页。画面以星球、星芒和几何结构分层组成，星芒展开时，暗星和地平线逐步显现。PolyMe 字样与四个 SVG 入口叠加在原画幅上。

## 本地运行

页面使用原生 HTML、CSS、SVG 和 JavaScript。预览服务使用 Node.js 18 或更新版本，无需安装项目依赖。在项目根目录运行：

```sh
npm run dev
```

打开 [http://localhost:5173](http://localhost:5173/)。Windows PowerShell 如果限制执行 `npm.ps1`，可以改用 `npm.cmd run dev`。

```sh
npm run check
```

静态托管时，用项目根目录作为站点根目录。保留根目录中的 HTML、CSS、浏览器端 JS 和 site-media/。

## 画面与交互

- 开屏使用 1348 × 720 的构图。星芒由 SVG 切面和参考视频帧材质组成，CSS 控制暗星、背景几何和地面的显现。
- 个人、项目、GitHub、博客从约 4.6 秒起，每隔 0.18 秒依次淡入。个人使用最初的 `personal.svg`，博客放大 16%。点击博客入口可打开博客。
- 桌面鼠标移动时，前景按不同幅度滑移，星球保持固定。右下角按钮可暂停和恢复视差。
- 手机竖屏下，四个入口排在画幅下方。方向感应通过右下角按钮开启，需要支持传感器的浏览器和安全上下文（例如 HTTPS）。
- 系统开启「减少动态效果」时直接显示完成画面。浏览器检查覆盖了桌面和 390px 手机布局、导航时序、鼠标视差和模拟的手机感应授权，记录见 [navigation-check.json](reference/previews/navigation-check.json)。

## 项目目录

```text
polyme-opening/
├── README.md                         项目说明、运行和目录
├── index.html                        主页和四个入口
├── style.css                         开场时序、光晕与响应式布局
├── scene.js                          两页共用的场景 SVG、字标和玻璃切面
├── scene.css                         共用场景动画和入口样式
├── projects.html                     四个项目和详情弹窗
├── projects.css                      项目页布局、背景过渡和卡片动效
├── projects.js                       徽章过渡、双螺旋和项目交互
├── navigation-motion.js              鼠标视差、方向感应和权限处理
├── server.mjs                        本地静态预览服务
├── package.json                      运行和语法检查命令
├── site-media/
│   ├── material-atlas.jpg            约 6.9 秒帧，用于最终场景材质
│   ├── moon-atlas.jpg                约 0.6 秒帧，用于开场星球
│   ├── lettering.svg                 可复用的三组文字路径
│   └── nav-emblems-svg/
│       ├── personal.svg              人物与几何结构
│       ├── projects.svg              交叉构图
│       ├── github.svg                外圈与 GitHub 小猫
│       ├── blog.svg                  开卷图案
│       └── LICENSE-feather.txt        Feather 图标许可
├── reference/
│   ├── SOURCES.md                    素材来源与处理说明
│   ├── source/                       原视频和两张图标参考图
│   └── previews/                     桌面、手机截图与检查记录
└── tools/                            字形和图标处理脚本
```

## 个人时间线

从首页选择「个人」进入 [personal.html](./personal.html)。点击左上角 PolyMe 或按 Esc 返回首页。可以通过编号、滚轮、拖动和左右方向键切换经历。

- 在 `personal.js` 开头的 `stories` 中编辑四段经历。镜头位置按四个节点配置。
- `personal.css` 控制版式，`personal.js` 中的 `silver`、`gold`、`frost` 控制画面配色。
- `site-media/personal/atlas.js` 只在个人页加载，内含由本地「众生行记」普通关改编的 Canvas 渲染代码、场景数据和贴图。无需另外启动素材服务器。

原渲染代码的[许可说明](./site-media/personal/LICENSE)仅覆盖原创前端代码。第三方美术和动画数据未包含在 MIT 授权中，公开部署或分发前请确认相关授权。

## 改动位置

入口在 `index.html`，字标在 `scene.js`。入场时间、图标缩放及光晕在 `scene.css`，视差强度和方向感应在 `navigation-motion.js`。独立的 SVG 图标可以直接编辑。需要重新生成时，见 [素材与生成说明](reference/SOURCES.md)。
