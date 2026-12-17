import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import raw from '../../data/apps.json'
import { SAFE_WINGET_ID } from './command'

export interface App {
  id: string
  name: string
  category: string
  winget_id: string
  summary: string
  license: string
  latest_release: string
  version: string
  recommended: boolean
  sources: string[]
  presets: string[]
  download: string
}

export interface Category {
  name: string
  label: string
  slug: string
  apps: App[]
}

// Sidebar order and short labels; the long names stay in apps.json for the research trail.
const CATEGORY_META: Record<string, { label: string; slug: string }> = {
  Browsers: { label: 'Browsers', slug: 'browsers' },
  'Chat and calls': { label: 'Chat & calls', slug: 'chat' },
  'Office and PDF': { label: 'Office & PDF', slug: 'office' },
  Notes: { label: 'Notes', slug: 'notes' },
  'AI assistants': { label: 'AI assistants', slug: 'ai' },
  Utilities: { label: 'Utilities', slug: 'utilities' },
  'Windows tweaks/window management': { label: 'Window tools', slug: 'window-tools' },
  'Launchers and search': { label: 'Launchers', slug: 'launchers' },
  Media: { label: 'Media', slug: 'media' },
  'Design and photo': { label: 'Design & photo', slug: 'design' },
  Games: { label: 'Games', slug: 'games' },
  'PC health': { label: 'PC health', slug: 'pc-health' },
  'Security/privacy': { label: 'Security', slug: 'security' },
  Terminals: { label: 'Terminals', slug: 'terminals' },
  'Editors and AI coding tools': { label: 'Code editors', slug: 'editors' },
}

export const PRESETS = [
  { id: 'essentials', label: 'Essentials', title: 'Essential apps for a new Windows PC' },
  { id: 'developer', label: 'Developer', title: 'New Windows PC setup for developers' },
  { id: 'developer-no-ai', label: 'Developer, no AI', title: 'New Windows PC setup for developers, without AI apps' },
  { id: 'designer', label: 'Designer', title: 'New Windows PC setup for designers' },
  { id: 'gamer', label: 'Gamer', title: 'New Windows PC setup for gamers' },
  { id: 'minimal', label: 'Minimal', title: 'Minimal new Windows PC setup' },
] as const

export const DEFAULT_PRESET = 'essentials'

// winget IDs are validated by the same regex the command builder uses.
const SAFE_SLUG = /^[a-z0-9][a-z0-9-]*$/
const isHttps = (u: string) => {
  try {
    return new URL(u).protocol === 'https:'
  } catch {
    return false
  }
}

export const apps: App[] = raw as App[]

for (const a of apps) {
  if (!SAFE_WINGET_ID.test(a.winget_id)) throw new Error(`Unsafe winget_id for ${a.id}: ${a.winget_id}`)
  if (!SAFE_SLUG.test(a.id)) throw new Error(`Unsafe id: ${a.id}`)
  if (!CATEGORY_META[a.category]) throw new Error(`Unknown category for ${a.id}: ${a.category}`)
  if (!isHttps(a.download)) throw new Error(`Download link must be a valid https URL for ${a.id}`)
  for (const s of a.sources) if (!isHttps(s)) throw new Error(`Source must be a valid https URL for ${a.id}: ${s}`)
}

export const byId = new Map(apps.map((a) => [a.id, a]))

export const categories: Category[] = Object.entries(CATEGORY_META)
  .map(([name, meta]) => ({
    name,
    ...meta,
    // Recommended picks first; otherwise keep the curated order from apps.json.
    apps: apps.filter((a) => a.category === name).sort((x, y) => Number(y.recommended) - Number(x.recommended)),
  }))
  .filter((c) => c.apps.length > 0)

export const categoryOf = (a: App) => categories.find((c) => c.name === a.category)!

export const presetApps = (preset: string) => apps.filter((a) => a.presets.includes(preset))

export const isStoreId = (id: string) => /^[0-9A-Z]{12}$/.test(id)

export const sourceLabel = (a: App) => (isStoreId(a.winget_id) ? 'Microsoft Store' : 'winget')

// Official logos live in public/icons/<id>.<ext> (see scripts/fetch-icons.mjs).
// Resolved from the project root so it works in both dev and build.
const ICONS = new Map(
  readdirSync(join(process.cwd(), 'public', 'icons')).map((f) => [f.replace(/\.\w+$/, ''), `/icons/${f}`]),
)
export const iconFor = (id: string) => ICONS.get(id) ?? null

// Letter badge for apps without a published logo.
export function monogram(name: string) {
  const words = name.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean)
  return (words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2)).toUpperCase()
}

// Stable hue per app so letter badges look distinct.
export function hue(id: string) {
  let h = 0
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 360
  return h
}

export const COMPARISONS: [string, string][] = [
  ['chrome', 'brave'],
  ['zen-browser', 'helium'],
  ['brave', 'firefox'],
  ['whatsapp', 'telegram'],
  ['libreoffice', 'onlyoffice'],
  ['chatgpt', 'claude'],
  ['gimp', 'paintnet'],
  ['krita', 'gimp'],
  ['everything', 'flow-launcher'],
  ['windows-terminal', 'warp'],
  ['zed', 'vscode'],
  ['vscode', 'cursor'],
  ['claude-code', 'cursor'],
  ['sharex', 'flameshot'],
  ['obsidian', 'notion'],
  ['keepassxc', 'proton-pass'],
  ['mpv', 'vlc'],
  ['hwinfo', 'cpu-z'],
]

// "2026-12-09" or, for Microsoft Store apps that update themselves, a plain note.
export const releaseLabel = (a: App) => (a.latest_release ? `${a.version} · ${a.latest_release}` : 'Updates through the Microsoft Store')
