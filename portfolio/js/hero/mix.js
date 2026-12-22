/* hero concept "mix": the usual image tiles, with the morph dot field behind them.
   At rest the dots just sit on an even grid. Hovering a tile (main.js sends 'hero:tile')
   gathers them into that tile's drawing and title in the clearest strip along the bottom;
   leaving lets them go back to the grid.
   Canvas 2D only. One rAF loop, typed arrays, nothing allocated per frame. */
;(() => {
  const TAU = Math.PI * 2
  const CYCLE = [] // no idle symbols: at rest the dots are only a grid
  const KIND_SYM = { work: 'nib', photo: 'aperture', music: 'vinyl' }
  const K0 = 0.08 // share of dots allowed to sit right under the heading
  const DS = 0.65, DD = 0.85 // gather: per-dot delay spread + duration (s)
  const HS = 0.3, HD = 0.6 // gather on hover: quicker, so it answers the pointer
  const HOLD_T = 3.4
  const RS = 0.45, RD = 0.7, REL_T = 1.4 // release: spread, duration, phase length
  const SHARE = 0.72 // share of dots that leave the grid for a hovered tile; the rest keep the grid
  const CURSOR_R = 120, CURSOR_PUSH = 44
  const INTRO_DELAY = 0.25
  const STILL = new URLSearchParams(location.search).get('still') // ?still=<tile index> holds that tile's drawing

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)

  function roundRect(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2)
    c.beginPath()
    c.moveTo(x + r, y)
    c.arcTo(x + w, y, x + w, y + h, r)
    c.arcTo(x + w, y + h, x, y + h, r)
    c.arcTo(x, y + h, x, y, r)
    c.arcTo(x, y, x + w, y, r)
    c.closePath()
  }

  // one drawing, black on clear, in the square (x, y, s). fam: the display face, for "Aa"
  function icon(c, name, x, y, s, fam) {
    const P = (u, v) => [x + u * s, y + v * s]
    const lw = Math.max(s * 0.075, 4)
    c.save()
    c.fillStyle = c.strokeStyle = '#000'
    c.lineCap = 'round'; c.lineJoin = 'round'
    if (name === 'nib') { // pen tool
      c.beginPath()
      c.moveTo(...P(0.5, 0.97))
      c.quadraticCurveTo(...P(0.3, 0.72), ...P(0.2, 0.47))
      c.lineTo(...P(0.34, 0.2)); c.lineTo(...P(0.66, 0.2)); c.lineTo(...P(0.8, 0.47))
      c.quadraticCurveTo(...P(0.7, 0.72), ...P(0.5, 0.97))
      c.closePath(); c.fill()
      c.fillRect(...P(0.31, 0.04), 0.38 * s, 0.11 * s)
      c.globalCompositeOperation = 'destination-out'
      c.lineWidth = Math.max(s * 0.035, 3)
      c.beginPath(); c.moveTo(...P(0.5, 0.97)); c.lineTo(...P(0.5, 0.45)); c.stroke()
      c.beginPath(); c.arc(...P(0.5, 0.42), s * 0.065, 0, TAU); c.fill()
    } else if (name === 'toggle') {
      c.lineWidth = lw
      roundRect(c, ...P(0.04, 0.24), 0.92 * s, 0.52 * s, 0.26 * s); c.stroke()
      c.beginPath(); c.arc(...P(0.7, 0.5), s * 0.17, 0, TAU); c.fill()
    } else if (name === 'type') {
      c.font = `500 ${s * 0.78}px ${fam}`
      c.textAlign = 'center'; c.textBaseline = 'middle'
      c.fillText('Aa', ...P(0.5, 0.54))
    } else if (name === 'component') { // four diamonds
      const o = 0.27 * s, r = 0.19 * s, [m, n] = P(0.5, 0.5)
      for (let j = 0; j < 4; j++) {
        const qx = m + (j === 1 ? -o : j === 2 ? o : 0), qy = n + (j === 0 ? -o : j === 3 ? o : 0)
        c.beginPath(); c.moveTo(qx, qy - r); c.lineTo(qx + r, qy); c.lineTo(qx, qy + r); c.lineTo(qx - r, qy); c.closePath(); c.fill()
      }
    } else if (name === 'bezier') {
      const a = P(0.06, 0.7), b = P(0.94, 0.3), c1 = P(0.36, 0.06), c2 = P(0.64, 0.94)
      c.lineWidth = Math.max(s * 0.025, 2.5)
      c.beginPath(); c.moveTo(...a); c.lineTo(...c1); c.moveTo(...b); c.lineTo(...c2); c.stroke()
      c.lineWidth = lw
      c.beginPath(); c.moveTo(...a); c.bezierCurveTo(...c1, ...c2, ...b); c.stroke()
      const q = s * 0.13
      c.fillRect(a[0] - q / 2, a[1] - q / 2, q, q); c.fillRect(b[0] - q / 2, b[1] - q / 2, q, q)
      c.beginPath(); c.arc(...c1, s * 0.05, 0, TAU); c.arc(...c2, s * 0.05, 0, TAU); c.fill()
    } else if (name === 'button') {
      c.lineWidth = lw
      roundRect(c, ...P(0.04, 0.27), 0.92 * s, 0.46 * s, 0.12 * s); c.stroke()
      c.fillRect(...P(0.24, 0.46), 0.52 * s, 0.08 * s) // the label
    } else if (name === 'aperture') { // a lens closing down: a ring and six blades
      const [m, n] = P(0.5, 0.5), R = s * 0.47
      c.beginPath(); c.arc(m, n, R, 0, TAU); c.fill()
      c.globalCompositeOperation = 'destination-out'
      c.beginPath() // the opening
      for (let j = 0; j < 6; j++) { const a = (j / 6) * TAU + 0.3; c[j ? 'lineTo' : 'moveTo'](m + Math.cos(a) * R * 0.34, n + Math.sin(a) * R * 0.34) }
      c.closePath(); c.fill()
      c.lineWidth = Math.max(s * 0.03, 2.5) // the blade edges
      for (let j = 0; j < 6; j++) {
        const a = (j / 6) * TAU + 0.3, b = a + TAU / 6
        c.beginPath(); c.moveTo(m + Math.cos(a) * R * 0.34, n + Math.sin(a) * R * 0.34)
        c.lineTo(m + Math.cos(b - 0.55) * R * 0.86, n + Math.sin(b - 0.55) * R * 0.86); c.stroke()
      }
    } else if (name === 'camera') {
      roundRect(c, ...P(0.04, 0.26), 0.92 * s, 0.62 * s, 0.1 * s); c.fill()
      c.fillRect(...P(0.32, 0.16), 0.3 * s, 0.12 * s)
      c.globalCompositeOperation = 'destination-out'
      c.beginPath(); c.arc(...P(0.5, 0.57), s * 0.21, 0, TAU); c.fill()
      c.globalCompositeOperation = 'source-over'
      c.beginPath(); c.arc(...P(0.5, 0.57), s * 0.12, 0, TAU); c.fill()
    } else if (name === 'vinyl') { // a record: grooves and the label
      const [m, n] = P(0.5, 0.5), R = s * 0.48
      c.beginPath(); c.arc(m, n, R, 0, TAU); c.fill()
      c.globalCompositeOperation = 'destination-out'
      c.lineWidth = Math.max(s * 0.018, 1.6)
      ;[0.82, 0.66].forEach((f) => { c.beginPath(); c.arc(m, n, R * f, 0, TAU); c.stroke() })
      c.beginPath(); c.arc(m, n, R * 0.36, 0, TAU); c.fill()
      c.globalCompositeOperation = 'source-over'
      c.beginPath(); c.arc(m, n, R * 0.2, 0, TAU); c.fill()
      c.globalCompositeOperation = 'destination-out'
      c.beginPath(); c.arc(m, n, R * 0.06, 0, TAU); c.fill()
    } else if (name === 'note') { // two beamed quavers
      c.beginPath(); c.ellipse(...P(0.24, 0.8), s * 0.15, s * 0.11, -0.4, 0, TAU); c.fill()
      c.beginPath(); c.ellipse(...P(0.74, 0.7), s * 0.15, s * 0.11, -0.4, 0, TAU); c.fill()
      c.lineWidth = Math.max(s * 0.06, 3); c.lineCap = 'butt'
      c.beginPath(); c.moveTo(...P(0.37, 0.77)); c.lineTo(...P(0.37, 0.16)); c.moveTo(...P(0.87, 0.67)); c.lineTo(...P(0.87, 0.06)); c.stroke()
      c.beginPath(); c.moveTo(...P(0.34, 0.12)); c.lineTo(...P(0.9, 0.02)); c.lineTo(...P(0.9, 0.16)); c.lineTo(...P(0.34, 0.26)); c.closePath(); c.fill()
    } else if (name === 'wave') { // a level meter
      const H = [0.3, 0.62, 0.9, 0.5, 0.76, 0.4, 0.66, 0.24], bw = s / H.length
      H.forEach((h, j) => roundRect(c, x + j * bw + bw * 0.18, y + s * (1 - h) / 2, bw * 0.64, s * h, bw * 0.3) || c.fill())
    }
    c.restore()
  }

  function mount(stage, ctx) {
    const canvas = document.createElement('canvas')
    canvas.className = 'hc-mix-canvas'
    canvas.setAttribute('aria-hidden', 'true')
    const g2 = canvas.getContext('2d')
    if (!g2) return
    stage.appendChild(canvas)
    const off = document.createElement('canvas')
    const og = off.getContext('2d', { willReadFrequently: true })

    const INK = ctx.dark ? 'rgba(244,243,240,0.5)' : 'rgba(26,25,21,0.5)'
    const BLUE = ctx.dark ? 'rgba(6,113,255,0.85)' : 'rgba(6,113,255,0.72)'
    const fam = () => getComputedStyle(ctx.title).fontFamily || 'sans-serif'

    let W = 0, H = 0, S = 0, cx = 0, cy = 0, desk = true
    let zx = 0, zy = 0, zw = 0, zh = 0, pad = 10, feather = 28
    let N = 0, NB = 0, NS = 0
    let px, py, ox, oy, dx, dy, cbx, cby, thr, rnd, del, fq, phs, rm, rad, cand
    const homes = {} // idle symbols by name
    let tileHome = null // the hovered tile's drawing
    let rest = null // the plain grid: where the dots sit when nothing is hovered
    let home = null // what the dots are gathering to / holding / leaving
    let sym = 0, phase = 0, ph = -INTRO_DELAY, time = 0, last = 0, snap = false, first = true
    let hovered = null, ds = DS, dd = DD
    let mx = -9999, my = -9999, mtx = -9999, mty = -9999, mActive = false, mAmt = 0, mSeen = false
    let scroll = 0

    function alloc(n) {
      N = n
      NB = Math.round(n * 0.04)
      NS = Math.round(n * 0.06)
      px = new Float32Array(n); py = new Float32Array(n)
      ox = new Float32Array(n); oy = new Float32Array(n)
      dx = new Float32Array(n); dy = new Float32Array(n)
      cbx = new Float32Array(n); cby = new Float32Array(n)
      thr = new Float32Array(n); rnd = new Float32Array(n); del = new Float32Array(n)
      fq = new Float32Array(n); phs = new Float32Array(n); rm = new Float32Array(n); rad = new Float32Array(n)
      cand = new Float32Array(Math.ceil(n * 2.2) * 2)
      CYCLE.forEach((k) => (homes[k] = new Float32Array(n * 2)))
      tileHome = new Float32Array(n * 2)
      rest = new Float32Array(n * 2)
      for (let i = 0; i < n; i++) {
        thr[i] = Math.random(); rnd[i] = Math.random(); del[i] = rnd[i]
        fq[i] = 0.25 + Math.random() * 0.4; phs[i] = Math.random() * TAU
        rm[i] = 0.6 + Math.random() * 0.65; rad[i] = 1 + Math.random() * 0.5
      }
    }

    function layout() {
      const w = stage.clientWidth, h = stage.clientHeight
      if (!w || !h || (w === W && h === H)) return false
      W = w; H = h
      desk = W >= 1024
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
      g2.setTransform(dpr, 0, 0, dpr, 0, 0)
      S = Math.round(Math.min(W, H) * 0.65)
      pad = desk ? 10 : 8; feather = desk ? 28 : 20
      let n = Math.round((W * H) / 400)
      n = desk ? Math.max(2500, Math.min(4000, n)) : Math.max(1200, Math.min(1600, n))
      const fresh = n !== N
      if (fresh) alloc(n)
      estimateZone()
      cx = zx; cy = zy
      const gs = Math.sqrt((W * H) / N), cols = Math.ceil(W / gs)
      for (let i = 0; i < N; i++) { // at rest: an even grid over the whole hero, blue dots spread through it
        const j = (i * 7919) % N
        cbx[i] = ((j % cols) + 0.5) * gs
        cby[i] = (Math.floor(j / cols) + 0.5) * gs
        rest[i * 2] = cbx[i]; rest[i * 2 + 1] = cby[i]
        if (fresh) { px[i] = cbx[i]; py[i] = cby[i] }
      }
      return true
    }

    function estimateZone() {
      const words = ctx.title.querySelectorAll('.word')
      let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity
      for (const el of words) {
        if (!el.offsetWidth) continue
        l = Math.min(l, el.offsetLeft); t = Math.min(t, el.offsetTop)
        r = Math.max(r, el.offsetLeft + el.offsetWidth); b = Math.max(b, el.offsetTop + el.offsetHeight)
      }
      let tw = r - l, th = b - t
      if (!(tw > 0) || !(th > 0)) { tw = ctx.title.offsetWidth || W * 0.5; th = ctx.title.offsetHeight || 80 }
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
      zx = W / 2; zy = H / 2 - (desk ? 1.5 * rem : 0)
      zw = Math.min(tw / 2 + pad, W * 0.48); zh = Math.min(th / 2 + pad, H * 0.3)
    }

    function keep(x, y) {
      const qx = Math.abs(x - zx) - zw, qy = Math.abs(y - zy) - zh
      const d = qx > qy ? qx : qy
      if (d <= 0) return K0
      if (d >= feather) return 1
      const t = d / feather
      return K0 + (1 - K0) * t * t * (3 - 2 * t)
    }

    // idle symbols: large, centred on the heading, as in morph
    function drawIdle(c, k, RW, RH) {
      const u = S, m = RW / 2, n = RH / 2
      if (k === 'type') {
        const f = Math.min(u * 1.12, ((RW - 8) * 100) / 120)
        c.font = `400 ${f}px ${fam()}`
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Aa', m, n)
      } else if (k === 'toggle' || k === 'button') { // wide enough to clear the heading
        const w = Math.min(RW - 8, Math.max(u, 2 * (zw + feather) + 40)), lw = Math.max(u * 0.05, 9)
        const h = k === 'toggle' ? Math.min(w * 0.58, u * 0.78) : Math.min(u * 0.8, Math.max(u * 0.34, 2 * (zh + feather) + 40))
        c.lineWidth = lw
        roundRect(c, m - w / 2 + lw / 2, n - h / 2 + lw / 2, w - lw, h - lw, k === 'toggle' ? h / 2 : h * 0.3); c.stroke()
        if (k === 'toggle') { c.beginPath(); c.arc(m + w / 2 - h / 2, n, h * 0.36, 0, TAU); c.fill() }
      } else icon(c, k, m - u / 2, n - u / 2, u, fam())
    }

    // the hovered tile: its drawing and title, side by side, in a set box under the heading
    // (desktop: 37%–63% across, 65%–81% down), shrunk to fit its width
    function measureTile(item, bh) {
      og.font = `500 ${bh * 0.78}px ${fam()}`
      const tw = item.title ? og.measureText(item.title).width : 0
      return bh + (item.title ? bh * 0.3 : 0) + tw
    }
    function tileBox(item) {
      const bw = W * (desk ? 0.26 : 0.84), y0 = H * (desk ? 0.645 : 0.66), y1 = H * (desk ? 0.81 : 0.76)
      const bh0 = Math.min(y1 - y0, desk ? 140 : 90)
      const k = Math.min(1, (bw - 16) / measureTile(item, bh0))
      const bh = bh0 * k, w = measureTile(item, bh) + 16
      return { bh, y: (y0 + y1) / 2 - bh / 2, x: W / 2 - w / 2, w }
    }
    function drawTile(c, item, RW, RH, bh) {
      const name = item.sym || KIND_SYM[item.kind] || 'nib'
      const f = bh * 0.78, gap = item.title ? bh * 0.3 : 0
      const x0 = 8, y0 = (RH - bh) / 2
      icon(c, name, x0, y0, bh, fam())
      if (item.title) {
        c.fillStyle = '#000'
        c.font = `500 ${f}px ${fam()}`
        c.textAlign = 'left'; c.textBaseline = 'middle'
        c.fillText(item.title, x0 + bh + gap, RH / 2 + f * 0.04)
      }
    }

    // rasterise a drawing in the box (bx, by, RW, RH), sample its pixels, give dots a home.
    // share < 1: only that part of the dots leave; the rest keep their grid spot
    function build(out, draw, bx, by, RW, RH, share) {
      const q = desk ? 0.5 : 1
      const ow = Math.max(2, Math.round(RW * q)), oh = Math.max(2, Math.round(RH * q))
      const movers = Math.round(N * share)
      let nc = 0
      try {
        off.width = ow; off.height = oh
        og.setTransform(q, 0, 0, q, 0, 0)
        draw(og, RW, RH)
        const data = og.getImageData(0, 0, ow, oh).data
        let filled = 0
        for (let i = 3; i < data.length; i += 4) if (data[i] > 110) filled++
        if (filled) {
          const cap = cand.length >> 1
          const step = Math.max(0.5, Math.sqrt(filled / (movers * 1.7)))
          for (let y = 0; y < oh && nc < cap; y += step)
            for (let x = 0; x < ow && nc < cap; x += step) {
              const sx = x + Math.random() * step, sy = y + Math.random() * step
              if (sx >= ow || sy >= oh) continue
              if (data[(((sy | 0) * ow + (sx | 0)) << 2) + 3] > 110) { cand[nc * 2] = bx + sx / q; cand[nc * 2 + 1] = by + sy / q; nc++ }
            }
          for (let i = nc - 1; i > 0; i--) {
            const j = (Math.random() * (i + 1)) | 0
            const a = cand[i * 2], b = cand[i * 2 + 1]
            cand[i * 2] = cand[j * 2]; cand[i * 2 + 1] = cand[j * 2 + 1]; cand[j * 2] = a; cand[j * 2 + 1] = b
          }
        }
      } catch (e) { nc = 0 }
      let p = 0
      const lastMover = Math.min(movers, N - NS)
      for (let i = 0; i < N; i++) {
        let hx = cbx[i], hy = cby[i]
        if (nc && i < lastMover) {
          for (let t = 0; t < 24; t++) {
            hx = cand[p * 2]; hy = cand[p * 2 + 1]
            p = p + 1 < nc ? p + 1 : 0
            if (keep(hx, hy) >= thr[i]) break
          }
          hx += Math.random() * 1.5 - 0.75; hy += Math.random() * 1.5 - 0.75
        }
        out[i * 2] = hx; out[i * 2 + 1] = hy
      }
    }

    const buildIdle = (k) => {
      const RW = Math.floor(Math.min(W * 0.94, S * 1.7)), RH = S
      build(homes[k], (c, w, h) => drawIdle(c, k, w, h), cx - RW / 2, cy - RH / 2, RW, RH, 1 - 0.06)
    }
    const buildAll = () => CYCLE.forEach(buildIdle)
    const buildTile = (item) => {
      const { bh, y, x, w } = tileBox(item), RW = Math.ceil(w), RH = Math.round(bh * 1.3)
      build(tileHome, (c, ww, hh) => drawTile(c, item, ww, hh, bh), x, y - (RH - bh) / 2, RW, RH, SHARE)
    }

    // the lower a dot's home, the sooner it lands
    function setDelays(h) {
      let top = Infinity, bot = -Infinity
      for (let i = 1; i < N * 2; i += 2) { if (h[i] < top) top = h[i]; if (h[i] > bot) bot = h[i] }
      const span = Math.max(1, bot - top)
      for (let i = 0; i < N; i++) del[i] = 0.55 * rnd[i] + 0.45 * clamp01(1 - (h[i * 2 + 1] - top) / span)
    }

    function gather(h, quick) {
      home = h; ds = quick ? HS : DS; dd = quick ? HD : DD
      setDelays(h)
      phase = 0; ph = 0
    }

    function onTile(item) {
      if (item === hovered) return
      hovered = item
      if (item) { buildTile(item); gather(tileHome, true) }
      else if (phase !== 2) { phase = 2; ph = 0 } // let the tile's drawing go, then the cycle resumes
    }

    function step(dt) {
      time += dt
      ph += first ? dt * 1.45 : dt
      if (phase === 0 && ph >= ds + dd) { phase = 1; ph = 0; first = false }
      else if (phase === 1 && !hovered && home !== rest && ph >= HOLD_T) { phase = 2; ph = 0 }
      else if (phase === 2 && ph >= REL_T) {
        if (hovered) gather(tileHome, true)
        else { home = rest; phase = 1; ph = 0 } // back to the plain grid and stay there
      }
      const kb = snap ? 1 : 1 - Math.exp(-8 * dt)
      const kp = snap ? 1 : 1 - Math.exp(-7 * dt)
      mAmt += ((mActive ? 1 : 0) - mAmt) * (1 - Math.exp(-5 * dt))
      const km = 1 - Math.exp(-20 * dt)
      mx += (mtx - mx) * km; my += (mty - my) * km
      const e = scroll * (2 - scroll)
      const push = mAmt > 0.002, R2 = CURSOR_R * CURSOR_R
      for (let i = 0; i < N; i++) {
        let u = phase === 0 ? (ph - del[i] * ds) / dd : phase === 1 ? 1 : 1 - (ph - rnd[i] * RS) / RD
        u = u < 0 ? 0 : u > 1 ? 1 : u
        const g = u * u * (3 - 2 * u)
        const a = time * fq[i] + phs[i], amp = (1 - g) * 1.2
        const bx = cbx[i], by = cby[i]
        const tx = bx + (home[i * 2] - bx) * g + Math.sin(a) * amp
        const ty = by + (home[i * 2 + 1] - by) * g + Math.cos(a * 0.83 + phs[i]) * amp
        let k = kb * rm[i]
        if (k > 1 || snap) k = 1
        let x = (px[i] += (tx - px[i]) * k)
        let y = (py[i] += (ty - py[i]) * k)
        if (e > 0) { const f = 1 + e * (0.5 + rnd[i] * 2.4); x = cx + (x - cx) * f; y = cy + (y - cy) * f }
        let wx = 0, wy = 0
        if (push) {
          const ddx = x - mx, ddy = y - my, d2 = ddx * ddx + ddy * ddy
          if (d2 < R2) { const d = Math.sqrt(d2) + 0.001; let f = 1 - d / CURSOR_R; f = (f * f * CURSOR_PUSH * mAmt) / d; wx = ddx * f; wy = ddy * f }
        }
        ox[i] += (wx - ox[i]) * kp; oy[i] += (wy - oy[i]) * kp
        dx[i] = x + ox[i]; dy[i] = y + oy[i]
      }
      snap = false
    }

    function path(from, to) {
      g2.beginPath()
      for (let i = from; i < to; i++) {
        const x = dx[i], y = dy[i]
        if (x < -3 || y < -3 || x > W + 3 || y > H + 3) continue
        const r = rad[i] // no clear zone: the grid runs straight behind the heading
        g2.moveTo(x + r, y); g2.arc(x, y, r, 0, TAU)
      }
      g2.fill()
    }

    function draw(alpha) {
      g2.clearRect(0, 0, W, H)
      if (alpha <= 0.004) return
      g2.globalAlpha = alpha
      g2.fillStyle = INK; path(NB, N)
      g2.fillStyle = BLUE; path(0, NB)
    }

    function frame(now) {
      requestAnimationFrame(frame)
      if (document.hidden || !ctx.visible()) { last = 0; return }
      let dt = last ? (now - last) / 1000 : 0.016
      last = now
      if (!(dt > 0)) return
      if (dt > 0.05) dt = 0.05
      step(dt)
      draw(clamp01((time - 0.15) / 0.9) * (1 - 0.8 * scroll))
    }

    if (!layout()) { const wait = () => (layout() ? start() : requestAnimationFrame(wait)); requestAnimationFrame(wait) }
    else start()

    function start() {
      home = rest; phase = 1; ph = 0; first = false // at rest: just the grid, no symbols
      ctx.hero.addEventListener('hero:tile', (e) => onTile(e.detail))
      if (STILL !== null) { // inspection: hold one tile's drawing, no motion
        const item = ((window.ASSETS || {}).heroMix || [])[+STILL]
        setTimeout(() => {
          estimateZone()
          if (item) { buildTile(item); home = tileHome }
          for (let i = 0; i < N; i++) { dx[i] = home[i * 2]; dy[i] = home[i * 2 + 1] }
          draw(1)
        }, 600)
        return
      }
      if (ctx.reduced) { for (let i = 0; i < N; i++) { dx[i] = cbx[i]; dy[i] = cby[i] } draw(1); return }
      requestAnimationFrame(frame)
      if (ctx.ScrollTrigger) ctx.ScrollTrigger.create({ trigger: ctx.hero, start: 'top top', end: '+=150%', scrub: true, onUpdate: (self) => { scroll = self.progress } })
      window.addEventListener('pointermove', (ev) => {
        if (ev.pointerType && ev.pointerType !== 'mouse') return
        mtx = ev.clientX; mty = ev.clientY
        if (!mSeen) { mSeen = true; mx = mtx; my = mty }
        mActive = true
      }, { passive: true })
      document.documentElement.addEventListener('mouseleave', () => { mActive = false })
      window.addEventListener('blur', () => { mActive = false })
      // the face may land after mount, and the heading's intro settles later: rebuild once each
      const rebuild = () => { estimateZone(); cx = zx; cy = zy; if (hovered) buildTile(hovered) }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(rebuild)
      let pending = 0
      window.addEventListener('resize', () => {
        if (pending) return
        pending = requestAnimationFrame(() => { pending = 0; if (layout()) { rebuild(); hovered ? gather(tileHome, false) : (home = rest); snap = true; last = 0 } })
      })
    }
  }

  window.HERO_CONCEPTS = Object.assign(window.HERO_CONCEPTS || {}, { mix: { mount, keepTiles: true } })
})()
