# Motion, 3D product views and cinematic walkthroughs

## Choose the right medium

| Visitor question | First approach | Optional enhancement | Fallback |
| --- | --- | --- | --- |
| Did my choice register? | Visible selected state and text | Short transition of a highlight | Immediate state, no movement |
| How does it look from another side? | Labelled gallery | Real geometry in a Three.js or model-viewer turntable | Front, side, back and detail stills |
| How do the parts fit? | Annotated diagram | Separate known parts along credible axes, with user-controlled steps | Exploded still and parts list |
| How do the rooms connect? | Plan and numbered room photos | Authored camera rail, panoramic nodes or first-person navigation | Clickable plan and ordered text tour |
| What is the story? | Semantic chapters, photos and text | Scroll-synced camera, film clips or a small frame sequence | Key frames and transcript |
| Can I compare finishes? | Named colour swatches and matched product photos | Material change under fixed lighting and framing | Same view per finish, clear text selection |

Use depth only if it explains scale, shape, material, process or geography. A 360° panorama rotates around a capture point. It cannot reveal an unseen room. A frame sequence has a fixed camera path. Call a flat projection or image sequence what it is. Preserve a real 3D model when visitors need free inspection.

## Direct a sequence

Write shot, action, camera path, target, duration or scroll range, caption, transition and static equivalent before implementation. Make the first frame useful while assets load. Give the visitor a visible skip and a way to revisit any chapter. Use natural document scroll. Never take over the wheel, keyboard navigation or browser Back gesture.

**Example for an architecture studio** — Author a model in measured units, mark a walkable route and approve these camera positions against its floor plan.

| Progress | Shot and camera | Content and alternative |
| --- | --- | --- |
| 0–0.22 | Wide arrival at eye level. Keep verticals stable and the entry legible. | Project name, main entrance still, location and jump to plan. |
| 0.22–0.55 | Dolly through verified door clearance. Turn the look target toward the courtyard before turning the camera. | Caption the material change. Offer the threshold image. |
| 0.55–0.84 | Let the camera settle on the shaded courtyard and change the framing gently. | Use a labelled plan and dimensions alongside the matching still. |
| 0.84–1 | Hold a detail without passing through a wall. Release the sticky section before the enquiry. | Keep specifications, next project and enquiry in ordinary document flow. |

For a product, substitute silhouette, construction, detail and configured view. Favour a stable horizon and deliberate pauses. Avoid excessive parallax, unmotivated zooms, fake perspective bends and abrupt cuts through geometry. Check the first, last and every transition frame in both scroll directions.

## Implement scroll without trapping the page

- Keep real article sections in the correct reading order. Put one sticky stage beside them on roomy screens. Use an unpinned gallery or compact sticky region on short screens. Avoid nested scrolling, wheel cancellation and forced full-screen snapping.
- Map section position to clamped progress. A starting point for a sticky stage is `clamp((stickyTop - sectionRect.top) / max(1, sectionHeight - stageHeight), 0, 1)`. Adjust for the actual end boundary. Recompute on layout, font or image changes, resize, rotation and restored scroll. Use a passive listener to schedule one frame, then read layout before writing transforms.
- Use CSS transitions for local feedback. Prefer a native scroll timeline when supported or a small frame scheduler for a single scene. For more complex coordination, use one source of truth, for example [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/). Refresh after layout stabilises, scope triggers to the component and revert on teardown. Avoid combining multiple smoothing loops.
- For a camera route, build separate position and target curves with [Three.js curve sampling](https://threejs.org/docs/pages/Curve.html). Use `getPointAt(t)` to sample by path length, clamp both ends and precompute positions when useful. Check clearances along the fitted curve, including between control points. Keep camera and look target distinct. Use a constant up vector for walking. Prevent roll and extreme field-of-view changes. Blend quaternions for authored orientations.
- For free exploration, provide orbit or walk as a separate opt-in mode. Suspend the scroll driver while the user controls the camera. Constrain distance, pitch and walls against the model. Provide named viewpoints, keyboard alternatives, reset and exit. Resume from a known chapter with no jump.
- For video, provide a poster, native controls, captions or a transcript and a clear play action. Keep audio off until requested. Avoid downloading hundreds of unbounded frames. Prefetch a short window near the active frame, cap decoded memory and cancel obsolete requests. Provide an informative first and last frame on slow links.

## Construct the scene

1. **Assets.** Prefer client-approved glTF or GLB for real items. Preserve scale, orientation, origin, pivots, normals, UVs, material names and animation clips. Keep a source model. Centre a product, set a ground plane and check its silhouette. For a fictional study, clean procedural meshes are valid. Never infer real dimensions from a render.
2. **Budget.** Measure geometry, draw calls, texture memory, shader time and compressed transfer on a representative device. Start simple. Reduce material switches, instance repeats and bake static shadows where useful. Build smaller textures and LODs. Consider Meshopt, Draco or KTX2 only with matched decoders, measured benefit and a tested failure path. Large textures can be expensive even when the download is small.
3. **Loading.** Keep a dimensioned poster and semantic content in the HTML. Load on explicit request or near view when appropriate. Check WebGL 2 for the current [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html). Catch runtime, network, decode, unsupported device, context loss and missing model errors. Use a timeout, retry and stills. Do not block the main action with a loader or fake percentages.
4. **Renderer.** Use one compatible version of core and addons. For imported models use [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html). With React Three Fiber let its lifecycle own the canvas and prefer demand rendering when static. Avoid running a second renderer inside it. Resize from the container with ResizeObserver, update the [camera aspect and projection](https://threejs.org/docs/pages/PerspectiveCamera.html), cap DPR for the device and keep the canvas CSS size stable.
5. **Light and material.** Use a restrained environment reflection, soft key, controlled fill and grounding shadows. Preserve sRGB for colour textures, linear data for normal and roughness maps, and one intended output conversion. Check neutral grey and reference colours. Jewellery needs legible prongs and stable reflections. Textiles need a measured weave scale. Heavy equipment needs readable contours and labelled attachments.
6. **Interaction.** Offer explicit front, side, detail, pan or rotate controls as appropriate. Pair [orbit controls](https://threejs.org/docs/pages/OrbitControls.html) or pointer drag with labelled buttons and a reset. Avoid trapping touch scroll and browser pinch zoom. Keep captions, choices, facts and pricing outside the canvas. Distinguish demo finish changes from actual availability.
7. **Lifecycle.** Render on demand. Suspend work when hidden or outside the viewport. Respect data saving and [reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) at start and on changes. In reduced mode replace camera travel and scroll pinning with stills or direct explicit cuts. Allow pausing long automatic movement. Clean up RAFs, observers, controls, event handlers, animation mixers, render targets, PMREM, geometries, textures and materials at unmount. Dispose only owned resources and handle late async completions.

## Test the difficult cases

Open the site with scripts disabled, WebGL missing, blocked assets, reduced motion, high DPR and slow CPU. Navigate with Tab, Enter and Escape. Test the skip path, click-only controls, dragging near page edges, resizing mid-animation, backgrounding the tab, Back navigation and entering the same route repeatedly. Confirm captions and calls to action survive every failure. Log measured frame intervals and memory behaviour if tools allow. Never claim a particular frame rate from visual impression.
