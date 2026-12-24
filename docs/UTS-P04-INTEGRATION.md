# UTS-P04 integration candidate — 2026-12-24
Base: 8fc8bd95a1f14e34f67e6499570824294166a805 (0.10.0 Beta).
Stage 1 uses preserved game.js/app.js/art/stage.js (app only completion hook).
Stage 2 balanced: 861002563f1916f5da58fd202777ef6c62e0bba2; stage2-game.js blob 8347aa18ee77ede46803bc898291c958024d8dd4.
Stage 3 rebuilt: 72c86b21b4eb233a6e88777f192c6698831eb3c0; stage3-game.js blob 02e59176ccaa2f9fbefce3a37adf9d3f52e8267f.
Stage 4 is the qualified 0.10.0 Beta, with text clarification and progression hook only.
Stage 1-3 engines/art unchanged. Actual child-tested binary identity not independently proven.
Campaign localStorage key uts.campaign.v1. New players start at stage 1; earlier completion cannot be inferred from the legacy games (no persistent win flag). Completing/replaying any unlocked stage never relocks stages. Client-side progression is a game rule, not an authentication boundary.
Local URL: http://127.0.0.1:8005/ (from repository root).
No public deployment until owner approval. Stage 4 save is separate; stages 1–3 retain their original session-only checkpoints.

P04.06: browser suite tests locked direct URLs, full deterministic input routes through classic 1 and 2 UI fixtures, stage 3 ending via seeded checkpoint, real stage 3-to-4 button, preservation of completion, mobile map, and full adventure replay. The stage 3 fixture does not prove the complete stage 3 route. Fixed the legacy Stage 1 fixture markup path after root became the map. Stage 4 exports campaign state in diagnostics.

P04.06 follow-up: full Stage 3 deterministic input-only route replaces the seeded finish checkpoint in campaign browser QA. Covers the raft, key, timed relays, third station two shield cycles, optional pearl, three boss phases and final interaction. Model also checks replay reset. No engine changes. All-four-completed map assertion added after the full Stage 4 keyboard route.

P04.07 RC1: campaign-only artwork with four illustrated thumbnails and state-dependent landmarks, no edits to existing engines/art. Practice exits to campaign map. Qualification builds a reproducible local archive, checks per-file hashes and HTTP resources, and runs all model/browser suites from the extracted candidate. Human art acceptance and IP clearance remain separate gates.

HAT-006: owner confirmed all eight campaign acceptance items, all four completed in diagnostics, old stages match, 5/5 souvenirs, 58.8 FPS median on owner's PC. Child feedback pending. RC2 addresses owner feedback: full-viewport game with integrated mission, control deck and keyboard legend; native fullscreen toggle on map and adventure; administrative actions in pause album; no campaign or adventure save schema changes. Fullscreen may exit on page navigation by browser design. Native entry/exit and touch bounds added to browser QA. Visual acceptance remains human.

RC2 QA correction: first run 51596227499 failed at native fullscreen entry in headless mode with emulated screen dimensions. Not evidence of success or a proven application defect. Native fullscreen is now a mandatory separate headed Chrome/Xvfb/Openbox check using trusted mouse clicks, actual fullscreenchange events and no emulated metrics; the original cross-page and mobile headless regressions remain mandatory. Both must pass before packaging delivery.

Run 51597599126 failed before loading the game: Chrome startup timeout in headed QA; stderr had been discarded. Launch now explicitly selects X11, records stdout/stderr and early process failure, polls for the page target, and provides Xvfb/window-manager evidence. Headless gameplay regression runs independently of the native gate, but both remain required for qualified package publication. Local environment confirmed Chromium can start under Xvfb, but browser policy blocks localhost navigation; no local native fullscreen PASS claimed. Fullscreen controller accepts standard and WebKit APIs and exposes error name for diagnosis.

Run 51598157176: packaging, all model routes, full headless integration and layout tests passed; headed Chrome started and the map reached both native fullscreen states, but final immediate event-history assertion failed. The next qualification synchronizes each actual fullscreenchange event before the next gesture, validates temporal order and keeps native success mandatory. Each observed transition is logged and preserved separately, including failure state/event history. No product changes in this QA-only revision.
