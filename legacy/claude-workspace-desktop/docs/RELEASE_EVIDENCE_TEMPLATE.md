# Release Evidence Template

Use this template for future release acceptance. Do not fill it with unverified claims.

## Release Candidate

- Candidate:
- HEAD:
- Branch:
- Date:
- Reviewer:

## Git State

- `git status --short`:
- `git diff --stat`:
- `git diff --name-only`:
- Tags on HEAD:
- Remote state:

## Verification

- Build:
- UI smoke:
- Package/share smoke:
- Path leak scan:
- Secret scan:
- Misleading current-vs-roadmap scan:
- Deleted-file check:
- Code-change boundary check:

## Current Capability Claims

List only capabilities backed by evidence.

| Capability | Evidence | Notes |
| --- | --- | --- |
| | | |

## Roadmap Claims

List planned features without describing them as implemented.

| Feature | Status | Notes |
| --- | --- | --- |
| | | |

## Safety Boundary Result

- Real Agent launched:
- SecretStore read:
- System env modified:
- Registry modified:
- Shell profile modified:
- Global editor config modified:
- Push/tag/remote/release:

## Human Review

- Required decisions:
- Known risks:
- Approval:
