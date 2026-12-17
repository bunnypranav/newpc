import { gsap } from 'gsap'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { buildCommand, buildScript } from '../lib/command'

interface ClientApp {
  id: string
  name: string
  winget_id: string
  category: string
  summary: string
  license: string
  version: string
  presets: string[]
  download: string
  sources: string[]
  source: string
  mono: string
  hue: number
  icon: string | null
}

const readJson = <T>(id: string): T => JSON.parse(document.getElementById(id)!.textContent || 'null')
const APPS = readJson<ClientApp[]>('apps-data')
const PRESET_DATA = readJson<{ ids: string[]; default: string }>('presets-data')
const PRESETS = PRESET_DATA.ids
const byId = new Map(APPS.map((a) => [a.id, a]))
const order = new Map(APPS.map((a, i) => [a.id, i]))
const SITE = location.origin

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel)!
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)]

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

let selected = new Set<string>()
let activePreset: string | null = null

// ---------- URL state ----------
// Only IDs that exist in apps.json survive parsing, so the hash can't inject anything.

function readHash(): { apps: string[] | null; preset: string | null } {
  const params = new URLSearchParams(location.hash.slice(1))
  const preset = params.get('preset')
  const list = params.get('apps')
  return {
    apps: list === null ? null : list.split(',').filter((id) => byId.has(id)),
    preset: preset && PRESETS.includes(preset) ? preset : null,
  }
}

function writeHash() {
  const ids = sortedSelection().map((a) => a.id)
  const hash = activePreset && matchesPreset(activePreset) ? `preset=${activePreset}` : `apps=${ids.join(',')}`
  history.replaceState(null, '', `#${hash}`)
}

const presetIds = (p: string) => APPS.filter((a) => a.presets.includes(p)).map((a) => a.id)
const matchesPreset = (p: string) => {
  const ids = presetIds(p)
  return ids.length === selected.size && ids.every((id) => selected.has(id))
}

const sortedSelection = () =>
  [...selected].sort((a, b) => order.get(a)! - order.get(b)!).map((id) => byId.get(id)!)

// ---------- Rendering ----------

const commandEl = $('#command')
const dockEl = $('#dock')

function animateNumber(el: HTMLElement, to: number) {
  const from = Number(el.textContent) || 0
  if (reduceMotion || from === to) {
    el.textContent = String(to)
    return
  }
  const obj = { v: from }
  gsap.to(obj, { v: to, duration: 0.4, ease: 'power2.out', onUpdate: () => (el.textContent = String(Math.round(obj.v))) })
}

function makeIcon(app: ClientApp) {
  const span = document.createElement('span')
  span.setAttribute('aria-hidden', 'true')
  // Icon paths are generated at build time from public/icons; only accept that folder.
  if (app.icon && app.icon.startsWith('/icons/')) {
    span.className = 'icon icon--img'
    const img = document.createElement('img')
    img.src = app.icon
    img.alt = ''
    img.width = img.height = 40
    span.append(img)
  } else {
    span.className = 'icon'
    span.style.setProperty('--h', String(app.hue))
    span.textContent = app.mono
  }
  return span
}

function render(changed?: { id: string; added: boolean }) {
  const list = sortedSelection()

  for (const card of $$('.card')) {
    const on = selected.has(card.dataset.app!)
    card.classList.toggle('is-on', on)
    const btn = $('.card__toggle', card)
    btn.setAttribute('aria-pressed', String(on))
    btn.setAttribute('aria-label', `${byId.get(card.dataset.app!)!.name}: ${on ? 'remove from' : 'add to'} install list`)
  }

  for (const b of $$('[data-preset]')) b.setAttribute('aria-pressed', String(b.dataset.preset === activePreset && matchesPreset(activePreset!)))

  // Sidebar shows the category's real total; when some are picked, "picked/total".
  for (const el of $$('[data-cat-count]')) {
    const n = list.filter((a) => a.category === el.dataset.catCount).length
    const total = el.dataset.total!
    el.textContent = n > 0 ? `${n}/${total}` : total
    el.classList.toggle('is-on', n > 0)
    el.title = n > 0 ? `${n} of ${total} selected` : `${total} apps`
  }

  animateNumber($('[data-stat="selected"]'), list.length)
  animateNumber($('[data-stat="winget"]'), list.length)

  const cmd = buildCommand(list)
  commandEl.replaceChildren()
  if (cmd) commandEl.textContent = cmd
  else {
    const empty = document.createElement('span')
    empty.className = 'command__empty'
    empty.textContent = 'Pick at least one app.'
    commandEl.append(empty)
  }

  renderDock(list, changed)
  writeHash()
}

function renderDock(list: ClientApp[], changed?: { id: string; added: boolean }) {
  dockEl.replaceChildren(
    ...(list.length
      ? list.map((a) => {
          const b = document.createElement('button')
          b.type = 'button'
          b.className = 'taskbar__app'
          b.dataset.dock = a.id
          b.title = `Remove ${a.name}`
          b.setAttribute('aria-label', `Remove ${a.name}`)
          b.append(makeIcon(a))
          return b
        })
      : [Object.assign(document.createElement('span'), { className: 'taskbar__empty', textContent: 'No apps picked' })]),
  )
  if (changed?.added && !reduceMotion) {
    const el = dockEl.querySelector(`[data-dock="${changed.id}"]`)
    if (el) {
      gsap.from(el, { scale: 0.4, y: 10, autoAlpha: 0, duration: 0.35, ease: 'back.out(2)' })
      el.scrollIntoView({ inline: 'nearest', block: 'nearest' })
    }
  }
}

// ---------- Actions ----------

function toggle(id: string) {
  const added = !selected.has(id)
  if (added) selected.add(id)
  else selected.delete(id)
  render({ id, added })
}

function applyPreset(p: string) {
  activePreset = p
  selected = new Set(presetIds(p))
  render()
}

const toastEl = $('#toast')
let toastTimer = 0
function toast(msg: string) {
  toastEl.textContent = msg
  toastEl.classList.add('is-on')
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => toastEl.classList.remove('is-on'), 1800)
}

async function copy(text: string, msg: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast(msg)
  } catch {
    toast('Copy failed. Select the text and copy it manually.')
  }
}

function download() {
  const list = sortedSelection()
  if (!list.length) return toast('Pick at least one app first.')
  const blob = new Blob([buildScript(list, SITE)], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: 'winfirst.ps1' })
  a.click()
  // Revoking immediately can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  toast('Downloaded winfirst.ps1')
}

// ---------- Info dialog ----------

const dialog = $<HTMLDialogElement>('#info')
const infoBody = $('#info-body')

const el = (tag: string, text?: string, cls?: string) => {
  const n = document.createElement(tag)
  if (text !== undefined) n.textContent = text
  if (cls) n.className = cls
  return n
}

const link = (href: string, text: string) => {
  const a = el('a', text) as HTMLAnchorElement
  // Links come from apps.json; still refuse anything that isn't https.
  a.href = href.startsWith('https://') ? href : '#'
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
  return a
}

function openInfo(id: string) {
  const app = byId.get(id)
  if (!app) return

  const head = el('div', undefined, 'info__head')
  const name = el('h3', app.name)
  name.id = 'info-name'
  const close = el('button', undefined, 'btn btn--icon info__close')
  close.setAttribute('aria-label', 'Close')
  close.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg>'
  close.addEventListener('click', () => dialog.close())
  head.append(makeIcon(app), name, close)

  const dl = el('dl')
  const rows: [string, Node][] = [
    ['License', document.createTextNode(app.license)],
    ['Version', document.createTextNode(app.version)],
    ['Source', document.createTextNode(app.source)],
    ['winget ID', el('code', app.winget_id)],
  ]
  for (const [k, v] of rows) {
    const dd = el('dd')
    dd.append(v)
    dl.append(el('dt', k), dd)
  }

  const links = el('div', undefined, 'info__links')
  links.append(document.createTextNode('Why it made the list'))
  const ul = el('ul')
  for (const s of app.sources) {
    const li = el('li')
    li.append(link(s, new URL(s).hostname.replace(/^www\./, '')))
    ul.append(li)
  }
  links.append(ul)

  const actions = el('div', undefined, 'info__actions')
  const add = el('button', selected.has(id) ? 'Remove' : 'Add to list', 'btn btn--primary')
  add.addEventListener('click', () => {
    toggle(id)
    dialog.close()
  })
  const dl2 = link(app.download, 'Official site')
  dl2.className = 'btn'
  actions.append(add, dl2)

  infoBody.replaceChildren(head, el('p', app.summary), dl, links, actions)
  dialog.showModal()
}

dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close()
})

// ---------- Search ----------

const search = $<HTMLInputElement>('#search')
function filter() {
  const q = search.value.trim().toLowerCase()
  let any = false
  for (const section of $$('.cat')) {
    let shown = 0
    for (const card of $$('.card', section)) {
      const hit = !q || card.dataset.search!.includes(q)
      card.hidden = !hit
      if (hit) shown++
    }
    section.hidden = shown === 0
    any ||= shown > 0
  }
  $('#no-results').hidden = any
}
search.addEventListener('input', filter)

// ---------- Smooth scroll ----------

const scroller = $('#scroller')
const lenis = new Lenis({ wrapper: scroller, content: $('#content'), autoRaf: false, anchors: false })
gsap.ticker.add((t) => lenis.raf(t * 1000))
gsap.ticker.lagSmoothing(0)

const sidebar = $('#sidebar')
const menuBtn = $('#menu-btn')
const setMenu = (open: boolean) => {
  sidebar.classList.toggle('is-open', open)
  menuBtn.setAttribute('aria-expanded', String(open))
}

function jump(slug: string) {
  const target = document.getElementById(slug)
  if (!target) return
  if (search.value) {
    search.value = ''
    filter()
  }
  lenis.scrollTo(target, { offset: -8 })
  setMenu(false)
}

// ---------- Events ----------

document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement
  const card = t.closest<HTMLElement>('.card__toggle')
  if (card) return toggle(card.closest<HTMLElement>('.card')!.dataset.app!)

  const info = t.closest<HTMLElement>('[data-info]')
  if (info) return openInfo(info.dataset.info!)

  const dock = t.closest<HTMLElement>('[data-dock]')
  if (dock) {
    activePreset = null
    selected.delete(dock.dataset.dock!)
    return render()
  }

  const preset = t.closest<HTMLElement>('[data-preset]')
  if (preset) {
    setMenu(false)
    return applyPreset(preset.dataset.preset!)
  }

  const j = t.closest<HTMLElement>('[data-jump]')
  if (j) {
    e.preventDefault()
    return jump(j.dataset.jump!)
  }

  if (t.closest('[data-copy]')) {
    const cmd = buildCommand(sortedSelection())
    return cmd ? copy(cmd, 'Command copied. Paste it into PowerShell.') : toast('Pick at least one app first.')
  }
  if (t.closest('[data-share]')) {
    writeHash()
    return copy(location.href, 'Share link copied.')
  }
  if (t.closest('#expand')) {
    const bar = $('#command-bar')
    const open = bar.classList.toggle('is-open')
    const btn = $('#expand')
    btn.textContent = open ? 'Show less' : 'Show full'
    btn.setAttribute('aria-expanded', String(open))
    return
  }
  if (t.closest('[data-download]')) return download()
  if (t.closest('#clear')) {
    activePreset = null
    selected.clear()
    return render()
  }
  if (t.closest('#menu-btn')) return setMenu(!sidebar.classList.contains('is-open'))
  if (sidebar.classList.contains('is-open') && !t.closest('#sidebar')) setMenu(false)
})

document.addEventListener('keydown', (e) => {
  const typing = (e.target as HTMLElement).matches('input, textarea, select, [contenteditable]')
  if (e.key === '/' && !typing && !dialog.open) {
    e.preventDefault()
    search.focus()
  } else if (e.key === 'Escape' && e.target === search) {
    search.value = ''
    filter()
    search.blur()
  } else if (e.key === 'Escape' && sidebar.classList.contains('is-open')) {
    setMenu(false)
    menuBtn.focus()
  }
})

// ---------- Boot ----------

// Presets stay highlighted only while the selection still matches them (see matchesPreset),
// so manual toggles never need to clear activePreset.
function loadFromHash() {
  const state = readHash()
  if (state.apps) {
    activePreset = null
    selected = new Set(state.apps)
    render()
  } else applyPreset(state.preset ?? PRESET_DATA.default)
}

loadFromHash()
// A pasted share link only changes the hash in an open tab, so re-read it.
addEventListener('hashchange', loadFromHash)

if (!reduceMotion) {
  gsap.from('.intro, .stats, .command', { y: 12, autoAlpha: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out' })
  gsap.from('.cat', { y: 16, autoAlpha: 0, duration: 0.5, stagger: 0.05, delay: 0.15, ease: 'power3.out' })
}
