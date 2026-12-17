import type { APIRoute } from 'astro'
import { categories, COMPARISONS, PRESETS } from '../lib/apps'

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://winfirst.vercel.app')
  const paths = [
    '/',
    '/guides',
    '/submit',
    ...PRESETS.map((p) => `/setup/${p.id}`),
    ...categories.map((c) => `/best/${c.slug}`),
    ...COMPARISONS.map(([a, b]) => `/compare/${a}-vs-${b}`),
  ]
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${new URL(p, base).href}</loc></url>`).join('\n')}
</urlset>
`
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } })
}
