/* =========================================================
   EXPERIENCE TIMELINE — five versions; each one shows only the company, role and years
   V1 Lens   · a giant year; the cursor's lens shows the company's logo behind it
   V2 Trail  · moving the cursor stamps a trail of logos, the latest one names the role
   V3 Dial   · watch-dial arc; scroll or drag, the company under the needle swaps in
   V4 Drop   · logo, role and year bubbles fall in; drag and throw them, hover pairs them up
   V5 Tunnel · scroll flies through the logos, the cursor steers the vanishing point
   ========================================================= */
;(() => {
  const $ = (s, el = document) => el.querySelector(s)
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s))
  const h = (tag, cls = '', html = '') => {
    const el = document.createElement(tag)
    if (cls) el.className = cls
    if (html) el.innerHTML = html
    return el
  }
  const LG = 1024
  const desk = () => innerWidth >= LG
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  gsap.registerPlugin(ScrollTrigger)
  $$('[data-icon]').forEach((el) => (el.innerHTML = window.ICONS[el.dataset.icon] || ''))

  // PLACEHOLDER — companies, roles and years are stand-ins until the real experience is in.
  // logo: wordmark file (k evens out the optical size) · mark: symbol + name set in type · neither: name in type
  const JOBS = [
    { co: 'WPDeveloper', logo: 'img/logos/wpdeveloper.svg', k: 0.82, from: '2024', to: 'Now', role: 'Lead Product Designer' },
    { co: 'xCloud', logo: 'img/logos/xcloud.svg', k: 1.18, from: '2023', to: '2024', role: 'Product Designer' },
    { co: 'Startise', mark: 'img/logos/startise.svg', from: '2022', to: '2023', role: 'UI/UX Designer' },
    { co: 'Freelance', from: '2020', to: '2022', role: 'Web Designer' },
  ]
  const N = JOBS.length
  const logo = (j) => {
    if (j.logo) return `<span class="lg" role="img" aria-label="${j.co}" style="--k:${j.k || 1}"><img src="${j.logo}" alt="" draggable="false"></span>`
    if (j.mark) return `<span class="lg lg-lock" role="img" aria-label="${j.co}"><img src="${j.mark}" alt="" draggable="false"><span class="lg-word">${j.co}</span></span>`
    return `<span class="lg lg-type">${j.co}</span>`
  }
  const years = (j) => `${j.from} — ${j.to}`

  /* ---------- smooth scroll ---------- */
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: !reduced })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
  window.__lenis = lenis

  // swap one stacked set for another with a vertical roll (sets are absolutely stacked)
  const roll = (sets, from, to) => {
    const dir = from < 0 || to > from ? 1 : -1
    if (from > -1) gsap.to(sets[from], { yPercent: -60 * dir, opacity: 0, duration: 0.5, ease: 'power3.in', overwrite: true })
    gsap.fromTo(sets[to], { yPercent: 60 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: 'expo.out', delay: from > -1 ? 0.15 : 0, overwrite: true })
  }
  // pinned-section snapping to the nearest step once scrolling stops (never pulls in from outside)
  const snapper = (st, busy = () => false) => {
    let t
    return () => {
      clearTimeout(t)
      t = setTimeout(() => {
        if (busy() || !st.isActive || st.progress <= 0 || st.progress >= 1) return
        const i = Math.round(st.progress * (N - 1))
        const y = st.start + (st.end - st.start) * (i / (N - 1))
        if (Math.abs(y - scrollY) > 2) lenis.scrollTo(y, { duration: 0.6 })
      }, 220)
    }
  }

  /* =========================================================
     V1 · LENS — giant year in stone; through the lime lens: the logo
     ========================================================= */
  function initLens() {
    const section = $('.js-tl1')
    const sticky = $('.js-tl1-sticky')
    const base = $('.js-tl1-base')
    const lens = $('.js-tl1-lens')
    const cap = $('.js-tl1-cap')
    section.style.height = `${N * 70 + 60}lvh`
    base.innerHTML = JOBS.map((j) => `<p class="tl1-yr">${j.from}</p>`).join('')
    lens.innerHTML = JOBS.map((j) => `<div class="tl1-lg">${logo(j)}</div>`).join('')
    cap.innerHTML = JOBS.map((j) => `<span class="tl1-c"><span>${j.role}</span><span class="t-mono">${years(j)}</span></span>`).join('')
    const sets = [$$('.tl1-yr', base), $$('.tl1-lg', lens), $$('.tl1-c', cap)]
    gsap.set(sets.flat(), { opacity: 0 })

    let cur = -1
    const show = (i) => {
      if (i === cur) return
      sets.forEach((s) => roll(s, cur, i))
      cur = i
    }
    show(0)
    let snap = () => {}
    const st = ScrollTrigger.create({
      trigger: section, start: 'top top', end: 'bottom bottom', invalidateOnRefresh: true,
      onUpdate: (s) => { show(Math.round(s.progress * (N - 1))); snap() },
    })
    snap = snapper(st)

    // the lens: follows the pointer with a lag, swells while moving, rests in the middle
    const L = { x: innerWidth / 2, y: innerHeight / 2, r: 0 }
    const draw = () => { lens.style.clipPath = `circle(${L.r}px at ${L.x}px ${L.y}px)` }
    const rest = () => (desk() ? innerWidth * 0.15 : innerWidth * 0.36)
    gsap.to(L, { r: rest(), duration: 1.2, ease: 'expo.out', onUpdate: draw, scrollTrigger: { trigger: section, start: 'top 60%' } })
    if (fine) {
      let still
      sticky.addEventListener('pointermove', (e) => {
        const b = sticky.getBoundingClientRect()
        gsap.to(L, { x: e.clientX - b.left, y: e.clientY - b.top, r: rest() * 1.12, duration: 0.7, ease: 'power3.out', overwrite: 'auto', onUpdate: draw })
        clearTimeout(still)
        still = setTimeout(() => gsap.to(L, { r: rest(), duration: 0.8, ease: 'power3.out', onUpdate: draw }), 160)
      })
    } else {
      // touch: the lens wanders across the year by itself
      gsap.to(L, { x: () => innerWidth * 0.7, y: () => innerHeight * 0.38, duration: 3.2, ease: 'sine.inOut', repeat: -1, yoyo: true, onUpdate: draw })
      gsap.fromTo(L, { x: innerWidth * 0.3 }, { x: innerWidth * 0.7, duration: 4.4, ease: 'sine.inOut', repeat: -1, yoyo: true, onUpdate: draw })
    }
    addEventListener('resize', draw)
  }

  /* =========================================================
     V2 · TRAIL — the cursor stamps logos; the latest stamp names the role
     ========================================================= */
  function initTrail() {
    const section = $('.js-tl2')
    const stage = $('.js-tl2-stage')
    const cap = $('.js-tl2-cap')
    cap.innerHTML = JOBS.map((j) => `<span class="tl2-c"><span class="tl2-role">${j.role}</span><span class="t-mono">${j.co} · ${years(j)}</span></span>`).join('')
    const sets = $$('.tl2-c', cap)
    gsap.set(sets, { opacity: 0 })
    let cur = -1, n = 0
    const name = (i) => { if (i !== cur) { roll(sets, cur, i); cur = i } }
    name(0)

    const stamp = (x, y) => {
      const i = n++ % N
      const el = h('div', 'tl2-stamp', logo(JOBS[i]))
      el.style.left = `${x}px`
      el.style.top = `${y}px`
      stage.appendChild(el)
      gsap.timeline({ onComplete: () => el.remove() })
        .fromTo(el, { scale: 0.3, rotation: gsap.utils.random(-14, 14), opacity: 1 }, { scale: 1, rotation: gsap.utils.random(-6, 6), duration: 0.5, ease: 'back.out(2)' })
        .to(el, { scale: 0.6, opacity: 0, duration: 0.6, ease: 'power2.in' }, 0.9)
      name(i)
    }
    // stamp every ~110px of pointer travel
    let lx = null, ly = null, idle
    const SPACING = () => (desk() ? 120 : 80)
    const auto = gsap.timeline({ paused: true, repeat: -1 })
    const at = (e) => { const b = section.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] }
    section.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return
      auto.pause()
      const [x, y] = at(e)
      if (lx === null || Math.hypot(x - lx, y - ly) > SPACING()) { stamp(x, y); lx = x; ly = y }
      clearTimeout(idle)
      idle = setTimeout(() => auto.play(), 2200)
    })
    section.addEventListener('pointerdown', (e) => { const [x, y] = at(e); stamp(x, y) })

    // idle / touch: a figure-eight path keeps stamping by itself
    const P = { t: 0 }
    let lastT = -1
    auto.to(P, {
      t: 1, duration: 6, ease: 'none',
      onUpdate: () => {
        const s = Math.floor(P.t * 14)
        if (s === lastT) return
        lastT = s
        const a = P.t * Math.PI * 2
        const w = section.clientWidth, hh = section.clientHeight
        stamp(w / 2 + Math.sin(a) * w * 0.32, hh * 0.46 + Math.sin(a * 2) * hh * 0.2)
      },
    })
    ScrollTrigger.create({ trigger: section, start: 'top 70%', end: 'bottom 30%', onToggle: (s) => (s.isActive ? auto.play() : auto.pause()) })
  }

  /* =========================================================
     V3 · DIAL — watch-dial arc; the company under the needle swaps in
     ========================================================= */
  function initDial() {
    const section = $('.js-tl3')
    const sticky = $('.js-tl3-sticky')
    const copy = $('.js-tl3-copy')
    const svg = $('.js-tl3-dial')
    const rot = $('.js-tl3-rot')
    const needle = $('.tl3-needle')
    const STEP = 20 // degrees between two roles on the dial (every other hour index)
    const BG = ['#f4f3f0', '#e3f794', '#ffffff', '#d8d7d1']
    section.style.height = `${N * 85 + 60}lvh`
    let R, ticks = [], theta = 0

    // build the dial for the current viewport
    const build = () => {
      const W = innerWidth, H = innerHeight
      R = (desk() ? W * 1.3 : W * 2.6) / 2
      const top = H * (desk() ? 0.64 : 0.68)
      Object.assign(svg.style, { width: `${R * 2}px`, height: `${R * 2}px`, marginLeft: `${-R}px`, top: `${top}px` })
      svg.setAttribute('viewBox', `0 0 ${R * 2} ${R * 2}`)
      Object.assign(needle.style, { top: `${top - 26}px`, height: '74px' })
      // classic watch dial pattern: railway minute track, baton hour indices, hour numerals
      const big = desk() ? 1 : 0.85
      let html = `<circle class="d-rail" cx="${R}" cy="${R}" r="${R - 10}"/><circle class="d-rail" cx="${R}" cy="${R}" r="${R - 26}"/>`
      ticks = []
      for (let a = -90; a <= (N - 1) * STEP + 90; a += 2) {
        const hour = a % 10 === 0
        const role = a % STEP === 0 && a >= 0 && a <= (N - 1) * STEP
        const len = hour ? 40 : 16
        const rotA = `transform="rotate(${a} ${R} ${R})"`
        if (role) {
          // double baton at a role, like the twelve o'clock index
          html += `<line class="d-baton" x1="${R - 4}" y1="10" x2="${R - 4}" y2="${10 + len}" data-a="${a}" data-len="${len}" ${rotA}/>`
          html += `<line class="d-baton" x1="${R + 4}" y1="10" x2="${R + 4}" y2="${10 + len}" data-a="${a}" data-len="${len}" ${rotA}/>`
        } else {
          html += `<line class="${hour ? 'd-baton' : 'd-min'}" x1="${R}" y1="${hour ? 10 : 10}" x2="${R}" y2="${10 + len}" data-a="${a}" data-len="${len}" ${rotA}/>`
        }
        if (hour) {
          const k = (((a / 10) % 12) + 12) % 12 || 12
          html += `<text class="d-num" x="${R}" y="${86 * big}" text-anchor="middle" font-size="${26 * big}" ${rotA}>${k}</text>`
        }
      }
      JOBS.forEach((j, i) => {
        html += `<text class="d-year" data-i="${i}" x="${R}" y="${112 * big}" text-anchor="middle" font-size="${desk() ? 12 : 11}" transform="rotate(${i * STEP} ${R} ${R})">${j.co.toUpperCase()}</text>`
      })
      rot.innerHTML = html
      ticks = $$('line', rot).map((el) => ({ el, a: +el.dataset.a, len: +el.dataset.len }))
      rot.setAttribute('transform', `rotate(${theta} ${R} ${R})`)
    }
    build()

    // the role under the needle
    let cur = -1
    const show = (i) => {
      if (i === cur) return
      const dir = cur < 0 || i > cur ? 1 : -1
      cur = i
      const j = JOBS[i]
      $$('.d-year', svg).forEach((y) => y.classList.toggle('is-on', +y.dataset.i === i))
      gsap.to(sticky, { backgroundColor: BG[i % BG.length], duration: 0.6, ease: 'power2.out', overwrite: 'auto' })
      const set = h('div', 'tl3-set', `
        <span class="tl3-mask"><span class="tl3-logo">${logo(j)}</span></span>
        <span class="tl3-mask"><span class="tl3-role">${j.role}</span></span>
        <span class="tl3-mask"><span class="tl3-meta t-mono">${j.from} — ${j.to}</span></span>
`)
      const old = $$('.tl3-set', copy)
      gsap.killTweensOf(old.flatMap((o) => $$('.tl3-mask > *', o)))
      copy.appendChild(set)
      gsap.to(old.flatMap((o) => $$('.tl3-mask > *', o)), { yPercent: -110 * dir, duration: 0.45, ease: 'power3.in', stagger: 0.03, onComplete: () => old.forEach((o) => o.remove()) })
      gsap.fromTo($$('.tl3-mask > *', set), { yPercent: 110 * dir }, { yPercent: 0, duration: 0.8, ease: 'expo.out', stagger: 0.05, delay: old.length ? 0.25 : 0 })
    }
    show(0)

    const total = (N - 1) * STEP
    let snapT
    const dial = { get theta() { return theta }, set theta(v) { theta = v; rot.setAttribute('transform', `rotate(${v} ${R} ${R})`); magnify() } }
    const st = ScrollTrigger.create({
      trigger: section, start: 'top top', end: 'bottom bottom', invalidateOnRefresh: true,
      onUpdate: (s) => {
        gsap.to(dial, { theta: -s.progress * total, duration: 0.5, ease: 'power3.out', overwrite: true })
        show(Math.round(s.progress * (N - 1)))
        clearTimeout(snapT)
        snapT = setTimeout(snap, 220)
      },
    })
    // settle on the nearest role once scrolling stops inside the dial (never pulls in from outside)
    function snap() {
      if (drag || !st.isActive || st.progress <= 0 || st.progress >= 1) return
      const i = Math.round(st.progress * (N - 1))
      const y = st.start + (st.end - st.start) * (i / (N - 1))
      if (Math.abs(y - scrollY) > 2) lenis.scrollTo(y, { duration: 0.6 })
    }

    // ticks swell around the pointer
    let pAng = null
    const magnify = () => {
      ticks.forEach((t) => {
        const d = pAng === null ? 99 : Math.abs(t.a + theta - pAng)
        const boost = d < 10 ? (1 - d / 10) * 30 : 0
        t.el.setAttribute('y2', 10 + t.len + boost)
      })
    }
    const center = () => {
      const b = svg.getBoundingClientRect()
      return { x: b.left + b.width / 2, y: b.top + b.height / 2 }
    }
    if (fine) {
      sticky.addEventListener('pointermove', (e) => {
        const c = center()
        pAng = (Math.atan2(e.clientX - c.x, -(e.clientY - c.y)) * 180) / Math.PI
        magnify()
      })
      sticky.addEventListener('pointerleave', () => { pAng = null; magnify() })
    }

    // drag the dial: horizontal movement turns it (and scrolls the page to match)
    let drag = null
    svg.addEventListener('pointerdown', (e) => {
      drag = { x: e.clientX, p: st.progress }
      svg.setPointerCapture(e.pointerId)
      svg.classList.add('is-drag')
    })
    svg.addEventListener('pointermove', (e) => {
      if (!drag) return
      const deg = ((e.clientX - drag.x) / R) * (180 / Math.PI)
      const p = gsap.utils.clamp(0, 1, drag.p - deg / total)
      lenis.scrollTo(st.start + (st.end - st.start) * p, { immediate: true, force: true })
    })
    const release = () => {
      if (!drag) return
      drag = null
      svg.classList.remove('is-drag')
      const i = Math.round(st.progress * (N - 1))
      lenis.scrollTo(st.start + (st.end - st.start) * (i / (N - 1)), { duration: 0.7 })
    }
    svg.addEventListener('pointerup', release)
    svg.addEventListener('pointercancel', release)

    let rt
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 150) })
  }

  /* =========================================================
     V4 · DROP — bubbles fall in with simple physics; drag, throw, hover pairs a company up
     ========================================================= */
  function initDrop() {
    const box = $('.js-tl4-box')
    const bodies = []
    const add = (i, kind, html) => {
      const el = h('div', `tl4-b -${kind}`, html)
      el.dataset.i = i
      box.appendChild(el)
      bodies.push({ el, i, kind, x: 0, y: 0, vx: 0, vy: 0, a: 0, r: 0, drag: false })
    }
    JOBS.forEach((j, i) => {
      add(i, 'logo', logo(j))
      add(i, 'role', `<span>${j.role}</span>`)
      add(i, 'year', `<span>${j.from}</span><span class="t-mono">to ${j.to}</span>`)
    })
    const R = { logo: 1, role: 0.78, year: 0.56 }
    let W, H
    const size = () => {
      W = box.clientWidth
      H = box.clientHeight
      const unit = desk() ? Math.min(W * 0.085, H * 0.15) : W * 0.17
      bodies.forEach((b) => {
        b.r = unit * R[b.kind]
        b.el.style.width = b.el.style.height = `${b.r * 2}px`
      })
    }
    size()
    // start stacked above the box, released when the section comes into view
    const drop = () => bodies.forEach((b, k) => {
      b.x = gsap.utils.random(b.r, W - b.r)
      b.y = -b.r - k * (H * 0.12)
      b.vx = gsap.utils.random(-120, 120)
      b.vy = 0
    })
    drop()

    const G = 2400, REST = 0.35
    const step = (dt) => {
      bodies.forEach((b) => {
        if (b.drag) return
        b.vy += G * dt
        b.vx *= 0.995
        b.x += b.vx * dt
        b.y += b.vy * dt
        if (b.y > H - b.r) { b.y = H - b.r; b.vy *= -REST; b.vx *= 0.96 }
        if (b.x < b.r) { b.x = b.r; b.vx *= -REST }
        if (b.x > W - b.r) { b.x = W - b.r; b.vx *= -REST }
      })
      // circle-circle collisions, a few passes
      for (let pass = 0; pass < 3; pass++) {
        for (let p = 0; p < bodies.length; p++) {
          for (let q = p + 1; q < bodies.length; q++) {
            const A = bodies[p], B = bodies[q]
            const dx = B.x - A.x, dy = B.y - A.y
            const d = Math.hypot(dx, dy) || 0.01, min = A.r + B.r
            if (d >= min) continue
            const nx = dx / d, ny = dy / d, o = (min - d) / 2
            const ma = A.drag ? 0 : 1, mb = B.drag ? 0 : 1
            if (!ma && !mb) continue
            const share = ma + mb
            A.x -= (nx * o * 2 * ma) / share; A.y -= (ny * o * 2 * ma) / share
            B.x += (nx * o * 2 * mb) / share; B.y += (ny * o * 2 * mb) / share
            const rv = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny
            if (rv < 0) {
              const j = (-(1 + REST) * rv) / share
              A.vx -= j * nx * ma; A.vy -= j * ny * ma
              B.vx += j * nx * mb; B.vy += j * ny * mb
            }
          }
        }
      }
      bodies.forEach((b) => {
        b.a = gsap.utils.clamp(-0.45, 0.45, (b.a + (b.vx * dt) / b.r * 0.35) * 0.97) // wobbles as it moves, settles upright
        b.el.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px) rotate(${b.a}rad)`
      })
    }
    let on = false
    const tick = (t, dtMs) => step(Math.min(dtMs, 32) / 1000)
    ScrollTrigger.create({
      trigger: box, start: 'top 75%', end: 'bottom top',
      onToggle: (s) => {
        if (s.isActive && !on) { on = true; gsap.ticker.add(tick) }
        if (!s.isActive && on) { on = false; gsap.ticker.remove(tick) }
      },
      onLeaveBack: () => drop(), // dropping in again next time it is reached from above
    })

    // drag and throw
    let held = null, last = null
    const at = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
    box.addEventListener('pointerdown', (e) => {
      const el = e.target.closest('.tl4-b')
      if (!el) return
      held = bodies.find((b) => b.el === el)
      const [x, y] = at(e)
      held.drag = true
      held.ox = held.x - x
      held.oy = held.y - y
      last = { x, y, t: performance.now() }
      box.setPointerCapture(e.pointerId)
      box.classList.add('is-drag')
    })
    box.addEventListener('pointermove', (e) => {
      const [x, y] = at(e)
      if (held) {
        const now = performance.now(), dt = Math.max(1, now - last.t) / 1000
        held.vx = (x - last.x) / dt
        held.vy = (y - last.y) / dt
        held.x = gsap.utils.clamp(held.r, W - held.r, x + held.ox)
        held.y = gsap.utils.clamp(-H, H - held.r, y + held.oy)
        last = { x, y, t: now }
        return
      }
      if (!fine) return
      // the cursor nudges bubbles out of its way
      bodies.forEach((b) => {
        const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy)
        if (d < b.r + 30 && d > 0) { b.vx += (dx / d) * 160; b.vy += (dy / d) * 160 - 40 }
      })
    })
    const release = () => {
      if (!held) return
      held.drag = false
      held.vx = gsap.utils.clamp(-2600, 2600, held.vx)
      held.vy = gsap.utils.clamp(-2600, 2600, held.vy)
      held = null
      box.classList.remove('is-drag')
    }
    box.addEventListener('pointerup', release)
    box.addEventListener('pointercancel', release)

    // hover (or tap) a bubble: its company's three bubbles stay, the rest fade back
    const pair = (i) => {
      box.classList.toggle('is-pairing', i !== null)
      bodies.forEach((b) => b.el.classList.toggle('is-pair', b.i === i))
    }
    if (fine) {
      box.addEventListener('pointerover', (e) => { const el = e.target.closest('.tl4-b'); pair(el ? +el.dataset.i : null) })
      box.addEventListener('pointerleave', () => pair(null))
    } else box.addEventListener('click', (e) => { const el = e.target.closest('.tl4-b'); pair(el ? +el.dataset.i : null) })

    addEventListener('resize', () => { size(); bodies.forEach((b) => { b.x = gsap.utils.clamp(b.r, W - b.r, b.x); b.y = Math.min(b.y, H - b.r) }) })
  }

  /* =========================================================
     V5 · TUNNEL — scroll flies through the logos; the cursor steers the vanishing point
     ========================================================= */
  function initTunnel() {
    const section = $('.js-tl5')
    const sticky = $('.js-tl5-sticky')
    section.style.height = `${N * 90 + 60}lvh`
    const layers = JOBS.map((j) => {
      const el = h('div', 'tl5-layer', `<div class="tl5-lg">${logo(j)}</div><p class="tl5-cap"><span>${j.role}</span><span class="t-mono">${years(j)}</span></p>`)
      sticky.appendChild(el)
      return { el, cap: $('.tl5-cap', el) }
    })
    const S = { p: 0, mx: 0, my: 0 }
    const draw = () => {
      layers.forEach((l, k) => {
        const d = k - S.p // 0 = in focus, >0 still ahead, <0 already flown past
        const s = Math.pow(3.2, -d)
        const o = d < 0 ? gsap.utils.clamp(0, 1, 1 + d * 1.8) : gsap.utils.clamp(0, 1, 2.6 - d)
        const pull = (1 - Math.min(s, 1)) // far layers sit nearer the vanishing point
        gsap.set(l.el, {
          scale: s, opacity: o, zIndex: Math.round(100 - d * 10),
          x: (0.3 + S.mx * 0.12) * innerWidth * pull - S.mx * 40 * Math.max(0, s - 1),
          y: (-0.26 + S.my * 0.1) * innerHeight * pull - S.my * 30 * Math.max(0, s - 1),
          visibility: o < 0.01 ? 'hidden' : 'visible',
        })
        l.cap.style.opacity = gsap.utils.clamp(0, 1, 1 - Math.abs(d) / 0.3)
      })
    }
    draw()
    let snap = () => {}
    const st = ScrollTrigger.create({
      trigger: section, start: 'top top', end: 'bottom bottom', invalidateOnRefresh: true,
      onUpdate: (s) => {
        gsap.to(S, { p: s.progress * (N - 1), duration: 0.8, ease: 'power3.out', overwrite: 'auto', onUpdate: draw })
        snap()
      },
    })
    snap = snapper(st)
    if (fine) {
      sticky.addEventListener('pointermove', (e) => {
        gsap.to(S, { mx: (e.clientX / innerWidth - 0.5) * 2, my: (e.clientY / innerHeight - 0.5) * 2, duration: 1, ease: 'power3.out', onUpdate: draw })
      })
      sticky.addEventListener('pointerleave', () => gsap.to(S, { mx: 0, my: 0, duration: 1, ease: 'power3.out', onUpdate: draw }))
    }
  }

  /* ---------- version switcher ---------- */
  function initSwitch() {
    const links = $$('.js-tl-switch')
    links.forEach((a) => {
      const target = $(a.getAttribute('href'))
      a.addEventListener('click', (e) => {
        e.preventDefault()
        lenis.scrollTo(target, { duration: 1.4 })
      })
      ScrollTrigger.create({ trigger: target, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => s.isActive && links.forEach((l) => l.classList.toggle('is-on', l === a)) })
    })
    links[0].classList.add('is-on')
  }

  const boot = () => {
    initLens()
    initTrail()
    initDial()
    initDrop()
    initTunnel()
    initSwitch()
    ScrollTrigger.refresh()
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot)
  else addEventListener('load', boot)
})()
