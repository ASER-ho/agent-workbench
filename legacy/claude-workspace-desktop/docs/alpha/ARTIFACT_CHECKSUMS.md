# Alpha Artifact Checksums

> **INVALIDATED — P0 PRIVACY BLOCKER (2026-07-25):** Retained for historical audit only. The installer, ASAR and blockmap below must not be uploaded or cited as release candidates. See `P0_PRIVACY_REMEDIATION_REPORT.md`.

Source/build commit: `58635c4437f77033cc9739d8be1e9f480041f2a6`
Prior artifact baselines: `327ab08` (Round 1), `3975ec8` (Round 2)
Source tree: `58635c4` (from current working tree)
`package-lock.json` SHA-256: `54715C432BA12977CC9E27544C3411D5E33CCF7D1105C65C88EFE42E8DC3AD16`
Platform: `win32-x64`

| Artifact | Bytes | SHA-256 | Build time |
| --- | ---: | --- | --- |
| `Claude Workspace Setup 0.1.0-alpha.1.exe` | 105112756 | `5C52EB7A2E331BD493E151A7DB16BB2206F2EF29AEA1860779B4393FD8C355CA` | 2026-07-19T18:22 (rebuild from 58635c4) |
| `Claude Workspace Setup 0.1.0-alpha.1.exe.blockmap` | 110000 | `31FEB51F40DD0D07D5EFC919934D8265D152B8354955E653C2BD1DBD7A228923` | 2026-07-19T18:22 (rebuild from 58635c4) |
| `win-unpacked/resources/app.asar` | 4119674 | `A5275419FC173A03D5B5539D5E840E5FB80ED5B7925F34C2F04BBE03CD6B43B9` | canonical dist repack (rebuild from 58635c4) |

Authenticode: `NotSigned`。

## Mapping statement

The table artifacts were generated in a new no-hardlink clean clone detached at the exact source commit above. Installed ASAR SHA-256 matched the canonical ASAR. Bit-for-bit NSIS reproducibility across separate build invocations is not claimed.

## R4-F1 correction

On 2026-07-25, the documented blockmap size was corrected from `109846` to the verified canonical size `110000` bytes. The blockmap file was not regenerated or modified, and its SHA-256 remains `31FEB51F40DD0D07D5EFC919934D8265D152B8354955E653C2BD1DBD7A228923`.
