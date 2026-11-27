---
name: bun-guidance
description: Mandatory pre-decision reference for building Aphrody's Bun-inspired pure-Rust (0 JSC) framework & runtime in `crates/` (grounded in fresh upstream `oven-sh/bun` code graph: 144 crates, 129 pure Rust / 15 JSC, 1,027 edges) AND for Bun 1.4.6+ native TS/JS features.
---

# Bun Guidance — Upstream Code Graph + Pure-Rust (0 JSC) Architecture in `crates/`

Grounded in a live code graph of fresh non-forked `oven-sh/bun` (`references/upstream-code-graph.md` in `bun-upstream`):
- **144 crates total**, **129 (89.6%) are 100% pure Rust (0 JSC)**, **only 15 touch JSC** (`bun_jsc` + 12 thin `*_jsc` adapters + `bun_runtime` + `bun_uws`).
- **2,694,331 lines of Rust**: **15,273 `#[inline]`**, **1,584 `#[cold]`**, only **4,426 `.clone()`** (`16.4 / 10k L`), only **95 `Box<dyn>`** (`0.35 / 10k L`).

## 1. Bun-Inspired Pure-Rust (Zero-JSC) Architecture in `crates/`

| Upstream `oven-sh/bun` pure-Rust pillar | Aphrody Labs pure-Rust pillar (**0 JSC**) | Key Primitives |
|---|---|---|
| `bun_core`, `bun_paths`, `bun_wyhash`, `bun_glob`, `bun_semver`, `bun_dotenv`, `bun_histogram` | `ay/crates/ay_core` + `aphrody-kit/crates/corelib` | `Arena<T>` + `SlotId(u32)`, `pod` (`zerocopy 0.8`), `wyhash`, `CoreError` (`#[cold]`), `CapabilityFlags` |
| `bun_sys`, `bun_errno`, `bun_spawn` | `aphrody/crates/sys/` + `aphrody/crates/os/` | `kiri_vmm` (WHPX/OpenVMM), `qemu_bridge` (`zerocopy 0.8` qcow2), `unixwin`, `compat_bridge`, `linux`, `android` |
| `bun_event_loop` (`MiniEventLoop`, `DeferredTaskQueue`) | `aphrody/crates/event_loop/` | Dual swap buffers, batched `next_tick` + microtasks, `DeferredTaskQueue`, `ConcurrentQueue` |
| `bun_router`, `bun_standalone_graph`, UI/Layout/Render | `aphrody/crates/framework/` + `ay/crates/{ay_design,ay_ui}` | Zero-copy `Router`, content-addressed bundle, `taffy` layout, `anyrender`, `wgpu 30` |
| `bun_runtime` + `cli` | `aphrody/crates/runtime/` + `ay/crates/ay_cli` | Zero-JSC `Runtime`, Wasm P2, static `enum Command` CLI |

> **Single canonical references**: see `../bun/SKILL.md` (Bun 1.4.6 native TS/JS equivalents) and `../bun/references/pure-rust-crates.md` (full Thin-LTO + `zerocopy 0.8` + CachyOS laws).

### Mandatory Bun-Grade Rust LTO Laws (from `mordant.toml`, `hawk.toml`, `REVIEW.md`, `src/CLAUDE.md`)

1. **Zero `Box<dyn Trait>` on hot paths**: closed `enum` dispatch, `SlotId(u32)` handles into `Arena<T>`, or link-time static dispatch (`bun_dispatch` pattern) so Thin-LTO (`lto = "thin"` + `ld.lld`, `--profile release-thin` / `--profile dist`) inlines across crate boundaries without Fat-LTO + `codegen-units = 1` OOMs on ~24 GB RAM hosts.
2. **`generic-body-not-generic` (Mordant rule)**: keep generic wrappers tiny (`#[inline]`) and outline non-generic logic into concrete inner functions to prevent monomorphization bloat.
3. **Hot vs Cold split**: `#[inline]` on hot loops/accessors; `#[cold]` + `#[inline(never)]` on error constructors, formatters, and slow logs.
4. **Zero-alloc hot loops**: use `AphrodyPath::push_scoped` (RAII truncate on `Drop`), `BoundedArray<T, N>`, `&[u8]` slices, and borrowed `RouteParam<'a>` — `redundant_clone` and `unnecessary_to_owned` are denied workspace-wide.
5. **Validate-first, allocate-last (Security & Correctness)**: bounds-check untrusted headers/counts before allocating; reject NULs, drive letters, and `..` escapes (`AphrodyPath::climbs_out`); never panic on user input; never swallow errors.
6. **Zero JSC / WebKit / V8 / QuickJS in `crates/`**: verify with `cargo tree --manifest-path crates/Cargo.toml -p aphrody-runtime`.
7. **Real percentiles (`HdrHistogram`), not averages**: benchmark with `--profile release-thin` / `--profile dist` (`lto = "thin"` + `ld.lld`) and report p50 / p95 / p99 / p99.9 ns.

## 2. Bun-First TS/JS Decision Matrix (for `apps/` & `packages/`)

| Instead of legacy Node / npm package | Use Bun native built-in | Authoritative types |
|---|---|---|
| `fast-glob`, `globby`, manual walk | `new Bun.Glob(pat).scanSync(dir)` | `packages/bun-types/bun.d.ts` |
| `toml`, `yaml`, `json5`, `fast-xml-parser` | `Bun.TOML.parse`, `Bun.YAML.parse`, `Bun.JSON5.parse`, `Bun.XML.parse` | `packages/bun-types/bun.d.ts` |
| `marked`, `escape-html`, `tar`, `zstd`, `sharp` | `Bun.markdown`, `Bun.escapeHTML`, `Bun.Archive`, `Bun.zstdCompressSync`, `Bun.Image` | `packages/bun-types/bun.d.ts` |
| `pg`, `mysql2`, `better-sqlite3`, `ioredis`, `@aws-sdk/client-s3` | `Bun.SQL`, `bun:sqlite`, `Bun.redis`, `Bun.s3` | `packages/bun-types/{sql,sqlite,redis,s3}.d.ts` |
| `bcryptjs`, `argon2`, `semver`, `uuid`, `node-cron` | `Bun.password`, `Bun.semver`, `Bun.randomUUIDv7()`, `Bun.cron` | `packages/bun-types/bun.d.ts` |
| `webpack`, `esbuild`, `eslint`, `prettier`, `execa`, `express` | `Bun.build()`, `bun lint`, `bun fmt`, `Bun.$`, `Bun.serve()` | `packages/bun-types/{bundle,shell,serve}.d.ts` |
