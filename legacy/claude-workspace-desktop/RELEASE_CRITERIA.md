# Release Criteria

Release gates are evidence-based. A status claim must cite the commit, smoke result, or report that proves it.

## Alpha Release Blocking Criteria

Alpha must not proceed if any of the following are true:

- Public docs contain full local absolute paths or credential-like examples.
- Public docs claim GUI Agent Launch, Can I Use Agent Now?, Agent Status Panel, Project Capsule, Environment Isolation MVP, Skills Vault, Task Card Builder, Context Handoff, Work Receipt, or Professional Safety Console are current implemented features.
- Public docs claim Agent Workbench is a completed full-repository rename.
- Default UI, diagnostics, copied reports, package/share output, or docs expose credentials, SecretStore values, or full sensitive paths.
- Package/share has no success-path or sanitized-error evidence.
- Safe Mode or diagnostics can delete secrets or non app-managed files.
- Build status is claimed without citing the exact commit.
- Any push, tag, add remote, real Agent launch, or dependency install occurs without explicit authorization.

## Must-Have Evidence

- Current git status before acceptance.
- Exact changed files.
- Diff summary by file.
- Build result with exact commit, or explicit note that build was not re-run.
- Package/share evidence with exact smoke result, or explicit note that package/share was not re-run.
- Human visual smoke result with exact commit, or explicit note that manual smoke was not executed.
- Manual UI smoke checklist status (pending/executed).
- Path leak scan.
- Credential scan.
- Misleading roadmap/current-scope scan.
- Safety checklist result.

## Docs Acceptance Checklist

- README aligns with `PROJECT_DECISION_LOG.md` and `IMPLEMENTATION_SOURCE_OF_TRUTH.md`.
- README is a concise public entry point, not the full backlog.
- Full demand pool lives in `docs/PRODUCT_BACKLOG_FULL.md`.
- Public roadmap summary lives in `docs/PUBLIC_ROADMAP.md`.
- Current verified features and roadmap items are separated.
- P0 / P1 / P2 / P3 are retained.
- P4 Explicitly not doing is present.
- Safety is described as a default guardrail and differentiator, not the only product mainline.
- Professional Safety Console is 1.x Professional Mode / Developer Mode, not default homepage.
- GUI Agent Launch with Confirmation is a planned 1.0 mainline need, not current completed scope.
- Private content is excluded from public docs.

## Safety Boundary Checklist

- No real Agent launch by default or silently.
- No SecretStore secret read/output.
- No credential, cookie, or SecretStore value in docs/reports.
- No full sensitive local path in public docs.
- No system env, registry, shell profile, or global editor config write unless explicitly authorized.
- No deletion of non app-managed files.
- No push, tag, add remote, or release without explicit authorization.

## Alpha Criteria

Alpha may be considered when:

- Product positioning is corrected to No-CLI Agent Desktop Workspace.
- README clearly states current scope, roadmap, limitations, and doc links.
- Agent Workbench is described only as the proposed public-facing direction during transition.
- No real credential, SecretStore value, or full sensitive local path appears in default UI/report outputs or public docs.
- Package/share success path or sanitized error path has cited smoke evidence.
- Safe Mode and diagnostics do not delete secrets or non app-managed files.
- GitHub alpha checklist and release notes exist or are explicitly tracked as pending.

## Beta Criteria

Beta requires:

- Guided First Launch exists.
- Workspace Picker exists.
- Provider Setup and Provider Transparency are understandable for normal users.
- Can I Use Agent Now? gives user-safe next steps.
- GUI Agent Launch with Confirmation exists and is user-controlled.
- Agent Status Panel exists.
- Package cancel / timeout / retry is planned or implemented.
- Browser Playwright smoke and real Electron E2E remain green, with browser-only skips reported explicitly.

## 1.0 Criteria

1.0 requires a normal user to complete one safe Agent usage loop without command line:

Install -> first launch -> choose experience mode -> choose workspace -> check environment -> configure Provider / API Key -> Can I Use Agent Now? -> user-confirmed Agent launch -> status -> user-safe error explanation -> safe share -> basic report.

1.0 must not ship with:

- Hardcoded personal paths in product behavior.
- Default or silent real Agent launch.
- Credential exposure in renderer, copied reports, diagnostics, logs, or package output.
- System env / registry modification without explicit user confirmation.
- Deletion of non app-managed files.
- Professional Safety Console as the default homepage.
