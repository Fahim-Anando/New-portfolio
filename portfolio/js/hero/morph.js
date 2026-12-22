/* hero concept "morph": a canvas field of dots that settles into one large symbol after another.
   Canvas 2D only. One rAF loop, typed arrays, nothing allocated per frame. */
;(() => {
  const TAU = Math.PI * 2
  const SYMBOLS = 6 // pen nib, toggle, Aa, component, bezier, button
  const AA = 2
  const K0 = 0.08 // share of dots allowed to sit right under the heading
  const DS = 0.65, DD = 0.85 // gather: per-dot delay spread + per-dot duration (s)
  const HOLD_T = 3.4
  const RS = 0.45, RD = 0.7, REL_T = 1.4 // release: spread, duration, phase length (leaves a beat of pure cloud)
  const CURSOR_R = 120, CURSOR_PUSH = 44
  const INTRO_DELAY = 0.25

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

  // ?morph=words | grid | pixel tries the same field another way
  const V = new URLSearchParams(location.search).get('morph') || ''
  const WORDS = ['Research', 'Wireframe', 'Prototype', 'Test', 'Refine', 'Ship']

  const STILL = new URLSearchParams(location.search).get('still') // ?still=0..5 holds one symbol, -1 the resting field

  function mount(stage, ctx) {
    if (STILL !== null) ctx = Object.assign({}, ctx, { reduced: true })
    const canvas = document.createElement('canvas')
    canvas.className = 'hc-morph-canvas'
    canvas.setAttribute('aria-hidden', 'true')
    const g2 = canvas.getContext('2d')
    if (!g2) return
    stage.appendChild(canvas)
    const off = document.createElement('canvas')
    const og = off.getContext('2d', { willReadFrequently: true })

    const INK = ctx.dark ? 'rgba(244,243,240,0.5)' : 'rgba(26,25,21,0.5)'
    const BLUE = ctx.dark ? 'rgba(6,113,255,0.85)' : 'rgba(6,113,255,0.72)'

    // geometry
    let W = 0, H = 0, S = 0, cx = 0, cy = 0, desk = true
    let RW = 0, RH = 0 // raster box (css px) the symbols are drawn into, centred on the heading
    let zx = 0, zy = 0, zw = 0, zh = 0, pad = 10, feather = 28 // heading clear zone (centre + half sizes)
    // dots
    let N = 0, NB = 0, NS = 0
    let px, py, ox, oy, dx, dy, cbx, cby, thr, rnd, del, fq, phs, rm, sct, rad, cand
    const homes = new Array(SYMBOLS)
    // timeline
    let sym = Math.max(0, Math.min(SYMBOLS - 1, +STILL || 0)), phase = 0, ph = -INTRO_DELAY, time = 0, last = 0, snap = false, stale = false, built = false, settled = false, first = true
    // input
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
      fq = new Float32Array(n); phs = new Float32Array(n); rm = new Float32Array(n)
      sct = new Float32Array(n); rad = new Float32Array(n)
      cand = new Float32Array(Math.ceil(n * 2.2) * 2)
      for (let k = 0; k < SYMBOLS; k++) homes[k] = new Float32Array(n * 2)
      for (let i = 0; i < n; i++) {
        thr[i] = Math.random()
        rnd[i] = Math.random()
        del[i] = rnd[i]
        fq[i] = 0.25 + Math.random() * 0.4
        phs[i] = Math.random() * TAU
        rm[i] = 0.6 + Math.random() * 0.65
        sct[i] = 0.5 + Math.random() * 2.4
        rad[i] = 1 + Math.random() * 0.5
        ox[i] = oy[i] = 0
      }
    }

    // returns false when the stage size has not changed
    function layout() {
      const w = stage.clientWidth, h = stage.clientHeight
      if (!w || !h || (w === W && h === H)) return false
      W = w; H = h
      desk = W >= 1024
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      g2.setTransform(dpr, 0, 0, dpr, 0, 0)
      S = Math.round(Math.min(W, H) * 0.65)
      RW = Math.floor(Math.min(W * 0.94, S * 1.7))
      RH = S
      pad = desk ? 10 : 8
      feather = desk ? 28 : 20
      let n = Math.round((W * H) / 400)
      n = desk ? Math.max(2500, Math.min(4000, n)) : Math.max(1200, Math.min(1600, n))
      const fresh = n !== N
      if (fresh) alloc(n)
      estimateZone()
      cx = zx; cy = zy
      // loose cloud the dots pass through between symbols
      const ax = W >= H ? 1.25 : 0.8, ay = W >= H ? 0.8 : 1.2
      for (let i = 0; i < N; i++) {
        const a = Math.random() * TAU
        const r = S * (0.12 + 0.6 * Math.sqrt(Math.random()))
        cbx[i] = cx + Math.cos(a) * r * ax
        cby[i] = cy + Math.sin(a) * r * ay
        if (V === 'grid') { // at rest the dots sit on an even grid over the whole page
          const gs = Math.sqrt((W * H) / N), cols = Math.ceil(W / gs)
          const j = (i * 7919) % N // spread the blue ones through the grid
          cbx[i] = ((j % cols) + 0.5) * gs
          cby[i] = (Math.floor(j / cols) + 0.5) * gs
        }
        if (fresh) {
          px[i] = (Math.random() * 1.1 - 0.05) * W
          py[i] = (Math.random() * 1.1 - 0.05) * H
        }
      }
      return true
    }

    // the heading's box before its intro transform has settled: layout sizes, assumed centred
    function estimateZone() {
      const words = ctx.title.querySelectorAll('.word')
      let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity
      for (let i = 0; i < words.length; i++) {
        const el = words[i]
        if (!el.offsetWidth) continue
        l = Math.min(l, el.offsetLeft); t = Math.min(t, el.offsetTop)
        r = Math.max(r, el.offsetLeft + el.offsetWidth); b = Math.max(b, el.offsetTop + el.offsetHeight)
      }
      let tw = r - l, th = b - t
      if (!(tw > 0) || !(th > 0)) { tw = ctx.title.offsetWidth || W * 0.5; th = ctx.title.offsetHeight || 80 }
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
      zx = W / 2
      zy = H / 2 - (desk ? 1.5 * rem : 0)
      zw = Math.min(tw / 2 + pad, W * 0.48)
      zh = Math.min(th / 2 + pad, H * 0.3)
    }

    // the real box, once the intro has settled; false if unusable or unchanged
    function measureZone() {
      if (!ctx.visible()) return false
      const words = ctx.title.querySelectorAll('.word')
      const sr = stage.getBoundingClientRect()
      let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity
      for (let i = 0; i < words.length; i++) {
        const q = words[i].getBoundingClientRect()
        if (!q.width) continue
        l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom)
      }
      if (!(r > l) || !(b > t)) return false
      const nx = (l + r) / 2 - sr.left, ny = (t + b) / 2 - sr.top
      const nw = Math.min((r - l) / 2 + pad, W * 0.48), nh = Math.min((b - t) / 2 + pad, H * 0.3)
      if (Math.abs(nx - W / 2) > W * 0.2 || Math.abs(ny - H / 2) > H * 0.2) return false
      if (Math.abs(nx - zx) < 4 && Math.abs(ny - zy) < 4 && Math.abs(nw - zw) < 4 && Math.abs(nh - zh) < 4) return false
      zx = nx; zy = ny; zw = nw; zh = nh
      return true
    }

    // 1 = full density, K0 = right under the heading, soft edge in between
    function keep(x, y) {
      const qx = Math.abs(x - zx) - zw, qy = Math.abs(y - zy) - zh
      const d = qx > qy ? qx : qy
      if (d <= 0) return K0
      if (d >= feather) return 1
      const t = d / feather
      return K0 + (1 - K0) * t * t * (3 - 2 * t)
    }

    // draw symbol k, black on clear, into the raster box (centre m, n; unit u)
    function drawSymbol(c, k) {
      const u = S, m = RW / 2, n = RH / 2
      const lw = Math.max(u * 0.05, 9)
      const maxW = RW - 8
      c.fillStyle = c.strokeStyle = '#000'
      c.lineCap = 'round'
      c.lineJoin = 'round'
      const X = (v) => m + (v - 0.5) * u, Y = (v) => n + (v - 0.5) * u
      if (V === 'words') {
        // a word of the process at a time, set large under the heading
        const fam = getComputedStyle(ctx.title).fontFamily || 'sans-serif'
        c.font = '600 100px ' + fam
        const f = Math.min(u * 0.42, (maxW * 100) / (c.measureText(WORDS[k]).width || 300))
        c.font = '600 ' + f + 'px ' + fam
        c.textAlign = 'center'
        c.textBaseline = 'alphabetic'
        c.fillText(WORDS[k], m, n + zh + feather + 24 + f * 0.72)
      } else if (k === 0) {
        // pen-tool nib: the thing every shape here was drawn with
        c.save()
        c.translate(m, n); c.scale(1.12, 1.12) // upright, so the tip and slit show below the heading and the collar above
        const P = (x, y) => [(x - 0.5) * u, (y - 0.5) * u]
        const pts = [[0.5, 0.97], [0.2, 0.47], [0.34, 0.2], [0.66, 0.2], [0.8, 0.47]].map(([x, y]) => P(x, y))
        c.beginPath()
        c.moveTo(pts[0][0], pts[0][1])
        c.quadraticCurveTo(...P(0.3, 0.72), pts[1][0], pts[1][1])
        c.lineTo(pts[2][0], pts[2][1]); c.lineTo(pts[3][0], pts[3][1]); c.lineTo(pts[4][0], pts[4][1])
        c.quadraticCurveTo(...P(0.7, 0.72), pts[0][0], pts[0][1])
        c.closePath(); c.fill()
        c.fillRect(...P(0.31, 0.05), 0.38 * u, 0.1 * u) // the collar
        c.globalCompositeOperation = 'destination-out' // slit and breather hole
        c.lineWidth = Math.max(u * 0.022, 4)
        c.beginPath(); c.moveTo(...P(0.5, 0.97)); c.lineTo(...P(0.5, 0.38)); c.stroke()
        c.beginPath(); c.arc(...P(0.5, 0.36), u * 0.05, 0, TAU); c.fill()
        c.restore()
      } else if (k === 1) {
        // toggle: outlined pill wide enough to clear the heading, solid knob (on)
        const w = Math.min(maxW, Math.max(u, 2 * (zw + feather) + 36))
        const h = Math.min(w * 0.58, u * 0.78)
        c.lineWidth = lw
        roundRect(c, m - w / 2 + lw / 2, n - h / 2 + lw / 2, w - lw, h - lw, h / 2)
        c.stroke()
        c.beginPath(); c.arc(m + w / 2 - h / 2, n, h * 0.36, 0, TAU); c.fill()
      } else if (k === 2) {
        // "Aa" in the page's display face
        const cs = getComputedStyle(ctx.title)
        const fam = cs.fontFamily || 'sans-serif', wt = cs.fontWeight || '400'
        c.font = wt + ' 100px ' + fam
        const m100 = c.measureText('Aa').width || 120
        const f = Math.min(u * 1.12, (maxW * 100) / m100)
        c.font = wt + ' ' + f + 'px ' + fam
        const tm = c.measureText('Aa')
        const asc = tm.actualBoundingBoxAscent > 0 ? tm.actualBoundingBoxAscent : f * 0.7
        const desc = tm.actualBoundingBoxDescent > 0 ? tm.actualBoundingBoxDescent : 0
        c.textAlign = 'center'
        c.textBaseline = 'alphabetic'
        c.fillText('Aa', m, n + (asc - desc) / 2)
      } else if (k === 3) {
        // component: four small diamonds in a rhombus
        const o = 0.27 * u, r = 0.19 * u
        for (let j = 0; j < 4; j++) {
          const qx = m + (j === 1 ? -o : j === 2 ? o : 0), qy = n + (j === 0 ? -o : j === 3 ? o : 0)
          c.beginPath(); c.moveTo(qx, qy - r); c.lineTo(qx + r, qy); c.lineTo(qx, qy + r); c.lineTo(qx - r, qy); c.closePath(); c.fill()
        }
      } else if (k === 4) {
        // bezier: curve, two anchors, two handles
        const fx = Math.min(maxW, u) / u
        const BX = (v) => m + (v - 0.5) * u * fx
        const ax = BX(0.08), ay = Y(0.66), bx = BX(0.92), by = Y(0.34)
        const c1x = BX(0.36), c1y = Y(0.07), c2x = BX(0.64), c2y = Y(0.93)
        c.lineWidth = Math.max(u * 0.016, 3)
        c.beginPath(); c.moveTo(ax, ay); c.lineTo(c1x, c1y); c.moveTo(bx, by); c.lineTo(c2x, c2y); c.stroke()
        c.lineWidth = Math.max(u * 0.05, 9)
        c.beginPath(); c.moveTo(ax, ay); c.bezierCurveTo(c1x, c1y, c2x, c2y, bx, by); c.stroke()
        const q = u * 0.085, hr = u * 0.034
        c.fillRect(ax - q / 2, ay - q / 2, q, q); c.fillRect(bx - q / 2, by - q / 2, q, q)
        c.beginPath(); c.arc(c1x, c1y, hr, 0, TAU); c.fill()
        c.beginPath(); c.arc(c2x, c2y, hr, 0, TAU); c.fill()
      } else {
        // button: a rounded rectangle that frames the heading as its label
        const w = Math.min(maxW, Math.max(u, 2 * (zw + feather) + 44))
        const h = Math.min(u * 0.8, Math.max(u * 0.34, 2 * (zh + feather) + 40))
        c.lineWidth = lw
        roundRect(c, m - w / 2 + lw / 2, n - h / 2 + lw / 2, w - lw, h - lw, h * 0.3)
        c.stroke()
      }
    }

    // rasterise symbol k, sample its filled pixels on a jittered grid, give every dot a home
    function build(k) {
      const home = homes[k]
      const q = desk ? 0.5 : 1 // raster scale: half-res is plenty for dot targets
      const ow = Math.max(2, Math.round(RW * q)), oh = Math.max(2, Math.round(RH * q))
      let nc = 0
      if (og) {
        let data = null
        try {
          off.width = ow; off.height = oh // also clears
          og.setTransform(q, 0, 0, q, 0, 0)
          drawSymbol(og, k)
          data = og.getImageData(0, 0, ow, oh).data
        } catch (e) { data = null }
        if (data) {
          let filled = 0
          for (let i = 3, L = data.length; i < L; i += 4) if (data[i] > 110) filled++
          if (filled > 0) {
            const cap = cand.length >> 1
            const step = Math.max(0.5, Math.sqrt(filled / (N * 1.7)))
            const x0 = cx - RW / 2, y0 = cy - RH / 2
            for (let y = 0; y < oh && nc < cap; y += step) {
              for (let x = 0; x < ow && nc < cap; x += step) {
                const sx = x + Math.random() * step, sy = y + Math.random() * step
                if (sx >= ow || sy >= oh) continue
                if (data[(((sy | 0) * ow + (sx | 0)) << 2) + 3] > 110) {
                  cand[nc * 2] = x0 + sx / q
                  cand[nc * 2 + 1] = y0 + sy / q
                  nc++
                }
              }
            }
            for (let i = nc - 1; i > 0; i--) { // shuffle
              const j = (Math.random() * (i + 1)) | 0
              const a = cand[i * 2], b = cand[i * 2 + 1]
              cand[i * 2] = cand[j * 2]; cand[i * 2 + 1] = cand[j * 2 + 1]
              cand[j * 2] = a; cand[j * 2 + 1] = b
            }
          }
        }
      }
      let p = 0
      const firstStray = N - NS
      for (let i = 0; i < N; i++) {
        let hx = cbx[i], hy = cby[i]
        if (i >= firstStray || nc === 0) {
          // strays: a little loose dust elsewhere on the page
          if (nc !== 0 || i >= firstStray) {
            for (let t = 0; t < 12; t++) {
              hx = (0.04 + Math.random() * 0.92) * W
              hy = (0.1 + Math.random() * 0.82) * H
              if (keep(hx, hy) >= thr[i]) break
            }
          }
        } else {
          for (let t = 0; t < 24; t++) {
            hx = cand[p * 2]; hy = cand[p * 2 + 1]
            p = p + 1 < nc ? p + 1 : 0
            if (keep(hx, hy) >= thr[i]) break
          }
          hx += Math.random() * 1.5 - 0.75
          hy += Math.random() * 1.5 - 0.75
        }
        home[i * 2] = hx
        home[i * 2 + 1] = hy
      }
    }

    function buildAll() {
      for (let k = 0; k < SYMBOLS; k++) build(k)
      built = true
    }

    // the heading box moved or the face changed: refresh targets without reshuffling what is on screen
    function refresh() {
      if (!built) return
      if (ctx.reduced) { build(sym); drawStatic(); return }
      for (let k = 0; k < SYMBOLS; k++) if (k !== sym) build(k)
      stale = true
    }

    // sand settles from the bottom up: the lower a dot's home, the sooner it arrives
    function setDelays(k) {
      const home = homes[k], top = cy - S / 2
      for (let i = 0; i < N; i++) del[i] = 0.55 * rnd[i] + 0.45 * clamp01(1 - (home[i * 2 + 1] - top) / S)
    }

    function step(dt) {
      time += dt
      ph += first ? dt * 1.45 : dt // the first symbol lands while the heading types in
      if (phase === 0 && ph >= DS + DD) { phase = 1; ph = 0; first = false }
      else if (phase === 1 && ph >= HOLD_T) { phase = 2; ph = 0 }
      else if (phase === 2 && ph >= REL_T) {
        if (stale) { build(sym); stale = false }
        sym = (sym + 1) % SYMBOLS
        setDelays(sym)
        phase = 0; ph = 0
      }
      const kb = snap ? 1 : 1 - Math.exp(-8 * dt)
      const kp = snap ? 1 : 1 - Math.exp(-7 * dt)
      mAmt += ((mActive ? 1 : 0) - mAmt) * (1 - Math.exp(-5 * dt))
      const km = 1 - Math.exp(-20 * dt)
      mx += (mtx - mx) * km
      my += (mty - my) * km
      const e = scroll * (2 - scroll)
      const push = mAmt > 0.002
      const R2 = CURSOR_R * CURSOR_R
      const home = homes[sym]
      for (let i = 0; i < N; i++) {
        let u = phase === 0 ? (ph - del[i] * DS) / DD : phase === 1 ? 1 : 1 - (ph - rnd[i] * RS) / RD
        u = u < 0 ? 0 : u > 1 ? 1 : u
        const g = u * u * (3 - 2 * u)
        const a = time * fq[i] + phs[i]
        const amp = V === 'grid' ? 0 : V === 'pixel' ? (1 - g) * 15 : 1.1 + (1 - g) * 15
        const bx = cbx[i], by = cby[i]
        const tx = bx + (home[i * 2] - bx) * g + Math.sin(a) * amp
        const ty = by + (home[i * 2 + 1] - by) * g + Math.cos(a * 0.83 + phs[i]) * amp
        let k = kb * rm[i]
        if (k > 1 || snap) k = 1
        let x = (px[i] += (tx - px[i]) * k)
        let y = (py[i] += (ty - py[i]) * k)
        if (e > 0) { // scroll: scatter outward from the centre
          const f = 1 + e * sct[i]
          x = cx + (x - cx) * f
          y = cy + (y - cy) * f
        }
        let wx = 0, wy = 0
        if (push) {
          const ddx = x - mx, ddy = y - my, d2 = ddx * ddx + ddy * ddy
          if (d2 < R2) {
            const d = Math.sqrt(d2) + 0.001
            let f = 1 - d / CURSOR_R
            f = (f * f * CURSOR_PUSH * mAmt) / d
            wx = ddx * f; wy = ddy * f
          }
        }
        ox[i] += (wx - ox[i]) * kp
        oy[i] += (wy - oy[i]) * kp
        dx[i] = x + ox[i]
        dy[i] = y + oy[i]
      }
      snap = false
    }

    function path(from, to) {
      g2.beginPath()
      for (let i = from; i < to; i++) {
        const x = dx[i], y = dy[i]
        if (x < -3 || y < -3 || x > W + 3 || y > H + 3) continue
        const qx = Math.abs(x - zx) - zw, qy = Math.abs(y - zy) - zh
        const d = qx > qy ? qx : qy
        if (d < feather) { // inside the heading's soft clear zone: only this dot's share shows
          let kk = K0
          if (d > 0) { const t = d / feather; kk = K0 + (1 - K0) * t * t * (3 - 2 * t) }
          if (kk < thr[i]) continue
        }
        if (V === 'pixel') { g2.rect(Math.round(x / 8) * 8 - 3, Math.round(y / 8) * 8 - 3, 6, 6); continue } // snapped to a bitmap
        const r = rad[i]
        g2.moveTo(x + r, y)
        g2.arc(x, y, r, 0, TAU)
      }
      g2.fill()
    }

    function draw(alpha) {
      g2.clearRect(0, 0, W, H)
      if (alpha <= 0.004) return
      g2.globalAlpha = alpha
      g2.fillStyle = INK
      path(NB, N)
      g2.fillStyle = BLUE
      path(0, NB)
    }

    function drawStatic() {
      const home = homes[sym]
      for (let i = 0; i < N; i++) { dx[i] = +STILL < 0 ? cbx[i] : home[i * 2]; dy[i] = +STILL < 0 ? cby[i] : home[i * 2 + 1] }
      draw(1)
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

    // ---- start
    if (!layout()) { // no size yet: wait for one
      const wait = () => (layout() ? start() : requestAnimationFrame(wait))
      requestAnimationFrame(wait)
    } else start()

    function start() {
      buildAll()
      setDelays(sym)
      if (ctx.reduced) drawStatic()
      else {
        requestAnimationFrame(frame)
        if (ctx.ScrollTrigger) {
          ctx.ScrollTrigger.create({
            trigger: ctx.hero, start: 'top top', end: '+=150%', scrub: true,
            onUpdate: (self) => { scroll = self.progress },
          })
        }
        window.addEventListener('pointermove', (ev) => {
          if (ev.pointerType && ev.pointerType !== 'mouse') return
          mtx = ev.clientX; mty = ev.clientY
          if (!mSeen) { mSeen = true; mx = mtx; my = mty }
          mActive = true
        }, { passive: true })
        document.documentElement.addEventListener('mouseleave', () => { mActive = false })
        window.addEventListener('blur', () => { mActive = false })
      }

      // the display face may land after mount: re-measure the heading and redraw "Aa" with it
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          const a = zw, b = zh
          if (!settled) { estimateZone(); cx = zx; cy = zy }
          if (Math.abs(a - zw) > 3 || Math.abs(b - zh) > 3) refresh()
          else if (ctx.reduced) { if (sym === AA) { build(AA); drawStatic() } }
          else if (sym !== AA) build(AA)
          else stale = true
        })
      }
      // once the heading's intro transform has settled, take its true box
      const settle = () => { settled = true; if (measureZone()) { cx = zx; cy = zy; refresh() } }
      if (ctx.gsap) ctx.gsap.delayedCall(3.6, settle)
      else setTimeout(settle, 3600)

      let pending = 0
      window.addEventListener('resize', () => {
        if (pending) return
        pending = requestAnimationFrame(() => {
          pending = 0
          if (!layout()) return
          if (settled && measureZone()) { cx = zx; cy = zy }
          buildAll()
          setDelays(sym)
          stale = false
          if (ctx.reduced) drawStatic()
          else { snap = true; last = 0 }
        })
      })
    }
  }

  window.HERO_CONCEPTS = Object.assign(window.HERO_CONCEPTS || {}, { morph: { mount } })
})()
