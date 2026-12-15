# Skills, Agents & Tools Integration Guide (for Antigravity CLI / `agy`)

This file documents the 5 requested agent/skill ecosystems (+ local `design-taste-frontend`) inspected on `2026-12-16`, what each provides, exact Antigravity CLI (`agy`) setup commands, and how to combine them when building Phase 2 from [`RESEARCH_AND_SPEC.md`](file:///d:/newpc/RESEARCH_AND_SPEC.md) and [`data/apps.json`](file:///d:/newpc/data/apps.json).

> **Installed & Connected Status (verified `2026-12-16`):**
> - **Connected globally for both Antigravity IDE & `agy` CLI (`C:\Users\Lenovo\.gemini\config\`):** `egm` (`0.2.0`), `ponytail` (`5.4.0`), `ecc` (`--target antigravity-home --profile minimal`), `unslop`, `design-taste-frontend`, and `reverse-engineer-anything` (skill + `rea` CLI).
> - **Two minor local notes:**
>   1. `agy.exe` (`1.5.31`) lives at `C:\Users\Lenovo\.gemini\bin\agy.exe` (not yet in your `PATH`; run `& "$env:USERPROFILE\.gemini\bin\agy.exe"` or add that folder to `PATH`).
>   2. `rea` MCP registration (`rea setup --client antigravity`) requires Node.js `>=24.22.1` (currently `24.11.1` on this PC); the `reverse-engineer-anything` skill and `rea` CLI fallback work immediately.

---

## 1. Summary Matrix

| Ecosystem | Repository / Source | What It Does | Status on This PC | Install / Location |
| :--- | :--- | :--- | :--- | :--- |
| **ECC** | [`affaan-m/ECC`](https://github.com/affaan-m/ecc) | Specialist agents, skills, commands, rules & workflow quality gates | **Installed & enabled** | `C:\Users\Lenovo\.gemini\config\plugins\ecc` (`--target antigravity-home --profile minimal`) |
| **EGM** (`elephant-goldfish-model`) | [`google/elephant-goldfish-model`](https://github.com/google/elephant-goldfish-model) | **Elephant** drafts specs with full context; **Goldfish** stateless reviewers audit blind spots | **Installed & enabled** (`0.2.0`) | `C:\Users\Lenovo\.gemini\config\plugins\egm` (9 skills, 10 agents) |
| **unslop** | [`heydamir/unslop`](https://github.com/heydamir/unslop) | Redline design audit that strips generic AI UI slop (gradients, glows, uneven spacing) | **Installed** | `C:\Users\Lenovo\.gemini\config\skills\unslop` |
| **Ponytail** | [`DietrichGebert/ponytail`](https://github.com/dietrichgebert/ponytail) | Forces minimal, zero-bloat code ("the best code is the code you never wrote") | **Installed & enabled** (`5.4.0`) | `C:\Users\Lenovo\.gemini\config\plugins\ponytail` (7 skills) |
| **REA** (`reverse-engineer-anything`) | `rea-agents@6.7.0` | Binary/Electron/ASAR/archive/network-capture reverse engineering (207 tools) | **Skill + CLI installed** (MCP needs Node `>=24.22.1`) | `C:\Users\Lenovo\.gemini\config\skills\reverse-engineer-anything` + `rea.cmd` |
| **design-taste-frontend** | `tasteskill 2.5.1` | Anti-slop web builder + Playwright/browser finish gate at `1440/1024/768/390` | **Installed** | `C:\Users\Lenovo\.gemini\config\skills\design-taste-frontend` |

---

## 2. Exact Setup Commands (PowerShell / Antigravity CLI)

### A. Google Elephant-Goldfish Model (`egm`)
- **Purpose:** Catch unstated assumptions in `RESEARCH_AND_SPEC.md` and UI plans before writing code.
- **Included (9 skills, 10 agents):**
  - Skills: `egm`, `egm-brainstorm`, `egm-draft`, `egm-review`, `egm-review-loop`, `egm-resolve`, `egm-bootstrap`, `egm-drift-report`, `egm-lite`.
  - Agents: `design_critic`, `structural`, `style`, `comprehension`, `implementation_readiness`, `codebase_details`, `inventive_catalyst`, `synthesizer`, `zoom_out`, `bootstrap_orchestrator`.
- **Install:**
  ```powershell
  agy plugin install https://github.com/google/elephant-goldfish-model
  ```
- **Use in `agy`:**
  - `/egm` (start/resume design workflow)
  - `/egm:egm-review-loop` (run stateless Goldfish review against `RESEARCH_AND_SPEC.md` and `data/apps.json`)

### B. Ponytail (`ponytail`)
- **Purpose:** Keeps Phase 2 code radically minimal (plain CSS, vanilla JS/Astro, zero unnecessary abstractions).
- **Included:** `ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt`, `ponytail-gain`, `ponytail-task-to-pr`, `ponytail-help`.
- **Install:**
  ```powershell
  agy plugin install https://github.com/DietrichGebert/ponytail
  ```
- **Always-on ruleset (optional per-project):** Copy `AGENTS.md` from `DietrichGebert/ponytail` into `d:\newpc\AGENTS.md` (Antigravity loads root `AGENTS.md` automatically as workspace rules, compensating for no persistent hook state in `agy`).

### C. Unslop (`heydamir/unslop`)
- **Purpose:** Visual redline pass for dashboards/directories (pairs cleanly with the already-installed `design-taste-frontend` skill).
- **Install (project-local into `d:\newpc\.agents\skills\unslop` or global `~/.gemini/config/skills/unslop`):**
  ```powershell
  git clone https://github.com/heydamir/unslop "$env:TEMP\unslop"
  New-Item -ItemType Directory -Force "d:\newpc\.agents\skills" | Out-Null
  Copy-Item -Recurse "$env:TEMP\unslop\skills\unslop" "d:\newpc\.agents\skills\unslop"
  ```
- **Use in `agy`:** `/unslop` (after building the first working UI draft, run it against the local dev server or built pages).
- *(Optional for live screenshots / story capture inside `unslop`: install Playwright + Chromium in the project.)*

### D. Everything Claude Code (`affaan-m/ECC`)
- **Purpose:** Full harness toolkit (72 agents, 328 skills, 99 commands, security scanner, memory, verification loops).
- **Antigravity status:** Ships an experimental native `.antigravity-plugin` adapter and managed `--target antigravity` / `--target antigravity-home` installer (requires Node.js >= 18). For CLI-specific agent tool names, set `$env:ANTIGRAVITY_RUNTIME = "cli"`.
- **Install (project-local recommended so it stays clean and scoped to `d:\newpc`):**
  ```powershell
  git clone https://github.com/affaan-m/ECC.git "$env:TEMP\ECC"
  Push-Location "$env:TEMP\ECC"
  .\install.ps1 --target antigravity --profile minimal
  Pop-Location
  ```
  *(Or install globally to `~/.gemini/config/plugins/ecc` with `--target antigravity-home`, and use `--profile full` only if you want the full 328-skill catalog.)*
- **Key Phase 2 ECC Agents/Skills to use:**
  - `architect`, `planner` — structure the Astro/Vite static build & `/best/<category>` + `/compare/a-vs-b` routes
  - `a11y-architect` / `frontend-a11y` — enforce WCAG AA contrast, keyboard navigation (`/`, `Tab`, `Esc`), and focus rings
  - `seo-specialist` — validate metadata, semantic headings, and generated comparison/category pages
  - `code-reviewer`, `code-simplifier`, `security-reviewer` — audit generated `.ps1` escaping & command builder safety (no injection via IDs)
  - `e2e-runner`, `verification-loop` — final end-to-end verification

### E. Reverse Engineer Anything (`reverse-engineer-anything` / REA)
- **Status:** Skill already installed at [`C:\Users\Lenovo\.agents\skills\reverse-engineer-anything\SKILL.md`](file:///C:/Users/Lenovo/.agents/skills/reverse-engineer-anything/SKILL.md).
- **When to use (and when to skip):** Per REA's own instructions, skip REA for ordinary source-code building; use it only if you need to inspect a shipped binary, ASAR, MSIX/AppX installer, or browser bundle/network capture (e.g., if you want to inspect `installfirst.app`'s exact client bundle or verify an app's shipped Windows installer manifest).
- **Check / Register MCP for Antigravity CLI (only if needed):**
  ```powershell
  npx -y rea-agents@6.7.0 doctor --client antigravity --json
  # Dry-run plan first:
  npx -y rea-agents@6.7.0 setup --client antigravity --dry-run --json
  # Apply if approved:
  npx -y rea-agents@6.7.0 setup --client antigravity --yes
  ```

---

## 3. Recommended Phase 2 Workflow in `agy` CLI

1. **Validate the spec first (`EGM`):**
   - Run `/egm:egm-review-loop` on `RESEARCH_AND_SPEC.md` and `data/apps.json` (checks edge cases like `winget install` multi-ID syntax vs PowerShell `.ps1` loop, URL hash length limits, and MsStore ID `9PFXXSHC64H3` handling).
2. **Scaffold minimally (`Ponytail` + `ECC architect`):**
   - Activate `/ponytail` so Astro/Vite stays lightweight (plain CSS, zero heavy UI frameworks, all counts computed from `data/apps.json`).
3. **Build & style (`design-taste-frontend` + `ECC a11y-architect` / `seo-specialist`):**
   - Implement the sidebar, `/` search, sticky `Your command`, `.ps1` download, `(i)` popover, FAQ, `/guides`, `/best/<category>`, and `/compare/a-vs-b`.
4. **Redline & polish (`unslop` + `Ponytail review`):**
   - Run `/unslop` on the running local dev server to eliminate any generic spacing/copy issues, then `/ponytail-review` to trim dead code.
5. **Final verification (`ECC verification-loop` + `tasteskill` browser gate):**
   - Test keyboard nav, light/dark `prefers-color-scheme`, contrast AA, and responsive layouts (`1440`, `1024`, `768`, `390`).
