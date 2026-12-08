# Historical P1 Playwright UI Smoke — Install & Run Plan

## Current Status

- Playwright dependency **installed** (`@playwright/test ^1.61.1`).
- Chromium browser binary **downloaded** (Chrome for Testing 149.0.7827.55).
- Smoke script **wired** (`"smoke": "playwright test"` in package.json).
- First smoke run **executed** (2026-07-07): **3 passed, 4 skipped, 0 failed.**
- Security scans (no full paths, no raw secrets) PASS.
- UI structure tests (02–04, 06) skipped — require Electron preload bridge.
- Historical browser smoke remains 3 passed / 4 explicit skips; it is not the current full-system gate.
- Current Electron E2E is implemented and passes 16/16.
- Current source/build commit `327ab08` passes production build, pack and dist.
- Current artifact evidence lives in `docs/alpha/HEAD_ARTIFACT_REBUILD_327AB08.md`.

## Historical scope (first implementation)

- **Browser-only Vite renderer smoke.** Targets `http://localhost:5173` (Vite dev server).
- Does **not** validate:
  - Electron IPC / preload API / main process
  - terminal:start (Agent launch)
  - SecretStore reads
  - pack, dist, or release artifacts
  - real Agent launch
- Read-only assertions: page visibility, text presence, disabled button state, secret/path pattern absence.

## Proposed Install Batch

When explicitly approved for the next implementation phase, run these commands **in order**:

```bash
# 1. Install Playwright test runner (skip postinstall to avoid electron-builder rebuild)
npm install --save-dev @playwright/test --ignore-scripts

# 2. Download Chromium browser binary (~150 MB, pre-built, no C++ compilation)
npx playwright install chromium

# 3. (Optional) Add smoke script to package.json manually or via:
#    "smoke": "playwright test"
```

After install, run smoke against a **separately started** Vite dev server:

```bash
# Terminal 1: start dev server
npm run dev

# Terminal 2: run smoke
npx playwright test
```

## Risks

| Risk | Mitigation |
| --- | --- |
| Chromium download ~150 MB | One-time download; cached in Playwright cache directory |
| `npm install` may trigger `postinstall` → `electron-builder install-app-deps` → node-gyp rebuild | Use `--ignore-scripts` flag |
| `package-lock.json` will change | Expected; only `@playwright/test` and its transitive deps added |
| Browser binary stored in user cache | Playwright default cache; no project files affected |
| Must not accidentally run pack / dist | Do NOT run `npm run pack` or `npm run dist` during smoke setup |
| Must not launch real Agent | Smoke spec only checks DOM; no button clicks on launch/start |

## Acceptance for Future Install Batch

- [ ] `package.json` only adds `"smoke": "playwright test"` and `@playwright/test` in devDependencies
- [ ] `package-lock.json` changes are limited to Playwright dependency tree
- [ ] `npx playwright test` passes against a manually started Vite dev server
- [ ] No secret, token, API key, or full local path in test output
- [ ] No `terminal:start` call, no real Agent launch
- [ ] No `npm run pack` / `npm run dist` executed
- [ ] Working tree remains clean after test run (except package files)
