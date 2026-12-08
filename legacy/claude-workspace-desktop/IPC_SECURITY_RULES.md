# IPC Security Rules

This is a rule document. It defines intended boundaries and acceptance checks; it does not claim every future guard has already been implemented.

## Core Boundary

Renderer must receive only sanitized data. Main process owns filesystem, process, registry, SecretStore, and OS-level actions. Preload exposes narrow APIs only.

## Secret Rules

- Do not expose real credentials or SecretStore values to renderer.
- Do not expose `getSecret` or raw secret APIs through preload unless a future design explicitly approves it.
- Do not print or copy credential values in diagnostics, package/share, error messages, or reports.
- Keep stored key references and prefixes out of general UI unless a design explicitly marks them safe.

## Path Rules

- Default UI should use display-safe summaries such as basename, host, or sanitized labels.
- Full paths may exist internally for compatibility but should not appear in normal UI, copied reports, package/share output, or public docs.
- Local development paths belong in internal handoff notes, not public README or user-facing examples.

## Agent Launch Rules

- Current alpha docs must not claim real Agent launch is implemented.
- Future GUI Agent Launch with Confirmation must require explicit user confirmation.
- Future launch must require selected workspace, selected Provider/model, and visible status/error handling.
- No default launch.
- No silent launch.

## OS Side Effects

- Registry reads must stay read-only unless a future explicit feature says otherwise.
- System environment variables, shell profiles, VS Code global config, and non app-managed files must not be modified silently.
- Critical Action Guard is a future requirement; do not claim the current alpha fully implements it unless later evidence proves it.

## Package/Share Rules

- Exclude credentials, settings.json, memory, skills, project transcripts, and personal data by default.
- Show sanitized package status and errors.
- Avoid GUI main-process blocking during long packaging jobs.
