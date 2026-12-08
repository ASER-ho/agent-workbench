# Implementation Source of Truth

This file summarizes the current product truth for Claude Workspace Desktop and separates verified prototype capability from roadmap intent.

Agent Workbench is the proposed public-facing direction. Claude Workspace Desktop / CWD remains the current implementation codename during the transition.

## Product Positioning

Claude Workspace Desktop is a local desktop workspace manager for Claude Code / Codex / AI Agents. It helps users configure, diagnose, package, and safely manage local Agent workspaces without using the command line as the primary interface.

Safety is a default guardrail and product differentiator. It is not the only product mainline.

## Current Prototype / Verified

The current verified product surface is the local desktop workspace prototype:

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
- page switching during packaging.
- package progress card.
- current stage display.
- elapsed time live display.
- package completion notification banner.
- notification persists until user action.
- View action navigates to share page and closes banner.
- Dismiss action closes banner.
- Banner body acts like View.
- notification enter / exit animation.
- share package success generation.
- full path leaked: no.
- EPERM recent smoke did not reproduce, but root cause is not fully closed.
- fixture-only deterministic Session and controlled-action flows are implemented and verified; no real external Agent was launched.
- Session stop-timeout ownership regression is verified in source tests and the installed artifact.
- SecretStore secret was not read during the current HEAD rebuild.

## Verified Evidence

- Current source/build commit: `327ab08ad83e348b20066348b08252903d5d8ea1`.
- Fresh no-hardlink clone: npm ci, production build, Node 29/29, Electron 16/16, browser 3 pass / 4 explicit skip, pack, packed launch and dist PASS.
- Current installer SHA-256: `A3A90F104469DB46D0D33BF586526B46F735FAEC871BBFE9885014061594E3CE`.
- Current-user isolated install, installed Session/stop-timeout regression and uninstall cleanup PASS.
- Artifact evidence: `docs/alpha/HEAD_ARTIFACT_REBUILD_327AB08.md`.

### Phase 1 Verified (Project Capsule Foundation)

- Project Capsule MVP — data model, local JSON persistence, capsule UI card, safe load/save (commit `7780fbe`).
- Capsule safety state link — build/pack/phase status badges, release blocked detail, error boundaries (commit `281ae8c`).
- Capsule edit / restore — four-field editing, path sanitization (8 patterns), restore indicator (commit `fd98a0c`).
- Safe workspace picker preview — folder dialog returns basename only, full path never leaves main (commit `6d71907`).
- Safety summary panel — read-only summary: stores/does-not-store/does-not-do/status (commit `1f221dd`).
- State and path consistency — default/fallback three-state, SUSPECT_PATH_RE aligned with Main (commit `7e2f08e`).

### Phase 2 Verified (Agent Readiness & Safety Gates)

- Environment Readiness Panel — 9 checks, three-state verdict, Re-check (commit `89f01eb`).
- Agent Launch Confirmation UI — pre-flight checklist, risk preview, disabled button, planned badge (commit `7b217a2`).
- TerminalPanel Start Safety Gate — all Start/Retry disabled, 0 real Agent launch paths (commit `500cba4`).
- workspaceSelected safety flag — main-side recalculation from sanitized labels (commit `0e4283e`).
- Manual UI Smoke Checklist — 8 areas, 35 items, manual/pending (commit `bd26dfb`).
- Human Visual Smoke PASS — 3 GUI blockers closed (Phase 2F).
- Visual Smoke Blocker Fixes — StatusBar path, Welcome scroll, Terminal button (commit `8bef951`).

## Planned / P1

The 1.0 mainline is No-CLI Agent Desktop Workspace. Planned P1 demand includes:

Items with partial progress (MVP/UI only):
- Project Capsule — MVP complete (Phase 1A–1F). Full workspace integration, diagnostics linkage planned.
- Can I Use Agent Now? — Readiness Panel implemented (Phase 2A). Guided flow, workspace check, provider check, full "ready" UX planned.
- GUI Agent Launch with Confirmation — Confirmation UI implemented (Phase 2B). Real Agent launch disabled/planned. Requires workspace picker + provider setup.
- Workspace Picker — Safe label picker preview implemented (Phase 1D). Full picker with recent list planned.

Items not yet started:
- Experience Mode.
- Guided First Launch.
- First Successful Run Flow.
- Environment Check (full guided experience).
- Safe Agent Setup Wizard.
- Provider Setup and Provider Transparency.
- Agent Status Panel.
- User-safe Error Explanation.
- Secret-safe / display-safe default guardrails (partial — Capsule + Readiness provide foundational guardrails).
- Safe Share Package.
- Basic Redaction Report.
- Basic Release Readiness Report.
- JSON / Markdown Report Export basic version.
- Storage & Path Control basic version.
- Storage Cleanup Preview.
- Uninstall & Cleanup Assistant basic version.
- App-managed Resource Ledger basic version.
- Package cancel / timeout / retry.
- EPERM root-cause follow-up.
- Package Size Breakdown.
- Basic Playwright UI Smoke.
- AI Terminal Workspace.
- Agent Session Window.
- Multi-Agent Session Tabs.
- Context Chips.
- Command Preview Cards.
- Edit Preview Cards.
- Terminal / Diff / Receipt / Handoff tabs.
- Environment Isolation MVP.
- Provider-neutral Profiles.
- Skills Vault.
- Task Card Builder.
- Context Handoff Markdown Export.
- AI Work Receipt Basic.
- Beginner / Standard / Professional UI Modes.

## Roadmap / P2-P3

Professional Safety Console belongs to 1.x Professional Mode / Developer Mode. It is not the default homepage and not current implemented scope.

Longer-term roadmap includes professional checks, repository safety checks, support bundle sanitization, runtime evidence, safe logs, optional CI, supervised multi-Agent workflow governance, stronger runtime isolation, team templates, workflow observability, companion surfaces, team dashboards, and cloud features only after team usage is justified.

## Not Implemented / Must Not Be Claimed Current

These items must not be described as current completed features:

- Agent Workbench full rename.
- AI Terminal Workspace (full implementation).
- Agent Session Window.
- Multi-Agent Session Tabs.
- Context Chips.
- Command Preview Cards.
- Edit Preview Cards.
- Terminal / Diff / Receipt / Handoff tabs.
- Environment Isolation MVP (full implementation).
- Provider-neutral Profiles.
- Skills Vault.
- Task Card Builder.
- Context Handoff Markdown Export.
- AI Work Receipt Basic.
- Beginner / Standard / Professional UI Modes.
- Experience Mode.
- Guided First Launch.
- Workspace Picker (full implementation).
- Safe Agent Setup Wizard.
- Agent Status Panel.
- Basic Redaction Report.
- Basic Release Readiness Report.
- Storage & Path Control.
- Uninstall & Cleanup Assistant.
- Professional Safety Console real product implementation.
- Real Agent launch (UI exists, actual launch disabled).
- Public remote/CI release automation.
- VS Code Extension.
- CI / GitHub Actions Integration.
- Auto Update.
- Cloud backend.

## Safety Boundaries

- The app must not default-launch, silently launch, or surprise-launch real Agents.
- Future Agent launch requires explicit user confirmation, selected workspace, selected Provider/model, and visible status/error handling.
- Renderer must not receive real credentials, SecretStore values, or full sensitive local paths.
- Docs and reports must avoid full local absolute paths and secret examples.
- Push, tag, add remote, build, and real Agent launch require explicit task authorization.

## Documentation Sources

- `README.md`: public product entry point.
- `TASK_BOARD.md`: execution board and compatibility pointer.
- `docs/PRODUCT_BACKLOG_FULL.md`: full layered demand pool.
- `docs/PUBLIC_ROADMAP.md`: concise public roadmap.
- `docs/SAFETY_BOUNDARY.md`: public safety boundary.
- `docs/ENVIRONMENT_ISOLATION.md`: current and planned isolation boundary.
- `docs/PRIOR_ART.md`: conservative prior-art notes requiring verification.
- `docs/RELEASE_EVIDENCE_TEMPLATE.md`: future release evidence template.
- `PROJECT_DECISION_LOG.md`: accepted product decisions.
- `RELEASE_CRITERIA.md`: alpha/beta/1.0 gates.
- `IPC_SECURITY_RULES.md`: IPC and secret/display-safe boundaries.
- `KNOWN_RISKS.md`: known risks and follow-up items.
