# Product Backlog Full

This is the full product demand pool for the public repository. It separates verified current capability from planned product scope and does not claim roadmap items are implemented.

Agent Workbench is the proposed public-facing direction. Claude Workspace Desktop / CWD remains the current implementation codename during the transition.

## Status Legend

- Current: verified current prototype capability.
- Planned: planned for the next product line but not implemented yet.
- Roadmap: later direction, not current scope.
- Explicitly not doing: excluded from the public product/repository scope.

## P0 Current Prototype / Verified

| Name | Goal | Status | Version | Visibility | Evidence |
| --- | --- | --- | --- | --- | --- |
| Electron desktop GUI foundation | Provide the desktop application shell. | Current | P0 | Public | verified |
| Settings page | Provide the main settings surface. | Current | P0 | Public | verified |
| API configuration area | Let users configure provider-related settings without exposing raw secrets in general UI. | Current | P0 | Public | verified |
| Diagnostics area | Show local environment diagnostics through the desktop UI. | Current | P0 | Public | verified |
| Share/package area | Generate a safe share package from app-managed flows. | Current | P0 | Public | verified |
| Runtime Provider status check | Show current runtime provider status in sanitized form. | Current | P0 | Public | verified |
| Safe Mode pollution cleanup | Clear app-managed runtime pollution without deleting secrets. | Current | P0 | Public | verified |
| Node / npm / Claude CLI diagnostics | Check local tool availability. | Current | P0 | Public | verified |
| settings.json / env / registry / package.json diagnostics | Inspect relevant configuration state using safe summaries. | Current | P0 | Public | verified |
| Sensitive env masking | Avoid displaying credential-like environment values. | Current | P0 | Public | verified |
| Workspace / project path display-safe behavior | Avoid default full-path exposure in UI and reports. | Current | P0 | Public | verified |
| Package/share success basename display | Show successful package output without full path disclosure. | Current | P0 | Public | verified |
| Package/share sanitized error display | Show package errors without temp path exposure. | Current | P0 | Public | verified |
| Diagnostics displaySummary | Provide copied diagnostics summaries without sensitive detail. | Current | P0 | Public | verified |
| Electron singleInstanceLock | Reduce multi-instance resource contention. | Current | P0 | Public | verified |
| Async package/share flow | Keep the GUI responsive during packaging. | Current | P0 | Public | verified |
| Page switching during packaging | Allow navigation while packaging continues. | Current | P0 | Public | verified |
| Package progress card | Show active packaging progress state. | Current | P0 | Public | verified |
| Current stage display | Show the active packaging stage. | Current | P0 | Public | verified |
| Elapsed time live display | Show elapsed packaging time while the task runs. | Current | P0 | Public | verified |
| Package completion notification banner | Notify users when packaging completes. | Current | P0 | Public | verified |
| Persistent notification until user action | Keep completion notice visible until user action. | Current | P0 | Public | verified |
| View action opens share page and closes banner | Let users inspect the share result from the notification. | Current | P0 | Public | verified |
| Dismiss action closes banner | Let users dismiss the completion notification. | Current | P0 | Public | verified |
| Banner body acts as view action | Make the notification body navigate to the result. | Current | P0 | Public | verified |
| Notification enter / exit animation | Animate completion notification transitions. | Current | P0 | Public | verified |
| Share package success generation | Produce a share package through the current flow. | Current | P0 | Public | verified |
| Full path leaked: no | Keep public output display-safe by default. | Current | P0 | Public | verified |
| EPERM smoke status | Track recent smoke status while root cause remains open. | Current | P0 | Internal | verified smoke, root cause not fully closed |
| Real Claude launch not started | Keep real Agent launch outside current prototype. | Current | P0 | Public | verified negative |
| Terminal start not clicked | Keep terminal launch outside this docs phase. | Current | P0 | Internal | verified negative |
| SecretStore secret not read | Keep secrets outside renderer/docs/reports. | Current | P0 | Public | verified negative |

## P1 No-CLI Agent Usage Loop

| Name | Goal | Status | Version | Visibility | Evidence |
| --- | --- | --- | --- | --- | --- |
| Experience Mode | Let users choose Beginner, Standard, or Professional presentation level. | Planned | P1 | Public | planned |
| Guided First Launch | Guide first-time users through the minimum safe setup flow. | Planned | P1 | Public | planned |
| First Successful Run Flow | Help a user reach one confirmed successful Agent run. | Planned | P1 | Public | planned |
| Workspace Picker | Let users choose the workspace before diagnostics or launch. | Planned | P1 | Public | planned |
| Environment Check | Explain whether local prerequisites are ready. | Planned | P1 | Public | planned |
| Safe Agent Setup Wizard | Guide setup without exposing secrets or unsafe defaults. | Planned | P1 | Public | planned |
| Provider Setup | Configure provider choice and required settings. | Planned | P1 | Public | planned |
| Provider Transparency | Explain active provider/model/runtime state in user-safe language. | Planned | P1 | Public | planned |
| Can I Use Agent Now? | Give a clear readiness answer and next steps. | UI implemented (Readiness Panel) | P1 | Public | Phase 2A — 9 checks with verdict. Full guided flow still planned. |
| GUI Agent Launch with Confirmation | Launch an Agent only after explicit user confirmation. | UI implemented / real launch planned | P1 | Public | Phase 2B — confirmation UI with pre-flight checklist. Real launch disabled pending workspace picker + provider setup. |
| Agent Status Panel | Show running, failed, or completed Agent status. | Planned | P1 | Public | planned |
| User-safe Error Explanation | Convert technical failures into actionable user-safe guidance. | Planned | P1 | Public | planned |
| Secret-safe / display-safe default guardrails | Keep normal UI and reports safe by default. | Planned | P1 | Public | planned |
| Safe Share Package | Package shareable project context without credentials or private data. | Planned | P1 | Public | planned |
| Basic Redaction Report | Summarize what was removed or masked. | Planned | P1 | Public | planned |
| Basic Release Readiness Report | Produce a simple release-readiness summary. | Planned | P1 | Public | planned |
| JSON / Markdown Report Export basic version | Export basic reports in portable formats. | Planned | P1 | Public | planned |
| Storage & Path Control basic version | Give users basic control over app-managed paths. | Planned | P1 | Public | planned |
| Storage Cleanup Preview | Preview cleanup before files are removed. | Planned | P1 | Public | planned |
| Uninstall & Cleanup Assistant basic version | Help remove app-managed data safely. | Planned | P1 | Public | planned |
| App-managed Resource Ledger basic version | Track app-managed files and resources. | Planned | P1 | Public | planned |
| Package cancel / timeout / retry | Let users recover from long or failed package operations. | Planned | P1 | Public | planned |
| EPERM root-cause follow-up | Close the remaining packaging permission root cause. | Planned | P1 | Internal | planned |
| Package Size Breakdown | Show users what contributes to package size. | Planned | P1 | Public | planned |
| Basic Playwright UI Smoke | Add basic UI smoke verification. | Planned | P1 | Internal | planned |
| AI Terminal Workspace | Provide a workspace-centered terminal surface for controlled Agent work. | Planned | P1 | Public | planned |
| Agent Session Window | Show an Agent session in a dedicated UI area. | Planned | P1 | Public | planned |
| Multi-Agent Session Tabs | Organize multiple Agent sessions as tabs. | Planned | P1 | Public | planned |
| Context Chips | Show selected workspace/context inputs as compact chips. | Planned | P1 | Public | planned |
| Command Preview Cards | Preview commands before user confirmation. | Planned | P1 | Public | planned |
| Edit Preview Cards | Preview file edits before acceptance. | Planned | P1 | Public | planned |
| Terminal / Diff / Receipt / Handoff tabs | Separate session output, file changes, receipts, and handoff content. | Planned | P1 | Public | planned |
| Project Capsule | Summarize project identity, state, constraints, and next actions. | MVP complete | P1 | Public | Phase 1A–1F — data model, persistence, edit/restore, safety summary, workspace picker preview, path sanitization. Full workspace integration planned. |
| Environment Isolation MVP | Keep project/runtime environment effects scoped and explainable. | Planned | P1 | Public | planned |
| Provider-neutral Profiles | Support provider profiles without locking the product to one provider. | Planned | P1 | Public | planned |
| Skills Vault | Manage reusable skills or instructions as project-safe assets. | Planned | P1 | Public | planned |
| Task Card Builder | Convert a task into a clear executable card. | Planned | P1 | Public | planned |
| Context Handoff Markdown Export | Export handoff context as generic Markdown. | Planned | P1 | Public | planned |
| AI Work Receipt Basic | Produce a basic receipt of what the Agent did. | Planned | P1 | Public | planned |
| Beginner / Standard / Professional UI Modes | Adjust UI density and terminology by user level. | Planned | P1 | Public | planned |

## P2 Professional Enhancements

| Name | Goal | Status | Version | Visibility | Evidence |
| --- | --- | --- | --- | --- | --- |
| Professional Safety Console Dashboard | Provide advanced safety visibility for professional users. | Roadmap | P2 | Public | planned |
| VS Code Config Safety Scan | Inspect editor configuration for risky settings. | Roadmap | P2 | Public | planned |
| GitHub Before Publish Check | Check public-readiness before publishing. | Roadmap | P2 | Public | planned |
| Git / Repo Safety Check | Detect repository safety issues before sharing. | Roadmap | P2 | Public | planned |
| External Agent Tool Safety Scan | Check external Agent tooling risks. | Roadmap | P2 | Public | planned |
| Agent Tool Health Check | Summarize health of configured Agent tools. | Roadmap | P2 | Public | planned |
| Dependency & License Review | Report basic dependency and license risks. | Roadmap | P2 | Public | planned |
| IPC Contract Docs Generator | Generate IPC boundary documentation. | Roadmap | P2 | Internal | planned |
| Project Map / Architecture Map | Generate a high-level project map. | Roadmap | P2 | Public | planned |
| Runtime Evidence Panel | Show evidence behind runtime claims. | Roadmap | P2 | Public | planned |
| Safe Logs Viewer | View logs with safe defaults. | Roadmap | P2 | Public | planned |
| Support Bundle Sanitizer | Produce sanitized support bundles. | Roadmap | P2 | Public | planned |
| CLI / Headless Mode | Support non-GUI workflows for advanced users. | Roadmap | P2 | Public | planned |
| CI / GitHub Actions Integration | Add optional CI validation. | Roadmap | P2 | Public | planned |

## P3 Long-Term Vision

| Name | Goal | Status | Version | Visibility | Evidence |
| --- | --- | --- | --- | --- | --- |
| Human-supervised Multi-Agent Workflow Governance | Coordinate multiple Agents under human supervision. | Roadmap | P3 | Public | planned |
| External companion skill | Support this product as a companion in external Agent workflows. | Roadmap | P3 | Public | planned |
| Multi-Agent Provider Compatibility Center | Help compare provider compatibility. | Roadmap | P3 | Public | planned |
| Agent Runtime Isolation | Isolate Agent runtime side effects more strongly. | Roadmap | P3 | Public | planned |
| Team Safety Templates | Provide reusable team-level safety policies. | Roadmap | P3 | Public | planned |
| Workflow Observability | Provide higher-level workflow visibility. | Roadmap | P3 | Public | planned |
| Mobile / Chrome Companion | Add companion surfaces after desktop scope is stable. | Roadmap | P3 | Public | planned |
| Team Dashboard | Provide team-level workspace visibility. | Roadmap | P3 | Public | planned |
| Cloud backend | Add cloud features only after team edition is justified. | Roadmap | P3 | Public | planned |

## P4 Explicitly Not Doing

| Name | Goal | Status | Version | Visibility | Evidence |
| --- | --- | --- | --- | --- | --- |
| Private thinking notes | Do not publish private personal thinking in this repository. | Explicitly not doing | P4 | Not for public README | not applicable |
| Private business plans | Do not include private monetization plans in public docs. | Explicitly not doing | P4 | Not for public README | not applicable |
| Growth forecast | Do not include star-growth predictions in public docs. | Explicitly not doing | P4 | Not for public README | not applicable |
| Media strategy | Do not include private media strategy in public docs. | Explicitly not doing | P4 | Not for public README | not applicable |
| Career strategy | Do not include personal Career strategy in public docs. | Explicitly not doing | P4 | Not for public README | not applicable |
| Personal vault workflow | Do not include private note-vault workflow in public docs. | Explicitly not doing | P4 | Not for public README | not applicable |
| Competition packaging private language | Do not include private competition positioning language. | Explicitly not doing | P4 | Not for public README | not applicable |
| Author personal operations | Do not include private author operations plans. | Explicitly not doing | P4 | Not for public README | not applicable |
| Private learning material | Do not include private learning records. | Explicitly not doing | P4 | Not for public README | not applicable |

Private content was not written into this repository during this Phase 0 pass.

