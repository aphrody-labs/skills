---
name: bun-upstream-conventions
description: Clean Aphrody unified pure-Rust (0 JSC) + Bun 1.4.6 + CachyOS byte-compact workspace conventions (`Cargo.toml`, `.cargo/config.toml`, `crates/`, `apps/`, `packages/`, `patches/bun/`).
---

# Bun 1.4.6 + CachyOS Unified Zero-JSC Workspace Conventions

The legacy forked `oven-sh/bun` source tree (141 C++/JSC/Rust crates) is purged. Upstream Bun engineering laws (`mordant.toml`, `hawk.toml`, `REVIEW.md`, 144-crate code graph in `bun-upstream`) are combined with **CachyOS optimized package flags** (`x86-64-v3`, `lld`, `--gc-sections`, `--icf=safe`, `-z,pack-relative-relocs`, `-z,relro,-z,now`, `Fat-LTO`, `panic = "abort"`, `strip = "symbols"`).

## Clean Repository Topology

1. **Pure-Rust Workspace (`crates/`, `Cargo.toml`, `clippy.toml`, `.cargo/config.toml`)**:
   - `#![forbid(unsafe_code)]` at workspace level; 0 JSC, 0 WebKit, 0 V8, 0 `bun.lock`, 0 dirty `.ts`/`package.json` tooling scripts.
   - Core Bun-modeled zero-JSC pillars: `crates/{core,sys,event_loop,framework,runtime,design,tree_sitter,tree_sitter_language}` (`aphrody-rt`).
   - Domain directories: `crates/{ai,browser,cloud,compiler,dioxus,gaming,gpu,gpui,nsh,os,studio,tools,wasm,xtask}`.
   - Shipping profiles: `--profile dist` (speed Fat-LTO `opt-level=3`) and `--profile compact` (CachyOS/Bun byte-compact Fat-LTO `opt-level="z"`, `codegen-units=1`, `panic="abort"`, `strip="symbols"`).
2. **Pure-Bun TypeScript Runtime (`apps/`)**:
   - `apps/app/` — Unified Super App CLI, `Bun.serve` HTTP/SSE server, `bun:sqlite` WAL store, MCP Code Mode, ACP, Datacenter cluster (`PC + n1/n2/n3 + Cloudflare`), and boundary/graph guards (`bun run app:features`, `bun run app:graph`).
   - `apps/workers/{edge,material-cdn,media-cdn}` — Cloudflare Workers cleanly separated from `crates/cloud/edge`.
   - `scripts/` — Standalone Bun/TS repo tooling (`nt/`, `android/aosp/`, `browser/`, `drive/`).
3. **Shared JS/TS Packages (`packages/`)**:
   - `packages/{bun-types,astryx,base-ui,kumo}` — 0 `Cargo.toml` inside `packages/`.
4. **Managed Upstream Bun Patches (`patches/bun/`)**:
   - Ordered patch series (`patches/bun/series` + `patches/bun/*.patch`) applicable on upstream `oven-sh/bun`.

## Byte, RAM & Code Compaction Rules

- **Zero-alloc hot paths**: `Arena<T>` + `SlotId(u32)`, `BoundedArray<T, N>`, `AphrodyPath::push_scoped`, `#[inline]` hot / `#[cold] #[inline(never)]` cold, zero `Box<dyn>` on hot loops, `too-large-for-stack = 512`, `trivial-copy-size-limit = 16`.
- **Clippy byte-discipline**: `redundant_clone`, `unnecessary_to_owned`, `needless_collect`, `clone_on_ref_ptr`, `inefficient_to_string`, `manual_string_new`, `large_types_passed_by_value`, `manual_memcpy` denied workspace-wide.
- **No bloat files**: zero redundant `Cargo.lock` in workspace member/library crates, zero uncompressed duplicate blobs, prefer `Bun.zstdCompressSync` for cold snapshots.
- **Verification**:
  - `cargo test` · `cargo clippy --workspace --exclude kiri-init --all-targets --no-deps -- -D warnings`
  - `cargo build --profile dist -p aphrody-runtime` / `cargo build --profile compact -p aphrody-runtime`
  - `bun run typecheck && bun run lint:ts && bun run test:ts && bun run test:ts:aot && bun run test:workers && bun run app:features && bun run app:graph && bun run app:doctor && bun run app:abi && bun run app:i18n`
