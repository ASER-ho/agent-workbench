# Claude Workspace Desktop

Agent Workbench is the proposed public-facing direction. Claude Workspace Desktop / CWD remains the current implementation codename during the transition.

Claude Workspace Desktop is a Windows-first Electron desktop workspace manager for Claude Code / Codex / AI coding agents. Its current public direction is a no-CLI Agent desktop workspace: help users configure, diagnose, package, and safely manage local Agent workspaces without making the command line the primary interface.

Safety is a default guardrail and differentiator. It is not the only product story.

## Current Prototype

The current verified prototype includes:

- Electron desktop GUI foundation.
- Settings page, API configuration area, diagnostics area, and share/package area.
- Runtime Provider status check.
- Safe Mode pollution cleanup.
- Node, npm, Claude CLI, settings, env, registry, and package diagnostics.
- Sensitive environment masking.
- Workspace/project path display-safe behavior.
- Package/share success basename display and sanitized error display.
- Diagnostics displaySummary for safe copied summaries.
- Electron singleInstanceLock.
- Async package/share flow, progress card, current stage display, elapsed time display, and completion notification banner.
- Share package success generation with no default full-path leak.

The prototype has not verified real Claude/Agent launch, Terminal start, or SecretStore secret reads as part of this public docs phase.

## Public Roadmap

The public roadmap is summarized in [docs/PUBLIC_ROADMAP.md](docs/PUBLIC_ROADMAP.md). The full demand pool is in [docs/PRODUCT_BACKLOG_FULL.md](docs/PRODUCT_BACKLOG_FULL.md).

Near-term planned product work includes:

- Experience Mode.
- Guided First Launch.
- Workspace Picker.
- Environment Check.
- Safe Agent Setup Wizard.
- Provider Setup and Provider Transparency.
- Can I Use Agent Now?
- GUI Agent Launch with Confirmation.
- Agent Status Panel.
- User-safe Error Explanation.
- Safe Share Package and basic reports.
- Project Capsule, Environment Isolation MVP, Provider-neutral Profiles, Skills Vault, Task Card Builder, Markdown handoff export, and AI Work Receipt Basic.

These items are planned or roadmap items. They are not current verified prototype capabilities unless a later evidence document explicitly proves otherwise.

## Safety Boundaries

See [docs/SAFETY_BOUNDARY.md](docs/SAFETY_BOUNDARY.md) for the full public boundary.

Core rules:

- No default or silent real Agent launch.
- Future Agent launch requires explicit user confirmation, selected workspace, selected provider/model, visible action preview, visible status, and user-safe error handling.
- Renderer and public reports must not expose real credentials, SecretStore values, or full sensitive local paths.
- Registry checks are read-only in the current documented boundary.
- System env, shell profile, global editor config, push, tag, remote changes, and release publishing require explicit authorization.

## Out of Scope

- Claims that Agent Workbench is a completed full-repository rename.
- Claims that app name, package name, installer name, or internal implementation names have already changed to Agent Workbench.
- Default or silent real Agent launch.
- Private planning, private operations strategy, personal learning notes, or private note-vault workflow.
- Private business, media, career, growth, or launch strategy.

## Documentation Map

- [IMPLEMENTATION_SOURCE_OF_TRUTH.md](IMPLEMENTATION_SOURCE_OF_TRUTH.md): current-vs-roadmap truth.
- [TASK_BOARD.md](TASK_BOARD.md): execution board and pointer to full backlog.
- [docs/PRODUCT_BACKLOG_FULL.md](docs/PRODUCT_BACKLOG_FULL.md): complete layered demand pool.
- [docs/PUBLIC_ROADMAP.md](docs/PUBLIC_ROADMAP.md): concise public roadmap.
- [docs/SAFETY_BOUNDARY.md](docs/SAFETY_BOUNDARY.md): public safety boundary.
- [docs/ENVIRONMENT_ISOLATION.md](docs/ENVIRONMENT_ISOLATION.md): current and planned isolation boundary.
- [docs/PRIOR_ART.md](docs/PRIOR_ART.md): conservative prior-art notes requiring verification.
- [docs/RELEASE_EVIDENCE_TEMPLATE.md](docs/RELEASE_EVIDENCE_TEMPLATE.md): future release evidence template.
- [KNOWN_RISKS.md](KNOWN_RISKS.md): current risk register.
- [RELEASE_CRITERIA.md](RELEASE_CRITERIA.md): evidence-based release gates.

## Requirements

- Node.js >= 22.
- npm.
- Claude CLI or another supported local AI Agent tool for future Agent workflows.
- Windows 10+.

## Development Commands

```bash
npm run dev
npm run build
npm run preview
```

These commands are development commands only. This documentation cleanup did not run a build, launch a real Agent, stage files, commit, tag, push, or add a remote.

