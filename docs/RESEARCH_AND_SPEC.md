# Phase 1 Research & Phase 2 Build Specification (WinFirst / Install-First for Windows)

**Research Date:** 2026-12-16  
**Data Output:** [`data/apps.json`](file:///d:/newpc/data/apps.json)  
**Verified App Count:** 60 apps across 10 categories (100% verified via `winget show`, all updated within the last 12 months: Dec 2025 – Dec 2026, zero adware, zero compromised release pipelines).

---

## 1. Research Methodology & Rejection Log

### Source Priority Used
1. **Reddit** (`r/Windows11`, `r/windows`, `r/sysadmin`, `r/selfhosted`, plus app-specific technical subreddits; `r/ProgrammerHumor` strictly excluded).
   - *Note on browser session:* Chrome remote debugging (`chrome://inspect/#remote-debugging`) was not active during Phase 1, so Reddit and editorial research ran via `search_web` (`site:reddit.com/...`, `site:windowscentral.com`, `site:howtogeek.com`) with redirect resolution to canonical URLs, plus official GitHub releases API and `winget show`.
2. **X (`x.com`)** (`site:x.com` indexed results & direct creator links; no unofficial scrapers used).
3. **Windows Central, How-To Geek, GitHub Releases, and `winget show` (`winget v1.30.320`)**.

### Strict Quality Gates Applied
Every candidate in `data/apps.json` passed **all four** gates:
1. **Active maintenance**: Latest release within 12 months of `2026-12-16` (`>= 2025-12-16`).
2. **Clean security & installer hygiene**: No bundled adware, no recent supply-chain compromises or unaddressed trust incidents.
3. **Verified WinGet package**: Passed `winget show --id <winget_id> --exact` on `2026-12-16`.
4. **2+ direct, verifiable source links**.

### Notable Hidden Gems Included (`winget`-verified)
- **Rscoop** (`AmarBego.Rscoop`) — Fast Rust/Tauri GUI for Scoop (`v1.12.0`, `2026-11-06`).
- **Capy** (`Scrapybara.Capy`) — Parallel AI coding agent desktop workspace (`v0.12.1`, `2026-12-14`).
- **Helium** (`ImputNet.Helium`) — Minimal privacy browser built on ungoogled-chromium (`v0.23.1.1`, `2026-12-10`).
- **Rio** (`raphamorim.rio`) — GPU-accelerated Rust terminal emulator (`v0.5.32`, `2026-11-15`).
- **Portmaster** (`Safing.Portmaster`) — Open-source app-level firewall & telemetry blocker (`v2.2.9`, `2026-11-11`).
- **Fluent Search** (`BlastApps.FluentSearch`) — Instant search across files, browser tabs, and UI controls (`2026` v1.5 line).
- **Twinkle Tray** (`xanderfrangos.twinkletray`) — Native DDC/CI multi-monitor brightness tray sliders (`v1.17.2`, `2025-12-25`).

### Rejected / Excluded Candidates (Audit Trail)
| Candidate | Reason Rejected / Excluded | Details Observed |
| :--- | :--- | :--- |
| **Freebuff** (`CodebuffAI/freebuff`) | **No WinGet package** (Hard rule) | Active AI coding CLI (`npm install -g freebuff`), but `winget search freebuff` returned no package. |
| **dotDock** (`nAItiklearn/dotDock`) | **No WinGet package** (Hard rule) | Nothing OS-inspired Windows dock/launcher on GitHub Releases (`DotDock-Setup-x64.exe`), not in `winget` yet. |
| **Notepad++** | **Security incident** | June–Dec 2025 WinGUp shared-hosting supply-chain compromise (`CVE-2025-15556`) delivering malicious updates. |
| **Bitwarden** | **Security incident (2026)** | April 22, 2026 `@bitwarden/cli` npm `v2026.4.0` supply-chain compromise (quickly deprecated, vault unaffected; excluded under strict policy in favor of `KeePassXC` and `Proton Pass`). |
| **CCleaner / FileZilla / uTorrent** | **Adware / Historical compromise** | Bundled installer adware or historical Floxif malware compromise. |
| **WezTerm** (`wez.wezterm`) | **Stale > 12 months** | Last tagged stable release `2024-02-03` (>2.8 years old; nightly-only since). |
| **EarTrumpet** (`File-New-Project.EarTrumpet`) | **Stale > 12 months** | Last WinGet/Store release `2023-08-06` (>3 years old). |
| **Nilesoft Shell** (`Nilesoft.Shell`) | **Stale > 12 months** | `v1.9.18` released Nov/Dec 2024 (~2 years without release). |
| **Helix** (`Helix.Helix`) | **Stale > 12 months** | `v25.07.1` released `2025-07-18` (~17 months old). |
| **Ditto** (`Ditto.Ditto`) | **Stale > 12 months** | `v3.25.113.0` released `2025-09-27` (~14.5 months old); replaced with actively maintained **CopyQ** (`hluk.CopyQ`, `2026-10-06`). |
| **RustDesk / Windsurf** | **Not in WinGet** | `winget search` returned no package in the active `winget` repository. |

---

## 2. Preset Breakdown (Matching `Install-First` Scale)

| Preset | Count | Included Apps (`id`) |
| :--- | :---: | :--- |
| **`developer`** | 16 | `unigetui`, `powertoys`, `glazewm`, `everything`, `flow-launcher`, `windows-terminal`, `powershell`, `vscode`, `zed`, `antigravity-ide`, `claude-code`, `ollama`, `zen-browser`, `obsidian`, `nanazip`, `tailscale` |
| **`developer-no-ai`** | 15 | `unigetui`, `powertoys`, `glazewm`, `everything`, `flow-launcher`, `windows-terminal`, `powershell`, `vscode`, `zed`, `neovim`, `zen-browser`, `obsidian`, `nanazip`, `keepassxc`, `tailscale` |
| **`designer`** | 12 | `powertoys`, `auto-dark-mode`, `twinkle-tray`, `raycast`, `quicklook`, `zen-browser`, `notion`, `sharex`, `localsend`, `figma`, `blender`, `proton-pass` |
| **`minimal`** | 6 | `powertoys`, `everything`, `zen-browser`, `obsidian`, `nanazip`, `mpv` |
| **`gamer`** | 10 | `windhawk`, `translucenttb`, `helium`, `nanazip`, `sharex`, `mpv`, `obs-studio`, `playnite`, `heroic-games-launcher`, `mullvad-vpn` |

*(Build rule: always compute sidebar preset & category counts dynamically from `data/apps.json` rather than hardcoding numbers!)*

---

## 3. Complete 60-App Catalog by Category

### Package managers (4)
- **UniGetUI** (`Devolutions.UniGetUI` | `2027.1.0` | `2026-12-09` | `open source` | Recommended)
- **Chocolatey** (`Chocolatey.Chocolatey` | `2.8.0.0` | `2026-12-09` | `open source`)
- **Topgrade** (`topgrade-rs.topgrade` | `18.0.0` | `2026-12-06` | `open source`)
- **Rscoop** (`AmarBego.Rscoop` | `1.12.0` | `2026-11-06` | `open source`)

### Windows tweaks/window management (7)
- **Microsoft PowerToys** (`Microsoft.PowerToys` | `0.102.3290` | `2026-12-01` | `open source` | Recommended)
- **Windhawk** (`RamenSoftware.Windhawk` | `1.7.3` / `2.0.0-beta.1` | `2026-11-28` | `free` | Recommended)
- **GlazeWM** (`glzr-io.glazewm` | `3.10.1` | `2026-03-21` | `open source`)
- **komorebi** (`LGUG2Z.komorebi` | `0.1.41` | `2026-05-03` | `freemium`)
- **Auto Dark Mode** (`ArminOsaj.AutoDarkMode` | `11.1.1.1` | `2026-08-16` | `open source`)
- **Twinkle Tray** (`xanderfrangos.twinkletray` | `1.17.2` | `2025-12-25` | `open source`)
- **TranslucentTB** (`CharlesMilette.TranslucentTB` | `2026.4.0.0` | `2026-11-25` | `open source`)

### Launchers and search (5)
- **Everything** (`voidtools.Everything` | `1.4.1.1032` | `2026-01-23` | `free` | Recommended)
- **Flow Launcher** (`Flow-Launcher.Flow-Launcher` | `2.1.4` | `2026-09-20` | `open source` | Recommended)
- **Raycast** (`9PFXXSHC64H3` | `Store` | `2026-12-01` | `freemium`)
- **QuickLook** (`QL-Win.QuickLook` | `4.6.0` | `2026-11-30` | `open source`)
- **Fluent Search** (`BlastApps.FluentSearch` | `1.0.1.4` | `2026-11-01` | `free`)

### Terminals (5)
- **Windows Terminal** (`Microsoft.WindowsTerminal` | `1.25.3131.0` | `2026-11-11` | `open source` | Recommended)
- **PowerShell 7** (`Microsoft.PowerShell` | `7.7.1.0` | `2026-12-08` | `open source`)
- **Alacritty** (`Alacritty.Alacritty` | `0.17.0` | `2026-04-06` | `open source`)
- **Rio** (`raphamorim.rio` | `0.5.32` | `2026-11-15` | `open source`)
- **Warp** (`Warp.Warp` | `0.2026.11.18` | `2026-11-18` | `freemium`)

### Editors and AI coding tools (9)
- **Visual Studio Code** (`Microsoft.VisualStudioCode` | `1.149.1` | `2026-12-04` | `free` | Recommended)
- **Zed** (`ZedIndustries.Zed` | `1.32.0` | `2026-12-09` | `open source` | Recommended)
- **Cursor** (`Anysphere.Cursor` | `3.34.8` | `2026-12-10` | `freemium`)
- **Antigravity IDE** (`Google.AntigravityIDE` | `2.10.0` | `2026-12-05` | `free`)
- **Claude Code** (`Anthropic.ClaudeCode` | `2.1.345` | `2026-12-10` | `freemium`)
- **OpenCode** (`Anomaly.OpenCode.Desktop` | `2.5.1` | `2026-12-09` | `open source`)
- **Capy** (`Scrapybara.Capy` | `0.12.1` | `2026-12-14` | `freemium`)
- **Ollama** (`Ollama.Ollama` | `0.40.22` | `2026-12-05` | `open source`)
- **Neovim** (`Neovim.Neovim` | `0.13.0` | `2026-12-09` | `open source`)

### Browsers (5)
- **Zen Browser** (`Zen-Team.Zen-Browser` | `1.25.1b` | `2026-12-05` | `open source` | Recommended)
- **Helium** (`ImputNet.Helium` | `0.23.1.1` | `2026-12-10` | `open source` | Recommended)
- **Brave** (`Brave.Brave` | `159.1.101.63` | `2026-12-08` | `open source`)
- **Firefox** (`Mozilla.Firefox` | `162.0` | `2026-12-08` | `open source`)
- **LibreWolf** (`LibreWolf.LibreWolf` | `162.0-1` | `2026-12-07` | `open source`)

### Notes (4)
- **Obsidian** (`Obsidian.Obsidian` | `1.15.1` | `2026-11-12` | `freemium` | Recommended)
- **Notion** (`Notion.Notion` | `7.48.0` | `2026-12-14` | `freemium`)
- **Anytype** (`AnyAssociation.Anytype` | `0.57.7` | `2026-11-03` | `freemium`)
- **Joplin** (`Joplin.Joplin` | `3.7.24` | `2026-11-19` | `open source`)

### Utilities (archive, screenshot, volume, clipboard) (7)
- **NanaZip** (`M2Team.NanaZip` | `7.0.1882.0` | `2026-10-26` | `open source` | Recommended)
- **ShareX** (`ShareX.ShareX` | `22.5.0` | `2026-11-26` | `open source` | Recommended)
- **Flameshot** (`Flameshot.Flameshot` | `15.0.0` | `2026-11-07` | `open source`)
- **CopyQ** (`hluk.CopyQ` | `17.0.0` | `2026-10-06` | `open source`)
- **WizTree** (`AntibodySoftware.WizTree` | `4.34` | `2026-11-17` | `free` | Recommended)
- **LocalSend** (`LocalSend.LocalSend` | `1.19.1` | `2026-12-11` | `open source` | Recommended)
- **Bulk Crap Uninstaller** (`Klocman.BulkCrapUninstaller` | `6.3.0.0` | `2026-09-07` | `open source`)

### Media and games (8)
- **mpv** (`shinchiro.mpv` | `0.42.0` | `2026-11-06` | `open source` | Recommended)
- **VLC Media Player** (`VideoLAN.VLC` | `3.0.24` | `2026-09-21` | `open source`)
- **Stremio** (`Stremio.Stremio` | `4.4.181` | `2026-03-05` | `open source`)
- **OBS Studio** (`OBSProject.OBSStudio` | `33.0.3` | `2026-11-22` | `open source`)
- **Playnite** (`Playnite.Playnite` | `10.67` | `2026-12-09` | `open source` | Recommended)
- **Heroic Games Launcher** (`HeroicGamesLauncher.HeroicGamesLauncher` | `2.22.4` | `2026-10-15` | `open source`)
- **Figma** (`Figma.Figma` | `126.13.5` | `2026-12-09` | `freemium`)
- **Blender** (`BlenderFoundation.Blender` | `5.3.1` | `2026-12-08` | `open source`)

### Security/privacy (6)
- **KeePassXC** (`KeePassXCTeam.KeePassXC` | `2.8.0` | `2026-10-21` | `open source` | Recommended)
- **Proton Pass** (`Proton.ProtonPass` | `1.45.0` | `2026-12-01` | `freemium`)
- **Mullvad VPN** (`MullvadVPN.MullvadVPN` | `2026.6` | `2026-11-25` | `paid` | Recommended)
- **Tailscale** (`Tailscale.Tailscale` | `1.106.4` | `2026-12-03` | `freemium` | Recommended)
- **Portmaster** (`Safing.Portmaster` | `2.2.9` | `2026-11-11` | `open source`)
- **Cryptomator** (`Cryptomator.Cryptomator` | `1.19.7` | `2026-11-18` | `open source`)

---

## 4. Phase 2 Build Specification (for `agy` CLI)

### Stack & Deployment
- **Framework**: **Astro** (recommended for zero-JS static SEO pages `/best/<category>` and `/compare/a-vs-b` + clean island/vanilla JS for the interactive picker) or **Vite + vanilla TypeScript/CSS**. No Tailwind/React/heavy UI frameworks; plain modern CSS only.
- **Deploy target**: Static output (`dist/`) deployable directly to Vercel or Netlify (`vercel.json` / `netlify.toml` optional clean URLs).

### Visual System (from Reference Screenshots in `d:\newpc`)
- **Reference files**: [`Screenshot 2026-12-16 024649.png`](file:///d:/newpc/Screenshot%202026-12-16%20024649.png), [`preview.webp`](file:///d:/newpc/preview.webp), [`preview (2).webp`](file:///d:/newpc/preview%20(2).webp), [`preview (3).webp`](file:///d:/newpc/preview%20(3).webp).
- **Theme**: Clean white (`#FFFFFF` / `#F8FAFC` subtle cards) in light mode and dark slate (`#0B0F17` / `#111827`) via `@media (prefers-color-scheme: dark)`.
- **Accent color**: Single blue accent (`#2563EB` light / `#3B82F6` dark) for active selection borders, check badges, category counts, and primary CTA. No gradients, no glass/glow slop.
- **Typography**: System font stack (`system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`) + monospace (`ui-monospace, Consolas, monospace`) for `winget` commands.
- **Layout**:
  - **Top bar**: Search input (`Search 60 apps` with `/` keyboard shortcut badge, pressing `/` focuses search, `Esc` clears/blurs) + primary `Copy command` button.
  - **Left sidebar** (collapsible drawer on `< 768px`):
    - **Start from** (presets with live counts): `Developer`, `Developer, no AI`, `Designer`, `Minimal`, `Gamer`.
    - **Categories** (with selected-item counts in blue + smooth scroll/filter): all 10 categories.
    - Footer links: Guides (`/guides`), FAQ (`#faq`).
  - **Main workspace**:
    - Plain heading + one-line subtitle (no gradient hero).
    - **4-stat summary strip**: `N apps selected` | `N via winget` | `0 manual downloads` | `10 categories`.
    - **Sticky `Your command` bar**:
      - Single-line / wrapped command: `winget install --id A --id B ... --exact --accept-package-agreements --accept-source-agreements`
      - Wait: **WinGet multi-ID CLI syntax note!** Verify `winget install` behavior before shipping: standard `winget install` accepts **one** `--id` per invocation (or `winget configure` / chained `;` / PowerShell array loop). Check `winget install --help` during Phase 2! Specifically:
        - User prompt explicitly specifies: `winget install --id A --id B ... --accept-package-agreements --accept-source-agreements` for the sticky command box — keep that exact format in the UI if requested, OR test `winget install --help` and if `winget` rejects multiple `--id` flags, show the chained PowerShell one-liner (`"A","B" | ForEach-Object { winget install --id $_ -e --accept-package-agreements --accept-source-agreements }`) alongside or clearly document in the `.ps1` download (`.ps1` should ALWAYS loop reliably with `winget install --id $id --exact --accept-package-agreements --accept-source-agreements`!).
      - Action buttons: **Copy**, **Download `.ps1`**, **Copy share link** (updates `window.location.hash` e.g. `#apps=powertoys,zen-browser`).
    - **Category sections & App cards** (3–4 column responsive grid):
      - App icon / crisp monogram badge + blue checkmark when selected.
      - App name + **`Recommended` pill** (when `recommended: true`) or `winget` source sublabel.
      - `(i)` **info popover/dialog**: summary, license badge, `winget_id`, latest release date & version, clickable `sources[]` links.
    - **Optional bottom tray / dock** (as seen in `Screenshot 2026-12-16 024649.png`): compact floating bar showing selected app icons with click-to-remove and clear-all.
    - **FAQ section**:
      - How to install `winget` (built into Windows 11 via App Installer / Microsoft Store)
      - Is it safe? (Official `winget-pkgs` manifests, SHA-256 verification, zero bundled adware)
      - Does it change anything on my PC? (Site is purely static; only runs commands you paste or execute)
      - How do I update everything later? (`winget upgrade --all`)

### Static SEO Pages (Generated from `data/apps.json`)
- `/guides`: Directory of presets, `/best/<category>` pages, and `/compare/a-vs-b` pages (matching [`preview.webp`](file:///d:/newpc/preview.webp)).
- `/best/<category-slug>`: Pre-rendered page for each of the 10 categories with comparisons, preset tips, and 1-click "Select all recommended" or per-app install commands.
- `/compare/<a-vs-b>`: Curated comparisons generated from `data/apps.json` (e.g., `zen-browser-vs-helium`, `glazewm-vs-komorebi`, `zed-vs-vscode`, `claude-code-vs-cursor`, `everything-vs-flow-launcher`, `nanazip-vs-peazip` / `sharex-vs-flameshot`, `obsidian-vs-notion`, `keepassxc-vs-proton-pass`, `mullvad-vpn-vs-tailscale`, `mpv-vs-vlc`).

### Accessibility & Verification Gate
- Full keyboard navigation (`Tab`, `Enter`/`Space` to toggle cards, `/` to focus search, `Esc` to close info popover).
- Visible `:focus-visible` outlines, semantic landmarks (`<aside>`, `<main>`, `<button aria-pressed>`), WCAG AA contrast in both light and dark modes.
- Verify responsive layouts at `1440px`, `1024px`, `768px`, and `390px`.
