---
name: windows-whpx-cli
description: "Build and benchmark a native Windows Linux microVM CLI directly on Windows Hypervisor Platform (WHPX) using Rust (crates/os/kiri_vmm, crosvm, OpenVMM, libkrun) with virtio-fs DAX and virtio-vsock to outperform WSL2 and MSYS2."
---

# Native Windows WHPX MicroVM CLI (`crates/os/kiri_vmm`)

Doc de référence scientifique complète : `docs/architecture/windows-whpx-vmm.mdx`.

## Règle fondamentale

Ne jamais contourner le problème en délégant à `wsl.exe` ou à MSYS2/Cygwin. L’objectif est un VMM Rust natif `x86_64-pc-windows-msvc` pilotant directement **WHPX** (*Windows Hypervisor Platform*, `WinHvPlatform.dll`) via **`microsoft/openvmm` (`v0.5.0`)**, sans virtualisation imbriquée Hyper-V et sans le goulot 9P de WSL2.

## Repérage dans le monorepo

Toujours scanner le dépôt via `git ls-files src/kiri crates/os/kiri_vmm crates/os/kiri_init src/wsl`.
- `crates/os/kiri_vmm/src/whpx/mod.rs` & `ffi.rs` + `src/bin/kiri-whpx.rs` : probe `WinHvPlatform.dll` + lancement réel d’`openvmm.exe --hv --single-process --guest-shutdown-action exit:0 --virtio-fs-bus mmio` sur notre noyau `Linux 7.3.5-cachyos-aphrody+` (`.cache/linux7-cachyos/`), avec discipline Fat-LTO (`0` `Box<dyn>` dans `whpx`/`kiri-whpx`, `0` `std::mem::zeroed`, `clippy::all = "deny"`).

## Benchmarks mesurés (30 exécutions, `.cache/benchmarks/whpx-vs-wsl2-msys2.json`)

| Charge (30 runs via `tools/bench-whpx-vs-wsl2-msys2.ts`) | WHPX (`openvmm` + Linux 7.3.5) | WSL2 (`aphrody-bench`) | MSYS2 |
| :--- | :--- | :--- | :--- |
| Boot à froid + `poweroff` (mur) | `p50=233.178ms` (`p95=235.999ms`, `min=231.346ms`) | *N/A* (appel chaud `p50=116.469ms`) | *N/A* (appel chaud `p50=62.967ms`) |
| `1000× fork+exit` | mur `p50=319.514ms` / **invité `p50=83.99ms`** | `p50=350.148ms` | `p50=16283.146ms` (`p95=17366.569ms`) |
| `1000× stat()` sur dossier hôte | mur `p50=370.903ms` (`virtio-fs mmio`, invité `p50=135.102ms`) | `p50=881.218ms` (`p95=909.535ms` sur `/mnt/c` 9P) | `p50=87.392ms` (NTFS direct) |

Le CLI WHPX (même en démarrage à froid complet par requête) est déjà **~51× plus rapide que MSYS2** en mur (`~194×` côté noyau invité) sur `1000× fork` et **2,38× plus rapide que WSL2 `/mnt/c` (9P)** sur `1000× stat()` ; l’étape suivante reste le daemon chaud persistant sur `virtio-vsock` pour viser **< 10 ms** en appel à chaud.
