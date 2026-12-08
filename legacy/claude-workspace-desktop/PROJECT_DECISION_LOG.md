# PROJECT_DECISION_LOG

This file records important product and engineering decisions for Claude Workspace Desktop.

## P4.5 / GitHub Alpha Preparation / Product Mainline Correction

### Date / Phase

P4.5 / GitHub alpha preparation / product mainline correction

### Decision

Claude Workspace Desktop's first product mainline has been corrected from:

AI Workspace Safety Console / Professional Safety Console / Release Readiness Platform

to:

A local desktop companion for setting up, launching, and safely managing Claude Code / AI coding agents.

Chinese positioning:

Claude Workspace Desktop 是一个面向 Claude Code / Codex / AI Agent 的本地桌面工作区管理器，让用户不用命令行也能完成环境诊断、Provider 配置、Agent 启动、安全分享和基础发布验收。

Security capabilities remain important, but they are default guardrails and differentiators in the Agent usage flow, not the only product mainline.

Professional Safety Console should be treated as Professional Mode Preview / Developer Mode / 1.x Roadmap. It must not be treated as the default homepage or the core 1.0 product flow.

The 1.0 product mainline is:

Experience Mode -> Workspace Picker -> Environment Check -> Provider Setup -> Can I Use Agent Now? -> GUI Agent Launch with Confirmation -> Agent Status Panel -> Safe Share -> Basic Redaction / Release Readiness Reports -> Basic Storage / Uninstall Control.

### Rationale

Professional Safety Console has value as a future professional mode and visual demo, but making it the default homepage or only product line would push the project toward:

* SOC-style security dashboard
* industrial monitoring dashboard
* release readiness platform
* professional security governance tool

That would drift away from the more important 1.0 goal: helping ordinary users complete one safe AI Agent usage loop without using command line.

### Scope / Impact

This decision affects future updates to:

* README
* TASK_BOARD
* IMPLEMENTATION_SOURCE_OF_TRUTH
* RELEASE_CRITERIA
* KNOWN_RISKS
* GitHub alpha messaging
* competition materials
* 1.0 roadmap
* future UX hierarchy

### Safety Boundary

* Do not launch a real Agent by default.
* Do not silently launch a real Agent.
* Do not launch an Agent before the user selects a workspace.
* Do not launch an Agent before Provider / model / risk context is shown.
* Do not read SecretStore secrets.
* Do not expose API keys, tokens, secrets, or full local paths.
* Do not modify system env, registry, shell profile, or global VS Code configuration by default.
* Do not delete non app-managed files.
* Future GUI Agent Launch is allowed only after explicit user confirmation.

Future GUI Agent Launch with Confirmation must show:

* current workspace
* current Provider / model
* action to be executed
* risk explanation
* user confirmation
* sanitized event record
* user-safe error explanation on failure

### Follow-up Actions

Later tasks should address the following, but this stage does not implement them:

* Rebuild TASK_BOARD.md around the No-CLI Agent usage loop.
* Update README alpha wording.
* Add IMPLEMENTATION_SOURCE_OF_TRUTH.md.
* Add RELEASE_CRITERIA.md.
* Add KNOWN_RISKS.md.
* Mark Professional Safety Console as Professional Mode Preview / 1.x Roadmap, not the default homepage.
* Keep 1.0 focused on the No-CLI Agent usage loop.

### Explicit Non-Goals For This Stage

This stage does not implement:

* Professional Safety Console real code
* full Provider Gateway
* full Claude Code GUI
* multi-Agent session manager
* cloud Agent platform
* MCP / Plugin marketplace
* VS Code extension
* auto update
* Critical Action Guard
* mobile app
* new runtime features
