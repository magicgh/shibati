# 十八梯 · Shibati

[走进老十八梯 · Open the walk](https://magicgh.github.io/shibati/)　[英文短片 · Watch the film in English, 78 s, 1080p](https://magicgh.github.io/shibati/film/)　[English](#english)

沿着较场口下面的石梯走，先经过面馆门前的灶台，再从晾衣绳底下穿进支巷。等走到厚慈街，回头才看得出上下两座城的落差。

这是用 Three.js 重建的改造前老十八梯。十八段梯道共 220 级，七条支路绕过街坊再接回主路，下段接入一段 48 米的厚慈街。街巷走向和建筑形态参考了旧影像与地图。门牌、店铺位置和室内陈设含有推定成分，精度未达到逐户实测。

## 漫步

| 操作 | 键盘和鼠标 | 触屏 |
| --- | --- | --- |
| 行走 | W、A、S、D | 拖动右下角摇杆 |
| 环顾 | 拖动画面或使用方向键 | 在街景中滑动 |
| 快走 | 行走时按住 Shift | 摇杆推至外圈 |
| 查看全图 | 点击左下角小地图 | 轻触小地图 |
| 关闭面板 | Esc 或 × | 轻触 × 或面板外 |

小地图的箭头指向你的视线。全图按固定比例展示梯道、支巷和店门。可以直接走进小面馆、火锅店、副食店、茶馆、麻将馆和一户人家。人物和陈设供观察，走近行人时双方会错身。

左上角的日期和时间从设备本地时钟开始。点开日历可选择月、日和时刻，以 1×、2×、5× 或 10× 播放。每年按 365 天计算。雨雾、湿地反光、植物、衣着和摊位货品随季节和时段变化。停步时，行人、风、蒸汽和屋内的钟仍在动。

扳手菜单可切换中文和英文界面，街上的字保留中文。分辨率有 720p、1080p、2K、4K 四档。默认目标为 30 帧，也可调到 60 帧。设备吃力时可以降低分辨率，或关闭光线追踪。环境声、音量、行走起伏、视角灵敏度和行人显示可分别调整。

## 实时场景编辑

普通漫步无需账户或密钥。使用编辑功能时，在设置的接口选项中选择 OpenAI、Claude、Gemini、OpenRouter 或其他兼容 OpenAI 的服务，填写接口地址、API 密钥和服务商提供的模型 ID。接口需要允许来自当前页面的浏览器请求。

点击右上角信息按钮左侧的图标，用一句话描述改动。提交后可以继续走动，点旋转的图标可查看进度或停止。完成提示在打开后消失。每次请求均以原版项目为起点。浏览器在隔离环境中构建并试运行修改，成功后在当前标签页切换场景。修改不会提交到 GitHub，也不会改变其他访客的街景。

接口配置保存在当前标签页的会话存储里。请求会把描述、视点和筛选出的项目源码片段直接发送到所选服务。请仅使用可信的接口。实时场景编辑由第三方 API 提供，相关费用及生成内容与本站无关。

## 工程结构

- **街道与通行**　`src/world.js` 以米为单位组织局部坐标、四边形和材质。`src/terrain.js` 与 `src/nav.js` 计算台阶高度、坡面、门槛和可通行边界。街景用程序几何、着色器和 SVG 绘制。
- **绘制与采光**　`src/packed.js` 将几何整理为分区缓冲。`src/traceTree.js` 使用 three-mesh-bvh 构造空间索引。两条绘制路径都使用街区几何采样的间接光。WebGPU 在 `src/render/trace.js` 中通过 WGSL 追踪近场遮挡、反弹光和积水反射，使用通用 GPU 计算，未直接调用专用 RT 核心。浏览器也可以使用 WebGL 2。
- **时间与街坊**　`src/climate.js` 按渝中的位置与选定日期计算日照和季节性天气。`src/activity.js` 处理摊位余量、室内营业和连续动作。天气为模拟值。
- **编辑运行时**　`src/session/` 负责选取上下文、适配服务、校验补丁、通过 esbuild-wasm 在 Worker 中编译，并在隔离的预览页中检查运行结果。

## English

Walk down the old stone stairway from Jiaochangkou toward Chongqing’s lower city. Pass the stove under the noodle shop awning, follow a side lane beneath the washing lines, then look back uphill from Houci Street.

This Three.js reconstruction of Shibati before redevelopment has 220 steps in eighteen flights, seven connecting routes and a 48-metre stretch of Houci Street. The layout draws on maps and period photographs. Individual addresses, shop locations and domestic interiors are interpretations.

### Walking and time

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Walk | W, A, S, D | Drag the lower-right stick |
| Look around | Drag the view or use the arrow keys | Swipe across the street view |
| Walk faster | Hold Shift while moving | Push the stick to its rim |
| See the whole district | Click the lower-left map | Tap the map |
| Close a panel | Escape or × | Tap × or outside |

The arrow follows your gaze. The full map shows the lanes and entrances at a fixed scale. Walk into the noodle shop, hotpot restaurant, grocery, teahouse, mahjong room or a family home. You can observe people and objects without initiating conversations or handling items.

The upper-left clock starts with the device’s local date and time. Choose a month, day and time on a 365-day calendar and run it at 1×, 2×, 5× or 10×. Visit at another hour to see a different market display, the shops closing or the light changing on wet stone. Wind, steam, clocks and pedestrians keep moving when you stop.

The wrench opens settings. Switch between English and Chinese while the street lettering stays in Chinese. Select 720p, 1080p, 2K or 4K and a target of 30 FPS by default or 60 FPS. Reduce resolution or switch off ray tracing on slower devices. Street sound, volume, pedestrians, look sensitivity and walking motion have separate controls.

### Live scene editing

No account or key is needed to walk. To edit, open API settings and select OpenAI, Claude, Gemini, OpenRouter or another OpenAI-compatible service. Enter the base URL, your key and the provider’s model ID. The endpoint must accept browser requests from this site.

Open the icon to the left of the information button and describe one change. Keep walking while it runs. Reopen the spinning icon to see progress or cancel. Opening the result clears its indicator. Each request starts from the original source. The browser builds and checks the change in isolation, then switches the current tab to the working preview. Edits stay local and leave GitHub and other visitors’ sessions untouched.

The tab keeps the connection settings in session storage. Your prompt, viewpoint and selected source excerpts go directly to the chosen provider. Use a trusted endpoint. Third-party APIs provide live scene editing. Their charges and generated content are independent of this site.

### Implementation

- **Geometry and navigation**. `src/world.js` builds local coordinate frames and material-tagged surfaces in metres. `src/terrain.js` and `src/nav.js` resolve slope height, stairs, doorways and walkable boundaries. The walk uses procedural geometry, shaders and SVG artwork.
- **Rendering**. `src/packed.js` groups surfaces into spatial buffers. `src/traceTree.js` builds a three-mesh-bvh acceleration structure. WebGL 2 and WebGPU share diffuse lighting sampled against the district. The WebGPU path in `src/render/trace.js` traces local occlusion, colour bounce and puddle reflections using WGSL compute. It has no direct access to dedicated RT cores.
- **Simulation**. `src/climate.js` models sunlight and seasonal weather for Yuzhong. `src/activity.js` updates stock and trading hours alongside continuous motion. Weather is simulated.
- **Editing**. `src/session/` selects source excerpts, calls the chosen provider, validates source patches and compiles them in a worker using esbuild-wasm. An isolated frame checks the resulting application before switching views.

## 本地运行 · Run locally

Node.js 22.12+ and npm

```sh
git clone https://github.com/magicgh/shibati.git
cd shibati
npm ci
npm run dev
```

[开发预览与热更新 · Development preview with hot reload](http://127.0.0.1:5173/)

```sh
npm test
npm run build
npm run preview
```

[构建预览 · Production preview](http://127.0.0.1:4173/)

源码在 `main`，Vite 将静态站点输出到 `dist/`。GitHub Pages 从 `gh-pages` 根目录发布。

Source lives on `main`. Vite writes a static site with relative asset paths to `dist/`. GitHub Pages serves the root of `gh-pages`.

## 许可 · License

[MIT](LICENSE) · [Three.js](public/THREE-LICENSE.txt) · [three-mesh-bvh](public/BVH-LICENSE.txt) · [Geometry libraries](public/GEOMETRY-LICENSES.txt) · [esbuild](public/ESBUILD-LICENSE.txt) · [SVG lettering / SIL Open Font License](public/LETTERING-LICENSE.txt)

Built using GPT-6.3 Astra.
