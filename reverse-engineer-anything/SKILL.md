---
name: reverse-engineer-anything
description: "Reverse engineer native, managed, Electron/JavaScript, packaged, firmware, and browser targets with REA. Use shipped-artifact or requested runtime evidence to explain features, compare versions, decompile code, or guide a reconstruction. Skip REA for ordinary source-repository architecture analysis. Also routes REA release changelogs, REA CI and test-suite audits, and REA tool, CLI and MCP contract design."
metadata:
  version: "42"
---
# REA: reverse engineer anything

`references/core.md` is the former body of this skill (REA investigation workflow): read it first. The REA project maintenance references follow.

Read the reference that matches the task in full before acting. Paths written inside reference files are relative to this skill's directory (the one holding this SKILL.md). Where a reference names another merged skill, open `references/<name>.md`; its helper files are under `references/<name>/`.

| Reference | Use when |
| --- | --- |
| [references/core.md](references/core.md) | Former body of this skill (REA investigation workflow; read first) |
| [references/native-and-artifacts.md](references/native-and-artifacts.md) | Inspecting native binaries, packaged archives, firmware, and shipped artifacts |
| [references/javascript-applications.md](references/javascript-applications.md) | Reverse engineering Electron, browser, and JavaScript-packaged applications |
| [references/android-applications.md](references/android-applications.md) | Reverse engineering Android APKs, DEX bytecode, and mobile packages |
| [references/runtime-observation.md](references/runtime-observation.md) | Capturing and analyzing live runtime behavior and dynamic traces |
| [references/evidence-workflows.md](references/evidence-workflows.md) | Structuring evidence chains, comparisons, and reconstruction notes |
| [references/connection-and-recovery.md](references/connection-and-recovery.md) | Managing REA sessions, tool connections, and failure recovery |

<!-- merge-skill-families:v1 -->
