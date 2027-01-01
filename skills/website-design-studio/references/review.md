# Release checks and handoff

## Run a review that can fail

Save the starting state of an existing project. Run the native lint, type, build and test commands from its manifest. Launch locally, then check a first-load page, a deep link and the primary task at phone, tablet, laptop and desktop sizes. Inspect screenshots, console and request failures. For each issue, capture route, viewport, action, observed result, intended result, change and retest.

| Pass | Exercise | Required evidence |
| --- | --- | --- |
| Utility | Explain the offer and locate the next action on a short screen. Complete it in a safe environment. | Actual visible next state. Label demo-only transitions. |
| Differentiation | Hide the logo, freeze motion and compare with the nearest peer. | Name a business-specific composition choice and the generic pattern removed. |
| Layout | Try minimum width, tablet portrait and landscape, short laptop, wide monitor, long text, zoom, orientation and primary locales. | No unintended horizontal scroll, overlap or orphaned controls. Inspect first fold, content and footer. |
| Navigation | Move through nested pages, direct refresh, Back, filters, deep anchors, drawer and close. | URL and state restored. Focus returns appropriately. Keyboard-only path works. |
| Data | Exercise invalid, empty, stale, slow, failed, duplicate and successful actions with fixtures. | No silent data loss, misleading success, double side effects or cross-account exposure. |
| Accessibility | Check labels, reading order, focus, visible errors, contrast, captions, reduced motion, drag alternatives and assistive technology where possible. | Record actual test method. Automated findings are a starting point. |
| Assets | Disable one image, break a GLB URL, disable WebGL or scripting and revisit a heavy route. | The product, task and static alternative remain understandable. |
| Performance | Measure critical transfers, CPU and layout shifts on an initial and repeat visit. | Distinguish measured lab findings, real-user metrics and estimates. |
| Handoff | Review source, secrets, environment sample, dependency notices, analytics consent, routes and build output. | A fresh project copy runs with the documented commands. List remaining dependencies and risks. |

## When using browser automation

Use a local development or authorised test URL. Exercise one aspect at a time. Start with clean browser contexts and stable data. Capture an element’s state before and after a real action. Avoid arbitrary sleeps. Wait for an accessible state or a completed image request with a bound. Preserve failing examples for regression tests. The [Playwright emulation guide](https://playwright.dev/docs/emulation) distinguishes configurable viewports, input, locale and other settings. Also test real devices when available.

## What to hand over

For a build, provide the runnable artifact, how to open it, the pivotal decision, source links, tested sizes and tasks, and specific limitations. Include editable sources, asset credits, integration requirements and a reproducible check. Keep the answer short. For an audit, group findings by task impact and give a testable fix. For a request limited to a prompt, visual direction or wireframe, stop there.

Use **verified**, **failed**, **not run** and **requires integration** consistently. Block a readiness claim for a missing core flow, false business data, broken keyboard path, lost selections, hidden essential action or a failed build. Avoid arbitrary quality scores and guaranteed conversion, speed or search ranking.
