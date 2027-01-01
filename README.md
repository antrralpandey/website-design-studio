# Website Design Studio

[![Website Design Studio. Plan, design and test responsive websites with AI agents.](examples/cover.png)](https://antrralpandey.github.io/website-design-studio/apply.html)

A website design skill for AI agents. Start with a real customer decision, research the business, explore visual directions and build a responsive flow you can test.

**[How to apply and copy prompts](https://antrralpandey.github.io/website-design-studio/apply.html) · [Build a brief](https://antrralpandey.github.io/website-design-studio/brief.html) · [See the test report](examples/verification.md)**

30 business patterns · 7 design guides · 13 starter briefs · 2 Three.js scenes · 1 storefront · 1 full-stack exercise

## Install

From your project folder with Node.js 22.20+ and the [Skills CLI](https://github.com/vercel-labs/skills), run

```sh
npx skills add antrralpandey/website-design-studio --skill website-design-studio
npx skills list
```

Using chat or a phone? Attach [the complete Markdown guide](website-design-studio.md) and paste the prompt below. For manual setup, see [APPLY.md](APPLY.md). You can also inspect the [modular skill](skills/website-design-studio/SKILL.md).

```text
Use Website Design Studio to build a mobile-first saree storefront.
Research comparable shops and cite your sources. Compare three layouts.
Show the drape, fabric and blouse details. Recalculate the bag total
when the finish changes. Test a sold-out item and recovery. Show me
the working result on phone and desktop. Keep this project local.
```

## Project outputs

These screenshots were taken in Chromium from the projects in this repository. Each example uses fictional data. Click a preview to open the interactive demo or inspect the local server example.

| [Anjali · Saree store](https://antrralpandey.github.io/website-design-studio/textile.html) | [Mira · Three.js product viewer](https://antrralpandey.github.io/website-design-studio/index.html) |
| --- | --- |
| [![Saree with the hem finish selected](docs/proof/anjali.jpg)](https://antrralpandey.github.io/website-design-studio/textile.html) | [![Interactive lamp with the Moss finish selected](docs/proof/mira.jpg)](https://antrralpandey.github.io/website-design-studio/index.html) |
| Add the ₹350 finish to a ₹8,400 sample. [See the ₹8,750 mobile bag](docs/proof/bag.jpg). | Switch from the whole lamp to the [lit diffuser](docs/proof/diffuser.jpg). |
| **[Court House · Scroll walkthrough](https://antrralpandey.github.io/website-design-studio/courtyard.html)** | **[Tile desk · Node and SQLite](examples/quote)** |
| [![Entrance of a fictional courtyard house](docs/proof/courtyard.jpg)](https://antrralpandey.github.io/website-design-studio/courtyard.html) | [![One request ID on replay](docs/proof/quote.jpg)](examples/quote) |
| Move through four camera stops. [See the last view](docs/proof/hills.jpg). | Replay a request without a duplicate. [Inspect the test](tests/quote.test.mjs). |

[Create a brief for 30 types of business](https://antrralpandey.github.io/website-design-studio/brief.html). Choose the audience, action, visual constraints and motion. The builder prepares your prompt locally. Your agent does the research and implementation.

## How the workflow changes by business

| Brief | Decision the visitor needs to make | Example check |
| --- | --- | --- |
| Saree or fashion showroom | Does this exact piece suit the occasion and fit? | Return to the same filters, change language and handle the last piece being sold. |
| Restaurant or café | Can I visit or collect my order today? | Verify branch exceptions, pickup cutoffs and unavailable slots. |
| Jewellery | How large is the setting and which finish am I viewing? | Compare stills against the 3D selection and open the size guide without a GPU. |
| Equipment dealer or contractor | Which machine or capability matches the job? | Compare units and attachments. Preserve both selections in the quote flow. |
| Property, interiors or travel | How do these spaces or destinations connect? | Follow a text itinerary or floor plan when camera motion is disabled. |
| SaaS or vendor portal | Which record needs attention and what may I change? | Check ownership, retries and competing edits. |
| Portfolio, startup or local service | Can I trust this work and take the next step? | Reach a credited project, working trial or relevant local contact on a phone. |

The [worked research example](skills/website-design-studio/references/research.md) compares public equipment catalogues. The [art direction guide](skills/website-design-studio/references/art-direction.md) explores typography, colours, image crops and eight design directions. The [layout](skills/website-design-studio/references/responsive.md), [engineering](skills/website-design-studio/references/engineering.md), [motion](skills/website-design-studio/references/motion-3d.md) and [review](skills/website-design-studio/references/review.md) guides carry the design through implementation.

## Run the examples locally

Open the HTML files from the extracted project or run the preview server below.

### Anjali · Saree boutique

Open `docs/textile.html`. Choose a finish, view the local bag and use the simulated sold-out control. The original AI-generated textile illustration and its detail crops depict a fictional item. No sale or payment takes place.

### Mira 01 · Product inspection

Open `docs/index.html`. Change between Poppy, Moss and Chalk, then choose **Explore in 3D**. Inspect the shade, turn the light off, rotate the lamp or jump to the dial. Escape closes the viewer. [Source geometry](src/scene.js) and [controls](docs/tour.js) show the rendering and interaction logic.

### Court House · Cinematic walkthrough

![Shaded canopy looking into the courtyard, with a circular view of the landscape](docs/media/court-0.webp)

Open `docs/courtyard.html` and choose **Start 3D walk**. On a roomy screen, scroll through the entry, court, pool and hills. Compare the four views with the numbered plan. The [camera route](src/rail.js) follows separate position and look-target curves through the [courtyard model](src/courtyard.js).

Both scenes are fictional studies. Geometry, lights, shadows, camera controls and stills are included locally. The large renderer loads only on request. Small screens and reduced-motion preferences use explicit views. Without WebGL 2, use the stills. Browsers that restrict sibling files on disk can use the local preview server.

### Tile desk · Full-stack exercise

With Node 24 or newer run `npm run quote` and open [the local sample form](http://127.0.0.1:4174/). Choose Chalk and try 8 tiles, then 18. Replay the accepted request to see the same ID. Change the quantity to 24 to create a new record.

The [sample form](examples/quote/index.html) sends data to a [local HTTP service](examples/quote/server.mjs) with server-side pack validation, a unique submission key and SQLite. It uses a fixed demo buyer and an in-memory database. Stopping the process clears the records. There is no external submission, account system, payment or production persistence.

## Develop and test

The five pages in `docs/` have prebuilt scripts, local fonts, model stills and no API keys. To work on the source, use Node 24 with npm. The static server and core tests also work without installing dependencies on Node 20 or newer.

```sh
npm test
npm run preview
```

Open [the local lamp](http://127.0.0.1:4173/), [courtyard](http://127.0.0.1:4173/courtyard.html), [brief builder](http://127.0.0.1:4173/brief.html), [store](http://127.0.0.1:4173/textile.html) or [setup guide](http://127.0.0.1:4173/apply.html). Use a second terminal for additional checks.

```sh
npm ci
npm run build
npm test
npm run test:rail
npm run test:quote
npx playwright install chromium
npm run test:browser
```

- `npm run build` regenerates the standalone guide, industry data, font notices and viewer from source. Edit the modular Markdown and files in `src/` first.
- `npm run capture` recreates the eight example screenshots in `docs/proof/` on Node 24 using Playwright with WebGL 2.
- `npm run render` regenerates the WebP stills and repository cover from the models in a WebGL 2 browser. Use this after changing geometry or camera positions.
- `npm run test:browser` starts temporary local servers, exercises the interactions and writes screenshots plus JSON to `reports/`. Live scene tests require a WebGL 2 capable Chromium. The quote tests run in this command on Node 24 or newer.
- `npm run audit -- http://127.0.0.1:4173/ ./reports` checks one local site at 11 viewport sizes. For your own project use its local preview URL. Use fictional test data because reports can capture visible content. The script visits the provided loopback page without submitting forms.

Viewport checks span 320 × 568 to 2560 × 1440 CSS pixels and include landscape phones, tablets and short laptops. Inspect visual results as well as warnings. Check real devices, keyboard and screen-reader use, browser differences and field performance for the actual website.

## Repository notes

The [release checks](examples/verification.md) describe the example test scope. [Contributions](CONTRIBUTING.md) are easiest to review with a small reproducible brief. The [cover](examples/cover.png) can also be used as a repository preview.

Created by [Antrral Pandey](https://github.com/antrralpandey). See also [Logo Design Studio](https://github.com/antrralpandey/logo-design-studio).

Three.js and the bundled fonts retain their own [licence notices](notices). No separate distribution licence has been assigned to the original project. The fictional studies have no affiliation with the businesses used for research.
