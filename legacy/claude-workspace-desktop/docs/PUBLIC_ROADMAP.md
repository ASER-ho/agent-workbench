# Public Roadmap

Agent Workbench is the proposed public-facing direction. Claude Workspace Desktop / CWD remains the current implementation codename during the transition.

This roadmap is intentionally shorter than the full backlog. See `PRODUCT_BACKLOG_FULL.md` for the complete demand pool.

## Current Prototype

The current verified prototype is a Windows-first Electron desktop application with:

- Settings, API configuration, diagnostics, and share/package areas.
- Runtime Provider status checks.
- Safe Mode pollution cleanup.
- Node, npm, Claude CLI, settings, env, registry, and package diagnostics.
- Sensitive environment masking and display-safe path behavior.
- Async share/package flow with progress and completion notification.
- Sanitized diagnostics and package/share result display.

### Phase 1: Project Capsule Foundation

- Project Capsule MVP — local project context storage without secrets or full paths.
- Capsule edit/restore with path sanitization.
- Safe workspace picker preview (basename only, full path never leaves main).
- Safety summary panel.

### Phase 2: Agent Readiness & Safety Gates

- Environment Readiness Panel — 9 checks with ready/almost-ready/not-ready verdict.
- Agent Launch Confirmation UI — pre-flight checklist, risk preview (real launch planned/disabled).
- TerminalPanel Start Safety Gate — all Agent launch paths disabled.
- Manual UI Smoke Checklist — 35 items (manual verification).

## P1 Product Mainline

P1 focuses on one safe no-CLI Agent usage loop:

1. Choose experience mode.
2. Choose a workspace.
3. Check environment readiness.
4. Configure provider settings.
5. Ask whether the Agent can be used now.
6. Launch only after explicit user confirmation.
7. Show Agent status and user-safe errors.
8. Create safe share packages and basic reports.

Items with partial progress:
- Project Capsule — MVP complete (Phase 1A–1F).
- Can I Use Agent Now? — Readiness Panel implemented (Phase 2A). Full guided flow planned.
- GUI Agent Launch with Confirmation — UI implemented (Phase 2B). Real launch disabled pending workspace picker + provider setup.

Planned P1 additions include AI Terminal Workspace, Agent Session Window, Environment Isolation MVP, Provider-neutral Profiles, Skills Vault, Task Card Builder, Markdown handoff export, and AI Work Receipt Basic.

## P2 Professional Enhancements

P2 adds professional and developer-oriented checks, including safety console views, repository checks, support bundle sanitization, runtime evidence, safe logs, and optional CI integration.

## P3 Long-Term Vision

P3 explores supervised multi-Agent workflows, stronger runtime isolation, team templates, workflow observability, companion surfaces, team dashboards, and cloud features only if team usage justifies them.

## Out of Scope

- Default or silent real Agent launch.
- Public documentation of private personal plans or operations strategy.
- Claims that roadmap features are current verified capabilities.
- Full repository rename claims before implementation and package/app naming actually change.
