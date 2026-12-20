import { launch, click, hover, type, wait, wheel, moveTo, startCapture, stopCapture } from './lib.mjs'

const nav = (page, name) => page.locator('aside, nav').getByText(name, { exact: true }).first()
const toggleOf = (page, hint) =>
  page.getByText(hint, { exact: true }).first().locator('xpath=ancestor::div[contains(@class,"justify-between")][1]').locator('label').last()
const visible = (loc) => loc.filter({ visible: true }).first()

const scenes = {
  // hero: a walk through the company's dashboard and modules
  async tour() {
    const s = await launch({ role: 'proprietária' })
    const { page } = s
    await startCapture(s)
    await wait(1100)
    await hover(s, page.getByText('Últimas atividades').first())
    await wait(700)
    await click(s, nav(page, 'Biblioteca de Conhecimento'), { after: [700, 1000] })
    await click(s, page.getByText('Comercial', { exact: true }).first(), { after: [700, 1000] })
    await click(s, nav(page, 'Procedimentos'), { after: [600, 900] })
    await hover(s, page.getByText('Atendimento de assistência técnica').first())
    await wait(700)
    await click(s, nav(page, 'Avisos'), { after: [500, 800] })
    await click(s, page.getByText('Enviados', { exact: true }).first(), { after: [900, 1300] })
    await click(s, nav(page, 'Cargos e Permissões'), { after: [1100, 1500] })
    await click(s, nav(page, 'Dashboard'), { after: [900, 1200] })
    return { s, name: 'tour', opts: { crf: 40, posterAt: 0.02 } }
  },

  async library() {
    const s = await launch({ role: 'proprietária', startPath: '/biblioteca' })
    const { page } = s
    await startCapture(s)
    await wait(900)
    await click(s, page.getByText('Manuais', { exact: true }).first(), { after: [800, 1100] })
    await click(s, page.getByText('Todos os documentos', { exact: true }).first(), { after: [600, 900] })
    await click(s, page.getByPlaceholder('Buscar documentos...'), { after: [200, 300] })
    await type(s, 'manual')
    await wait(700)
    await click(s, page.getByText(/ver histórico/).first(), { after: [1400, 1900] })
    await page.keyboard.press('Escape')
    await wait(900)
    return { s, name: 'library', opts: { crf: 40, posterAt: 0.02 } }
  },

  async procedure() {
    const s = await launch({ role: 'colaboradora', startPath: '/procedimentos' })
    const { page } = s
    await startCapture(s)
    await wait(900)
    await click(s, page.getByText('Vistoria de entrega de chaves').first(), { after: [1100, 1500] })
    const steps = [/^1\. Agendar/, /^2\. Conferir/, /^3\. Registrar/, /^4\. Entregar/, /^5\. Colher/]
    for (const step of steps) await click(s, page.getByText(step).first(), { pause: [250, 450], after: [800, 1300] })
    await wait(500)
    await click(s, page.getByText('Concluir procedimento').first(), { after: [900, 1300] })
    await click(s, page.locator('button').filter({ hasText: /^Concluir$/ }).last(), { after: [1800, 2400] })
    return { s, name: 'procedure', opts: { crf: 40, posterAt: 0.02 } }
  },

  async notices() {
    const s = await launch({ role: 'proprietária', startPath: '/avisos' })
    const { page } = s
    await startCapture(s)
    await wait(900)
    await click(s, page.getByText('Novo aviso').first(), { after: [800, 1100] })
    await click(s, page.locator('textarea').first(), { after: [200, 300] })
    await type(s, 'Conferir a pintura do hall do bloco B antes de segunda.')
    await click(s, page.getByText('Selecionar destinatários'), { after: [700, 1000] })
    await click(s, page.getByText('Atendimento ao Cliente', { exact: true }).last(), { after: [700, 1000] })
    await click(s, page.getByRole('heading', { name: 'Novo aviso' }), { pause: [150, 250], after: [600, 900] })
    await click(s, page.getByRole('button', { name: 'Enviar aviso' }), { after: [1100, 1500] })
    await click(s, page.getByText('Enviados', { exact: true }).first(), { after: [1500, 2000] })
    return { s, name: 'notices', opts: { crf: 40, posterAt: 0.02 } }
  },

  async roles() {
    const s = await launch({ role: 'proprietária', startPath: '/cargos' })
    const { page } = s
    await startCapture(s)
    await wait(900)
    await click(s, page.getByText('Colaborador', { exact: true }).first(), { after: [800, 1100] })
    await wheel(s, 220, 600)
    await click(s, toggleOf(page, 'Enviar e consultar avisos de equipe'), { after: [1400, 1900] })
    await click(s, toggleOf(page, 'Enviar e consultar avisos de equipe'), { after: [1200, 1600] })
    await wheel(s, -220, 500)
    await click(s, page.getByText('Gestor', { exact: true }).first(), { after: [1300, 1800] })
    return { s, name: 'roles', opts: { crf: 40, posterAt: 0.02 } }
  },

  // short loops for the footer ribbon, smaller and heavier on compression
  async atividade() {
    const s = await launch({ role: 'proprietária', startPath: '/atividade' })
    const { page } = s
    await startCapture(s)
    await wait(700)
    await hover(s, visible(page.getByText('Vistoria de entrega de chaves')))
    await wait(500)
    await wheel(s, 260, 900)
    await hover(s, visible(page.getByText('Roteiro de visita ao decorado')))
    await wait(900)
    return { s, name: 'atividade', opts: { crf: 44, width: 960, height: 600, posterAt: 0.02 } }
  },

  async perfil() {
    const s = await launch({ role: 'proprietária', startPath: '/perfil' })
    const { page } = s
    await startCapture(s)
    await wait(700)
    await hover(s, page.getByText('O que você acessa').first())
    await wait(500)
    await hover(s, page.getByText('Cargos e Permissões').last())
    await wait(500)
    await wheel(s, 280, 900)
    await wait(900)
    return { s, name: 'perfil', opts: { crf: 44, width: 960, height: 600, posterAt: 0.02 } }
  },

  async configuracoes() {
    const s = await launch({ role: 'proprietária', startPath: '/configuracoes' })
    const { page } = s
    await startCapture(s)
    await wait(700)
    await hover(s, page.getByText('Departamentos', { exact: true }).first())
    await wait(500)
    await hover(s, page.getByText('Atendimento ao Cliente').first())
    await wait(500)
    await wheel(s, 300, 900)
    await wait(900)
    return { s, name: 'configuracoes', opts: { crf: 44, width: 960, height: 600, posterAt: 0.02 } }
  },
}

const which = process.argv.slice(2)
for (const key of which) {
  const t0 = Date.now()
  let ctx
  try {
    ctx = await scenes[key]()
    await stopCapture(ctx.s, ctx.name, ctx.opts)
  } catch (e) {
    console.log(key, 'FAILED:', e.message.split('\n')[0])
    if (ctx?.s) { try { await ctx.s.page.screenshot({ path: `out/fail-${key}.png` }) } catch {} }
  } finally {
    // a failed scene still needs its browser closed
  }
  console.log(key, 'took', ((Date.now() - t0) / 1000).toFixed(0) + 's')
}
process.exit(0)
