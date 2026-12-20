// text that leaves its card/box or is clipped, found in the live DOM
export const AUDIT = () => {
  const out = []
  const seen = new Set()
  const isBox = (cs) => {
    const r = parseFloat(cs.borderTopLeftRadius) || 0
    const bg = cs.backgroundColor
    const hasBg = bg && !/rgba?\(0, 0, 0, 0\)|transparent/.test(bg)
    const hasBorder = parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0
    return r > 0 && (hasBg || hasBorder)
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  let n
  while ((n = walker.nextNode())) {
    const txt = n.textContent.trim()
    if (txt.length < 2) continue
    const el = n.parentElement
    if (!el || el.closest('script,style,svg,video,[aria-hidden="true"]')) continue
    const cs = getComputedStyle(el)
    if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) === 0) continue
    const range = document.createRange(); range.selectNodeContents(n)
    const tr = range.getBoundingClientRect()
    if (tr.width === 0 || tr.height === 0) continue
    const label = txt.slice(0, 50)
    // 1) clipped with ellipsis or hard overflow
    let node = el
    for (let i = 0; i < 6 && node && node !== document.body; i++, node = node.parentElement) {
      const c = getComputedStyle(node)
      if ((c.textOverflow === 'ellipsis' || c.overflowX === 'hidden' || c.overflowX === 'clip') && node.scrollWidth > node.clientWidth + 1 && node.clientWidth > 0) {
        const key = 'clip|' + label
        if (!seen.has(key)) { seen.add(key); out.push({ kind: 'cortado', text: label, cls: (node.className || '').toString().slice(0, 70) }) }
        break
      }
    }
    // 2) text rect leaves the nearest card-like ancestor
    let box = el.parentElement
    while (box && box !== document.body && !isBox(getComputedStyle(box))) box = box.parentElement
    if (box && box !== document.body) {
      const br = box.getBoundingClientRect()
      if (br.width > 40 && (tr.right > br.right + 1.5 || tr.left < br.left - 1.5)) {
        const key = 'out|' + label
        if (!seen.has(key)) { seen.add(key); out.push({ kind: 'sai do card', text: label, by: Math.round(Math.max(tr.right - br.right, br.left - tr.left)) + 'px', cls: (box.className || '').toString().slice(0, 60) }) }
      }
    }
  }
  // 3) page wider than the window
  if (document.documentElement.scrollWidth > window.innerWidth + 2) out.push({ kind: 'página mais larga que a tela', text: String(document.documentElement.scrollWidth) + ' > ' + window.innerWidth })
  return out
}
