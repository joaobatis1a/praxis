// Screen recorder for the landing videos: Playwright drives the real app, an in-page overlay draws a
// believable OS-style cursor (arrow / hand / text beam, eased curved motion, press feedback, no ripple),
// CDP screencast collects frames with timestamps and ffmpeg turns them into a small VP9 webm.
import { chromium } from 'file:///C:/Users/Jo%C3%A3o%20Batista/Downloads/projetos/praxis/node_modules/playwright/index.mjs'
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { AUDIT } from './audit.mjs'

export const BASE = 'http://127.0.0.1:5200'
const CHROME = 'C:/Users/João Batista/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe'
export const FFMPEG = 'C:/Users/João Batista/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0.2-full_build/bin/ffmpeg.exe'
export const VIEW = { width: 1440, height: 900 }
const ROOT_FONT = 21

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const rnd = (a, b) => a + Math.random() * (b - a)

// ---- the cursor drawn inside the page (the screencast never sees the real OS cursor) ----
const CURSOR_SCRIPT = `
(() => {
  if (window.__cursorReady) return
  window.__cursorReady = true
  const ARROW = '<svg width="24" height="28" viewBox="0 0 24 28" xmlns="http://www.w3.org/2000/svg"><path d="M3 2 L3 21 L7.6 16.8 L10.7 24 L14 22.6 L10.9 15.6 L17 15.6 Z" fill="#0b0b0f" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round"/></svg>'
  const HAND = '<svg width="26" height="28" viewBox="0 0 26 28" xmlns="http://www.w3.org/2000/svg"><path d="M9.5 3.2c1.2 0 2.1.9 2.1 2.1v6.2l.2.1c.3-.7 1-1.2 1.8-1.2 1 0 1.8.6 2 1.5.3-.5.9-.8 1.5-.8 1.1 0 2 .8 2 1.9v.3c.4-.3.8-.4 1.3-.4 1.1 0 2 .9 2 2v4.6c0 3.3-2.5 6.1-5.8 6.1h-2.6c-2 0-3.7-.9-4.8-2.4l-4-5.3c-.6-.8-.4-1.9.4-2.4.8-.5 1.8-.4 2.4.3l1.4 1.7V5.3c0-1.2.9-2.1 2.1-2.1z" fill="#ffffff" stroke="#0b0b0f" stroke-width="1.5" stroke-linejoin="round"/></svg>'
  const BEAM = '<svg width="14" height="26" viewBox="0 0 14 26" xmlns="http://www.w3.org/2000/svg"><path d="M3 2h8M3 24h8M7 2v22" stroke="#0b0b0f" stroke-width="3.2" stroke-linecap="round"/><path d="M3 2h8M3 24h8M7 2v22" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>'
  const el = document.createElement('div')
  el.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;will-change:transform;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45));transform:translate(-100px,-100px)'
  const inner = document.createElement('div')
  inner.style.cssText = 'transform-origin:3px 2px;transition:transform .09s ease-out'
  inner.innerHTML = ARROW
  el.appendChild(inner)
  const mount = () => document.documentElement.appendChild(el)
  document.documentElement ? mount() : document.addEventListener('DOMContentLoaded', mount)
  let kind = 'arrow', x = -100, y = -100
  const place = () => { el.style.transform = 'translate(' + x + 'px,' + y + 'px)' }
  const shape = (t) => {
    let c = 'arrow'
    try { const cs = getComputedStyle(t); c = cs.cursor === 'pointer' ? 'hand' : cs.cursor === 'text' ? 'beam' : 'arrow' } catch (e) {}
    if (c === kind) return
    kind = c
    inner.innerHTML = c === 'hand' ? HAND : c === 'beam' ? BEAM : ARROW
    inner.style.transformOrigin = c === 'hand' ? '9px 3px' : c === 'beam' ? '7px 13px' : '3px 2px'
    el.firstChild.style.marginLeft = c === 'hand' ? '-8px' : c === 'beam' ? '-7px' : '-3px'
    el.firstChild.style.marginTop = c === 'hand' ? '-2px' : c === 'beam' ? '-13px' : '-2px'
  }
  document.addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; place(); shape(e.target) }, true)
  document.addEventListener('mousedown', () => { inner.style.transform = 'scale(.86)' }, true)
  document.addEventListener('mouseup', () => { inner.style.transform = 'scale(1)' }, true)
  // keep the arrow's tip on the pointer position
  el.firstChild.style.marginLeft = '-3px'; el.firstChild.style.marginTop = '-2px'
})()
`

export async function launch({ role, startPath = '/dashboard' }) {
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--hide-scrollbars', '--force-device-scale-factor=1'] })
  const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1, locale: 'pt-BR' })
  await ctx.addInitScript(() => localStorage.setItem('praxis-theme', 'dark'))
  await ctx.addInitScript(CURSOR_SCRIPT)
  const page = await ctx.newPage()
  await page.goto(BASE + '/login')
  await page.getByRole('button', { name: new RegExp(`Entrar como ${role}`, 'i') }).click()
  await page.waitForURL('**/dashboard', { timeout: 30000 })
  if (startPath !== '/dashboard') await page.goto(BASE + startPath)
  await page.addStyleTag({ content: `html{font-size:${ROOT_FONT}px} *{scrollbar-width:none} ::-webkit-scrollbar{display:none}` })
  await page.waitForTimeout(2500)
  return { browser, ctx, page, pos: { x: 760, y: 480 } }
}

// ---- human-ish pointer ----
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10) // minimum jerk

export async function moveTo(s, tx, ty, { overshoot } = {}) {
  const { page } = s
  const x0 = s.pos.x, y0 = s.pos.y
  const dx = tx - x0, dy = ty - y0
  const d = Math.hypot(dx, dy)
  if (d < 2) return
  const dur = (380 + 170 * Math.log2(d / 45 + 1)) * rnd(0.92, 1.12)
  // a gentle arc: control points pushed sideways by a few percent of the distance
  const nx = -dy / d, ny = dx / d
  const bend = d * rnd(0.04, 0.13) * (Math.random() < 0.5 ? -1 : 1)
  const c1 = { x: x0 + dx * 0.3 + nx * bend, y: y0 + dy * 0.3 + ny * bend }
  const c2 = { x: x0 + dx * 0.72 + nx * bend * 0.5, y: y0 + dy * 0.72 + ny * bend * 0.5 }
  const over = overshoot ?? (d > 260 && Math.random() < 0.35)
  const ox = over ? tx + (dx / d) * rnd(7, 13) : tx, oy = over ? ty + (dy / d) * rnd(7, 13) : ty
  const t0 = performance.now()
  for (;;) {
    const t = Math.min(1, (performance.now() - t0) / dur)
    const e = ease(t)
    const u = 1 - e
    const x = u * u * u * x0 + 3 * u * u * e * c1.x + 3 * u * e * e * c2.x + e * e * e * ox
    const y = u * u * u * y0 + 3 * u * u * e * c1.y + 3 * u * e * e * c2.y + e * e * e * oy
    await page.mouse.move(x, y)
    if (t >= 1) break
    await sleep(6)
  }
  s.pos = { x: ox, y: oy }
  if (over) {
    await sleep(rnd(60, 110))
    const t1 = performance.now()
    for (;;) {
      const t = Math.min(1, (performance.now() - t1) / 150)
      const e = ease(t)
      await page.mouse.move(ox + (tx - ox) * e, oy + (ty - oy) * e)
      if (t >= 1) break
      await sleep(6)
    }
    s.pos = { x: tx, y: ty }
  }
}

async function centerOf(locator) {
  await locator.scrollIntoViewIfNeeded()
  const b = await locator.boundingBox()
  if (!b) throw new Error('no box for locator')
  // aim a bit off-centre, like a hand would
  return { x: b.x + b.width * rnd(0.35, 0.65), y: b.y + b.height * rnd(0.38, 0.62) }
}

export async function hover(s, locator, pause = [120, 260]) {
  const { x, y } = await centerOf(locator)
  await moveTo(s, x, y)
  await sleep(rnd(...pause))
}

export async function click(s, locator, { pause = [140, 300], after = [420, 800] } = {}) {
  await hover(s, locator, pause)
  await s.page.mouse.down()
  await sleep(rnd(70, 120))
  await s.page.mouse.up()
  await sleep(rnd(...after))
}

export async function type(s, text, { first = [250, 450] } = {}) {
  await sleep(rnd(...first))
  for (const ch of text) {
    await s.page.keyboard.type(ch)
    await sleep(Math.random() < 0.12 ? rnd(170, 280) : rnd(55, 125))
  }
  await sleep(rnd(300, 600))
}

export async function wheel(s, dy, ms = 700) {
  const t0 = performance.now()
  let sent = 0
  for (;;) {
    const t = Math.min(1, (performance.now() - t0) / ms)
    const want = dy * ease(t)
    const step = want - sent
    if (Math.abs(step) >= 1) { await s.page.mouse.wheel(0, step); sent += step }
    if (t >= 1) break
    await sleep(12)
  }
  await sleep(rnd(300, 500))
}

export const wait = (ms) => sleep(ms)

// ---- capture ----
export async function startCapture(s) {
  const cdp = await s.ctx.newCDPSession(s.page)
  const frames = []
  cdp.on('Page.screencastFrame', async (f) => {
    frames.push({ ts: f.metadata.timestamp, data: f.data })
    try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }) } catch {}
  })
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: VIEW.width, maxHeight: VIEW.height, everyNthFrame: 1 })
  s.cap = { cdp, frames, t0: Date.now() }
  // while recording, keep looking for text that spills out of its card or gets clipped, so no frame ships with it
  s.hits = new Map()
  s.auditTimer = setInterval(async () => {
    try {
      for (const f of await s.page.evaluate(AUDIT)) s.hits.set(f.kind + '|' + f.text, f)
    } catch {}
  }, 900)
}

export async function stopCapture(s, name, { crf = 40, width = 1280, height = 800, fps = 30, posterAt = 0.6 } = {}) {
  const { cdp, frames } = s.cap
  clearInterval(s.auditTimer)
  await sleep(500)
  await cdp.send('Page.stopScreencast')
  const dir = path.join(process.cwd(), 'frames-' + name)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const list = []
  frames.forEach((f, i) => {
    const file = path.join(dir, String(i).padStart(5, '0') + '.jpg')
    fs.writeFileSync(file, Buffer.from(f.data, 'base64'))
    const next = frames[i + 1]
    const dur = next ? Math.max(0.001, next.ts - f.ts) : 0.6
    list.push(`file '${file.replace(/\\/g, '/')}'`, `duration ${dur.toFixed(4)}`)
  })
  list.push(`file '${path.join(dir, String(frames.length - 1).padStart(5, '0') + '.jpg').replace(/\\/g, '/')}'`)
  const listFile = path.join(dir, 'list.txt')
  fs.writeFileSync(listFile, list.join('\n'))
  const total = frames.length ? frames[frames.length - 1].ts - frames[0].ts + 0.6 : 0
  const out = path.join(process.cwd(), 'out', name + '.webm')
  execFileSync(FFMPEG, ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', listFile,
    '-vf', `fps=${fps},scale=${width}:${height}:flags=lanczos,format=yuv420p`,
    '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', String(crf), '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', '-g', '120', '-an', out])
  const poster = path.join(process.cwd(), 'out', 'poster-' + name + '.webp')
  execFileSync(FFMPEG, ['-y', '-v', 'error', '-ss', String(Math.max(0, total * posterAt)), '-i', out, '-frames:v', '1', '-vf', `scale=${width}:${height}`, '-c:v', 'libwebp', '-quality', '72', poster])
  const kb = Math.round(fs.statSync(out).size / 1024)
  if (s.hits.size) { console.log(`  !! ${name}: ${s.hits.size} achado(s) de texto fora do card/cortado:`); for (const h of s.hits.values()) console.log('     -', h.kind, JSON.stringify(h.text), h.by ?? '', h.cls ?? '') } else console.log(`  ${name}: sem texto fora do card ou cortado`)
  console.log(`${name}: ${frames.length} frames, ${total.toFixed(1)}s, ${kb} KB`)
  return { out, poster, kb, total }
}
