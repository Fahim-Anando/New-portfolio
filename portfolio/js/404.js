/* =========================================================
   404 — the number is a grid of small graphic tiles (glyphs, colour
   blocks and icons). Tiles keep swapping; the cursor stirs the ones
   it passes, lifts the one under it and drops stray tiles around it.
   ========================================================= */
;(() => {
  const $ = (s, el = document) => el.querySelector(s)
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s))
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
  const rand = (a) => a[(Math.random() * a.length) | 0]

  /* ---------- icons + button label (same markup as the main page) ---------- */
  $$('[data-icon]').forEach((el) => (el.innerHTML = window.ICONS[el.dataset.icon] || ''))
  $$('[data-label]').forEach((el) => {
    const chars = [...el.dataset.label].map((c, i) => `<span style="--index:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('')
    el.setAttribute('aria-label', el.dataset.label)
    el.innerHTML = `<div class="btn-inner"><span class="chars" aria-hidden="true">${chars}</span></div>`
  })

  /* ---------- the number: 4 · 0 · 4 on a pixel grid (# = tile) ---------- */
  const FOUR = ['....#.', '...##.', '..#.#.', '.#..#.', '#...#.', '######', '....#.', '....#.', '....#.']
  const ZERO = ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.']
  const digits = [FOUR, ZERO, FOUR]
  const PAD = 1 // empty ring around the number, where stray tiles can land
  const rows = FOUR.length + PAD * 2
  const cols = digits.reduce((n, d) => n + d[0].length, 0) + (digits.length - 1) + PAD * 2
  const on = new Set()
  let x0 = PAD
  digits.forEach((d) => {
    d.forEach((line, r) => [...line].forEach((ch, c) => ch === '#' && on.add(`${r + PAD},${x0 + c}`)))
    x0 += d[0].length + 1
  })

  /* ---------- what a tile can show: graphic tiles only, no photos ----------
     Drawn in the site's colours: icons, mono glyphs, dots, stripes, arcs, checks. */
  const C = { ink: '#1a1915', lime: '#e3f794', blue: '#0671ff', beige: '#f4f3f0', white: '#ffffff', gray: '#82868e', red: '#d80000' }
  const icon = (n) => (window.ICONS[n] || '').replace(/#1A1915/gi, 'currentColor')
  const pairs = [[C.ink, C.lime], [C.lime, C.ink], [C.blue, C.white], [C.ink, C.white], [C.blue, C.lime], [C.lime, C.blue]]
  const glyphs = ['4', '0', '?', '!', '/', '*', '#', '&', '%', '→']
  const svg = (inner) => `<svg viewBox="0 0 20 20" preserveAspectRatio="none">${inner}</svg>`
  const MAKERS = {
    icon: ([bg, fg]) => `<span class="fill" style="background:${bg};color:${fg}">${icon(rand(['Plus', 'Bookmark', 'Cursor', 'TimeCircle', 'BookmarkCircle']))}</span>`,
    glyph: ([bg, fg]) => `<span class="fill t-glyph" style="background:${bg};color:${fg}">${rand(glyphs)}</span>`,
    dots: ([bg, fg]) => `<span style="background:${bg} radial-gradient(${fg} 22%, transparent 24%) 0 0 / 33.4% 33.4%"></span>`,
    stripes: ([bg, fg]) => `<span style="background:repeating-linear-gradient(${rand([45, -45, 0, 90])}deg, ${fg} 0 2px, ${bg} 2px 6px)"></span>`,
    arc: ([bg, fg]) => `<span style="background:${bg}">${svg(rand([
      `<path d="M0 20A20 20 0 0 1 20 0V20Z" fill="${fg}"/>`,
      `<path d="M0 10A10 10 0 0 1 20 10Z" fill="${fg}"/>`,
      `<circle cx="10" cy="10" r="6" fill="${fg}"/>`,
      `<path d="M0 0H20L0 20Z" fill="${fg}"/>`,
    ]))}</span>`,
    check: ([bg, fg]) => `<span style="background:${bg}">${svg(`<rect width="10" height="10" fill="${fg}"/><rect x="10" y="10" width="10" height="10" fill="${fg}"/>`)}</span>`,
    solid: ([bg]) => `<span style="background:${bg}"></span>`,
  }
  const KINDS = ['icon', 'icon', 'glyph', 'glyph', 'dots', 'stripes', 'arc', 'arc', 'check', 'solid']
  // a swap never repeats the tile's current kind + colours, so the wall always reads as changing
  const paint = (tile) => {
    let kind, pair, key
    do {
      kind = rand(KINDS)
      pair = rand(pairs)
      key = kind + pair[0] + pair[1]
    } while (key === tile.dataset.key)
    tile.dataset.key = key
    tile.innerHTML = MAKERS[kind](pair)
  }

  /* ---------- build ---------- */
  const grid = $('.js-nf-grid')
  grid.style.setProperty('--cols', cols)
  grid.style.setProperty('--rows', rows)
  const tiles = []
  const empties = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = { r, c }
      if (on.has(`${r},${c}`)) {
        const t = document.createElement('div')
        t.className = 'px'
        t.style.gridArea = `${r + 1} / ${c + 1}`
        paint(t)
        grid.appendChild(t)
        tiles.push(Object.assign(cell, { el: t }))
      } else empties.push(cell)
    }
  }

  /* ---------- entrance: tiles pop in at random, then the line rises ---------- */
  const tl = gsap.timeline({ delay: 0.2 })
  if (!reduced) {
    tl.from(tiles.map((t) => t.el), { scale: 0, duration: 0.5, ease: 'back.out(2)', stagger: { each: 0.018, from: 'random' } }, 0)
      .from('.nf-line > span', { yPercent: 105, duration: 1, ease: 'expo.out', stagger: 0.08 }, 0.5)
      .from(['.nf-home', '.nf-top'], { opacity: 0, y: 12, duration: 0.6, ease: 'power2.out', stagger: 0.08 }, 0.8)
  }

  /* ---------- idle: a few tiles swap every beat, like a slot wall ---------- */
  if (!reduced) {
    setInterval(() => {
      for (let k = 0; k < 2; k++) paint(rand(tiles).el)
    }, 140)
  }

  /* ---------- cursor: stir, lift, and leave stray tiles ---------- */
  if (!fine || reduced) return
  const box = () => grid.getBoundingClientRect()
  let last = null
  let hot = null
  const cellAt = (e) => {
    const b = box()
    const size = b.width / cols
    return { r: Math.floor((e.clientY - b.top) / size), c: Math.floor((e.clientX - b.left) / size), size }
  }
  const stray = (r, c) => {
    if (r < 0 || c < 0 || r >= rows || c >= cols || on.has(`${r},${c}`)) return
    const t = document.createElement('div')
    t.className = 'px -stray'
    t.style.gridArea = `${r + 1} / ${c + 1}`
    paint(t)
    grid.appendChild(t)
    gsap.timeline({ onComplete: () => t.remove() })
      .fromTo(t, { scale: 0 }, { scale: 1, duration: 0.25, ease: 'back.out(2)' })
      .to(t, { scale: 0, duration: 0.35, ease: 'power2.in' }, 0.7)
  }
  addEventListener('pointermove', (e) => {
    const p = cellAt(e)
    const key = `${p.r},${p.c}`
    if (key === last) return
    last = key
    // tiles within two cells of the pointer swap as it passes
    tiles.forEach((t) => {
      if (Math.abs(t.r - p.r) <= 1 && Math.abs(t.c - p.c) <= 1 && Math.random() < 0.7) paint(t.el)
    })
    // the tile under the pointer lifts; empty cells it crosses get a stray tile
    const under = tiles.find((t) => t.r === p.r && t.c === p.c)
    if (hot && hot !== under) gsap.to(hot.el, { scale: 1, zIndex: 0, duration: 0.3, ease: 'power2.out' })
    hot = under || null
    if (hot) gsap.to(hot.el, { scale: 1.35, zIndex: 2, duration: 0.3, ease: 'back.out(2)' })
    else if (p.r >= 0 && p.c >= 0 && p.r < rows && p.c < cols) stray(p.r, p.c)
  }, { passive: true })
  document.documentElement.addEventListener('pointerleave', () => {
    if (hot) gsap.to(hot.el, { scale: 1, zIndex: 0, duration: 0.3 })
    hot = null
    last = null
  })
})()
