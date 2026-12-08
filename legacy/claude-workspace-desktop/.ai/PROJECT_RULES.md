# AI Project Rules

Claude Workspace Desktop is a No-CLI Agent Desktop Workspace first, with safety as a default guardrail and differentiator.

## Scope Source

Allowed files, forbidden files, validation commands, and phase boundaries must come from the current human/ChatGPT instruction or `.ai/NEXT_TASK.md` after explicit human authorization.

Do not treat this file as permission to start work. It is a standing boundary document.

## Forbidden By Default

- Business code changes without explicit task scope
- Electron main/preload/renderer logic changes during docs-only tasks
- Default or silent Agent launch
- Real Agent launch without explicit authorization
- SecretStore reads or secret output
- System env, registry, shell profile, or VS Code global config writes
- Deleting non app-managed files
- Push, tag, release, or remote changes without explicit instruction

## Evidence Requirement

Every implementation report must include allowed files, changed files, validation commands/results, safety checks, current git state, and blocking/non-blocking risks.
