# Example verification

Run on 2 January 2027 with Node 24.24 and headless Chromium 143.0.7499.0 using software WebGL 2. These results apply to the included examples.

[Open the apply page](https://antrralpandey.github.io/website-design-studio/apply.html) · [Raw viewport results](viewport-results.json) · [Browser tests](../tests/browser.mjs) · [Screenshot script](../tools/capture.mjs)

## Installation and examples

The original installation check used version 1.13.1 of the [Skills CLI](https://github.com/vercel-labs/skills). It discovered one skill from the local source tree. In an isolated project, the command below installed it for Codex. The client listed `website-design-studio`. Its installed directory matched the source, including all seven references, the interface metadata and audit script. This checks local installation and discovery. It does not evaluate response quality across agent models.

```sh
npx skills add ./website-design-studio --skill website-design-studio -a codex
npx skills list
```

Here `./website-design-studio` means a local checkout next to your working files. For the GitHub command see [APPLY.md](../APPLY.md).

| Browser result | How to reproduce |
| --- | --- |
| [Prompt builder](../docs/proof/builder.jpg) | Select Saree and handloom shop, set the brand to Anjali, choose Hinglish and inspect the brief. |
| [Storefront](../docs/proof/anjali.jpg) and [mobile bag](../docs/proof/bag.jpg) | Choose Fall & pico, add the product, then verify the ₹8,750 total. |
| [3D silk](../docs/proof/silk.jpg) | Select Fall & pico, then 3D silk. Switch Daylight to Golden hour. |
| [Pool reflection](../docs/proof/pool.jpg) | Scroll to Water & light with the 24 mm lens selected. |
| [3D product](../docs/proof/mira.jpg) and [light view](../docs/proof/diffuser.jpg) | Choose Moss and enable 3D, then use the Light view. |
| [Entry](../docs/proof/courtyard.jpg) and [hills](../docs/proof/hills.jpg) | Start the walkthrough and scroll to the fourth chapter. |
| [Replayed quote](../docs/proof/quote.jpg) | Choose Chalk and save 18 units twice in a fresh local server. Check that the request ID is unchanged. |

All ten captures show the browser UI. The Poppy and entry portraits, saree stills and material maps are AI-generated. Lamp, courtyard and pallu use original Three.js geometry. The 3D silk is a pleated sample, and the pool uses a planar reflection with a static ripple pattern. Product, architectural and supplier data are fictional.

When WebGL 2 is unavailable, the viewers select from 58 pre-rendered views of the same models. The lamp has 36 frames, the courtyard has 12 and the silk has 10. With WebGL disabled, the browser tests exercised the lamp switch, the courtyard lens selector and the silk lighting control. Run [the frame script](../tools/frames.mjs) with `node tools/frames.mjs` after building the viewer to regenerate these images.

## Layout matrix

The six pages were checked in 11 CSS viewports each. The audit used reduced motion, device scale factor 1 and simulated touch for widths up to 1024 px.

| Group | Width × height |
| --- | --- |
| Phones | 320 × 568, 390 × 844, 430 × 932, 844 × 390 |
| Tablets | 768 × 1024, 1024 × 768 |
| Laptops | 1280 × 720, 1366 × 768 |
| Desktops | 1440 × 900, 1920 × 1080, 2560 × 1440 |

All 66 page and viewport combinations reported zero horizontal page overflow, page exceptions, missing image alt attributes or broken-image flags. The simple control-size and labelling checks flagged no candidates. The script in [viewport-audit.mjs](../skills/website-design-studio/scripts/viewport-audit.mjs) documents the exact checks. Full-page screenshots are generated locally during a run.

## Interaction checks

| Example | Observed in this run |
| --- | --- |
| Setup guide | Switched screenshots, opened the matching demo, checked the single-file download against the source, copied every prompt with a simulated clipboard and tested the manual-selection fallback. |
| Store | Checked the still magnifier, drape, pallu angle, golden hour switch, zoom, renderer loss and missing-script fallback. Selected border detail, changed the hem and total, edited the bag, simulated loss of stock, restored stock and removed an item. |
| Brief builder | Each of 30 choices inserted the corresponding research prompt and customer journey. Verified reset, text download and manual-selection fallback. A simulated clipboard tested the success message. |
| Lamp | Verified the renderer was deferred, finish change, 68 mm to 97 mm zoom and back, keyboard entry, viewpoint changes, lighting state, rotation inputs, reset, forward and reverse scroll, Escape and reopening. Tested a blocked script, unavailable WebGL, a dispatched context-loss event and a no-script path. |
| Courtyard | Verified still selection, live camera changes, 35 and 50 mm lens selection, reset to 24 mm, scroll in both directions, the plan link, a manual mobile view, reduced motion and recovery after a blocked script. |
| Camera route | Sampled 1,001 positions and tested them against simplified obstacle footprints, eye height and the plan markers. This checks the fictional model only. |
| Tile desk | The form recovered from a wrong pack multiple. Replaying the accepted quantity returned the stored ID. Changing the quantity created a new request. The API test also covered simultaneous submissions, invalid fields and conflicts. |

## Interaction run log

The following interaction and layout checks ran in a local preview.

```text
Chromium 143.0.7499.0
PASS brief across all industries, form, clipboard fallback, download and reset
PASS brief copy and internal navigation
PASS no scripting, dimensions and stills
PASS failed bundle and retry
PASS WebGL disabled, angle and light frames for all three demos
PASS desktop WebGL, lazy loading, controls, scroll both ways, exit and re-entry
PASS small touch screen, manual camera and context loss
PASS courtyard stills, manual jump, scroll, Escape and plan
PASS courtyard reduced motion, touch controls and failed bundle
PASS silk orbit, light change, zoom, stills and WebGL loss
PASS silk without script bundle keeps the gallery and bag
PASS saree mobile gallery, finish, edit, stock and removal
PASS apply page examples, install and project prompts, download
PASS manual prompt selection if clipboard permission is unavailable
PASS local quote, validation, replay and changed quantity
PASS quote 11 viewports
PASS lamp 11 viewports
PASS brief 11 viewports
PASS courtyard 11 viewports
PASS textile 11 viewports
PASS apply 11 viewports
```

## Limits

This is a local smoke test. Physical phones, hardware GPU performance, Safari, Firefox, assistive technology, real-world Web Vitals and live third-party integrations were outside this run. A browser test cannot establish that a real business has accurate data, a complete production service, search visibility or accessibility conformance.
