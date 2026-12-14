# ARYA · The Living Canvas
## V3.0 release candidate 1 · 13 December 2026

**Ready for visual approval. Public release remains blocked.** The local standalone edition runs in Chrome. The Next.js build still needs an environment with npm access. The phone number discrepancy needs an owner decision. Nothing was deployed.

## Technical audit

| Finding | Correction and evidence |
|---|---|
| Cursor and opening frames ran gallery layout, scroll tracking and artwork updates even with a stationary document. | Separate lighting frames from dirty scroll and layout frames. In 30 simulated pointer frames, room rectangle reads fell from 420 to 0. The Aurora moved and the Hero heading shifted 0 px in both runs. |
| Visible rooms were measured twice per scroll update. Publishing and Farmlicious continued writing unchanged endpoint states. | Measure each room once in the visibility loop. Cache progress and invalidate on resize. Forward and reverse gallery checks passed. |
| The piano rejected the first real pointer sample when Chrome reported zero movement. | Track pointer coordinates and retain the scroll and viewport guard. The first test failed. The corrected interaction passed at four sizes. A separate wheel test confirmed spring release. |
| An interrupted AK return could leave About disarmed. A viewport change could leave a destination based on stale offsets. | Rearm after return cancellation and cancel an active flight on resize. Wheel interruption and competing navigation were exercised. Exact browser address-bar behavior needs physical testing. |
| Next.js alone loaded a second scroll animation for the poster heading. | Removed that GSAP import and dependency. The shared reveal and gallery motion remain. This aligns the Next.js source with the approved standalone edition. Production parity is unverified. |
| Preview generation populated public/index.html, duplicating a production entry point. Metadata could resolve to localhost. | Generate the review page in preview/. Supply canonical, Open Graph and Twitter image metadata only with SITE_URL. Added standalone description and embedded AK icon. |
| Index could open before the first active marker was written. | Provide a first-link focus fallback, expanded state and an explicit accessible close name. Preserve native dialog focus return and chapter focus. |
| Standalone rendering retained linked shader handles and used the startup width for the DPR ceiling. | Mark linked shader objects for deletion, skip zero-height drawing and choose the 1.2 or 1.6 DPR cap from current width. Context loss, restoration and no-WebGL fallback passed in Chrome. |

The Aurora is procedural. It uses a parameterized mesh and shader lighting without image textures. The mesh, material, shader math, lighting, gradients and camera poses were preserved. No new runtime dependencies, analytics, external art or compression passes were added. Portrait loading is eager to prepare the first About entry. Other artwork keeps asynchronous decoding and lazy loading. Original heading outlines and accessible text remain intact.

## Optimization measurements

Local Chrome 158.0.8127.108, Windows, 1280 × 800, ANGLE reporting NVIDIA RTX 3050 Laptop GPU, D3D11. One file-based lab run per version using scripts/measure.cjs before and after scheduling changes. The later piano first-event correction and unused asset pruning were outside this sample. Raw samples are in docs/before.json and docs/lab.json.

| Metric | V2.9.2 | V3 candidate |
|---|---:|---:|
| Largest Contentful Paint | 2,376 ms | 2,272 ms |
| Cumulative Layout Shift | 0.000129 | 0.000129 |
| Longest sampled Index event | 40 ms | 40 ms |
| Hero mean frame rate | 80.0 FPS | 77.1 FPS |
| Hero p95 frame interval | 34.7 ms | 34.8 ms |
| Publishing mean frame rate | 123.5 FPS | 125.2 FPS |
| Publishing p95 frame interval | 7.1 ms | 7.0 ms |
| Public directory | 10,052,481 bytes | 9,318,381 bytes |

The load and layout samples met the requested numerical thresholds locally. The small timing differences do not demonstrate a reliable speedup. Hero p95 exceeded a 16.7 ms frame budget. Individual input durations cannot establish field INP. Network transfer, production bundle size, sustained memory use and physical-device performance remain unmeasured. Public directory size includes the PDF and is distinct from initial transfer. The standalone embeds the artwork for offline use.

## Preservation and QA

- Checked the V2.9.2 ZIP integrity and compared its source and generated page with the working files before editing. SHA-256 of the checkpoint is AD2EF27E5A311046C409E19C1C6C8C2203E9A7893B0885F66E7AC36C52BDBF4D.
- Chrome comparisons at 1440 × 900 and 390 × 844 covered all 13 chapter entries. All 26 rounded heading and artwork box comparisons matched. The largest share of RGB channels differing by more than three levels was 0.2141% on desktop Promotional Posters. This sampled comparison does not guarantee every animation frame is identical. See docs/regression.json.
- Reviewed captures of the Hero, About, branding, Farmlicious and narrow-screen Contact. No intentional creative changes. The white Hero, single diagonal About pass, piano, typography, editorial layouts, restored images, project order and Contact composition are retained.
- Chrome browser tests covered widths from 320 to 1920 px across different suites, with touch emulation, portrait tablet and a resize to 844 × 390. No physical devices were used.
- Direct header links, all Index chapters at desktop and mobile widths, forward and reverse active labels, keyboard navigation, Escape focus return, Scroll to Explore, chapter arrows, AK return and reduced-motion Back to Top passed. Competing navigation and wheel interruption passed.
- About timing, reset, touch suppression, portrait tilt and piano passed at 1440, 1024, 768 and 390 px. Five settled project headings retained their page positions in a separate scroll check. Merchandising held at 255.08 px on desktop and 79.75 px on mobile across three sampled runway points.
- Both publishing stacks passed forward, reverse and End-key tests on desktop and mobile. BakBak, Farmlicious, artwork click restrictions, poster controls and film paging passed. All 43 images decoded at both comparison widths. No missing alt text, broken internal anchors, horizontal document overflow, console errors or failed requests were recorded in those comparison runs.
- Contact checks passed at six widths including simulated WebGL unavailability. Confirmed mailto, tel and Instagram href values, safe external link attributes, copy actions with intercepted clipboard writes and fallback behavior. No calls, messages or outbound visits were initiated.
- All 46 master hashes and recorded restored and display-copy hashes matched. Noodle Party retains the approved 908 × 1370 display copy. Its 454 × 685 source limits fine detail. Further detail requires an original higher-resolution export.
- Node preview generation and browser script execution passed. Registry DNS returned ENOTFOUND. Offline install failed on uncached @fontsource/poppins. TypeScript, ESLint and Next.js commands could not start. No successful framework compile, formal contrast audit, assistive technology test or cross-engine run is claimed.

## Consolidation

The clean source archive is the active candidate. The original workspace, approved ZIP, legacy checkpoints and earlier conversation attachments remain recoverable outside it. No unrelated files were removed. The candidate excludes old releases, temporary patch scripts, historical screenshots and reports, experimental tests, caches and obsolete asset-generation utilities. Updated tests target V3.0 instead of V2.9.1. Tests regenerate their captures under docs/screens.

Removed from public delivery are the duplicate generated HTML, five unused small WebPs and four JPGs identical to retained masters (100, 104, 109, 87). Moved the 104 restoration intermediate into masters. All remaining manifest /art/ references resolve. Retained 83 served artwork files, original image streams and masks, fallback images, header font, social image and original PDF. The Next.js error view still links to that PDF. Review its phone number before public release.

## Antigravity handover · copy this section

Work from the supplied Arya-V3.0 candidate, preserving the approved standalone appearance. Do not deploy or change contact data without the owner's authorization. Complete only the following open release items. Record commands, environment, before/after captures, results and unresolved defects.

1. **P0 · Build and runtime parity.** The previous environment had no npm DNS or cached dependencies. On Node 24 with registry access and Chrome, run npm install, retain package-lock.json, then npm run check, npm run lint, npm test, npm run build and npm start. Resolve actual errors in package.json, tsconfig.json, src/app, Experience.tsx and Aurora.tsx without redesign. Confirm a clean npm ci rebuild. Exercise the running Next page at 1440 × 900 and 390 × 844 against the standalone reference. Check hydration, Poppins, SVG outlines, shader compilation, reduced motion, context loss, artwork URLs and poster reveal. Pass only with clean commands, no uncaught errors or missing resources and equivalent approved layouts.
2. **P0 · Contact authority.** The site uses +91 93250 09499 and public/portfolio.pdf page 1 shows +91 93215 09499. Obtain written owner confirmation. Update src/exhibition.ts only if authorized and request a corrected approved PDF if needed. Keep the original archived privately. Check src/app/error.tsx, displayed phone, tel URI, copy value and downloadable PDF against the confirmed number. Never place a test call without consent.
3. **P1 · Device and accessibility QA.** Chrome emulation cannot establish real Safari, Firefox, mobile viewport or screen-reader behavior. Run the production build in Firefox, iOS Safari and Android Chrome. Test address-bar collapse, orientation, 320 px width, touch galleries, interrupted AK return, Index focus, motion preference changes, reduced-motion fallbacks and Contact handoff. Inspect src/interaction.ts, src/identity.ts, src/direction.ts and src/app CSS only where a defect is reproduced. Use VoiceOver or NVDA and axe plus manual gradient contrast checks. Require keyboard access, visible focus, readable contact data, no trapped scrolling or cropped content and no repeated entrance during ordinary scrolling.
4. **P1 · Production performance and metadata.** Once an approved origin exists, set SITE_URL before build. Verify canonical, share.jpg, icon, robots and sitemap resolve to that origin with no localhost references. Profile the production route with Chrome Performance and Lighthouse over five cold loads and repeated full scrolls on representative hardware. Record median LCP and CLS, long tasks, frame intervals and heap after repeated visits. Hero p95 was about 35 ms locally. Trace CPU versus GPU cost in opening.ts, interaction.ts, Aurora.tsx and metal.ts before changing anything. Target LCP ≤2.5 s, CLS ≤0.1, responsive 60 FPS on capable devices and field INP ≤200 ms when real data exists. Report missing field data explicitly. Preserve the artwork and rendering quality. Return evidence and any remaining blockers for approval.
