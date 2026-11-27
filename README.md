# Aphrody Skills

Shared, linted, progressive-disclosure Antigravity skills mounted as a shallow git submodule at `.agents/skills` across all Aphrody Labs repositories and linked globally in `~/.gemini/config/skills.json`.

Paired with [`aphrody-labs/aphrody-plugins`](https://github.com/aphrody-labs/aphrody-plugins) (`.agents/plugins`) with zero skill overlap.

## Submodule Setup

```sh
git submodule add -b main --depth 1 https://github.com/aphrody-labs/aphrody-skills.git .agents/skills
git config -f .gitmodules submodule..agents/skills.shallow true
```

## Lint

```sh
python3 scripts/lint-skills.py .
```
