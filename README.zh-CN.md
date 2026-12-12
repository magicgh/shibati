<div align="center">

<a href="https://magicgh.github.io/shibati/"><img src="docs/shibati.svg" width="100%" alt="沿老十八梯的青石梯坎望向傍晚的下半城"></a>

# 十八梯

**技术验证** · 在浏览器里，走一趟改建前的老十八梯。

[**走进老街 ↗**](https://magicgh.github.io/shibati/)　·　[English](README.md)

[![MIT 许可](https://img.shields.io/badge/license-MIT-28664e?style=flat-square)](LICENSE)
[![Three.js](https://img.shields.io/badge/Three.js-r187-24292e?style=flat-square&logo=threedotjs)](package.json)
[![图形后端](https://img.shields.io/badge/WebGPU-WebGL_2-27547c?style=flat-square)](src/render/index.js)
[![Node.js](https://img.shields.io/badge/Node.js-22.12%2B-43853d?style=flat-square&logo=nodedotjs&logoColor=white)](package.json)

</div>

从重庆较场口往下走，穿过一层层电线，迎面是挑着担子上坡的棒棒。听见锅里水响，就到了小面馆。走到厚慈街再回头，屋脊上方能看见解放碑方向的灯光。

我们用 Three.js 验证能否在浏览器里重建可步行的街区，并让人用一句话改动眼前的场景。老街已改建，路线和铺面参考了旧照片、地图和街坊记述，部分位置与室内陈设为推定。

## 试试这三个时刻

左上角的时钟从设备本地时间开始。点开日历可选择月、日和时刻。浏览器会记住你设定的时间，直到重新勾选本地时间。全年按 365 天循环，支持 1×、2×、5×、10× 播放。

| 时间 | 去哪里看 |
| --- | --- |
| 12 月 5 日 08:15 | 走到第一块平台，看小面馆灶上的沸水，沿着梯坎找早饭摊。 |
| 7 月 22 日 11:17 | 在上街口顺着电线往天上看。阳光从叶缝里透下来，树影落在青石板上。 |
| 9 月 15 日 23:32 | 在厚慈街往屋檐间看，月亮刚好露出来。沿街铺子落了闸，狗也趴下睡了。 |

天气随日期和时刻自动变化。一阵风吹过，树枝、阳台上的衣服和地面的积水都会有反应。换个月份，水果摊换了货，路人也换了衣裳。每次来，遇到的人都可能不同。停下脚步，街上的生活仍在继续。

## 怎么走

| 操作 | 键盘和鼠标 | 触屏 |
| --- | --- | --- |
| 行走 | W、A、S、D | 拖动右下角摇杆 |
| 快走 | 行走时按住 Shift | 摇杆推到外圈 |
| 环顾 | 拖动画面或使用方向键 | 在街景中滑动 |
| 查看全图 | 点击左下角小地图 | 轻触小地图 |
| 关闭面板 | Esc 或 × | 轻触 × 或面板外 |

大小地图都朝北，箭头显示你的位置和朝向。点开小地图能看到较场口和月台坝一带的街巷，全图比例固定。可以从敞开的门走进去，也可以在镜子里看见自己。行人会错身让路，人物和物品只供观察。

点扳手打开**设置**。界面可以切换中英文，街上的招牌保留中文。分辨率有 720p、1080p、2K、4K 四档，帧率上限可选 30 或 60 帧。设备吃力时，建议先试 720p 和 30 帧。环境音效可开关，音量跟随系统。

## 本地运行

需要 Node.js 22.12 或更高版本和 npm。

```sh
git clone https://github.com/magicgh/shibati.git
cd shibati
npm ci
npm run dev
```

打开[开发预览](http://127.0.0.1:5173/)。修改代码时，开发服务器热更新会保留当前视角和手动设置的时间。

```sh
npm test
npm run build
npm run preview
```

打开[生产预览](http://127.0.0.1:4173/)。源码位于 `main`，Vite 在 `dist/` 输出使用相对路径的静态站点。GitHub Pages 从 `gh-pages` 分支根目录发布。

## 「实时」场景编辑

模型回复和浏览器检查都需要时间，等待时长取决于服务商、修改内容和设备。

对准一栋临街房屋，输入 `拆掉眼前这栋楼`，也可以直接输入 `移除小面馆`。浏览器会清出这块地，重新计算碰撞并同步两张地图。输入 `撤销上一次修改` 即可恢复。这些指令在本地执行，无需 API 密钥。

其他场景修改可以在**设置 → API 设置**中选择 OpenAI、Claude、Gemini、OpenRouter 或其他兼容 OpenAI 的服务，填写接口地址、API 密钥和服务商提供的模型 ID。接口需要允许来自本站的浏览器请求。

点右上角 ⓘ 左边的铅笔图标，用一句话描述想做的改动。

> 在前面的梯坎上方挂六盏红灯笼，随风轻轻摆动，天黑后亮起来。

提交后可以继续走。图标转动时，点开可查看进度或取消。红点表示有新结果，点开后消失。只要场景里还保留着修改，铅笔就会显示为金黄色。

走到附近的空地上，再试一句。

> 加一只哈巴狗，让它在平台上走走，低头闻闻石板。

输入 `撤销上一次修改` 就能移走小狗，保留灯笼。撤销由浏览器直接完成。**设置 → 恢复原场景**可以清除所有改动。在同一标签页刷新会恢复已通过的修改，无需再次请求模型。时钟、操作界面和系统设置独立于场景代码。

> [!IMPORTANT]
> 接口配置和修改记录仅保存在当前标签页的会话存储中。你选择的服务商会收到描述、视点及相关场景源码。若场景验证失败，编辑器可把未通过的补丁和失败原因发回模型修正一次，可能产生额外费用。API 设置中能查看通过次数及修正后通过的次数。相关费用及生成内容与本站无关。修改不会发布到 GitHub，也不会影响其他访客。

## 技术架构

画面由程序化几何、SVG 和着色器实时绘制。网页无需下载实景照片、预录视频或扩散模型。开启编辑时，外部模型只生成源码补丁。

| 系统 | 实现 |
| --- | --- |
| [街区几何](src/world.js) | 在以米为单位的局部坐标系中生成带材质标记的曲面。[地形](src/terrain.js)、[通行](src/nav.js)和地图共用台阶与街巷的边界。 |
| [渲染](src/render/index.js) | Three.js 可使用 WebGPU 或 WebGL 2。按街区分批绘制，视距决定模型细节层级，支持 GPU 蒙皮。[离轴相机](src/render/reflection.js)按需绘制视野内的镜子。 |
| [光照](src/render/trace.js) | [BVH](src/traceTree.js) 加速射线求交。两套后端共用采样得到的漫反射光照。WebGPU 额外用 WGSL 计算着色器追踪局部遮蔽、间接光与湿地反射。浏览器使用 GPU 通用计算，未直接调用专用光追核心。 |
| [天气与时间](src/climate.js) | 依据渝中区经纬度计算太阳位置，用固定平年模拟[月相](src/lunar.js)。季节和天气影响风、雾、地表排水与[店铺作息](src/activity.js)。 |
| [场景编辑](src/session/editor.js) | 每次请求基于当前场景，不发送对话历史。[补丁栈](src/session/history.js)按位置记录新增与修改。常驻的 esbuild-wasm 工作线程只编译有改动的模块。 |
| [本地预览](src/session/harness.js) | 简单摆放直接调用内置[动态模型](src/live/details.js)。自定义物件在隔离环境中运行，向渲染器传递经过检查的几何和动作数据。街区级修改在沙盒页面渲染。 |
| [通行与碰撞](src/live/collision.js) | 用几何形状计算碰撞范围与门口净宽。[移动承载面](src/live/support.js)可带动站在上面的人，[行人](src/residentWalk.js)沿街道行走并绕开障碍。 |

<details>
<summary><b>开发检查</b></summary>

保持生产预览运行，在另一个终端执行以下命令。浏览器测试使用本地模拟响应，无需模型密钥。

```sh
npx playwright install chromium
npm run test:browser
node tests/session-editor.js
node tests/live-editor.js http://127.0.0.1:4173/
node tests/routes-geometry.js --fine
```

</details>

## 许可

[MIT](LICENSE) · [Three.js](public/THREE-LICENSE.txt) · [three-mesh-bvh](public/BVH-LICENSE.txt) · [几何库](public/GEOMETRY-LICENSES.txt) · [esbuild](public/ESBUILD-LICENSE.txt) · [SVG 字形与 SIL 开放字体许可证](public/LETTERING-LICENSE.txt)

使用 GPT-6.3 Astra 制作。
