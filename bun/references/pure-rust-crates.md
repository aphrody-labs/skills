# Pure-Rust (0 JSC) & CachyOS Workspace Conventions (Bun-Inspired)

Single factual reference for Aphrody Labs Rust workspaces (`aphrody`, `ay`, `aphrody-kit`), grounded in `oven-sh/bun` (144 crates: 129 pure Rust / 15 JSC, 2.69M Rust LOC) and `aphrody-kit/fleet.bom.toml`.

## Verified Workspace Topology
- **Core primitives**: `ay/crates/ay_core` (`Arena`, `SlotId`, `pod`/zerocopy, `wyhash`) and `aphrody-kit/crates/corelib` (pure-Rust `#![forbid(unsafe_code)]`, `zerocopy 0.8`).
- **Aphrody runtime pillars (`aphrody/crates/`)**: `sys`, `event_loop`, `framework`, `runtime`, `os`, `cloud`, `gaming`, `studio`, `ai`, `compiler`, `tools`, `tree_sitter`, `tree_sitter_language`, `wasm`, `web`, `xtask`.
- **Zero embedded JS engines in `crates/`**: 0 JSC, 0 WebKit, 0 V8, 0 QuickJS in `Cargo.lock` across `aphrody`, `ay`, and `aphrody-kit`.

## Mandatory Rust & LTO Laws
1. **Memory-safe Thin-LTO**: use `wild` + local cache in dev and `lto = "thin"` + `ld.lld` (`--profile release-thin` / `--profile dist` / `--profile compact`) on ~24 GB RAM hosts. Avoid `lto = "fat"` + `codegen-units = 1` OOMs.
2. **Zero `Box<dyn Trait>` on hot paths**: closed `enum` dispatch or `SlotId(u32)` handles into `Arena<T>`.
3. **`generic-body-not-generic`**: keep generic wrappers tiny (`#[inline]`) and outline non-generic logic into concrete inner functions.
4. **Hot vs Cold split**: `#[inline]` on hot loops/accessors; `#[cold]` + `#[inline(never)]` on error constructors, formatters, and slow logs.
5. **Zero-copy binary parsing (`google/zerocopy 0.8`)**: use `#[derive(FromBytes, IntoBytes, Immutable, KnownLayout, Unaligned)]` + `#[repr(C)]` + `zerocopy::{little_endian,big_endian}` with compile-time `const _: () = assert!(size_of::<T>() == N);` instead of `mem::transmute`, `from_raw_parts`, or manual offset indexing.
6. **Zero-alloc hot loops & Clippy discipline**: deny `redundant_clone`, `unnecessary_to_owned`, `needless_collect`, `manual_memcpy`; never `.unwrap()` on fallible OS/user paths; validate untrusted headers before allocating.
7. **Real percentiles**: benchmark release builds (`--profile release-thin` / `--profile dist`) and report p50 / p95 / p99 / p99.9.
