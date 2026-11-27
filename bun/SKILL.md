---
name: "bun"
description: "bun reference (CLI, runtime API, upstream docs), bun:ffi bridge to native C ABIs, zero-dependency / zero-bunx package rules with native replacements (Bun.SQL, bun:sqlite, Bun.S3Client, Bun.Image, Bun.serve, Bun.Glob, bun fmt, bun check, bun build --compile). Use BEFORE any choice of JS/TS tool, script, test, format, typecheck, bundling, FFI, SQL, shell, HTTP, or when writing package.json/tsconfig: bun replaces node, npm, npx, bunx, tsc, prettier, biome, oxlint, eslint, vite, vitest, jest, esbuild."
---

# bun (Single Canonical Reference — Bun 1.4.6 / `fleet.bom.toml`)

Rule: if Bun does it natively, use zero third-party Node/npm tools.
Version source of truth: `bun --version` and `aphrody-kit/fleet.bom.toml` (`bun = "1.4.6"`). Command list: `bun --help`; per command: `bun <command> --help`.

## Native Equivalents (Zero Legacy npm)
- **Typecheck / Lint / Format**: `bun check` (not `tsc`/`tsgo`) · `bun lint [--fix]` (not `eslint`/`oxlint`/`biome`) · `bun fmt [--check|--staged]` (not `prettier`/`biome`).
- **Test / Build / Compile**: `bun test` (not `vitest`/`jest`) · `bun build` / `bun build --compile` (not `vite`/`esbuild`/`webpack`).
- **Data / Parsers / Crypto / FS**: `Bun.SQL`, `bun:sqlite`, `Bun.redis`, `Bun.s3`, `new Bun.Glob(pat).scanSync(dir)`, `Bun.TOML.parse`, `Bun.YAML.parse`, `Bun.JSON5.parse`, `Bun.XML.parse`, `Bun.markdown`, `Bun.escapeHTML`, `Bun.Archive`, `Bun.zstdCompressSync`, `Bun.Image`, `Bun.password`, `Bun.semver`, `Bun.randomUUIDv7()`, `Bun.cron`, `Bun.serve()`, `Bun.$`, `bun:ffi`.

## Windows
- `bun upgrade` extracts with `powershell Expand-Archive` and ignores its exit code; when launched from pwsh 7, clear `PSModulePath=` (`PSModulePath= bun upgrade --canary`).
- On Windows with winget, avoid duplicate portable winget installs when `%USERPROFILE%\.bun\bin\bun.exe` is already installed.

## Progressive References (Single Deduplicated Tree)
- [references/zero-dep.md](references/zero-dep.md): zero `bunx`, empty `dependencies`, canonical `package.json`/`tsconfig`, replacement table, verification checklist.
- [references/ffi.md](references/ffi.md): `bun:ffi` bridge to native C ABIs.
- [references/pure-rust-crates.md](references/pure-rust-crates.md): Bun-inspired pure-Rust (0 JSC) architecture, `zerocopy 0.8`, Thin-LTO + CachyOS workspace laws.
- Upstream `oven-sh/bun` & `aphrody-labs/bun` (`bun bd`, JSC/WebKit pin, BuildKite, AI policy): `../bun-upstream/SKILL.md` + `../bun-upstream/references/upstream-code-graph.md`.
