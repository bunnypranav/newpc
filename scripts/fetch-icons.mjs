// One-off helper: downloads each app's official icon into public/icons/<id>.<ext>.
// Run: node scripts/fetch-icons.mjs [id ...]   (no ids = all apps without an icon)
// Icons are self-hosted so visitors' browsers never call third-party icon services.
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'

const apps = JSON.parse(await readFile(new URL('../data/apps.json', import.meta.url), 'utf8'))
const overrides = JSON.parse(await readFile(new URL('./icon-overrides.json', import.meta.url), 'utf8').catch(() => '{}'))
const outDir = new URL('../public/icons/', import.meta.url)
await mkdir(outDir, { recursive: true })
const existing = new Set((await readdir(outDir)).map((f) => f.replace(/\.\w+$/, '')))

const only = process.argv.slice(2)
const UA = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) WinFirst-icon-fetch' }

const pngSize = (buf) =>
  buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47 ? buf.readUInt32BE(16) : 0

async function get(url) {
  const res = await fetch(url, { headers: UA, redirect: 'follow', signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  return { buf: Buffer.from(await res.arrayBuffer()), type: res.headers.get('content-type') || '', url: res.url }
}

async function candidates(home) {
  const list = []
  try {
    const { buf, url } = await get(home)
    const html = buf.toString('utf8')
    for (const m of html.matchAll(/<link[^>]+>/gi)) {
      const tag = m[0]
      const rel = /rel=["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase() || ''
      const href = /href=["']([^"']+)["']/i.exec(tag)?.[1]
      if (!href || !/icon/.test(rel) || /mask-icon/.test(rel)) continue
      const size = Number(/sizes=["'](\d+)/i.exec(tag)?.[1] || 0)
      list.push({ url: new URL(href, url).href, score: (rel.includes('apple') ? 180 : 0) + size + (href.endsWith('.svg') ? 300 : 0) })
    }
    list.push({ url: new URL('/apple-touch-icon.png', url).href, score: 150 })
  } catch {}
  return list.sort((a, b) => b.score - a.score)
}

for (const app of apps) {
  if (only.length ? !only.includes(app.id) : existing.has(app.id)) continue
  const o = overrides[app.id]
  // An override ending in "/" is a page to scan; anything else is a direct image URL.
  const tried = o ? (o.endsWith('/') ? await candidates(o) : [{ url: o }]) : await candidates(app.download)
  let saved = false
  for (const c of tried) {
    try {
      const { buf, type } = await get(c.url)
      const path = c.url.split('?')[0]
      const isSvg = type.includes('svg') || path.endsWith('.svg')
      const isIco = type.includes('icon') || path.endsWith('.ico')
      const w = pngSize(buf)
      if (!isSvg && !isIco && w < 64) continue // too small to look crisp at 40px on hi-dpi
      const ext = isSvg ? 'svg' : isIco ? 'ico' : 'png'
      if (isSvg && /<script/i.test(buf.toString('utf8'))) continue
      await writeFile(new URL(`${app.id}.${ext}`, outDir), buf)
      console.log(`ok   ${app.id} ${ext} ${w || ''} ${c.url}`)
      saved = true
      break
    } catch {}
  }
  if (!saved) console.log(`MISS ${app.id}`)
}
