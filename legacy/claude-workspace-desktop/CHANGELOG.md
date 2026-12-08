# Changelog

## v0.1.0 — 2026-06-20 — P1d: Diagnostics Summary Stable

### P0 — Runtime Pollution Fix
- Safe Mode implemented（`model:reset-safe-mode`）
- ANTHROPIC_* env cleanup verified
- api:save-config now writes to `api_test_config`, not `env.ANTHROPIC_*`
- /model restored to Default
- Root-level model/api_provider removed from settings.json

### Terminal Interaction Fixes
- Fullscreen lifecycle: single JSX tree, never unmount/re-mount TerminalPanel
- Ctrl+C/Shift+C: capture-phase `onKeyDownCapture` + `attachCustomKeyEventHandler` double-layer intercept
- Clipboard: `navigator.clipboard.writeText` fallback to DOM `execCommand('copy')`
- resize/fit: try/catch protections + cols≥10 / rows≥5 guards
- layout effect now depends on `[layout, maximized]` for reliable fit on fullscreen toggle

### P1a — Diagnostics Backend
- `src/main/services/diagnostics.ts`（99 lines）
- 17 diagnostic items: Node/npm/Claude CLI/env/settings/workspace/package
- DiagnosticsService with `runAll()` / `getLastReport()`
- IPC: `diagnostics:run` / `diagnostics:get-last-report`
- Sensitive values hidden behind `sensitive: true`

### P1b — Diagnostics UI
- `src/renderer/components/editors/DiagnosticsPanel.tsx`（88 lines）
- SettingsEditor integration: single import + nav item + render line
- Summary cards（OK/WARN/ERROR/INFO）+ item list with status badges
- Loading state and error catch

### P1c — Registry Detection
- HKCU\Environment + HKLM\SYSTEM\...\Environment ANTHROPIC_* detection（8 items）
- reg query stderr noise fix（`2>nul`）
- HKCU: warn / HKLM: error

### P1d — Copy Diagnostics Summary
- `formatReport()` + clipboard fallback
- Summary contains time/status/title/summary/fix, no `detail`
- "已复制" / "复制失败" inline feedback
- Zero sensitive value leakage verified

### Environment
- GUI test: 25 OK, 0 WARN, 0 ERROR, 0 INFO
- Current process ANTHROPIC_* all absent
- HKCU ANTHROPIC_* all absent
- HKLM ANTHROPIC_* all absent
- settings.json env clean
- npm run build passed
