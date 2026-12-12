<div align="center">

<a href="https://magicgh.github.io/shibati/"><img src="docs/shibati.svg" width="100%" alt="An evening view down the stone steps of old Shibati"></a>

# Shibati

**Tech Demo** · Walk through old Shibati in your browser.

[**Open the street ↗**](https://magicgh.github.io/shibati/)　·　[简体中文](README.zh-CN.md)

[![License MIT](https://img.shields.io/badge/license-MIT-28664e?style=flat-square)](LICENSE)
[![Three.js](https://img.shields.io/badge/Three.js-r187-24292e?style=flat-square&logo=threedotjs)](package.json)
[![Graphics](https://img.shields.io/badge/WebGPU-WebGL_2-27547c?style=flat-square)](src/render/index.js)
[![Node.js](https://img.shields.io/badge/Node.js-22.12%2B-43853d?style=flat-square&logo=nodedotjs&logoColor=white)](package.json)

</div>

Start at Jiaochangkou in Chongqing. Duck under the wires, pass a porter on the steps and follow the sound of boiling water to a noodle shop. At the bottom, turn back toward the lights of Jiefangbei.

This Three.js demo explores how to reconstruct a walkable neighborhood in the browser and change it with a single prompt. Old Shibati has since been redeveloped. The reconstruction draws on photographs, maps and local accounts, with some shop locations and interiors inferred.

## Try three moments

Open the clock in the upper left to change the date and time. The walk starts on your device’s local clock. If you set a date or time, the browser remembers it until you switch back to local time. The calendar repeats after 365 days, with playback at 1×, 2×, 5× or 10×.

| When | Where to look |
| --- | --- |
| 8:15 AM · December 5 | Walk down to the first landing. Watch the noodle pot and the breakfast stalls opening along the steps. |
| 11:17 AM · July 22 | Look between the overhead wires near the top of the street. Leaves break up the sunlight on the stone. |
| 11:32 PM · September 15 | Look up between the roofs on Houci Street. The moon clears the eaves, shutters are down and the dog has settled for the night. |

Weather follows the calendar automatically. The same wind moves leaves, clothes on balconies and the surface of a puddle. Changing the date can bring a different crop to the fruit stall. Pedestrians dress for the conditions, and their faces and outfits vary between visits. Stand still and the street keeps moving.

## Controls

| | Keyboard and mouse | Touch |
| --- | --- | --- |
| Walk | W A S D | Drag the lower-right stick |
| Walk faster | Hold Shift while moving | Push the stick to the rim |
| Look | Drag or use the arrow keys | Swipe the view |
| View the whole district | Click the lower-left map | Tap the map |
| Close a panel | Escape or × | Tap × or outside |

Both maps face north. Open the map for a fixed-scale overview of the district, including the upper entrance at Jiaochangkou and the eastern lanes around Yuetaiba. Walk through open doorways and look in the mirrors. Passersby make room for you. There are no dialogue or object controls.

The wrench opens **Settings**. Choose English or Chinese for the interface. Street signs stay in Chinese. Select 720p, 1080p, 2K or 4K, and a frame limit of 30 or 60 FPS. On slower devices, start at 720p and 30 FPS. Ambient sound is optional and follows system volume.

## Run locally

Use Node.js 22.12+ and npm.

```sh
git clone https://github.com/magicgh/shibati.git
cd shibati
npm ci
npm run dev
```

Open [localhost:5173](http://127.0.0.1:5173/). Development reloads keep the current viewpoint and manual clock while you work.

```sh
npm test
npm run build
npm run preview
```

Check the [production preview](http://127.0.0.1:4173/). Vite writes a static site with relative asset paths to `dist/`. GitHub Pages serves the root of `gh-pages`. Source lives on `main`.

## “Real-time” scene editing

Allow time for the model to respond and the browser to check the change. Wait times depend on your provider, device and the size of the edit.

Face a street building and type `Remove the building in front of me` or name a shop, such as `Remove the noodle shop`. The browser clears that plot, updates both maps and rebuilds collision surfaces. Type `Undo the last edit` to bring it back. These commands work locally without an API key.

For other edits, connect a model in **Settings → API settings**. Choose OpenAI, Claude, Gemini, OpenRouter or an OpenAI-compatible service. Supply the base URL, API key and provider’s model ID. The endpoint must allow browser requests from this site.

Open the pencil icon beside **ⓘ** and describe one edit.

> Hang six red lanterns across the next flight of steps. Let them sway in the wind and light up at dusk.

Keep walking while the icon spins. Open it to check progress or cancel. A red dot marks a new result, and the pencil stays gold while edits are active.

Try a second request on a nearby landing.

> Add a pug that walks around and sniffs the stones.

Type `Undo the last edit` to remove the dog and keep the lanterns. The browser handles undo locally. **Settings → Reset scene** clears all changes. Refreshing this tab replays the accepted edits without calling the provider. Your clock, controls and settings stay separate from the scene code.

> [!IMPORTANT]
> Connection settings and edits live in this tab’s session storage. The selected provider receives the prompt, viewpoint and relevant scene code. If a scene check fails, the editor can send the rejected patch and diagnostic for one repair attempt. This may incur an additional charge. API settings show how many edits passed, including those that needed repair. Fees and generated content are independent of this site. Edits never publish to GitHub or change another visitor’s view.

## Architecture

Every frame comes from procedural geometry, SVG artwork and shaders. The browser loads no photographs, prerecorded video or diffusion model. The optional model call edits source code.

| System | Implementation |
| --- | --- |
| [Street geometry](src/world.js) | Local frames in metres generate material-tagged surfaces. [Terrain](src/terrain.js), [navigation](src/nav.js) and the map share the same stair and lane boundaries. |
| [Renderer](src/render/index.js) | Three.js runs on WebGPU or WebGL 2. Spatial batches, distance-based detail and GPU skinning keep most geometry resident. An [off-axis camera](src/render/reflection.js) renders visible mirrors. |
| [Light transport](src/render/trace.js) | A [BVH](src/traceTree.js) accelerates ray queries. Both backends use sampled diffuse lighting. WebGPU adds WGSL compute rays for local occlusion, colour bounce and wet reflections. This path uses GPU compute without direct access to dedicated RT cores. |
| [Weather and time](src/climate.js) | Solar position follows Yuzhong’s latitude and longitude. A fixed non-leap year supplies [moon phases](src/lunar.js). Seasonal weather drives wind, atmospheric haze, runoff and [street activity](src/activity.js). |
| [Scene edits](src/session/editor.js) | Each request operates on the current scene with no chat transcript. A [patch stack](src/session/history.js) tracks placements and revisions. A persistent esbuild-wasm worker compiles only changed modules. |
| [Preview](src/session/harness.js) | Literal placements use [jointed models](src/live/details.js). Custom additions run in isolation and pass checked geometry and motion data to the renderer. District-wide edits run in a sandboxed frame. |
| [Movement](src/live/collision.js) | Geometry determines solid footprints and door clearance. [Moving surfaces](src/live/support.js) carry riders. [Pedestrians](src/residentWalk.js) use street routes and move around obstacles. |

<details>
<summary><b>Developer checks</b></summary>

Run the browser checks with the production preview running in another terminal. They use local test responses and require no model credentials.

```sh
npx playwright install chromium
npm run test:browser
node tests/session-editor.js
node tests/live-editor.js http://127.0.0.1:4173/
node tests/routes-geometry.js --fine
```

</details>

## License

[MIT](LICENSE) · [Three.js](public/THREE-LICENSE.txt) · [three-mesh-bvh](public/BVH-LICENSE.txt) · [Geometry libraries](public/GEOMETRY-LICENSES.txt) · [esbuild](public/ESBUILD-LICENSE.txt) · [SVG lettering and SIL Open Font License](public/LETTERING-LICENSE.txt)

Built using GPT-6.3 Astra.
