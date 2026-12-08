/* =========================================================
   EXPERIENCE TIMELINE — three interactive versions
   V1 Rail · pinned horizontal track, years drift with the cursor
   V2 List · hover opens a role, a lime card follows the cursor
   V3 Dial · scroll or drag a watch-dial arc; the role under the needle swaps in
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

  // PLACEHOLDER — roles, years and notes are stand-ins until the real experience is in
  const JOBS = [
    { from: '2024', to: 'Now', role: 'Lead Product Designer', org: 'WPDeveloper', note: 'Design lead across BetterDocs, BetterShield and Templately: product UI, marketing sites and launch films.', tags: ['Product UI', 'Design systems', 'Motion'] },
    { from: '2023', to: '2024', role: 'Product Designer', org: 'xCloud', note: 'Hosting dashboard, onboarding and the marketing site, shipped side by side with the dev team.', tags: ['Dashboard', 'Onboarding', 'Web'] },
    { from: '2022', to: '2023', role: 'UI/UX Designer', org: 'Startise', note: 'Brand systems, logo motion and client sites, from first sketch to developer handoff.', tags: ['Brand', 'UI kits', 'Handoff'] },
    { from: '2020', to: '2022', role: 'Web Designer', org: 'Freelance', note: 'Portfolio and small-business sites, designed in Figma and built in Webflow.', tags: ['Web', 'Webflow', 'Figma'] },
  ]
  const N = JOBS.length
  const chips = (tags) => `<div class="chips t-mono">${tags.map((t) => `<span class="chip">${t}</span>`).join('')}</div>`

  /* ---------- smooth scroll ---------- */
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: !reduced })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
  window.__lenis = lenis

  /* =========================================================
     V1 · RAIL
     ========================================================= */
  function initRail() {
    const section = $('.js-tl1')
    const track = $('.js-tl1-track')
    const fill = $('.js-tl1-fill')
    const stopsEl = $('.js-tl1-stops')
    section.style.height = `${N * 90 + 60}lvh`
    track.innerHTML = JOBS.map((j) => `
      <article class="tl1-panel">
        <p class="tl1-year" aria-hidden="true">${j.from}</p>
        <div class="tl1-body">
          <p class="tl1-meta t-mono"><span>${j.from} — ${j.to}</span><span>${j.org}</span></p>
          <h3 class="tl1-role t-h2">${j.role}</h3>
          <p class="tl1-note">${j.note}</p>
          ${chips(j.tags)}
        </div>
      </article>`).join('')
    stopsEl.innerHTML = JOBS.map((j, i) => `<li style="left:${(i / (N - 1)) * 100}%">${j.from}</li>`).join('')
    const panels = $$('.tl1-panel', track)
    const stops = $$('li', stopsEl)
    const dist = () => panels[N - 1].offsetLeft - panels[0].offsetLeft
    let cur = -1
    const setOn = (i) => {
      if (i === cur) return
      cur = i
      panels.forEach((p, k) => p.classList.toggle('is-on', k === i))
      stops.forEach((s, k) => s.classList.toggle('is-on', k <= i))
    }
    setOn(0)
    const st = ScrollTrigger.create({
      trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true,
      animation: gsap.timeline()
        .fromTo(track, { x: 0 }, { x: () => -dist(), ease: 'none', duration: 1 }, 0)
        .fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: 1 }, 0),
      onUpdate: (s) => setOn(Math.round(s.progress * (N - 1))),
    })
    stops.forEach((s, i) => s.addEventListener('click', () => lenis.scrollTo(st.start + (st.end - st.start) * (i / (N - 1)), { duration: 1.2 })))

    // cursor: the giant years drift against the pointer, the copy follows it a little
    if (fine) {
      const years = $$('.tl1-year', track).map((el) => ({ x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3' }) }))
      const bodies = $$('.tl1-body', track).map((el) => ({ x: gsap.quickTo(el, 'x', { duration: 1, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 1, ease: 'power3' }) }))
      section.addEventListener('pointermove', (e) => {
        const nx = (e.clientX / innerWidth - 0.5) * 2
        const ny = (e.clientY / innerHeight - 0.5) * 2
        years.forEach((q) => (q.x(nx * -46), q.y(ny * -22)))
        bodies.forEach((q) => (q.x(nx * 12), q.y(ny * 8)))
      })
      section.addEventListener('pointerleave', () => [...years, ...bodies].forEach((q) => (q.x(0), q.y(0))))
    }
  }

  /* =========================================================
     V2 · LIST
     ========================================================= */
  function initList() {
    const section = $('.js-tl2')
    const rowsEl = $('.js-tl2-rows')
    const float = $('.js-tl2-float')
    const floatIn = $('.js-tl2-float-in')
    rowsEl.innerHTML = JOBS.map((j, i) => `
      <div class="tl2-row">
        <button class="tl2-head" type="button" aria-expanded="false" aria-controls="tl2-more-${i}">
          <span class="tl2-years t-mono">${j.from} — ${j.to}</span>
          <span class="tl2-role">${j.role}</span>
          <span class="tl2-org t-mono">${j.org}</span>
          <span class="tl2-plus" aria-hidden="true"></span>
        </button>
        <div class="tl2-more" id="tl2-more-${i}"><div><p>${j.note}</p>${chips(j.tags)}</div></div>
      </div>`).join('')
    const rows = $$('.tl2-row', rowsEl)

    // the rules draw in from the left as the list arrives
    gsap.fromTo(rows, { '--line': 0 }, {
      '--line': 1, duration: 1, ease: 'expo.out', stagger: 0.1,
      scrollTrigger: { trigger: rowsEl, start: 'top 80%', toggleActions: 'play none none reverse' },
    })
    gsap.from($('.tl2-title', section), { yPercent: 30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: section, start: 'top 75%', toggleActions: 'play none none reverse' } })

    let on = -1
    const setOn = (i) => {
      if (i === on) return
      const prev = on
      on = i
      rows.forEach((r, k) => {
        r.classList.toggle('is-on', k === i)
        $('.tl2-head', r).setAttribute('aria-expanded', k === i)
      })
      section.classList.toggle('is-hovering', i > -1)
      if (!fine) return
      // the follow card: scale in/out, and roll its year when the row changes
      gsap.to(float, { scale: i > -1 ? 1 : 0, duration: 0.5, ease: i > -1 ? 'back.out(1.6)' : 'power3.out', overwrite: 'auto' })
      if (i < 0) return
      const j = JOBS[i]
      const card = h('div', 'tl2-card', `<span class="t-mono">${j.org}</span><b>${j.from}</b><span class="t-mono">${j.from} — ${j.to}</span>`)
      const dir = prev < 0 || i > prev ? 1 : -1
      const old = $$('.tl2-card', floatIn)
      floatIn.appendChild(card)
      if (prev < 0) old.forEach((o) => o.remove())
      else gsap.to(old, { yPercent: -100 * dir, duration: 0.5, ease: 'power3.inOut', onComplete: () => old.forEach((o) => o.remove()) })
      if (prev > -1) gsap.fromTo(card, { yPercent: 100 * dir }, { yPercent: 0, duration: 0.5, ease: 'power3.inOut' })
    }
    rows.forEach((r, i) => {
      $('.tl2-head', r).addEventListener('click', () => setOn(on === i ? -1 : i))
      if (fine) r.addEventListener('pointerenter', () => setOn(i))
    })
    if (fine) {
      rowsEl.addEventListener('pointerleave', () => setOn(-1))
      const qx = gsap.quickTo(float, 'x', { duration: 0.55, ease: 'power3' })
      const qy = gsap.quickTo(float, 'y', { duration: 0.55, ease: 'power3' })
      const qr = gsap.quickTo(float, 'rotation', { duration: 0.6, ease: 'power3' })
      let lx = 0, settle
      addEventListener('pointermove', (e) => {
        qx(Math.max(e.clientX + 200, innerWidth * 0.6)) // stays clear of the role and its note
        qy(e.clientY)
        qr(gsap.utils.clamp(-14, 14, (e.clientX - lx) * 0.6))
        lx = e.clientX
        clearTimeout(settle)
        settle = setTimeout(() => qr(0), 90) // the tilt settles back when the cursor stops
      }, { passive: true })
    }
  }

  /* =========================================================
     V3 · DIAL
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
        html += `<text class="d-year" data-i="${i}" x="${R}" y="${112 * big}" text-anchor="middle" font-size="${desk() ? 12 : 11}" transform="rotate(${i * STEP} ${R} ${R})">${j.from}</text>`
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
        <span class="tl3-mask"><span class="tl3-years t-mono">${j.from} — ${j.to}</span></span>
        <span class="tl3-mask"><span class="tl3-role">${j.role}</span></span>
        <span class="tl3-mask"><span class="tl3-org t-mono">${j.org}</span></span>
        <span class="tl3-mask"><span class="tl3-note">${j.note}</span></span>`)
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
    initRail()
    initList()
    initDial()
    initSwitch()
    ScrollTrigger.refresh()
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot)
  else addEventListener('load', boot)
})()
