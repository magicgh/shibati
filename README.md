# 重庆十八梯 · Shibati

[Walk the old steps](https://magicgh.github.io/shibati/)

A first-person walk through Chongqing’s Shibati before redevelopment. Start above a neighborhood noodle shop, then follow the stone stairway from Jiaochangkou toward the lower city. Narrow lanes slip behind the houses and rejoin the steps farther downhill.

The scene is built in Three.js using procedural geometry, shaders, SVG illustrations and handwritten lettering. Dimensions use metres. The street layout, interiors and addresses are a reconstruction from period material. Exact plots and individual homes are approximate.

Built using GPT-6.3 Astra.

## Exploring the neighborhood

Look out for the red noodle-shop awning on the first landing. You can step into the noodle shop, a hotpot restaurant, a family home, a small grocery and a teahouse. You can look around freely. There are no tasks, dialogue prompts or items to collect.

Return at another hour to see the morning steamers, midday produce, evening shop lights and quieter lanes. Weather, light, plants and clothing follow the selected date. Pedestrians vary between visits. The city keeps moving while you stand still.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Walk | W, A, S, D | Drag the lower-right stick |
| Look around | Drag the street view or use the arrow keys | Drag anywhere on the street view |
| Walk faster | Hold Shift as you move | Push the stick to its outer rim |
| Settings | Select the wrench | Tap the wrench |
| Close a panel | Escape or × | Tap × or outside the panel |

Hold Shift, or pull the touch stick to its rim, to see the double arrow turn amber. Release Shift or move back toward the centre for a normal walk.

The lower-left map follows your position. Its arrow shows the direction you face. Select it to open a fixed overview of the stairway, lanes and shop entrances. The five accessible interiors are highlighted in amber.

## Settings

- Choose Chinese or English for the interface. Shop signs and handwritten notices remain in Chinese.
- Click the clock, move between months with the arrows and pick a day. Enter the time or drag across the light strip. Play the clock at 1×, 2×, 5× or 10×. The calendar has 365 days and no year selector.
- Choose automatic resolution, HD or 4K. Use HD on lower-powered devices.
- Switch between WebGPU and WebGL 2 when the browser supports them. Ray tracing starts enabled. Both paths use diffuse illumination sampled against the street geometry. WebGPU also traces nearby occlusion, colour bounce and reflections in standing water on the GPU.
- Keep the 30 FPS limit or choose 60. The resolution setting applies to the main canvas. The WebGPU ray pass runs at up to 1024 pixels along its long edge and reconstructs indirect light across consecutive frames.
- Change look sensitivity and walking motion, toggle pedestrians, or turn on the street sounds and adjust their volume.

## Run locally

Use Node.js 22.12 or later. Clone the repository and install the locked dependencies.

```sh
git clone https://github.com/magicgh/shibati.git
cd shibati
npm ci
npm run dev
```

Open [the development server](http://127.0.0.1:5173/). Vite reloads the preview as you edit the project. Use the address in the terminal if the default port is busy.

## Build and publish

```sh
npm test
npm run build
npm run preview
```

Open [the production preview](http://127.0.0.1:4173/) to inspect the bundled site. Vite writes the static build to `dist/` with relative asset URLs. The project uses `main` for source and the root of `gh-pages` for the published site.

## License

Shibati is available under the [MIT License](LICENSE). Three.js retains its [own MIT copyright notice](public/THREE-LICENSE.txt). Ray queries use [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) under its [MIT license](public/BVH-LICENSE.txt). The streets use selected SVG glyphs from Long Cang, Ma Shan Zheng and Zhi Mang Xing, distributed under the [SIL Open Font License](public/LETTERING-LICENSE.txt).
