# 十八梯 · Shibati

[Walk through the neighborhood](https://magicgh.github.io/shibati/)

A first-person interpretation of Chongqing's old Shibati in the early 2010s. The steps, lanes, rooms, signs and pedestrians are built in code. The layout and addresses are artistic approximations.

Walk with WASD or the round stick. Drag the view or use the arrow keys to turn. Hold Shift when walking with the keyboard to move faster. The fixed-scale diagram follows your position. The orange shapes mark accessible rooms. The wrench opens settings. Only the interface changes language.

## Run locally

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

The build in `dist/` uses relative paths. The GitHub Pages site is published from the root of the `gh-pages` branch. Source code stays on `main`.

## References

- The street trades and details draw on [民生周刊’s November 2010 account of 十八梯](https://paper.people.com.cn/mszk/html/2010-11/22/content_729344.htm?div=-1) and [重庆日报’s retrospective of photographs from the neighborhood](https://cq.cri.cn/chinanews/20171211/f6282638-3cbb-1c71-d41c-e4b3f24034c0.html).
- The illumination model applies the [NOAA solar equations](https://gml.noaa.gov/grad/solcalc/solareqns.PDF) near 29.552° N, 106.576° E. The viewer's local month, day and time are used as the clock reading in Chongqing. An adjustable 365-day calendar omits February 29.
- Seasonal conditions are simulated. [Shapingba's 1991–2020 normals](https://en.wikipedia.org/wiki/Shapingba,_Chongqing) supply nearby monthly patterns, scaled to the [Yuzhong district annual rainfall figure](https://ghzrzyj.cq.gov.cn/zz/yzq/zwgk/jczwgk/stxf/202503/P020250313355693876153.pdf). They are not a live forecast or historical weather record.
- [Three.js](https://threejs.org/) renders the district via WebGL 2 or WebGPU. Its license is in [THREE-LICENSE.txt](public/THREE-LICENSE.txt). All visual assets are SVG or procedural geometry and shader data. The walk does not download external models, fonts or textures.

## Detail and validation

The market calendar uses the [Chongqing municipal guide to fruit harvests](https://www.cq.gov.cn/zwgk/zfxxgkml/zdlyxxgk/ggwh/ly/zxdt/202503/t20250320_14425159.html) and the city's [April cherry guide](https://www.cq.gov.cn/ywdt/zwhd/bmdt/202604/t20260413_15606095_wap.html). Displays change from morning steamers to midday bowls, market produce and tied canvas after closing. The dates, opening hours and weather events are representative, not records of specific vendors.

Reference photographs of [old shopfronts and stalls](https://dp.pconline.com.cn/dphoto/list_2148959.html) and [the stair lanes](https://dp.pconline.com.cn/photo/list_2047205.html) informed the proportions and dressing. No photos are embedded in the app.

`node tests/routes-geometry.js --fine` samples the rendered district for floor support, clearances and edge protection. To check the built page, install the Playwright browser with `npx playwright install chromium`, keep `npm run preview` running and use `npm run test:browser`. Run `node tests/routes-input.js` with the development server to check short taps, multi-touch controls and interruptions at low frame rates.
