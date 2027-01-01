# Example verification

Run on 1 January 2027 with Node 24.24 and headless Chromium 143.0.7499.0 using software WebGL 2. These results apply to the included examples.

[Open the apply page](https://antrralpandey.github.io/website-design-studio/apply.html) · [Raw viewport results](viewport-results.json) · [Browser tests](../tests/browser.mjs) · [Screenshot script](../tools/capture.mjs)

## Installation and examples

The [Skills CLI](https://github.com/vercel-labs/skills) 1.13.1 discovered one skill from the local source tree. In an isolated project, the command below installed it for Codex. The client listed `website-design-studio`. Its installed directory matched the source, including all seven references, the interface metadata and audit script. This checks local installation and discovery. It does not evaluate response quality across agent models.

```sh
npx skills add ./website-design-studio --skill website-design-studio -a codex
npx skills list
```

Here `./website-design-studio` means a local checkout next to your working files. For the GitHub command see [APPLY.md](../APPLY.md).

| Browser result | How to reproduce |
| --- | --- |
| [Prompt builder](../docs/proof/builder.jpg) | Select Saree and handloom shop, set the brand to Anjali, choose Hinglish and inspect the brief. |
| [Storefront](../docs/proof/anjali.jpg) and [mobile bag](../docs/proof/bag.jpg) | Choose Fall & pico, add the product, then verify the ₹8,750 total. |
| [3D product](../docs/proof/mira.jpg) and [light view](../docs/proof/diffuser.jpg) | Choose Moss and enable 3D, then use the Light view. |
| [Entry](../docs/proof/courtyard.jpg) and [hills](../docs/proof/hills.jpg) | Start the walkthrough and scroll to the fourth chapter. |
| [Replayed quote](../docs/proof/quote.jpg) | Choose Chalk and save 18 units twice in a fresh local server. Check that the request ID is unchanged. |

All eight captures show the actual browser UI. The saree illustration is AI-generated. The lamp and house use original Three.js geometry. Product, architectural and supplier data are fictional.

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
| Store | Selected border detail, changed the hem and total, edited the bag, simulated loss of stock, restored stock and removed an item. |
| Brief builder | Each of 30 choices inserted the corresponding research prompt and customer journey. Verified reset, text download and manual-selection fallback. A simulated clipboard tested the success message. |
| Lamp | Verified the renderer was deferred, finish change, keyboard entry, viewpoint changes, lighting state, rotation inputs, reset, forward and reverse scroll, Escape and reopening. Tested a blocked script, unavailable WebGL, a dispatched context-loss event and a no-script path. |
| Courtyard | Verified still selection, live camera changes, scroll in both directions, the plan link, a manual mobile view, reduced motion and recovery after a blocked script. |
| Camera route | Sampled 1,001 positions and tested them against simplified obstacle footprints, eye height and the plan markers. This checks the fictional model only. |
| Tile desk | The form recovered from a wrong pack multiple. Replaying the accepted quantity returned the stored ID. Changing the quantity created a new request. The API test also covered simultaneous submissions, invalid fields and conflicts. |

## Interaction run log

The first run flagged an inline repository download link on the setup page. It was changed to a separate button-sized link. A follow-up audit of all 11 setup-page viewports returned zero small targets. The JSON contains the final results.

```text
Chromium 143.0.7499.0
PASS brief across all industries, form, clipboard fallback, download and reset
PASS brief copy and internal navigation
PASS no scripting, dimensions and stills
PASS failed bundle and retry
PASS WebGL disabled, poster and finish selection remain available
PASS desktop WebGL, lazy loading, controls, scroll both ways, exit and re-entry
PASS small touch screen, manual camera and context loss
PASS courtyard stills, manual jump, scroll, Escape and plan
PASS courtyard reduced motion, touch controls and failed bundle
PASS saree mobile gallery, finish, edit, stock and removal
PASS apply page examples, install and project prompts, download
PASS manual prompt selection if clipboard permission is unavailable
PASS local quote, validation, replay and changed quantity
PASS quote 11 viewports
PASS lamp 11 viewports
PASS brief 11 viewports
PASS courtyard 11 viewports
PASS textile 11 viewports
Review apply 390 [ 'a ' ]
Review apply 430 [ 'a ' ]
Review apply 844 [ 'a ' ]
Review apply 768 [ 'a ' ]
Review apply 1024 [ 'a ' ]
Review apply 1280 [ 'a ' ]
Review apply 1366 [ 'a ' ]
Review apply 1440 [ 'a ' ]
PASS apply 11 viewports
```

## Limits

This is a local smoke test. Physical phones, hardware GPU performance, Safari, Firefox, assistive technology, real-world Web Vitals and live third-party integrations were outside this run. A browser test cannot establish that a real business has accurate data, a complete production service, search visibility or accessibility conformance.
