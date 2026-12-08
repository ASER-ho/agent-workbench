# Known Risks

## Product Direction

- Risk: The product can drift back into a pure safety console or release acceptance platform.
- Mitigation: Keep No-CLI Agent Desktop Workspace as the README, task board, and public roadmap mainline.

- Risk: Agent Workbench could be described as a completed full-repository rename.
- Mitigation: State that Agent Workbench is the proposed public-facing direction while Claude Workspace Desktop / CWD remains the current implementation codename during the transition.

## Current vs Roadmap

- Risk: Planned features could be described as current prototype capabilities.
- Mitigation: Keep `IMPLEMENTATION_SOURCE_OF_TRUTH.md`, `docs/PUBLIC_ROADMAP.md`, and `docs/PRODUCT_BACKLOG_FULL.md` aligned on Current, Planned, Roadmap, and Explicitly not doing.

- Risk: GUI Agent Launch, Can I Use Agent Now?, Project Capsule, Environment Isolation MVP, Provider-neutral Profiles, Skills Vault, Task Card Builder, Context Handoff, Work Receipt, or Professional Safety Console could be overstated.
- Mitigation: Describe those items as Planned or Roadmap until implementation evidence exists.

## Agent Launch

- Risk: GUI Agent Launch is planned but not implemented.
- Mitigation: Public docs must describe it as a planned 1.0 mainline need, not current completed capability.

- Risk: Future GUI launch could become too automatic or surprising.
- Mitigation: Require explicit confirmation, selected workspace, selected Provider/model, visible action preview, and visible status/error handling.

## Packaging

- Risk: EPERM root cause is not fully closed.
- Risk: Package/share size and time are known constraints.
- Mitigation: Track package cancel / timeout / retry, EPERM follow-up, and package size breakdown in the full backlog.

## Build Evidence

- Risk: Docs may imply build evidence that was not produced for the current working tree.
- Mitigation: Build claims must cite the exact commit and command result. This Phase 0 documentation pass did not run a build.

## Documentation Drift

- Risk: Root docs and `docs/` docs can drift apart.
- Mitigation: Treat `docs/PRODUCT_BACKLOG_FULL.md` as the full backlog and `docs/PUBLIC_ROADMAP.md` as the public roadmap summary.

- Risk: Duplicate docs can confuse later reviewers.
- Mitigation: Root docs remain compatibility entry points; deeper docs carry detailed backlog, roadmap, safety, isolation, prior-art, and release evidence content.

## Security Exposure

- Risk: UI/report/log/docs output may accidentally expose full paths, credentials, references, or SecretStore values.
- Mitigation: Maintain display-safe and Secret-safe rules in `IPC_SECURITY_RULES.md`, `docs/SAFETY_BOUNDARY.md`, and acceptance reports.

- Risk: README/docs may accidentally reintroduce full local paths or credential-like examples.
- Mitigation: Run path and secret scans before acceptance.

## Private Content

- Risk: Private personal planning or operations content could enter the public repository.
- Mitigation: Public docs include only product, roadmap, safety, evidence, and prior-art content. Private content was not written into this Phase 0 docs pass.

## Professional Mode Scope

- Risk: Professional Safety Console may become the default homepage or dominate 1.0.
- Mitigation: Keep it as 1.x Professional Mode / Developer Mode, not the default normal-user path.

## Remaining distribution risks

- Pack/dist now pass from the current HEAD through the official prebuilt `node-pty` path; the old host-toolchain blocker is closed for this local win32-x64 build.
- Installer is unsigned and `node-pty@1.2.0-beta.12` is a prerelease dependency.
- Online dependency audit, multi-user/admin/enterprise install, auto-update and bit-for-bit NSIS reproducibility remain unverified.
- Remote, push, tag and Release remain separate authorization gates.
