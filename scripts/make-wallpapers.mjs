// Generates the "bloom" desktop wallpapers (light + dark) as static SVGs.
// Run: node scripts/make-wallpapers.mjs
import { writeFile } from 'node:fs/promises'

const W = 1600
const H = 1000
const CX = 800
const CY = 1040 // bloom sits low so its petals fan up around the window
const PETALS = 14

// A folded ribbon: a long leaf whose two edges curve differently, like Windows 11's bloom.
const petal = (len, width) =>
  `M0 0 C ${len * 0.22} ${-width} ${len * 0.72} ${-width * 1.05} ${len} ${-width * 0.12} C ${len * 0.7} ${width * 0.28} ${len * 0.25} ${width * 0.36} 0 0 Z`

function svg({ bg, glow, glowOpacity, ramps, edge, shadow }) {
  const grads = ramps
    .map(
      ([a, b], i) =>
        `<linearGradient id="g${i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`,
    )
    .join('')

  const layer = (len, width, offset, scale, opacity) =>
    Array.from({ length: PETALS }, (_, i) => {
      const angle = -180 + offset + (i * 180) / (PETALS - 1)
      const g = (i + Math.round(offset)) % ramps.length
      return `<path d="${petal(len, width)}" transform="rotate(${angle.toFixed(1)}) scale(${scale})" fill="url(#g${g})" opacity="${opacity}" stroke="${edge}" stroke-width="1.2"/>`
    }).join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">
  <defs>
    ${grads}
    <radialGradient id="glow" cx="50%" cy="100%" r="75%">
      <stop offset="0" stop-color="${glow}" stop-opacity="${glowOpacity}"/>
      <stop offset="1" stop-color="${glow}" stop-opacity="0"/>
    </radialGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="${shadow}" flood-opacity="0.35"/>
    </filter>
  </defs>
  <rect width="${W}" height="${H}" fill="${bg}"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <g transform="translate(${CX} ${CY})" filter="url(#soft)">
    ${layer(1050, 150, 0, 1, 0.9)}
    ${layer(1050, 140, 6.5, 0.72, 0.95)}
    ${layer(1050, 120, 3, 0.45, 1)}
  </g>
</svg>
`
}

const light = svg({
  bg: '#eef3fb',
  glow: '#ffffff',
  glowOpacity: 0.9,
  ramps: [
    ['#ffffff', '#8fb8f4'],
    ['#f5f9ff', '#4f8ef0'],
    ['#ffffff', '#b9d3fa'],
    ['#eaf2ff', '#2f6fe0'],
  ],
  edge: 'rgba(255,255,255,0.6)',
  shadow: '#2c4f8f',
})

const dark = svg({
  bg: '#000000',
  glow: '#1d4ed8',
  glowOpacity: 0.28,
  ramps: [
    ['#0a0a0a', '#1e3a8a'],
    ['#050505', '#2563eb'],
    ['#0b0b0b', '#172554'],
    ['#000000', '#3b6fd8'],
  ],
  edge: 'rgba(147,180,255,0.16)',
  shadow: '#000000',
})

await writeFile(new URL('../public/wallpaper-light.svg', import.meta.url), light)
await writeFile(new URL('../public/wallpaper-dark.svg', import.meta.url), dark)
console.log('wrote public/wallpaper-light.svg and public/wallpaper-dark.svg')
