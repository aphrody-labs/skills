---
name: bun-upstream-conventions
description: Clean Aphrody unified pure-Rust (0 JSC) + Bun 1.4.6 + CachyOS byte-compact workspace conventions (`Cargo.toml`, `.cargo/config.toml`, `crates/`, `apps/`, `packages/`, `patches/bun/`).
---

# Bun 1.4.6 + CachyOS Unified Zero-JSC Workspace Conventions

Canonical engineering rules live in `../bun/references/pure-rust-crates.md` and `../bun/SKILL.md` (single source of truth; zero duplication).

## Factual Repository Topology (Verified 2026-11-27)

1. **Pure-Rust Workspaces (`aphrody/crates/`, `ay/crates/`, `aphrody-kit/crates/`)**:
   - `#![forbid(unsafe_code)]` on application/core crates; **0 JSC, 0 WebKit, 0 V8, 0 QuickJS** in `Cargo.lock`.
   - Core primitives: `ay/crates/ay_core`, `aphrody-kit/crates/corelib`; Aphrody pillars: `aphrody/crates/{sys,event_loop,framework,runtime,ai,cloud,compiler,gaming,os,studio,tools,tree_sitter,tree_sitter_language,wasm,web,xtask}`.
   - Shipping profiles: `lto = "thin"` + `ld.lld` (`--profile release-thin`, `--profile dist`, `--profile compact`) — memory-safe on ~24 GB RAM hosts (no `lto = "fat"` + `codegen-units = 1` OOMs).
   - Binary/wire parsing: `google/zerocopy 0.8` (`FromBytes`, `IntoBytes`, `Immutable`, `KnownLayout`, `Unaligned`).
2. **Pure-Bun 1.4.6 TypeScript Runtime (`aphrody/apps/`, `aphrody-kit/packages/`)**:
   - `aphrody/apps/app/` — Unified Super App CLI, `Bun.serve` HTTP/SSE server, `bun:sqlite` WAL store, Code Mode MCP, ACP, Datacenter cluster (`PC + n1/n2/n3 + Cloudflare`).
   - `aphrody/.cloudflare/{edge,cdn}` + `aphrody/crates/cloud/edge` — Cloudflare Workers + R2.
   - `aphrody-kit/packages/*` — Canonical shared `@aphrody/*` packages (governed by `aphrody-kit/fleet.bom.toml`).
3. **Managed Upstream Bun Patches (`ay/patches/bun/`)**:
   - Ordered patch series applicable on upstream `oven-sh/bun` (`~/.claude/src/bun` at `66ac57e1a8f`).

## Byte, RAM & Code Compaction Rules

- **Zero-alloc hot paths**: `Arena<T>` + `SlotId(u32)`, `BoundedArray<T, N>`, `AphrodyPath::push_scoped`, `#[inline]` hot / `#[cold] #[inline(never)]` cold, zero `Box<dyn>` on hot loops, `too-large-for-stack = 512`, `trivial-copy-size-limit = 16`.
- **Clippy byte-discipline**: `redundant_clone`, `unnecessary_to_owned`, `needless_collect`, `clone_on_ref_ptr`, `inefficient_to_string`, `manual_string_new`, `large_types_passed_by_value`, `manual_memcpy` denied workspace-wide.
- **No bloat files**: zero redundant `Cargo.lock` in workspace member/library crates, zero uncompressed duplicate blobs, prefer `Bun.zstdCompressSync` for cold snapshots.
- **Verification**:
  - `cargo test` · `cargo clippy --workspace --exclude kiri-init --all-targets --no-deps -- -D warnings`
  - `cargo build --profile dist -p aphrody-runtime` / `cargo build --profile compact -p aphrody-runtime`
  - `bun run typecheck && bun run lint:ts && bun run test:ts && bun run test:ts:aot && bun run test:workers && bun run app:features && bun run app:graph && bun run app:doctor && bun run app:abi && bun run app:i18n`
