import { chromium } from 'file:///C:/Users/Jo%C3%A3o%20Batista/Downloads/projetos/praxis/node_modules/playwright/index.mjs'
const browser = await chromium.launch({ executablePath: 'C:/Users/João Batista/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe' })
const configs = (process.argv[2] || 'normal,narrow,mobile,rec').split(',')
const CFG = {
  normal: { viewport: { width: 1440, height: 900 }, font: 16 },
  narrow: { viewport: { width: 1100, height: 800 }, font: 16 },
  mobile: { viewport: { width: 390, height: 844 }, font: 16 },
  rec: { viewport: { width: 1440, height: 900 }, font: 21 },
}
const routes = {
  proprietária: ['/dashboard', '/usuarios', '/cargos', '/biblioteca', '/procedimentos', '/avisos', '/atividade', '/notificacoes', '/configuracoes', '/perfil', '/suporte'],
  gestor: ['/dashboard', '/usuarios', '/biblioteca', '/procedimentos', '/avisos'],
  colaboradora: ['/dashboard', '/biblioteca', '/procedimentos', '/avisos', '/perfil'],
}
// finds text that leaves its card/box, or is clipped (ellipsis / overflow hidden)
import { AUDIT } from './audit.mjs'
let total = 0
{
  const ctx = await browser.newContext({ viewport: { width: 800, height: 600 } })
  const page = await ctx.newPage()
  await page.setContent('<div style="width:120px;border-radius:8px;border:1px solid #888;padding:8px"><span style="white-space:nowrap">texto bem comprido que sai do cartao</span></div><div style="width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border-radius:8px;background:#222;color:#fff">texto cortado com reticencias aqui</div>')
  const f = await page.evaluate(AUDIT)
  console.log('AUTOTESTE do detector:', f.length === 2 ? 'OK (achou os 2 defeitos plantados)' : 'FALHOU ' + JSON.stringify(f))
  await ctx.close()
}
for (const name of configs) {
  const cfg = CFG[name]
  for (const [role, list] of Object.entries(routes)) {
    const ctx = await browser.newContext({ viewport: cfg.viewport })
    await ctx.addInitScript(() => localStorage.setItem('praxis-theme', 'dark'))
    const page = await ctx.newPage()
    await page.goto('http://127.0.0.1:5200/login')
    await page.getByRole('button', { name: new RegExp(`Entrar como ${role}`, 'i') }).click()
    await page.waitForURL('**/dashboard', { timeout: 30000 })
    for (const r of list) {
      await page.goto('http://127.0.0.1:5200' + r)
      if (cfg.font !== 16) await page.addStyleTag({ content: `html{font-size:${cfg.font}px}` })
      await page.waitForTimeout(2200)
      const found = await page.evaluate(AUDIT)
      total += found.length
      if (found.length) { console.log(`\n[${name}] ${role} ${r}`); for (const f of found.slice(0, 12)) console.log('  -', f.kind, JSON.stringify(f.text), f.by ?? '', f.cls ?? '') }
    }
    await ctx.close()
  }
}
console.log('\nTOTAL achados:', total)
await browser.close()
process.exit(0)
