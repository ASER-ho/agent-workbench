# Project Status

## Current Version

- Version: `0.1.0-alpha.1`
- Date: 2026-07-19
- Current phase: Stage D current-HEAD artifact rebuilt; dual review pending.
- Source/build commit: `327ab08ad83e348b20066348b08252903d5d8ea1`.
- Control state: `CURRENT_HEAD_ARTIFACT_READY_FOR_DUAL_REVIEW`.

## Current Verified Prototype

The current prototype includes:

- Electron desktop GUI foundation.
- Settings page.
- API configuration area.
- Diagnostics area.
- Share/package area.
- Runtime Provider status check.
- Safe Mode pollution cleanup.
- Node / npm / Claude CLI / settings.json / env / registry / package.json diagnostics.
- Sensitive env masking.
- workspace / project path display-safe behavior.
- package / share success path basename display.
- package / share error path sanitized display.
- diagnostics displaySummary.
- Electron singleInstanceLock.
- package / share async flow.
- package progress card, current stage display, elapsed time live display, and completion notification banner.

### Phase 1 Completed: Project Capsule Foundation

- Project Capsule MVP — data model, local JSON persistence, safe load/save (1A).
- Capsule safety state link — build/pack/phase status badges, load/save error boundaries (1B).
- Capsule edit / restore — four-field editing (project/workspace/location/notes), path sanitization, restore indicator (1C).
- Safe workspace picker preview — folder picker returns basename only, full path never leaves main process (1D).
- Safety summary panel — read-only 4-section safety summary (1E).
- State and path consistency polish — default/fallback three-state distinction, SUSPECT_PATH_RE aligned with Main FULL_PATH_PATTERNS (1F).

### Phase 2 Completed: Agent Readiness & Safety Gates

- Environment Readiness Panel — 9 readiness checks, three-state verdict (ready/almost-ready/not-ready), Re-check (2A).
- Agent Launch Confirmation UI — pre-flight checklist, risk preview, disabled launch button, planned badge (2B).
- TerminalPanel Start Safety Gate — all Start/Retry entries disabled, 0 real Agent launch paths (2C).
- workspaceSelected safety flag — main-side recalculation from sanitized labels, default false (2D).
- Manual UI Smoke Checklist — 8 areas, 35 items, manual/pending (2E).
- Human Visual Smoke — PASS, 3 GUI blockers confirmed resolved (2F).
- Visual Smoke Blocker Fixes — StatusBar path redaction, Welcome scroll clipping, Terminal button style (2G).

## Verified Negative Scope

The following were not verified as implemented in the current prototype and must remain Planned or Roadmap:

- Agent Workbench full rename.
- AI Terminal Workspace (full implementation).
- Environment Isolation MVP (full implementation).
- Provider-neutral Profiles.
- Skills Vault.
- Task Card Builder.
- Context Handoff Markdown Export.
- AI Work Receipt Basic.
- Agent Status Panel.
- Multi-window Workspace.
- Beginner / Standard / Professional UI Modes.
- Professional Safety Console real product implementation.
- Real Agent launch with confirmation (launch UI exists, actual launch disabled).
- Real external Agent/provider execution beyond the deterministic fixture.

## Historical Runtime Provider Status

Earlier runtime-provider work completed these verified areas:

- Safe Mode clears in-memory runtimeProvider and restores Default runtime.
- Diagnostics includes a Runtime Provider status item.
- Renderer does not receive full API key values or SecretStore secrets.
- Diagnostics does not display full sensitive provider detail.
- Provider mode only affects app-managed runtime state.
- Safe Mode clears runtimeProvider only; it does not delete secrets or provider configs.
- No process env, settings env, system environment, or registry writes are documented as current behavior.

## Current build and artifact status

- Source/build commit: `327ab08ad83e348b20066348b08252903d5d8ea1`.
- Production build: PASS; main 22 / preload 2 / renderer 56 modules.
- Node tests: 29/29; Electron E2E: 16/16; browser smoke: 3 pass / 4 explicit skip.
- Pack, packed launch and dist: PASS in a fresh no-hardlink clone.
- Installer SHA-256: `A3A90F104469DB46D0D33BF586526B46F735FAEC871BBFE9885014061594E3CE`.
- Current-user isolated install, installed Session lifecycle, stop-timeout regression and uninstall cleanup: PASS.
- Full evidence: `docs/alpha/HEAD_ARTIFACT_REBUILD_327AB08.md`.

## Human Visual Smoke Status

- Human visual smoke: PASS at `8bef951`.
- 3 P2F GUI blockers confirmed resolved: StatusBar path redaction, Welcome scroll clipping, Terminal button visual.
- 0 real Agent launch, 0 secret display, 0 full path display.

## Backup Note

A historical stable backup exists outside the public documentation scope. Its full local path is intentionally omitted from public docs.

## Roadmap

See `docs/PUBLIC_ROADMAP.md` for the public roadmap and `docs/PRODUCT_BACKLOG_FULL.md` for the full backlog.
