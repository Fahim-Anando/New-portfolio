/* hero concept "line": one unbroken stroke crossing the viewport behind the heading —
   a tangled scribble on the left, a few wide waves under the heading, a straight exit on the right.
   Everything is in CSS pixels (no viewBox), so the stroke never scales. */
;(() => {
  const NS = 'http://www.w3.org/2000/svg'
  const TAU = Math.PI * 2
  const SEED = 0x51ed270b // fixed: the same tangle on every load
  const SUB = 16 // samples per bezier for the arc-length table
  const MAX_ANCHORS = 5
  const REACH = 240 // px: how close the cursor must be to wake an anchor
  const MAX_ROT = 0.66 // rad: how far a handle pair may swing toward the cursor
  const EXTEND = 0.5 // handles grow by this share at full influence
  const LABELS = ['Research', 'Concept', 'Design']

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
  const lerp = (a, b, t) => a + (b - a) * t
  const r2 = (v) => Math.round(v * 100) / 100

  function mulberry32(a) {
    return () => {
      a = (a + 0x6d2b79f5) | 0
      let t = Math.imul(a ^ (a >>> 15), 1 | a)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  // the scribble in a unit square: a point circling a centre that drifts left to right,
  // with the odd change of direction (a knot) and an uneven radius
  function tangleSpec(seed, n) {
    const rnd = mulberry32(seed)
    const pts = []
    let th = rnd() * TAU
    let dir = 1
    let wy = 0.5
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1)
      if (i > 1 && rnd() < 0.2) dir = -dir
      th += dir * (1.15 + rnd() * 1.0)
      wy = clamp(wy + (rnd() - 0.5) * 0.16, 0.4, 0.6)
      const rad = 0.18 + rnd() * 0.2
      const cx = 0.27 + f * 0.46 + (rnd() - 0.5) * 0.14
      pts.push({ u: clamp(cx + Math.cos(th) * rad, 0.02, 0.98), v: clamp(wy + Math.sin(th) * rad * 1.15, 0.02, 0.98) })
    }
    return pts
  }
  const SPEC_WIDE = tangleSpec(SEED, 20)
  const SPEC_SMALL = tangleSpec(SEED ^ 0x9e3779b9, 11)

  function el(name, cls, parent) {
    const e = document.createElementNS(NS, name)
    if (cls) e.setAttribute('class', cls)
    if (parent) parent.appendChild(e)
    return e
  }

  function mount(stage, ctx) {
    const gsap = ctx.gsap
    const reduced = !!ctx.reduced
    const mqDesktop = window.matchMedia('(min-width: 1024px)')
    const mqFine = window.matchMedia('(hover: hover) and (pointer: fine)')

    /* ---------- DOM ---------- */
    const svg = el('svg', 'hc-line-svg', stage)
    svg.setAttribute('aria-hidden', 'true')
    svg.setAttribute('focusable', 'false')
    const path = el('path', 'hc-line-path', svg)
    const labels = LABELS.map((txt) => {
      const node = el('text', 'hc-line-label', svg)
      node.textContent = txt.toUpperCase()
      return { el: node, x: 0, y: 0, tx: 0, frac: 0, on: false }
    })
    const dot = el('circle', 'hc-line-dot', svg)
    dot.setAttribute('r', '3.5')
    const anchorsG = el('g', 'hc-line-anchors', svg)
    const pool = []
    for (let i = 0; i < MAX_ANCHORS; i++) {
      const g = el('g', 'hc-line-anchor', anchorsG)
      const a = {
        g, hin: el('line', 'hc-line-handle', g), hout: el('line', 'hc-line-handle', g),
        kin: el('circle', 'hc-line-knob', g), kout: el('circle', 'hc-line-knob', g), sq: el('rect', 'hc-line-node', g),
        node: null, active: false, on: false, grow: 0, inf: 0, rot: 0, rotT: 0, frac: 0, px: 0, py: 0,
      }
      a.kin.setAttribute('r', '2.5')
      a.kout.setAttribute('r', '2.5')
      a.sq.setAttribute('width', '7')
      a.sq.setAttribute('height', '7')
      pool.push(a)
    }

    /* ---------- state ---------- */
    const state = { p: reduced ? 1 : 0, t: 0 } // p: draw-in, t: pulled taut by scroll
    const ptr = { x: 0, y: 0, on: false }
    let W = 0, H = 0, desktop = true, yB = 0, labDrop = 24
    let nodes = []
    let dirty = true
    let drawDone = reduced
    let domLen = 0
    let total = 1
    let count = 1
    let travel = 0 // the dot's position along the line, 0..1
    // effective geometry (rest → taut, plus cursor bend) and the arc-length table
    let EX, EY, IX, IY, OX, OY, NC, SX, SY, CUM
    const markDirty = () => (dirty = true)

    /* ---------- layout: seeded spec → pixels ---------- */
    function layout() {
      W = stage.clientWidth || window.innerWidth
      H = stage.clientHeight || window.innerHeight
      desktop = mqDesktop.matches
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
      // the heading's final box: it is still mid-intro (perspective + slide) when we mount, so compute, don't measure
      const tw = ctx.title.offsetWidth || Math.min(W * 0.8, desktop ? 540 : 280)
      const th = ctx.title.offsetHeight || (desktop ? 130 : 62)
      const cy = H / 2 - (desktop ? 1.5 * rem : 0)
      const box = { l: W / 2 - tw / 2, r: W / 2 + tw / 2, t: cy - th / 2, b: cy + th / 2 }

      let x0, x1, yTop, yBot, A, up, xw0, xS, nW, spec
      const sideX0 = Math.max(28, W * 0.03)
      const side = desktop && box.l - 56 - sideX0 >= 120
      if (side) {
        // tangle to the left of the heading, waves dipping under it, straight exit to its right
        const gap = clamp(H * 0.085, 52, 84)
        yB = Math.min(box.b + gap, H - 130)
        A = clamp(H * 0.07, 40, 68)
        if (yB + A > H - 96) A = Math.max(22, H - 96 - yB)
        up = Math.max(8, Math.min(yB - box.b - 22, A * 0.8))
        x0 = sideX0
        x1 = box.l - 56
        yBot = yB + A
        const hgt = Math.min(yBot - Math.max(96, cy - H * 0.27), (x1 - x0) * 1.35)
        yTop = yBot - Math.max(hgt, 120)
        xw0 = x1 + 14
        xS = Math.min(Math.max(box.r + 44, W * 0.7), W - 120)
        nW = xS - xw0 > 720 ? 4 : 3
        spec = SPEC_WIDE
        labDrop = 24
      } else {
        // small screens: the whole line runs under the heading
        x0 = desktop ? 28 : 14
        x1 = W * 0.4
        yTop = box.b + (desktop ? 56 : 36)
        yBot = Math.min(yTop + (desktop ? 220 : 170), H - 150)
        if (yBot - yTop < 84) yBot = yTop + 84
        yB = (yTop + yBot) / 2
        xw0 = x1 + 8
        xS = W * 0.78
        nW = xS - xw0 > 420 ? 3 : 2
        A = Math.min((yBot - yTop) * 0.28, ((xS - xw0) / (nW + 1)) * 0.62)
        up = A * 0.7
        spec = desktop ? SPEC_WIDE : SPEC_SMALL
        labDrop = 20
      }
      const wd = x1 - x0
      const hgt = yBot - yTop

      const list = []
      const add = (x, y, phase, flat) => list.push({ x, y, phase, flat: !!flat, ang: 0, li: 0, lo: 0, tx: 0, tli: 0, tlo: 0, anchor: null }) - 1
      add(-60, yTop + hgt * 0.58, 0)
      spec.forEach((s) => add(x0 + s.u * wd, yTop + s.v * hgt, 0))
      const iExit = add(xw0, yB, 0)
      const offs = nW === 4 ? [A, -up, A * 0.5, -up * 0.3] : nW === 3 ? [A, -up, A * 0.4] : [A, -up * 0.6]
      const step = (xS - xw0) / (nW + 1)
      const iWave = offs.map((o, k) => add(xw0 + step * (k + 1), yB + o, 1, true))
      const iS = add(xS, yB, 2, true)
      const iMid = add((xS + W + 60) / 2, yB, 2, true)
      add(W + 60, yB, 2, true)

      // smooth nodes: collinear handles along the chord of the neighbours, lengths from the distance to each neighbour
      const n = list.length
      for (let i = 0; i < n; i++) {
        const nd = list[i]
        const pv = list[i - 1] || nd
        const nx = list[i + 1] || nd
        if (nd.flat) {
          nd.ang = 0
          nd.li = Math.abs(nd.x - pv.x) * 0.37
          nd.lo = Math.abs(nx.x - nd.x) * 0.37
        } else {
          nd.ang = Math.atan2(nx.y - pv.y, nx.x - pv.x)
          nd.li = Math.hypot(nd.x - pv.x, nd.y - pv.y) * 0.38
          nd.lo = Math.hypot(nx.x - nd.x, nx.y - nd.y) * 0.38
        }
      }
      // pulled taut: every node on the baseline, in order, a third of the width to each phase
      const spans = [[-60, W * 0.36], [W * 0.36, W * 0.68], [W * 0.68, W + 60]]
      for (let ph = 0; ph < 3; ph++) {
        const idx = []
        list.forEach((nd, i) => nd.phase === ph && idx.push(i))
        idx.forEach((i, j) => (list[i].tx = lerp(spans[ph][0], spans[ph][1], j / (ph === 2 ? idx.length - 1 : idx.length))))
      }
      for (let i = 0; i < n; i++) {
        list[i].tli = i ? (list[i].tx - list[i - 1].tx) / 3 : 0
        list[i].tlo = i < n - 1 ? (list[i + 1].tx - list[i].tx) / 3 : 0
      }
      nodes = list

      const segs = n - 1
      EX = new Float64Array(n); EY = new Float64Array(n)
      IX = new Float64Array(n); IY = new Float64Array(n)
      OX = new Float64Array(n); OY = new Float64Array(n)
      NC = new Float64Array(n)
      SX = new Float64Array(segs * SUB + 1); SY = new Float64Array(segs * SUB + 1); CUM = new Float64Array(segs * SUB + 1)

      // anchors: two in the tangle, the wave troughs, one on the straight (fewer on small screens)
      const tn = spec.length
      const picks = side
        ? [1 + Math.round(tn * 0.3), 1 + Math.round(tn * 0.72), iWave[0], iWave[2], iMid]
        : [1 + Math.round(tn * 0.5), iWave[0], iMid]
      pool.forEach((a, k) => {
        a.active = k < picks.length
        a.node = a.active ? nodes[picks[k]] : null
        a.i = a.active ? picks[k] : -1
        if (a.active) a.node.anchor = a
        else { a.on = false; a.inf = 0; a.g.classList.remove('is-on') }
      })

      // measure the rest shape (not the taut one) for label positions and reveal order
      const keepT = state.t
      state.t = 0
      build()
      let maxT = -1e9
      let maxW = -1e9
      for (let k = 0; k <= iExit * SUB; k++) if (SX[k] > 0 && SY[k] > maxT) maxT = SY[k]
      for (let k = iExit * SUB; k <= iS * SUB; k++) if (SY[k] > maxW) maxW = SY[k]
      pool.forEach((a) => a.active && (a.frac = NC[a.i] / total))
      const set = (lab, x, y, tx, frac) => { lab.x = x; lab.y = y; lab.tx = tx; lab.frac = frac }
      set(labels[0], Math.max(x0 + wd / 2, 44), maxT + labDrop, W * 0.18, NC[Math.round(iExit * 0.45)] / total)
      set(labels[1], (xw0 + xS) / 2, maxW + labDrop, W * 0.52, NC[iWave[0]] / total)
      set(labels[2], (xS + W) / 2, yB + labDrop, W * 0.84, NC[iS] / total)
      state.t = keepT
      build()
      reveal()
    }

    /* ---------- geometry → DOM ---------- */
    function build() {
      dirty = false
      const t = state.t
      const it = 1 - t
      const n = nodes.length
      for (let i = 0; i < n; i++) {
        const nd = nodes[i]
        const a = nd.anchor
        const inf = a ? a.inf * it : 0
        const ang = (nd.ang + (a ? a.rot * inf : 0)) * it
        const ext = 1 + EXTEND * inf
        const li = lerp(nd.li * ext, nd.tli, t)
        const lo = lerp(nd.lo * ext, nd.tlo, t)
        const x = lerp(nd.x, nd.tx, t)
        const y = lerp(nd.y, yB, t)
        const c = Math.cos(ang)
        const s = Math.sin(ang)
        EX[i] = x; EY[i] = y
        IX[i] = x - c * li; IY[i] = y - s * li
        OX[i] = x + c * lo; OY[i] = y + s * lo
        if (a) { a.px = x; a.py = y; a.c = c; a.s = s; a.li = li; a.lo = lo }
      }
      let d = 'M' + r2(EX[0]) + ' ' + r2(EY[0])
      let k = 0
      SX[0] = EX[0]; SY[0] = EY[0]; CUM[0] = 0; NC[0] = 0
      for (let i = 0; i < n - 1; i++) {
        const ax = EX[i], ay = EY[i], bx = OX[i], by = OY[i], cx = IX[i + 1], cy = IY[i + 1], dx = EX[i + 1], dy = EY[i + 1]
        d += 'C' + r2(bx) + ' ' + r2(by) + ' ' + r2(cx) + ' ' + r2(cy) + ' ' + r2(dx) + ' ' + r2(dy)
        for (let j = 1; j <= SUB; j++) {
          const u = j / SUB
          const v = 1 - u
          const w0 = v * v * v, w1 = 3 * v * v * u, w2 = 3 * v * u * u, w3 = u * u * u
          const x = w0 * ax + w1 * bx + w2 * cx + w3 * dx
          const y = w0 * ay + w1 * by + w2 * cy + w3 * dy
          k++
          CUM[k] = CUM[k - 1] + Math.hypot(x - SX[k - 1], y - SY[k - 1])
          SX[k] = x; SY[k] = y
        }
        NC[i + 1] = CUM[k]
      }
      count = k + 1
      total = CUM[k] || 1
      path.setAttribute('d', d)
      if (!drawDone) {
        domLen = typeof path.getTotalLength === 'function' ? path.getTotalLength() || total : total
        dash()
      }

      for (let i = 0; i < pool.length; i++) {
        const a = pool[i]
        if (!a.active) continue
        const gi = Math.max(a.li, 16) * a.grow
        const go = Math.max(a.lo, 16) * a.grow
        const x1 = r2(a.px - a.c * gi), y1 = r2(a.py - a.s * gi)
        const x2 = r2(a.px + a.c * go), y2 = r2(a.py + a.s * go)
        const px = r2(a.px), py = r2(a.py)
        a.hin.setAttribute('x1', px); a.hin.setAttribute('y1', py); a.hin.setAttribute('x2', x1); a.hin.setAttribute('y2', y1)
        a.hout.setAttribute('x1', px); a.hout.setAttribute('y1', py); a.hout.setAttribute('x2', x2); a.hout.setAttribute('y2', y2)
        a.kin.setAttribute('cx', x1); a.kin.setAttribute('cy', y1)
        a.kout.setAttribute('cx', x2); a.kout.setAttribute('cy', y2)
        a.sq.setAttribute('x', r2(a.px - 3.5)); a.sq.setAttribute('y', r2(a.py - 3.5))
      }
      for (let i = 0; i < 3; i++) {
        const lab = labels[i]
        lab.el.setAttribute('x', r2(lerp(lab.x, lab.tx, t)))
        lab.el.setAttribute('y', r2(lerp(lab.y, yB + labDrop, t)))
      }
      if (drawDone && !reduced) placeDot()
    }

    function dash() {
      const L = domLen + 2
      path.style.strokeDasharray = L + ' ' + L
      path.style.strokeDashoffset = String(L * (1 - state.p))
    }

    function placeDot() {
      const len = travel * total
      let lo = 0
      let hi = count - 1
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1
        if (CUM[mid] <= len) lo = mid
        else hi = mid
      }
      const f = (len - CUM[lo]) / (CUM[hi] - CUM[lo] || 1)
      dot.setAttribute('cx', r2(lerp(SX[lo], SX[hi], f)))
      dot.setAttribute('cy', r2(lerp(SY[lo], SY[hi], f)))
    }

    // anchors and labels arrive as the stroke passes them
    function reveal() {
      const p = state.p
      pool.forEach((a) => {
        if (!a.active || a.on || p < a.frac) return
        a.on = true
        a.g.classList.add('is-on')
        if (reduced) { a.grow = 1; dirty = true }
        else gsap.to(a, { grow: 1, duration: 0.9, ease: 'power3.out', onUpdate: markDirty })
      })
      labels.forEach((lab) => {
        if (lab.on || p < lab.frac) return
        lab.on = true
        lab.el.classList.add('is-on')
      })
      if (reduced && dirty) build()
    }

    /* ---------- the loop: cursor bend, draw-in, the travelling dot ---------- */
    function tick(time, deltaMs) {
      if (!ctx.visible() || document.hidden) return
      const dt = Math.min(deltaMs || 16.7, 64) / 1000
      const live = drawDone && ptr.on && desktop && mqFine.matches && state.t < 0.98
      let near = null
      let best = REACH
      if (live) {
        for (let i = 0; i < pool.length; i++) {
          const a = pool[i]
          if (!a.active) continue
          const dist = Math.hypot(ptr.x - a.px, ptr.y - a.py)
          if (dist < best) { best = dist; near = a }
        }
      }
      for (let i = 0; i < pool.length; i++) {
        const a = pool[i]
        if (!a.active) continue
        let target = 0
        if (a === near) {
          const q = 1 - best / REACH
          target = q * q * (3 - 2 * q)
          // swing whichever handle is nearer toward the cursor; sin(2δ) never flips the pair
          const delta = Math.atan2(ptr.y - a.py, ptr.x - a.px) - a.node.ang
          a.rotT = MAX_ROT * Math.sin(2 * delta)
        }
        if (target === 0 && a.inf === 0) continue
        a.inf += (target - a.inf) * (1 - Math.exp(-dt * (target > a.inf ? 7 : 3.2)))
        a.rot += (a.rotT - a.rot) * (1 - Math.exp(-dt * 8))
        if (target === 0 && a.inf < 0.002) { a.inf = 0; a.rot = 0; a.rotT = 0 }
        dirty = true
      }
      if (!drawDone) { dash(); reveal() }
      else travel = (travel + dt / 30) % 1
      if (dirty) build()
      else if (drawDone) placeDot()
    }

    /* ---------- go ---------- */
    layout()

    if (reduced) {
      // final state, nothing moving: the full line with its anchors and labels
      reveal()
    } else {
      gsap.ticker.add(tick)
      gsap.to(state, {
        p: 1, duration: 2.5, delay: 0.3, ease: 'power2.inOut',
        onComplete() {
          drawDone = true
          path.style.strokeDasharray = ''
          path.style.strokeDashoffset = ''
          reveal()
          dot.classList.add('is-on')
          dirty = true
        },
      })
      // scroll pulls the line taut, done before the heading's words start to part
      gsap.to(state, {
        t: 1, ease: 'power2.inOut', onUpdate: markDirty,
        scrollTrigger: {
          trigger: ctx.hero, start: 'top top', end: () => '+=' + Math.round(window.innerHeight * 0.45),
          scrub: 0.6, invalidateOnRefresh: true,
        },
      })
      window.addEventListener('pointermove', (e) => {
        if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
        const b = stage.getBoundingClientRect()
        ptr.x = e.clientX - b.left
        ptr.y = e.clientY - b.top
        ptr.on = true
      }, { passive: true })
      const off = () => (ptr.on = false)
      document.documentElement.addEventListener('mouseleave', off)
      window.addEventListener('blur', off)
    }

    let rz = 0
    window.addEventListener('resize', () => {
      clearTimeout(rz)
      rz = setTimeout(layout, 150)
    })
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout)
  }

  window.HERO_CONCEPTS = Object.assign(window.HERO_CONCEPTS || {}, { line: { mount } })
})()
