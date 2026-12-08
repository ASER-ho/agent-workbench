# Safety Boundary

This document defines public safety boundaries for the current prototype and roadmap. It does not claim future guardrails are already implemented.

## Current Boundary

- No default real Agent launch.
- No silent real Agent launch.
- No Agent launch during documentation preparation.
- TerminalPanel Start/Retry entries disabled — 0 real Agent launch paths (Phase 2C).
- Agent Launch Confirmation UI is UI-only gate; real launch disabled/planned (Phase 2B).
- workspaceSelected safety flag defaults to false; main-side recalculation from sanitized labels required (Phase 2D).
- No SecretStore secret read during documentation or release preparation.
- No credential, token, or secret display in normal UI, copied diagnostics, public docs, or share/package output.
- No default full local path exposure in public docs, normal UI, copied diagnostics, or package/share result messages.
- StatusBar shows basename only, not full local path (Phase 2G).
- No system environment, registry, shell profile, or global editor configuration write without explicit user authorization.
- No deletion of non app-managed files.
- No push, tag, remote modification, or release publication without explicit authorization.

## Future Agent Launch Boundary

GUI Agent Launch with Confirmation is planned, not current. It must require:

- Explicit user confirmation.
- Selected workspace.
- Selected provider and model.
- Visible action preview.
- Visible risk explanation.
- Visible running status.
- User-safe error explanation on failure.
- Sanitized work receipt or event record.

## Public Documentation Boundary

Public docs may include:

- Product positioning.
- Current verified prototype capabilities.
- Public roadmap.
- Safety boundaries.
- Release evidence templates.
- Prior-art notes that need verification.

Public docs must not include private personal planning, private operations strategy, credential-like examples, or full local absolute paths.
