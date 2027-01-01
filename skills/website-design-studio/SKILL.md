---
name: website-design-studio
description: "Research, plan, design, redesign, implement and test distinctive responsive websites and full-stack web apps. Use for website UI/UX, new themes, typography, art direction, graphics, mobile and tablet layouts, portfolios, restaurants, cafés, jewellery, stores, sarees, fashion, travel, corporate and startup sites, vendor portals, local services, construction, equipment dealers, real estate, dashboards, 3D viewers, Three.js, WebGL, cinematic animation and scroll walkthroughs. Also use for Hinglish requests such as research karke premium website banao, mobile responsive karo and naya theme socho."
---

# Website Design Studio

Design for the decision a visitor has to make. Make one distinctive visual choice that comes from the business, then verify the important interaction on a small screen. Work in the user’s language. Preserve exact approved spellings and content.

## 1. Match the request

Read the brief, files, existing site and project rules. Identify the audience, offer, location and scripts, primary task, business constraints, required deliverable, brand assets, stack and integrations. Ask only about missing details that materially change the work. Make reversible assumptions explicit. For fictional work use clearly labelled sample content and safe local actions.

| Request | Deliver |
| --- | --- |
| Research or ideas | Sourced observations, contrasting design directions, a reasoned choice and the next test. Respect requests to stop before implementation. |
| Graphic, theme or visual design | Art direction, representative screens or artwork, real typography, reusable tokens, key states and responsive behaviour. |
| New website | Build the requested routes and working primary path with responsive styles, relevant content and verified interactions. |
| Redesign or repair | Preserve approved assets, URLs, integrations and useful behaviours. Reproduce the problem and compare matching before and after states. Limit a narrow fix to its scope. |
| Full-stack flow | Implement the data model, permission checks, API, UI states and tests required by the brief. Identify missing accounts, content or provider setup. |
| 3D or motion | Produce a working scene or requested storyboard, user controls, a static equivalent and evidence of fallbacks. |
| Review | Prioritise concrete findings by impact with steps, evidence, proposed fix and how to retest. |

## 2. Research before styling

For original sites and major redesigns, inspect the real market when permitted. Start with first-party material and compare relevant peers performing the same task. Record source, date, viewport when known, direct observation, interpretation and the design decision. Use the [research method and worked example](references/research.md). If offline, use approved material alone, label assumptions and leave real-world claims unverified.

Choose a row from the [industry patterns](references/industries.md). For a hybrid, combine the primary journey with the necessary secondary constraint. Define the main entry point, choice, proof, action, confirmation and recovery. Ask what a hurried mobile visitor needs first. Keep secondary audiences reachable without making every action equally prominent.

## 3. Make the visual idea specific

For a new identity, explore different compositions before styling one. Use the [art direction guide](references/art-direction.md). Select a direction by relevance, legibility, distinctive form, credibility, feasibility and the most constrained device. Explain one trade-off. Keep the visual idea connected across the landing page, a detail page and a consequential action.

Build semantic colour tokens, type hierarchy, spacing, grid, imagery, interactive states and motion rules. Prefer real project data, purposeful graphics and varied section rhythms. Avoid defaulting every brief to the same centred headline, gradient, card row, typeface or decorative 3D object. Make a working layout using appropriate design or code tools when requested. A description alone is insufficient for an implementation request.

## 4. Build the smallest complete journey

Start with semantic HTML, readable copy and the actual primary action. Add responsive composition, real links, navigation, forms, validation and data states. Match the project’s conventions and reuse good components. Keep content independent of rendering effects. Make every visible control useful. Remove unfinished affordances or label a safe prototype accurately.

Use [responsive and accessibility checks](references/responsive.md) for mobile, tablet, short laptop and desktop. Choose breakpoints by content. Provide pointer, touch and keyboard paths. Preserve scroll, history, URL and form state where expected. Support long names, localisation, image failure and slow networks.

Use the [application guide](references/engineering.md) for dynamic data, server permissions, commerce, search, SEO and release planning. Distinguish functional local interactions from real submissions. Use test data and service sandboxes. Avoid exposing private records or secrets. Never invent business claims, reviews, certifications, endorsements, inventory or analytics.

## 5. Add motion with a reason

Choose the lightest approach that explains the product or space. If 3D or cinematic work is requested, plan the camera, story beats and fallback before coding. Use the [motion and 3D guide](references/motion-3d.md) for Three.js, animated paths, product rotation, scroll choreography, assets and resource cleanup. Preserve native scroll, a skip path, static content and reduced-motion behaviour. Position an essential action outside the canvas.

## 6. Verify, revise and deliver

Run the project’s own build and tests. Inspect the live result at representative widths, including 320, 390, 768, 1024, 1366, 1440 and 1920 CSS px when possible. Test the real primary task and one failure path. Check keyboard navigation, browser Back, zoom, text wrapping, contrast, reduced motion, slow or failed assets, performance and permission boundaries as relevant. Fix the most consequential defect, repeat the failing test and check for regressions.

Use the [release checklist](references/review.md). When bundled, run `node scripts/viewport-audit.mjs http://127.0.0.1:4173/ ./reports` from the skill folder against a local preview. It needs Node and Playwright with Chromium, resolved from the skill or the project. Use an available browser directly if that helper is unavailable. Only claim checks actually performed.

Lead with the requested result. Include the key design decision, evidence links, what was tested, remaining limitations and how to run the work. Keep drafts local until the user requests publication.
