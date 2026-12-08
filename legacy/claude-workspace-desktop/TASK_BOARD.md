# Task Board

This board keeps Claude Workspace Desktop aligned with the corrected product direction: a no-CLI desktop workspace manager for Claude Code / Codex / AI Agents. Safety features are default guardrails and differentiators, not the only product story.

Agent Workbench is the proposed public-facing direction. Claude Workspace Desktop / CWD remains the current implementation codename during the transition.

The complete product demand pool is maintained in `docs/PRODUCT_BACKLOG_FULL.md`. This file remains the execution board and compatibility entry point for existing project notes.

## P0: Phase 0 Public Docs Cleanup

| ID | Task | Status | Notes |
| --- | --- | --- | --- |
| P0-01 | Product positioning cleanup | Completed | README now states Agent Workbench as proposed public-facing direction, not completed rename. |
| P0-02 | README public entry point | Completed | README keeps concise current prototype, public roadmap, safety boundaries, out-of-scope, and doc links. |
| P0-03 | Full backlog separation | Completed | Full demand pool moved to `docs/PRODUCT_BACKLOG_FULL.md`; P0/P1/P2/P3 retained and P4 explicitly not doing added. |
| P0-04 | Public roadmap separation | Completed | Concise roadmap added in `docs/PUBLIC_ROADMAP.md`. |
| P0-05 | Current-vs-roadmap source of truth | Completed | `IMPLEMENTATION_SOURCE_OF_TRUTH.md` updated to separate Current, Planned, Roadmap, and Not Implemented. |
| P0-06 | Safety boundary docs | Completed | `docs/SAFETY_BOUNDARY.md`, `docs/ENVIRONMENT_ISOLATION.md`, and `KNOWN_RISKS.md` align on no silent launch, no secrets, no full paths. |
| P0-07 | Release evidence template | Completed | `docs/RELEASE_EVIDENCE_TEMPLATE.md` added for later acceptance evidence. |
| P0-08 | Prior-art conservative notes | Completed | `docs/PRIOR_ART.md` avoids stars, releases, activity, and unverified commercial claims. |
| P0-09 | Private content exclusion | Completed | Public docs exclude private planning, personal workflows, private business, growth, and media strategy. |
| P0-10 | Validation checks | Completed | Verified in Phase 0 final review PASS. |

## Phase 1: Project Capsule MVP & Foundation

| ID | Task | Status | Notes |
| --- | --- | --- | --- |
| P1A-01 | Project Capsule MVP | Completed | Data model, local JSON persistence, safe load/save, capsule UI card. Commit: `7780fbe`. |
| P1B-01 | Capsule safety state link | Completed | Build/pack/phase status badges, load/save error boundaries, release blocked detail. Commit: `281ae8c`. |
| P1C-01 | Capsule edit / restore | Completed | Four-field editing, path sanitization (8 patterns), restore indicator. Commit: `fd98a0c`. |
| P1D-01 | Safe workspace picker preview | Completed | Folder picker returns basename only, full path never leaves main. Commit: `6d71907`. |
| P1E-01 | Safety summary panel | Completed | Read-only 4-section safety summary (stores/does-not-store/does-not-do/status). Commit: `1f221dd`. |
| P1F-01 | State and path consistency polish | Completed | default/fallback three-state, SUSPECT_PATH_RE aligned with Main. Commit: `7e2f08e`. |

## Phase 2: Agent Readiness & Safety Gates

| ID | Task | Status | Notes |
| --- | --- | --- | --- |
| P2A-01 | Environment Readiness Panel | Completed | 9 checks, three-state verdict (ready/almost-ready/not-ready), Re-check. Commit: `89f01eb`. |
| P2B-01 | Agent Launch Confirmation UI | Completed | Pre-flight checklist, risk preview, disabled launch button, planned badge. Commit: `7b217a2`. |
| P2C-01 | TerminalPanel Start Safety Gate | Completed | All Start/Retry entries disabled, 0 real Agent launch paths. Commit: `500cba4`. |
| P2D-01 | workspaceSelected safety flag | Completed | Main-side recalculation from sanitized labels, default false. Commit: `0e4283e`. |
| P2E-01 | Manual UI Smoke Checklist | Completed | 8 areas, 35 items, manual/pending. Commit: `bd26dfb`. |
| P2F-01 | Human Visual Smoke | Completed | PASS — 3 GUI blockers confirmed resolved. |
| P2G-01 | Visual Smoke Blocker Fixes | Completed | StatusBar path redaction, Welcome scroll clipping, Terminal button style. Commit: `8bef951`. |

## P1: No-CLI Agent Usage Loop

P1 is planned, not current completed scope. The 1.0 core acceptance goal is that a normal user can complete one safe Agent usage loop without command line:

Install -> first launch -> choose experience mode -> choose workspace -> check environment -> configure Provider / API Key -> Can I Use Agent Now? -> user-confirmed Agent launch -> status -> user-safe error explanation -> safe share -> basic report.

Key P1 demand items retained in the full backlog include:

1. Experience Mode.
2. Guided First Launch.
3. First Successful Run Flow.
4. Workspace Picker.
5. Environment Check.
6. Safe Agent Setup Wizard.
7. Provider Setup.
8. Provider Transparency.
9. Can I Use Agent Now?
10. GUI Agent Launch with Confirmation.
11. Agent Status Panel.
12. User-safe Error Explanation.
13. Secret-safe / display-safe default guardrails.
14. Safe Share Package.
15. Basic Redaction Report.
16. Basic Release Readiness Report.
17. JSON / Markdown Report Export basic version.
18. Storage & Path Control basic version.
19. Storage Cleanup Preview.
20. Uninstall & Cleanup Assistant basic version.
21. App-managed Resource Ledger basic version.
22. Package cancel / timeout / retry.
23. EPERM root-cause follow-up.
24. Package Size Breakdown.
25. Basic Playwright UI Smoke.
26. AI Terminal Workspace.
27. Agent Session Window.
28. Multi-Agent Session Tabs.
29. Context Chips.
30. Command Preview Cards.
31. Edit Preview Cards.
32. Terminal / Diff / Receipt / Handoff tabs.
33. Project Capsule.
34. Environment Isolation MVP.
35. Provider-neutral Profiles.
36. Skills Vault.
37. Task Card Builder.
38. Context Handoff Markdown Export.
39. AI Work Receipt Basic.
40. Beginner / Standard / Professional UI Modes.

## P2: Professional Enhancements / 1.x Professional Mode

P2 is roadmap scope, not current completed scope. Professional Safety Console is not the default homepage and not a completed 1.0 default feature.

Retained P2 items include Professional Safety Console Dashboard, VS Code Config Safety Scan, GitHub Before Publish Check, Git / Repo Safety Check, External Agent Tool Safety Scan, Agent Tool Health Check, Dependency & License Review, IPC Contract Docs Generator, Project Map / Architecture Map, Runtime Evidence Panel, Safe Logs Viewer, Support Bundle Sanitizer, CLI / Headless Mode, and CI / GitHub Actions Integration.

## P3: Long-Term Vision

P3 remains long-term roadmap scope. Retained items include Human-supervised Multi-Agent Workflow Governance, external companion skill, Multi-Agent Provider Compatibility Center, Agent Runtime Isolation, Team Safety Templates, Workflow Observability, Mobile / Chrome Companion, Team Dashboard, and Cloud backend only after team edition is clearly justified.

## P4: Explicitly Not Doing In Public Repository

The public repository does not include private thinking notes, private business plans, growth forecasts, media strategy, career strategy, personal note workflows, private launch language, author operations, or private learning material.

Private content was not written into the public docs in this Phase 0 pass.

