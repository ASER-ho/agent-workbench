# Environment Isolation

Environment Isolation MVP is planned, not implemented as a complete current feature.

## Current Prototype

The current prototype includes verified guardrails (Phase 1-2):

- Runtime Provider status is tracked and summarized.
- Safe Mode clears app-managed runtime provider pollution.
- Diagnostics check selected environment, settings, registry, and package signals.
- Sensitive environment values are masked.
- The app avoids default system environment writes.
- Registry checks are read-only in the current documented boundary.
- Environment Readiness Panel — 9 checks with ready/almost-ready/not-ready verdict (Phase 2A).
- TerminalPanel Start Safety Gate — all Agent launch paths disabled (Phase 2C).
- workspaceSelected safety flag — main-side recalculation from sanitized labels, default false (Phase 2D).
- Project Capsule with path sanitization (8 patterns) — full paths not stored (Phase 1C).
- Safe workspace picker — folder dialog returns basename only (Phase 1D).

## Planned MVP

Environment Isolation MVP should make project/runtime effects clearer and more scoped:

- Explain which workspace is active.
- Explain which provider/runtime profile is active.
- Preview risky actions before execution.
- Keep reports display-safe by default.
- Separate current project context from global machine state.
- Provide cleanup previews before deleting app-managed resources.

## Out of Scope For Current Prototype

- Complete runtime sandboxing.
- Provider-neutral profile system as a finished implementation.
- Silent environment mutation.
- System environment, registry, shell profile, or global editor configuration writes.
