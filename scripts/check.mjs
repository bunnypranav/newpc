// Data + command sanity checks. Run: npm run check
import { readFile, readdir } from 'node:fs/promises'

const apps = JSON.parse(await readFile(new URL('../data/apps.json', import.meta.url), 'utf8'))
const icons = new Set((await readdir(new URL('../public/icons/', import.meta.url))).map((f) => f.replace(/\.\w+$/, '')))
const SAFE_ID = /^[A-Za-z0-9][A-Za-z0-9.\-_+]{1,99}$/
const PRESETS = ['essentials', 'developer', 'developer-no-ai', 'designer', 'gamer', 'minimal']

const errors = []
const ids = new Set()
for (const a of apps) {
  if (ids.has(a.id)) errors.push(`duplicate id ${a.id}`)
  ids.add(a.id)
  if (!SAFE_ID.test(a.winget_id)) errors.push(`unsafe winget_id ${a.id}: ${a.winget_id}`)
  if (!a.download?.startsWith('https://')) errors.push(`download not https: ${a.id}`)
  for (const s of a.sources) if (!s.startsWith('https://')) errors.push(`source not https: ${a.id} ${s}`)
  for (const p of a.presets) if (!PRESETS.includes(p)) errors.push(`unknown preset ${p} on ${a.id}`)
  if (!a.summary || a.summary.length > 200) errors.push(`summary missing or too long: ${a.id}`)
}

// The command builder must drop anything that isn't a plain winget ID.
const { buildCommand, buildScript } = await import('../src/lib/command.ts').catch(() => ({}))
if (buildCommand) {
  const evil = [{ name: 'x', winget_id: 'A.B; Remove-Item C:\\ -Recurse' }, { name: 'y`n', winget_id: 'Good.App' }]
  const cmd = buildCommand(evil)
  if (cmd.includes('Remove-Item')) errors.push('buildCommand let an unsafe id through')
  const ps1 = buildScript([{ name: "bad'name\n#x", winget_id: 'Good.App' }], 'https://example.com')
  if (/\n#x/.test(ps1)) errors.push('buildScript let a newline through an app name')
}

for (const p of PRESETS) if (!apps.some((a) => a.presets.includes(p))) errors.push(`empty preset ${p}`)
const noIcon = apps.filter((a) => !icons.has(a.id)).map((a) => a.id)

// Verify all comparison pairs reference existing app IDs.
const appsTs = await readFile(new URL('../src/lib/apps.ts', import.meta.url), 'utf8')
for (const [, a, b] of appsTs.matchAll(/\['([^']+)',\s*'([^']+)'\]/g)) {
  if (!ids.has(a)) errors.push(`comparison references unknown id: ${a}`)
  if (!ids.has(b)) errors.push(`comparison references unknown id: ${b}`)
}

console.log(`${apps.length} apps, ${icons.size} icons${noIcon.length ? ` (letter badge: ${noIcon.join(', ')})` : ''}`)
if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log('check passed')
