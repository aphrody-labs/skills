---
name: fleet-bom
description: >-
  Audit, reconcile, and enforce Aphrody Labs multi-repo Fleet BOM (toolchains,
  Cargo crates, Bun catalogs, SHA-pinned GitHub Actions), reusable CI/CD
  workflows, anti-hardcode gates, and workspace boundaries/CAS across all 7 repos.
---

# Fleet BOM, Anti-Hardcode & Workspace Boundaries

Single Source of Truth: `~/src/aphrody-kit/fleet.bom.toml` + `~/src/aphrody-kit/fleet.json`.

## Core Commands

```bash
# Audit all 7 repos (toolchains, crates, packages, GH Action SHAs, reusable CI)
bun scripts/ci.ts bom audit

# CI gate: fails on ANY drift (safe, major, pinned)
bun scripts/ci.ts bom check --repos aphrody

# Reconcile clean repos mechanically (defaults to --dry-run)
bun scripts/ci.ts bom sync --apply --repos gpui-store,gs,nie

# Generate a thin ~25-line reusable CI caller for any repo
bun scripts/ci.ts bom render-ci <repo>

# Anti-hardcode (ast-grep + cargo-deny + ratchet) & workspace boundaries + CAS
bun run hardcode:audit
bun run ws:boundaries
```

## Non-Negotiable Rules

1. Never leave `major` or `=X.Y.Z` crate/package drifts unfixed behind opt-in flags; migrate them at the source and verify manifest/test health.
2. Pin every third-party GitHub Action to its verified 40-char commit SHA (`gh api repos/<owner>/<repo>/commits/<tag> --jq .sha`) in `fleet.bom.toml`.
3. Prefer calling `aphrody-labs/aphrody-kit/.github/workflows/reusable-{bun,rust,hygiene,release}.yml@main` over copy-pasting CI jobs.
