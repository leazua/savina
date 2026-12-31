# Third-party notices

The [SAVINA copyright notice](./LICENSE) covers the team's original work. The following components retain their own terms.

## Code and fonts

| Component | Files in this repository | Terms |
| --- | --- | --- |
| Three.js r160 | [three.module.min.js](./dist/vendor/three.module.min.js) | [MIT](./dist/vendor/three.license.txt) · © 2010–2023 three.js authors |
| Inter | [Latin](./dist/assets/inter.woff2) and [Vietnamese](./dist/assets/inter-vn.woff2) font files | [SIL Open Font License 1.1](./dist/assets/inter-license.txt) · © 2016 The Inter Project Authors |

The [build script](./scripts/build.mjs) uses [esbuild-wasm](https://www.npmjs.com/package/esbuild-wasm) under the [MIT license](https://github.com/evanw/esbuild/blob/v0.25.12/LICENSE.md). The bundler runs during the build and is excluded from the website assets.

## Map and globe

- **Ho Chi Minh City.** The [transformed geographic data](./dist/saigon.js) for streets, riverbanks, parks and building footprints is © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The [data file](https://raw.githubusercontent.com/leazua/savina/main/dist/saigon.js) contains coordinates in metres relative to 10.79510° N, 106.72183° E.
- **Land and night lights.** The [global](./dist/assets/earth-atlas.webp) and [regional](./dist/assets/earth-vietnam.webp) textures combine [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) public-domain map data with [NASA Earth Observatory's 2016 Black Marble imagery](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/). Joshua Stevens created the night imagery using Suomi NPP VIIRS data from Miguel Román at NASA Goddard Space Flight Center.
- **Clouds.** The [cloud texture](./dist/assets/earth-clouds.webp) uses Reto Stöckli's cloud layer from [NASA Earth Observatory's Blue Marble](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/). See [NASA's media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/) for reuse of NASA imagery.

## Office character

The seated figure in [worker.js](./dist/worker.js) adapts `Male.fbx` from [Low Poly Character Template](https://www.cgtrader.com/free-3d-models/character/human-anatomy/low-poly-character-template-free-3d-asset) by **fadilzzakfanzz**. The listing specifies CGTrader's [Royalty Free License (no AI)](https://www.cgtrader.com/pages/terms-and-conditions). The adapted figure is integrated into the scene. The original FBX and Blender files are excluded. Obtain the model from the creator for separate use.

## Portfolio materials and trademarks

Photographs, certificates, research figures, screenshots, videos and slide decks may have different rights holders. Contact the relevant creator or publisher before reusing them. The [team profiles and project records](./dist/catalog.js) identify contributors, and the [case studies](./dist/cases.js) link to project sources. Each linked repository has its own terms.

The [organization logos](./dist/assets/logos/) identify educational and professional affiliations. Names, logos and trademarks belong to their respective owners. Their appearance here does not imply endorsement.
