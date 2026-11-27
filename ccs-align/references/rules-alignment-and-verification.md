# CCS Align — Rules Alignment, Sign-off, and Verification

## Phase 2 — Rules alignment (house → project → seat)

Every 6th hour of the hourly Worker Watch cycle (D4), the seat walks house → project → seat layers to detect and report rules conflicts. This is a **checklist**, not a parser. No `.cas` compiler.

### Cascade rules (from Notion CCS)

- Write once at HOUSE; seats inherit
- A leaf copy **shadows** the cascade (bug, not feature)
- Deny beats allow
- Siblings deny heavy buckets (`obs`, `note`, `person`) by default
- Fail closed: if no rule exists, deny

### Layer walk

| Layer   | Where to look (house box)                           | Bucket                          |
| ------- | --------------------------------------------------- | ------------------------------- |
| House   | `user-memory/` shared profile; Notion CCS `:root`   | `profile`, `standing`, `owns`   |
| Project | `.cmem-projects/<project>/`, repo `CLAUDE.md`       | project overrides               |
| Seat    | `agents/<uuid>/profile.md`, `agents/<uuid>/memory/` | leaf — must not duplicate house |

On a box with no agent-data tree, the report records `MISS: house-box paths` and exits cleanly.

### Conflict classes (v1)

| Code           | Pattern                                                                           | Agency                                                                            |
| -------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `SHADOW_HOUSE` | Leaf file contains a line that also exists at house (or starts with `House rule`) | Dry-run remove-from-leaf; apply only if `CLAUDE_MEM_CCS_ALIGN_PATCH_SHADOWS=true` |
| `DENY_ALLOW`   | Same bucket allow at one layer, deny at another                                   | Report only                                                                       |
| `DRIFT`        | House text changed; leaf still has old wording (partial prefix match)             | Report only                                                                       |
| `CLOCK_HEADER` | Top-of-prompt clock / "current time is" in a profile                              | Report only (house rule: no clock in the prefix)                                  |

### Rules report

Output: `~/.claude-mem/ccs-align/<viewerId>/rules-report.md` — dated, append-only sections. Each run appends a new section with a timestamp, a table of conflicts, any MISS entries, and a patches-applied count. Status rolls **up** to Prioritizer (never peer spam).

### Limited patch (D8 default off)

When `CLAUDE_MEM_CCS_ALIGN_PATCH_SHADOWS=true`:

1. Only `SHADOW_HOUSE` conflicts are patched — never `DENY_ALLOW`, `DRIFT`, or `CLOCK_HEADER`.
2. The would-be diff is written into the report **before** any patch is applied.
3. The leaf file is copied, duplicate lines are stripped, and the file is replaced atomically (temp + rename, same primitive as `CcsAlignMiddleCache`).
4. **Never patches `standing` / Focus / `always.md` / `never.md` / `danger.md` / `profile.md`.**
5. House files are never modified.

### Programmatic usage

```ts
import {
  walkRules,
  discoverLayerPaths,
  type RulesWalkerConfig,
} from "../../src/services/integrations/CcsAlignRulesWalker.js";

// Discover paths on the current box
const paths = discoverLayerPaths({ project: "claude-mem" });

const config: RulesWalkerConfig = {
  dataRoot: "~/.claude-mem",
  viewerId: "ccs-align",
  patchShadows: false, // report-only by default
  housePaths: paths.housePaths,
  projectPaths: paths.projectPaths,
  seatPaths: paths.seatPaths,
};

const result = walkRules(config);
// result.conflicts — array of detected conflicts
// result.misses — paths that were not found
// result.reportPath — path to the appended rules-report.md
// result.patchesApplied — number of SHADOW_HOUSE lines removed (0 if patchShadows=false)
```

## Phase 3 — Verify / sign-off (plan §3)

Phase 3 closes the plan loop. It proves the seat is hourly-runnable, documented, and honest about what it is not — it does **not** add runtime behavior.

**Prove the boundary, not the code (§3.1):**

- One scripted cycle: health → `search` → `timeline` → `get_observations` → `middle.jsonl`.
- A second cycle produces no duplicate lines (dedupe holds).
- Exclude one id → gone from the middle cache, still returned by the worker (`GET /api/observation/N`).
- A rules report is produced (or an explicit `MISS` on a box with no agent-data tree).
- User-facing strings say **Alex**, never "Az"; no "context compiler shipped / brainbeat is live / we compiled awareness" claims (only future / not-this-plan wording).

**Prove nothing regressed (§3.2):** run the tests in the Verification section below, including the #3931 pusher and transcript tests. #3931 behavior must stay: LFG/Orifice still get `[awareness]` lines from the **worker pusher**, not from Align.

**Anti-pattern grep (§3.3):** no `DELETE /api/observation`, no `notifyGrokBotAwareness`, no `processAgentResponse` reuse in the seat helpers (forbid/comment mentions are fine — the seat must not _use_ them).

**Sign-off (§3.4):** this skill can be run by a Worker Watch seat with no extra product context; the shipped defaults still match the D-rows; the Prioritizer can roll this up as "CCS Align Phase 0 green / Phase 1 marks / Phase 2 report."

See `plans/2026-09-09-ccs-align.md` §3 for the full contract.

## Later phases (documented, not implemented)

- **Full brainbeat / context compiler / `.cas` runtime** — future work, paper scaffold, out of this plan.
- **Attention trough / curse-salience, Focus/mouth egress enforcement** — different agents / backlog; hard forbids here.

See `plans/2026-09-09-ccs-align.md` "Explicit non-goals" for the full list.

## Verification (Phase 0 + Phase 1 + Phase 2)

```bash
bun test tests/integrations/ccs-align-middle-cache.test.ts
# Phase 0: format/truncate, needle match, append, dedupe, path safety, never-throw, cursor round-trip
# Phase 1: mark drop, diary present, tool ids not in middle.jsonl, viewer isolation,
#           unmark+rebuild, exclude-marks round-trip, buildExcludeSet, secure-isolation,
#           corrupt marks fail-closed, marked ids skipped on ingest

bun test tests/integrations/ccs-align-rules-walker.test.ts
# Phase 2: SHADOW_HOUSE detection (exact dup + "House rule" prefix), default report-only
#           (leaf unchanged), patchShadows=true (leaf loses duplicates, house unchanged),
#           never patches standing/always/never, MISS on absent paths, CLOCK_HEADER detection,
#           DENY_ALLOW detection, DRIFT detection, append-only report, atomic patch,
#           full walkRules integration, edge cases

# #3931 must not regress — LFG/Orifice still get [awareness] lines from the worker pusher, not Align
bun test tests/integrations/grok-bot-awareness-pusher.test.ts
```

Verification greps (plan §2.3):

```bash
# Report path documented
rg -n "rules-report" plugin/skills/ccs-align/SKILL.md
# expect ≥1

# Patch gated
rg -n "CCS_ALIGN_PATCH_SHADOWS" plugin/skills/ccs-align/SKILL.md
# expect ≥1
```

Live-box checks (house, not CI — a cloud VM may have no live worker; record a MISS if so):

- `curl -sS "http://127.0.0.1:$WORKER_PORT/api/health"` returns `status: ok`
- After one cycle, `~/.claude-mem/ccs-align/ccs-align/middle.jsonl` exists
- A second cycle with the same observations does **not** grow the file (dedupe)
- Mark observation N → next cycle drops N from `middle.jsonl`
- SQLite / `GET /api/observation/N` still returns the row (diary is authoritative)
- Linked tool-use ids on the mark never appear in `middle.jsonl`
- Viewer B's cache does not contain viewer A's unique eval token
- Unmark (remove from JSON) + cycle restores N on the next pull
- `profile.md` under any `agents/` path is byte-identical to before
- LFG/Orifice `memory/log/YYYY-MM.md` unchanged by Align
