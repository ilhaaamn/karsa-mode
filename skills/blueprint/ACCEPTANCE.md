# Blueprint verification guide

The target is a single offline viewer with modular, authored sources. Run the commands in README.md from the Blueprint skill directory. Keep generated files and dependencies out of Git.

| Area | Evidence and limits |
| --- | --- |
| Modular authoring | The CLI validates before writing. test/core.ts checks malformed manifests, missing files, traversal, absolute paths, symlink escapes, invalid references, stale outputs and rollback. scripts/independence.ts changes a retry duration in a copy, verifies the other schedules and restores both original outputs byte for byte. |
| Embedded data | Strict object shapes, restricted identifiers, capped labels and the 5,000,000-byte JSON limit apply. HTML escapes script boundaries. Evidence renders as text. The CSP disallows network access. Tests monitor requests and exercise malformed and oversized local imports. Treat the executable HTML itself as trusted code. Review third-party diagrams as JSON. This is a focused regression check, not an external security audit. |
| Four levels | System context → Order services → payment components → Payment on first attempt. test/hierarchy.ts and test/core.ts exercise badges, leaf selection, keyboard traversal, search, camera restoration, history, cancellation, touch gestures, inspector evidence and reduced motion. Short screens use horizontally scrolling controls. |
| Possible dependencies | test/reach.ts covers cycles, parallel relationships and self-loops. The same file follows both directions in the services graph, checks dimming, trace isolation, return to a paused parallel step and the PNG highlight guard. The same browser test drops invalid and valid local JSON through a synthetic DataTransfer. Native desktop dragging remains unverified. |
| Causal simulation | The example has three named outcomes. Successful checkout uses two independent order subscribers, a separate payment emission and downstream receipt, then an observer join. test/timeline.ts, test/playback.ts and test/concurrent.ts cover dependencies, finite retry, failure, nested time projection, controls and cancellation. The main demo starts playback at services. The additional concurrent test covers all four levels. |
| Source evidence | example/checkout.mjs SHA-256 prefix c9f1eeec9e16. Submission and dispatch occupy lines 34–50, checks and writes 10–31, observer and cases 53–77. Expected writes are 1, 2, 0. Four participants and eight success messages include two self checks, calls, returns, activations and a valid-amount fragment. Async fan-out is shown at service level. Roles are in one process. No production deployment or measured timing is implied. |
| Export | test/png.ts decodes actual PNG downloads from cropped graph and sequence views, checks dark 1× and light 2×, a small 4× export, fallback warning and allocation limits. Trace highlighting is optional. No other export format is exposed. |
| Browser coverage | Automated offline Chromium uses the generated HTML bytes through Playwright setContent. The managed browser restricts direct file URLs. Genuine file opening, other engines, physical touch devices and hardware display rates remain unverified. On an authorized desktop open the HTML directly, navigate all levels, test local JSON replacement and save both PNGs. Run TEST_FILE_URL=1 node --test test/core.ts where permitted. |

## Measured workloads

One Linux cloud sample used two CPU equivalents, Node 24.22.3 and headless Chromium 156.0.8078.79 at 1440 × 900. Results vary with host load.

- In a pre-integration run, scripts/stress.ts generated 50 nested views of 100 services each and two root scenarios. The 1,662,968-byte JSON and 1,801,823-byte HTML built in 10,252 ms. Open through two animation callbacks took 1,436 ms. Used JS heap rose by 10,499,680 bytes. The first keyboard drill including transition took 1,165 ms. A separate warm JSON parse took 9 ms. A leaf title edit rebuilt in 8,118 ms and changed only that title in the bundle. This is a chain workload, not a guarantee for arbitrary graphs. The heap delta excludes browser process memory and is not peak usage.
- An earlier pre-integration run measured a median 668 ms over three 100-node, 200-edge opens and 59.2 callbacks/s on a 30-node route. Dropped frame counts varied. All 50 steps ran on the root of a five-level, 500-node fixture before four drills. These historical numbers predate the short-screen and theme changes.
- The CLI reports viewer gzip bytes including styles and excluding diagram data. The JSON cap applies even if an individual model shard fits.

## Outstanding scope

Minimap and relation filters remain stretch features. The viewer uses scrolling controls on small screens. The playback strip does not collapse and sequence participant headers do not pin while scrolling. The validator does not guarantee readability for every label combination. Test target diagrams on the intended device. No full v4 or public release certification is implied.
