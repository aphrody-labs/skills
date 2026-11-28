#!/usr/bin/env bun
/**
 * 2026 Skills Repository Auditor & Catalog Generator (Bun native, zero deps).
 * Enforces:
 * - Valid YAML frontmatter (`name`, `description`)
 * - Short implicit 2026 naming (no legacy `aphrody-` prefix on skill dirs/names)
 * - Body <= 24,000 bytes (Antigravity progressive-disclosure limit)
 * - Zero hardcoded machine-local paths (`/home/ay`, `C:\src`, `C:/src`)
 * - Zero symlinks
 * - Generates `catalog.json` and categorized `README.md` when `--write` is passed.
 */
import { existsSync, lstatSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const ROOT = resolve(dirname(Bun.fileURLToPath(import.meta.url)), "..");
const MAX_BODY_BYTES = 24_000;
const HOME_RE = /\/home\/ay\b|C:\\src\b|C:\/src\b/;
const SKIP = new Set([".git", ".github", "scripts", "node_modules"]);

interface SkillEntry {
  name: string;
  description: string;
  bytes: number;
  category: string;
}

function categorize(name: string): string {
  if (/^(rust|zerocopy|unsafe|cargo|lint|wasm|webassembly|low-level|formal|recursion|async|perf|torvalds)/.test(name)) return "Rust, Systems & Formal";
  if (/^(bun|typescript|modern-web|web-|webkit|jetstream|chromium|dioxus|gpui|nsh|bevy|rio|wgpu|vulkan|directx|nvidia|amd|intel|3dviz)/.test(name)) return "Runtime, GPU & Web";
  if (/^(design|ui-|google-design|generative-ui|impeccable|stitch|banner|brand|humanizer|no-slop|clear-writing|replica)/.test(name)) return "Design, UI & Prose";
  if (/^(android|kotlin|docker|containers|fleet|edge|cloudflare|depot|github|git-|build-|release|babysit|childhood|standup|handoff|pathfinder|refactor|make-plan|do$|autonomous|monorepo|upstreams|corpus|learn|smart-explore|tree-sitter|tui-test|agent-|filmcraft|factory|cli-|mode-|weekly-|oh-my-|research-|conversations|ccs-)/.test(name)) return "Platform, Tooling & Workflows";
  return "General";
}

const errors: string[] = [];
const skills: SkillEntry[] = [];

for (const entry of readdirSync(ROOT).sort()) {
  if (SKIP.has(entry) || entry.startsWith(".")) continue;
  const dir = join(ROOT, entry);
  const st = lstatSync(dir);
  if (st.isSymbolicLink()) {
    errors.push(`${entry}: symlink forbidden`);
    continue;
  }
  if (!st.isDirectory()) continue;

  if (entry.startsWith("aphrody-")) {
    errors.push(`${entry}: legacy 'aphrody-' prefix forbidden; use short implicit name`);
  }

  const md = join(dir, "SKILL.md");
  if (!existsSync(md)) {
    errors.push(`${entry}: missing SKILL.md`);
    continue;
  }

  const raw = readFileSync(md, "utf8");
  const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!fm) {
    errors.push(`${entry}: missing YAML frontmatter`);
    continue;
  }

  const nameMatch = fm[1]!.match(/^name:\s*["']?([^"'\n]+)["']?/m);
  const descMatch = fm[1]!.match(/^description:\s*["']?([^"'\n]+)["']?/m);
  const name = nameMatch?.[1]?.trim() ?? "";
  const description = descMatch?.[1]?.trim() ?? "";
  const bodyBytes = Buffer.byteLength(fm[2] ?? "", "utf8");

  if (!name) errors.push(`${entry}: missing frontmatter name`);
  if (!description) errors.push(`${entry}: missing frontmatter description`);
  if (name && name !== entry) errors.push(`${entry}: frontmatter name '${name}' != dir '${entry}'`);
  if (name.startsWith("aphrody-")) errors.push(`${entry}: legacy 'aphrody-' frontmatter name forbidden`);
  if (bodyBytes > MAX_BODY_BYTES) errors.push(`${entry}: body ${bodyBytes}B exceeds ${MAX_BODY_BYTES}B`);
  if (HOME_RE.test(raw)) errors.push(`${entry}: hardcoded machine-local path detected`);

  skills.push({ name: name || entry, description, bytes: bodyBytes, category: categorize(entry) });
}

if (process.argv.includes("--write") && errors.length === 0) {
  writeFileSync(
    join(ROOT, "catalog.json"),
    JSON.stringify({ schema: "2026-skills-v1", count: skills.length, skills }, null, 2) + "\n",
  );
  const byCat = new Map<string, SkillEntry[]>();
  for (const s of skills) {
    const list = byCat.get(s.category) ?? [];
    list.push(s);
    byCat.set(s.category, list);
  }
  const lines = [
    "# Skills Catalog",
    "",
    `> ${skills.length} skills · short implicit 2026 naming · <= 24 KB progressive-disclosure bodies · zero hardcoded paths · verified by \`bun scripts/audit-skills.ts\`.`,
    "",
  ];
  for (const [cat, list] of [...byCat.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    lines.push(`## ${cat} (${list.length})`, "", "| Skill | Description |", "|---|---|");
    for (const s of list) {
      lines.push(`| \`${s.name}\` | ${s.description.replace(/\|/g, "\\|")} |`);
    }
    lines.push("");
  }
  writeFileSync(join(ROOT, "README.md"), lines.join("\n"));
}

console.log(JSON.stringify({ ok: errors.length === 0, count: skills.length, errors }, null, 2));
if (errors.length > 0) process.exit(1);
