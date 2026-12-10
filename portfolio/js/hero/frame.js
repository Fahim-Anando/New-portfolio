/* hero concept "frame": the viewport is a design tool's canvas, the heading its one selected text layer.
   A plain state object (cursor positions in frame-relative units, the drag delta) is tweened by one looping
   GSAP timeline; render() maps that state + the heading's measured box onto the DOM every tick. */
;(function () {
  const RS = 20 // ruler thickness, px
  const el = (tag, cls, html) => {
    const n = document.createElement(tag)
    if (cls) n.className = cls
    if (html != null) n.innerHTML = html
    return n
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  const even = (v) => Math.round(v / 2) * 2
  const ARROW = '<svg class="hc-frame-arrow" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M1.5 1.5l4.6 12.6 2.2-5.4 5.4-2.2z"/></svg>'

  // s: where the cursor rests. Position = frame corner (ax, ay as fractions of the frame) + (vx, vy as fractions of the viewport).
  // off: where it drifts to when the page scrolls (the frame "deselects").
  const PEOPLE = [
    { id: 'fahim', name: 'Fahim', s: { ax: 1, ay: 1, vx: 0.1, vy: 0.17 }, off: ['34vw', '30vh'] },
    { id: 'pm', name: 'PM', s: { ax: 0.7, ay: 0, vx: 0.16, vy: -0.16 }, off: ['30vw', '-34vh'] },
    { id: 'dev', name: 'Dev', s: { ax: 0, ay: 1, vx: -0.12, vy: 0.2 }, off: ['-32vw', '34vh'], wide: true },
    { id: 'research', name: 'Research', s: { ax: 0, ay: 0, vx: -0.17, vy: -0.05 }, off: ['-36vw', '-20vh'], wide: true },
  ]
  const NOTES = [
    { id: 'pm', who: 'P', text: 'Tighter?', a: { ax: 0.7, ay: 0, vx: 0, vy: -0.065 } },
    { id: 'dev', who: 'D', text: 'Ship it', a: { ax: 0.18, ay: 1, vx: 0, vy: 0.075 }, wide: true },
  ]
  // handle positions as fractions of the frame, clockwise from top-left; index 4 is bottom-right (the one that gets dragged)
  const HANDLES = [[0, 0], [0.5, 0], [1, 0], [1, 0.5], [1, 1], [0.5, 1], [0, 1], [0, 0.5]]

  function mount(stage, ctx) {
    const { gsap, title } = ctx
    stage.innerHTML = ''

    /* ---------- build ---------- */
    const rulers = el('div', 'hc-frame-rulers')
    const rTop = el('div', 'hc-frame-ruler hc-frame-ruler-x')
    const rLeft = el('div', 'hc-frame-ruler hc-frame-ruler-y')
    const rCorner = el('div', 'hc-frame-ruler-corner')
    const ticksX = el('div', 'hc-frame-ticks'), ticksY = el('div', 'hc-frame-ticks')
    const bandX = el('i', 'hc-frame-band'), bandY = el('i', 'hc-frame-band')
    rTop.append(ticksX, bandX)
    rLeft.append(ticksY, bandY)
    rulers.append(rTop, rLeft, rCorner)

    const guides = el('div', 'hc-frame-guides')
    const gV = [el('i', 'hc-frame-guide -v'), el('i', 'hc-frame-guide -v')]
    const gH = [el('i', 'hc-frame-guide -h'), el('i', 'hc-frame-guide -h')]
    guides.append(...gV, ...gH)

    const sel = el('div', 'hc-frame-sel')
    const box = el('div', 'hc-frame-box')
    const chrome = el('div', 'hc-frame-chrome')
    const handles = HANDLES.map(([hx, hy]) => {
      const n = el('i', 'hc-frame-h')
      n.style.left = hx * 100 + '%'
      n.style.top = hy * 100 + '%'
      return n
    })
    const tag = el('span', 'hc-frame-tag', 'Hero / Headline')
    const sizeWrap = el('div', 'hc-frame-size-wrap')
    const size = el('span', 'hc-frame-size')
    sizeWrap.appendChild(size)
    chrome.append(...handles, tag, sizeWrap)
    sel.append(box, chrome)

    const meas = el('div', 'hc-frame-meas')
    const mLine = el('i', 'hc-frame-meas-line')
    const mExt = el('i', 'hc-frame-meas-ext')
    const mLabel = el('span', 'hc-frame-meas-label')
    meas.append(mExt, mLine, mLabel)

    const notes = NOTES.map((d) => {
      const outer = el('div', `hc-frame-note hc-frame-note--${d.id}${d.wide ? ' hc-frame-wide' : ''}`)
      const inner = el('div', 'hc-frame-note-in', `<i class="hc-frame-note-av">${d.who}</i><span>${d.text}</span>`)
      outer.appendChild(inner)
      return { d, outer, inner, tx: '' }
    })

    const cursors = PEOPLE.map((d) => {
      const outer = el('div', `hc-frame-cur hc-frame-cur--${d.id}${d.wide ? ' hc-frame-wide' : ''}`)
      const drift = el('div', 'hc-frame-cur-drift')
      drift.style.setProperty('--ox', d.off[0])
      drift.style.setProperty('--oy', d.off[1])
      const inner = el('div', 'hc-frame-cur-in', `${ARROW}<span class="hc-frame-cur-tag">${d.name}</span>`)
      drift.appendChild(inner)
      outer.appendChild(drift)
      return { d, outer, inner, s: Object.assign({}, d.s), tx: '' }
    })
    const [cF, cP, cD, cR] = cursors

    stage.append(rulers, guides, sel, ...notes.map((n) => n.outer), meas, ...cursors.map((c) => c.outer))

    /* ---------- state ---------- */
    const st = { dw: 0, dh: 0 } // 0..1, how far the bottom-right handle is dragged out
    const L = { ok: false, sx: 0, sy: 0, W: 0, H: 0, vh: 0, desk: ctx.desktop, bx: 0, by: 0, bw: 0, bh: 0, dragW: 0, dragH: 0, rt: 78, rb: 98, key: '' }
    const m = { x: 0, y: 0, on: false, dirty: false }
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
    let frameKey = '', sizeText = '', needMeasure = true, frames = 0, nearHandle = null
    const t0 = performance.now()

    // the nav's resting bottom edge from layout offsets (unaffected by any intro transform on it)
    function navBottom() {
      const pill = document.querySelector('.nav-pill')
      if (!pill) return 68
      let y = pill.offsetHeight, n = pill
      while (n) { y += n.offsetTop || 0; n = n.offsetParent }
      return y
    }

    function buildRulers(W, leftEnd) {
      const x0 = L.desk ? RS : 0
      rTop.style.top = L.rt + 'px'
      rCorner.style.top = L.rt + 'px'
      let d = '', txt = ''
      for (let x = Math.ceil(x0 / 10) * 10; x <= W; x += 10) {
        const len = x % 100 === 0 ? 9 : x % 50 === 0 ? 6 : 3
        d += `M${x + 0.5} ${RS}v-${len}`
        if (x % 100 === 0 && x > x0) txt += `<text x="${x + 4}" y="9.5">${x}</text>`
      }
      ticksX.innerHTML = `<svg width="${W}" height="${RS}" viewBox="0 0 ${W} ${RS}" aria-hidden="true"><path d="${d}"/>${txt}</svg>`
      const top = L.rb, h = Math.max(0, Math.round(leftEnd - top))
      rLeft.style.top = top + 'px'
      rLeft.style.height = h + 'px'
      d = ''
      txt = ''
      for (let y = Math.ceil(top / 10) * 10; y <= top + h; y += 10) {
        const len = y % 100 === 0 ? 9 : y % 50 === 0 ? 6 : 3
        d += `M${RS} ${y - top + 0.5}h-${len}`
        if (y % 100 === 0 && y - top > 24) txt += `<text transform="translate(9.5 ${y - top - 4}) rotate(-90)">${y}</text>`
      }
      ticksY.innerHTML = h ? `<svg width="${RS}" height="${h}" viewBox="0 0 ${RS} ${h}" aria-hidden="true"><path d="${d}"/>${txt}</svg>` : ''
    }

    function measure() {
      needMeasure = false
      const s = stage.getBoundingClientRect(), t = title.getBoundingClientRect()
      if (s.width < 10 || t.width < 10 || t.height < 4) return
      const W = Math.round(s.width), H = Math.round(s.height)
      const vh = Math.min(H, window.innerHeight || H) // the stage is 100lvh; keep bottom-anchored things in the visible part
      L.sx = s.left
      L.sy = s.top
      L.W = W
      L.H = H
      L.vh = vh
      L.desk = window.innerWidth >= 1024
      const tl = t.left - s.left, tt = t.top - s.top
      const padX = Math.max(4, Math.min(L.desk ? 28 : 14, tl - 8, W - (tl + t.width) - 8))
      const padY = L.desk ? 20 : 10
      L.bx = Math.round(tl - padX)
      L.by = Math.round(tt - padY)
      L.bw = even(t.width + padX * 2)
      L.bh = even(t.height + padY * 2)
      L.dragW = Math.max(0, Math.floor(Math.min(L.desk ? 64 : 28, W - 12 - (L.bx + L.bw)) / 2) * 2)
      L.dragH = L.desk ? 28 : 14
      L.rt = clamp(Math.round(navBottom()) + 10, 56, 112)
      L.rb = L.rt + RS
      let leftEnd = vh - 72
      const label = L.desk && document.querySelector('.launch.desktop')
      if (label) {
        const r = label.getBoundingClientRect()
        if (r.height > 0 && r.top > vh * 0.5) leftEnd = r.top - s.top - 16
      }
      leftEnd = clamp(leftEnd, L.rb, vh - 40)
      const key = [W, vh, L.desk, L.rt, Math.round(leftEnd)].join('|')
      if (key !== L.key) {
        L.key = key
        buildRulers(W, leftEnd)
        frameKey = ''
      }
      L.ok = true
    }

    const place = (o, x, y) => {
      const tx = `translate3d(${x}px,${y}px,0)`
      if (tx !== o.tx) { o.tx = tx; o.outer.style.transform = tx }
    }

    function pointer(fx, fy, fw, fh) {
      let show = false, hover = false, near = null
      if (m.on && fine && L.desk) {
        const x = Math.round(m.x - L.sx), y = Math.round(m.y - L.sy)
        const dx = x < fx ? fx - x : x > fx + fw ? x - fx - fw : 0
        const dy = y < fy ? fy - y : y > fy + fh ? y - fy - fh : 0
        hover = dx <= 8 && dy <= 8
        if (hover) {
          let best = 22
          HANDLES.forEach(([hx, hy], i) => {
            const dd = Math.hypot(fx + hx * fw - x, fy + hy * fh - y)
            if (dd < best) { best = dd; near = handles[i] }
          })
        } else if (y > L.rb + 2 && y < L.vh - 2 && x > RS + 2 && x < L.W - 2) {
          show = true
          let lx, ly, lw, lh, ex = 0, ey = 0, ew = 0, eh = 0, bxp, byp
          if (dx >= dy) { // measure across to the nearer vertical edge
            const edge = x < fx ? fx : fx + fw
            lx = Math.min(x, edge); ly = y; lw = dx; lh = 1
            if (dy > 0) { const e2 = y < fy ? fy : fy + fh; ex = edge - (x < fx ? 0 : 1); ey = Math.min(y, e2); ew = 1; eh = dy }
            bxp = lx + lw / 2; byp = y
            mLine.className = 'hc-frame-meas-line -h'
            mLabel.className = 'hc-frame-meas-label -h'
            mLabel.textContent = String(dx)
          } else { // measure up/down to the nearer horizontal edge
            const edge = y < fy ? fy : fy + fh
            lx = x; ly = Math.min(y, edge); lw = 1; lh = dy
            if (dx > 0) { const e2 = x < fx ? fx : fx + fw; ey = edge - (y < fy ? 0 : 1); ex = Math.min(x, e2); eh = 1; ew = dx }
            bxp = x; byp = ly + lh / 2
            mLine.className = 'hc-frame-meas-line -v'
            mLabel.className = 'hc-frame-meas-label -v'
            mLabel.textContent = String(dy)
          }
          mLine.style.cssText = `transform:translate3d(${lx}px,${ly}px,0);width:${lw}px;height:${lh}px`
          mExt.style.cssText = ew || eh ? `transform:translate3d(${ex}px,${ey}px,0);width:${ew}px;height:${eh}px` : 'display:none'
          mLabel.style.transform = `translate3d(${Math.round(bxp)}px,${Math.round(byp)}px,0)`
        }
      }
      meas.classList.toggle('is-on', show)
      sel.classList.toggle('is-hover', hover)
      if (near !== nearHandle) {
        if (nearHandle) nearHandle.classList.remove('is-near')
        if (near) near.classList.add('is-near')
        nearHandle = near
      }
    }

    function render() {
      const fx = L.bx, fy = L.by
      const fw = L.bw + Math.round(st.dw * L.dragW), fh = L.bh + Math.round(st.dh * L.dragH)
      const key = fx + '|' + fy + '|' + fw + '|' + fh
      const moved = key !== frameKey
      if (moved) {
        frameKey = key
        sel.style.transform = `translate3d(${fx}px,${fy}px,0)`
        sel.style.width = fw + 'px'
        sel.style.height = fh + 'px'
        const txt = fw + ' × ' + fh
        if (txt !== sizeText) { sizeText = txt; size.textContent = txt }
        // guides run from the rulers to the frame's edges
        const gvh = Math.max(0, fy - L.rb), ghw = Math.max(0, fx - RS)
        // (individual properties: GSAP owns these elements' inline transform)
        const setV = (g, x) => { g.style.left = x + 'px'; g.style.top = L.rb + 'px'; g.style.height = gvh + 'px' }
        const setH = (g, y) => { g.style.top = y + 'px'; g.style.left = RS + 'px'; g.style.width = ghw + 'px' }
        setV(gV[0], fx)
        setV(gV[1], fx + fw - 1)
        setH(gH[0], fy)
        setH(gH[1], fy + fh - 1)
        bandX.style.cssText = `left:${fx}px;width:${fw}px`
        bandY.style.cssText = `top:${fy - L.rb}px;height:${fh}px`
      }
      const maxX = L.W - (L.desk ? 84 : 14), maxY = L.vh - 34
      for (let i = 0; i < cursors.length; i++) {
        const c = cursors[i], s = c.s
        place(c, clamp(Math.round(fx + s.ax * fw + s.vx * L.W), 8, maxX), clamp(Math.round(fy + s.ay * fh + s.vy * L.H), L.rb + 4, maxY))
      }
      for (let i = 0; i < notes.length; i++) {
        const n = notes[i], a = n.d.a
        place(n, clamp(Math.round(fx + a.ax * fw + a.vx * L.W), 8, Math.max(8, L.W - 116)), Math.round(fy + a.ay * fh + a.vy * L.H))
      }
      if (m.dirty || moved) { m.dirty = false; pointer(fx, fy, fw, fh) }
    }

    /* ---------- motion ---------- */
    let loop = null
    const rulerParts = [rTop, rLeft, rCorner]
    if (ctx.reduced) {
      notes[1].inner.classList.add('is-static') // the final state: the comment is left on the canvas
    } else {
      gsap.set(rulerParts, { opacity: 0 })
      gsap.set(box, { opacity: 0 })
      gsap.set(handles, { scale: 0 })
      gsap.set([tag, size], { opacity: 0, y: 4 })
      gsap.set(gV, { scaleY: 0 })
      gsap.set(gH, { scaleX: 0 })
      gsap.set(cursors.map((c) => c.inner), { opacity: 0, scale: 0.7 })

      // arrives while the heading types in (0.3s – 2s)
      gsap.timeline()
        .to(rulerParts, { opacity: 1, duration: 0.9, ease: 'power2.out' }, 0.3)
        .to(box, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0.55)
        .to(handles, { scale: 1, duration: 0.45, ease: 'power3.out', stagger: 0.03 }, 0.75)
        .to([tag, size], { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.08 }, 0.95)
        .to(gV, { scaleY: 1, duration: 0.9, ease: 'expo.out' }, 1.0)
        .to(gH, { scaleX: 1, duration: 0.9, ease: 'expo.out' }, 1.1)
        .to(cursors.map((c) => c.inner), { opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out', stagger: 0.15 }, 1.0)

      // the session: one calm loop. It starts once the heading has settled, and every cursor ends where it began.
      const tl = (loop = gsap.timeline({ repeat: -1, delay: 3.4, defaults: { ease: 'power2.inOut' } }))
      const go = (c, at, dur, to, ease) => tl.to(c.s, Object.assign({ duration: dur }, ease ? { ease } : null, to), at)
      const press = (c, at, down) => tl.to(c.inner, { scale: down ? 0.88 : 1, duration: 0.14, ease: 'power2.out' }, at)
      const noteIn = (n, at) => tl.fromTo(n.inner, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' }, at)
      const noteOut = (n, at) => tl.to(n.inner, { opacity: 0, duration: 0.45, ease: 'power2.in' }, at)
      const hBR = handles[4]

      // Fahim takes the bottom-right handle and tries the frame a little looser
      go(cF, 0, 1.8, { vx: 0, vy: 0 })
      press(cF, 1.9, true)
      tl.call(() => hBR.classList.add('is-live'), null, 1.95)
      tl.to(st, { dw: 1, dh: 1, duration: 1.6 }, 2.1)
      // PM comes over and leaves a comment
      go(cP, 1.6, 2.6, { vx: 0, vy: -0.065 })
      press(cP, 4.35, true)
      press(cP, 4.55, false)
      noteIn(notes[0], 4.5)
      go(cP, 5.3, 2.2, { vx: 0.07, vy: -0.12 })
      // Fahim pulls it back in, lets go and moves on
      tl.to(st, { dw: 0, dh: 0, duration: 1.4 }, 5.7)
      press(cF, 7.15, false)
      tl.call(() => hBR.classList.remove('is-live'), null, 7.2)
      go(cF, 7.6, 2.2, { vx: 0.06, vy: 0.1 })
      noteOut(notes[0], 8.7)
      // Dev signs off
      go(cD, 6.0, 2.8, { ax: 0.18, vx: 0, vy: 0.075 })
      press(cD, 8.95, true)
      press(cD, 9.15, false)
      noteIn(notes[1], 9.1)
      go(cD, 10.0, 2.4, { ax: 0, vx: -0.06, vy: 0.15 })
      noteOut(notes[1], 13.6)
      // Research reads along at the edge the whole time
      go(cR, 1.0, 4.5, { vx: -0.13, vy: 0.02 }, 'sine.inOut')
      go(cR, 7.0, 4.0, { vx: -0.2, vy: -0.09 }, 'sine.inOut')
      go(cR, 13.0, 4.0, { vx: -0.15, vy: 0 }, 'sine.inOut')
      go(cR, 19.5, 4.5, { vx: PEOPLE[3].s.vx, vy: PEOPLE[3].s.vy }, 'sine.inOut')
      // everyone idles back to where they started
      go(cF, 12.0, 3.5, { vx: 0.14, vy: 0.05 }, 'sine.inOut')
      go(cF, 18.0, 4.0, { vx: PEOPLE[0].s.vx, vy: PEOPLE[0].s.vy }, 'sine.inOut')
      go(cP, 10.0, 3.6, { vx: 0.2, vy: -0.07 }, 'sine.inOut')
      go(cP, 16.5, 4.0, { vx: PEOPLE[1].s.vx, vy: PEOPLE[1].s.vy }, 'sine.inOut')
      go(cD, 15.0, 3.2, { vx: -0.16, vy: 0.12 }, 'sine.inOut')
      go(cD, 20.5, 3.6, { ax: PEOPLE[2].s.ax, vx: PEOPLE[2].s.vx, vy: PEOPLE[2].s.vy }, 'sine.inOut')
      tl.to({}, { duration: 0.01 }, 26) // pads the loop to 26s
    }

    function tick() {
      const on = ctx.visible() && !document.hidden
      if (loop && loop.paused() === on) loop.paused(!on)
      if (!on) return
      frames++
      // the heading zooms and slides into place for ~3.3s after mount: stay glued to it, then just check in now and then
      if (needMeasure || performance.now() - t0 < 4500 || frames % 30 === 0) measure()
      if (L.ok) render()
    }

    if (fine) {
      addEventListener('mousemove', (e) => { m.x = e.clientX; m.y = e.clientY; m.on = true; m.dirty = true }, { passive: true })
      document.documentElement.addEventListener('mouseleave', () => { m.on = false; m.dirty = true })
    }
    const remeasure = () => { needMeasure = true }
    addEventListener('resize', remeasure, { passive: true })
    addEventListener('load', remeasure)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure)

    measure()
    if (L.ok) render()
    gsap.ticker.add(tick)
  }

  window.HERO_CONCEPTS = Object.assign(window.HERO_CONCEPTS || {}, { frame: { mount } })
})()
