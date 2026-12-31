<p align="center">
  <a href="https://savina-ai.vercel.app/"><img src="./dist/assets/projects/quan-savina-website.webp" width="100%" alt="SAVINA beside the black hole in the opening scene"></a>
</p>

<p align="center">
  <a href="https://savina-ai.vercel.app/"><strong>View live site ↗</strong></a> &nbsp; · &nbsp; <a href="https://savina-ai.vercel.app/#projects"><strong>Showcase</strong></a> &nbsp; · &nbsp; <a href="https://savina-ai.vercel.app/#team"><strong>Team</strong></a> &nbsp; · &nbsp; <a href="./docs/README.vi.md"><strong>Tiếng Việt</strong></a>
</p>

**SAVINA** is a five-person AI software team in Vietnam. Explore the portfolio in English or Vietnamese. Scroll from orbit into a meeting room in Ho Chi Minh City, or [go straight to the work](https://savina-ai.vercel.app/#projects).

## From orbit to the office

<p align="center">
  <a href="https://savina-ai.vercel.app/#about"><img width="32%" src="./dist/assets/landmark.webp" alt="Landmark 81 at night"></a>
  <a href="https://savina-ai.vercel.app/#story"><img width="32%" src="./dist/assets/meeting.webp" alt="The discovery meeting"></a>
  <a href="https://savina-ai.vercel.app/#software"><img width="32%" src="./dist/assets/software.webp" alt="An interactive energy forecast"></a>
</p>

The camera follows one path in both directions. The flight slows as the cockpit comes into view and again on the approach to Earth. At the desk, move the pointer over the energy chart. A single data point lights up on the laptop, the projection beside it and the reflection on the keyboard.

- [**Camera path**](./dist/pace.js) maps scroll distance to scene time, so the camera and captions stay together.
- [**Scene preparation**](./dist/space.js) warms up the WebGL scenes one at a time. Visitors can switch to still images with **Reduce motion**.
- [**Project pages**](./dist/showcase.js) load a video player only when someone presses play.

## Project showcase

Each link opens a case study with **Problem**, **Solution**, **Tech** and **Impact**. The [team profiles](https://savina-ai.vercel.app/#team) include six additional research studies.

| Project | What it does |
| :--- | :--- |
| [**Estagent**](https://savina-ai.vercel.app/projects/estagent) | Follow a floor plan through linked room panoramas and ask a guide about the layout. |
| [**Sundew**](https://savina-ai.vercel.app/projects/sundew) | Trace a payment request back to the original exchange in a suspected scam call. |
| [**MeetMate**](https://savina-ai.vercel.app/projects/meetmate) | Separate suggestions from commitments before sending the meeting notes. |
| [**PILLARS**](https://savina-ai.vercel.app/projects/pillars) | Review wristband alerts for possible falls or freezing of gait in people with Parkinson’s. |
| [**SAVINA**](https://savina-ai.vercel.app/projects/savina) | Match food donations to household needs and dispatch perishable items first. |
| [**GreenFlow**](https://savina-ai.vercel.app/projects/greenflow) | Test a cooling schedule in a building model before changing occupied rooms. |
| [**MINUTE**](https://savina-ai.vercel.app/projects/minute) | Jump from an answer to the exact moment in a recorded lesson or meeting. |
| [**ATOMS**](https://savina-ai.vercel.app/projects/atoms) | Build a banking workflow from a screen recording and choose where a person approves it. |
| [**S.C.E.N.T.**](https://savina-ai.vercel.app/projects/scent) | Find a fragrance by describing a scent, then try the suggested bottles at a smart shelf. |
| [**Software Factory**](https://savina-ai.vercel.app/projects/software-factory) | Follow a feature request from prototype to GitHub issues, tested code and staging. |

## License and permissions

**© 2026 SAVINA and the respective contributors. All rights reserved.** Please [request written permission](mailto:quanh4722@gmail.com?subject=SAVINA%20reuse%20request) before reusing the site's original code, design or content. Include a link to the material and explain how you plan to use it.

See the [full terms](./LICENSE) and [third-party notices](./THIRD_PARTY_NOTICES.md). Libraries, fonts, map data and other third-party materials retain their own terms.

## Run locally

Use Node.js 22 or newer and pnpm.

```sh
git clone https://github.com/leazua/savina.git
cd savina
pnpm install --frozen-lockfile
pnpm build
pnpm test
pnpm start
```

Open [localhost on port 4196](http://127.0.0.1:4196/). The preview server uses Node’s built-in modules. Three.js and Inter ship with the site. External demos and slide decks need an internet connection.

## Editing the site

| To change | Start here |
| :--- | :--- |
| Page structure and navigation | [index.html](./dist/index.html) · [main.js](./dist/main.js) |
| Project copy, evidence and demos | [cases.js](./dist/cases.js) · [showcase.js](./dist/showcase.js) |
| Team profiles, awards and project cards | [people.js](./dist/people.js) · [catalog.js](./dist/catalog.js) · [gallery.js](./dist/gallery.js) |
| Flight timing and scroll feel | [pace.js](./dist/pace.js) · [journey.js](./dist/journey.js) · [scroll.js](./dist/scroll.js) |

Edit the [source files](./dist/) and rebuild to preview changes. Each push to `main` triggers a [Vercel build](./vercel.json). The [build script](./scripts/build.mjs) bundles the application and the WebGL renderer separately, copies original assets unchanged and generates 34 static pages in `public/`. English and Vietnamese case studies have distinct URLs, [sharing metadata](./scripts/seo.mjs) and [sitemap entries](https://savina-ai.vercel.app/sitemap.xml).

[Scene guide](./docs/guide.md) · [Asset credits and licenses](./docs/guide.md#scene-credits-and-licenses) · [How the team totals are counted](./docs/guide.md#how-the-team-totals-are-counted)
