/* =========================================================
   Scroll choreography — GSAP + ScrollTrigger, Lenis smooth scroll.
   Timings mirror the original scene by scene (offsets in vh).
   ========================================================= */
;(() => {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  const A = window.ASSETS
  const $ = (s, el = document) => el.querySelector(s)
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s))
  const vh = (n) => (window.innerHeight * n) / 100
  const vw = (n) => (window.innerWidth * n) / 100
  const rem = (n) => n * parseFloat(getComputedStyle(document.documentElement).fontSize)
  const LG = 1024
  const isDesktop = () => window.innerWidth >= LG
  const isTouch = matchMedia('(hover: none)').matches
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const h = (tag, cls = '', html = '') => {
    const el = document.createElement(tag)
    if (cls) el.className = cls
    if (html) el.innerHTML = html
    return el
  }
  const pic = (src, portrait, cls = '', style = '') =>
    `<img src="${portrait}" alt="" class="img-portrait ${cls}" style="${style.replaceAll('%M', portrait.replace('-back.webp', '-mask.png'))}">` +
    `<img src="${src}" alt="" class="img-landscape ${cls}" style="${style.replaceAll('%M', src.replace('-back.webp', '-mask.png'))}">`

  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, ...(window.ExpoScaleEase ? [ExpoScaleEase] : []))

  /* ---------- icons + button labels ---------- */
  $$('[data-icon]').forEach((el) => (el.innerHTML = window.ICONS[el.dataset.icon] || ''))
  $$('[data-label]').forEach((el) => {
    const chars = [...el.dataset.label].map((c, i) => `<span style="--index:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('')
    el.setAttribute('aria-label', el.dataset.label)
    el.innerHTML = `<div class="btn-inner"><span class="chars" aria-hidden="true">${chars}</span></div>`
  })

  /* ---------- smooth scroll ---------- */
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: !reduced })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
  window.__lenis = lenis

  const mouse = { x: innerWidth / 2, y: innerHeight / 2 }
  addEventListener('mousemove', (e) => ((mouse.x = e.clientX), (mouse.y = e.clientY)), { passive: true })

  /* =========================================================
     HERO
     ========================================================= */
  const hero = $('#hero')
  const mediasEl = $('.js-hero-medias')
  const medias = A.heroSets.map((set) => {
    const m = h('div', 'media')
    m.idx = gsap.utils.random(0, 5, 1)
    m.innerHTML = `<div class="img"><img src="${A.heroImage(set.id, m.idx)}" alt=""></div><div class="hover"></div>`
    const hover = m.lastElementChild
    const img = m.firstElementChild
    hover.addEventListener('mouseenter', () => (hover.bounds = hover.getBoundingClientRect()))
    hover.addEventListener('mousemove', (e) => {
      const b = hover.bounds
      if (!b) return
      gsap.to(img, { x: (e.clientX - (b.left + b.width / 2)) * 0.3, y: (e.clientY - (b.top + b.height / 2)) * 0.3, duration: 0.5, ease: 'power2.out' })
    })
    hover.addEventListener('mouseleave', () => gsap.to(img, { x: 0, y: 0, duration: 0.5, ease: 'power2.out' }))
    hover.addEventListener('click', () => {
      m.idx = (m.idx + 1) % 6
      const next = h('img')
      next.src = A.heroImage(set.id, m.idx)
      next.className = 'is-entering'
      img.appendChild(next)
      requestAnimationFrame(() => requestAnimationFrame(() => next.classList.remove('is-entering')))
      setTimeout(() => img.firstElementChild !== next && img.firstElementChild.remove(), 250)
    })
    mediasEl.appendChild(m)
    return m
  })

  // the reel that grows out of the gap between "by real" and "people"
  const heroVideo = $('.js-hero-video')

  function initHero() {
    lenis.stop()
    const T = [2, 1, 3, 1, 1, 3, 1, 2, 1.5, 1, 2, 1]
    let C = 1.25
    const E = isDesktop() ? ((C = 1.5), -innerHeight * 0.5) : -innerHeight * 0.35
    const depths = medias.map((m, i) => {
      const z = E * T[i]
      gsap.set(m, { z })
      return z
    })
    requestAnimationFrame(() => hero.classList.add('is-active'))

    const shuffled = gsap.utils.shuffle([...medias])
    gsap.to(shuffled, { opacity: 1, ease: 'power1.out', duration: 1, delay: 0.35, stagger: { amount: 1 } })
    gsap.to(shuffled, {
      z: 0, ease: 'circ.out', duration: 2, delay: 0.35, stagger: { amount: 1 },
      onComplete: () => {
        medias.forEach((m, i) =>
          gsap.to(m, {
            z: -depths[i] * C, ease: 'power1.inOut', overwrite: true,
            scrollTrigger: { trigger: hero, start: 'top top', end: () => `top+=${vh(150)} top`, scrub: 0.5 + Math.random() * 0.5, invalidateOnRefresh: true },
          }),
        )
        if (!caseEl.classList.contains('is-open')) lenis.start() // a #case link may already be open
      },
    })

    const st = (start, end, extra = {}) => ({ trigger: hero, start, end, scrub: true, invalidateOnRefresh: true, ...extra })
    const at = (n) => () => `top+=${vh(n)} top`
    gsap.to('.hero .fade-out span', { opacity: 0, scrollTrigger: st('top top', at(25)) })
    gsap.to(hero, { '--p1': 1, ease: 'none', scrollTrigger: st('top top', at(35)) })
    // 50→200vh: the frame grows to 100vw × 100vh while the footage inside eases back from a close crop
    gsap.to(hero, { '--p2': 1, ease: 'power1.inOut', scrollTrigger: st(at(50), at(200)) })
    gsap.fromTo(heroVideo, { scale: 1.6 }, { scale: 1, ease: 'expoScale(1.6, 1, power1.inOut)', scrollTrigger: st(at(50), at(200)) })
    // 200→225vh: full-screen hold. 220→295vh: the blue gradient hill rises over it (see REVEAL)
    gsap.fromTo(heroVideo, { scale: 1 }, { scale: 1.12, ease: 'none', immediateRender: false, scrollTrigger: st(at(225), at(300)) })
    // only decode the reel while it can be seen
    ScrollTrigger.create({
      trigger: hero, start: at(50), end: at(300), invalidateOnRefresh: true,
      onToggle: (s) => (s.isActive ? heroVideo.play().catch(() => {}) : heroVideo.pause()),
    })

    // scroll chevron loop + click
    const scrollBtn = $('.js-scroll-btn')
    gsap.to(scrollBtn, { '--p-scroll': 1, duration: 1, ease: 'power1.inOut', repeat: -1, repeatDelay: 1.5 })
    scrollBtn.addEventListener('click', () => lenis.scrollTo(hero.offsetTop + vh(200), { duration: 2 }))

    const launch = $('.launch.desktop')
    const mm = gsap.matchMedia()
    mm.add(`(min-width: ${LG}px)`, () => {
      ScrollTrigger.create({ start: 80, end: 'max', toggleClass: { targets: '.js-scroll-label', className: 'is-hidden' } })
      // "Currently in Beta" turns white over the reel and the blue
      ScrollTrigger.create({ trigger: hero, start: at(150), end: at(360), invalidateOnRefresh: true, onToggle: (s) => launch.classList.toggle('is-white', s.isActive) })
    })
    mm.add(`(max-width: ${LG - 1}px)`, () => {
      ScrollTrigger.create({
        trigger: hero, start: 'top top+=1', end: () => `top top-=${innerHeight * 2}`, invalidateOnRefresh: true,
        onToggle: (s) => gsap.set('.hero .scroll', { autoAlpha: s.isActive ? 1 : 0 }),
      })
    })
  }

  /* =========================================================
     DIAGONAL GALLERY
     The scroll only decides which photo is current; each step then plays as its
     own short move, so stopping mid-scroll always leaves the queue at rest.
     ========================================================= */
  const gallery = $('.js-gallery')
  const G = A.gallery
  const gStage = $('.js-g-stage')
  const gCopy = $('.js-g-copy')
  const gRoll = $('.js-g-roll')
  const pad = (n) => String(n).padStart(2, '0')
  gallery.style.setProperty('--n', G.length)
  $('.js-g-total').textContent = `/ ${pad(G.length)}`
  gRoll.innerHTML = G.map((_, i) => `<span>${i + 1}</span>`).join('')
  const gItems = G.map((g, i) => {
    const el = h('figure', 'g-item', `<img src="${g.image}" alt="${g.title}, a collection by ${g.author}" loading="lazy">`)
    el.addEventListener('click', () => (i === gCur ? openCase(i) : gScrollTo(i)))
    gStage.appendChild(el)
    return el
  })
  const copyHTML = (g, i) =>
    `<div class="g-line"><p class="t-mono">Project ${pad(i + 1)} · ${g.tag}</p></div>` +
    `<div class="g-line"><p class="t-h2">${g.title}</p></div>` +
    `<div class="g-line"><p class="by">Collection by ${g.author}</p></div>` +
    `<div class="g-line"><a class="t-mono g-view" href="#case/${g.slug}">View case <span>→</span></a></div>`
  let gCur = -1

  // where a photo sits relative to the current one (d = its index minus the current index)
  function gSlot(d) {
    const desk = isDesktop()
    if (desk) {
      if (d === 0) return { x: -vw(8), y: 0, scale: 1, autoAlpha: 1, zIndex: 3 }
      if (d === -1) return { x: -vw(30), y: -vh(30), scale: 0.2, autoAlpha: 1, zIndex: 2 }
      if (d === 1) return { x: vw(34), y: vh(30), scale: 0.2, autoAlpha: 1, zIndex: 2 }
      return d < 0 ? { x: -vw(52), y: -vh(56), scale: 0.12, autoAlpha: 0, zIndex: 1 } : { x: vw(54), y: vh(56), scale: 0.12, autoAlpha: 0, zIndex: 1 }
    }
    // phone: the queue stacks, copy sits under the photo, the previous one leaves up-left
    if (d === 0) return { x: 0, y: -vh(4), scale: 1, autoAlpha: 1, zIndex: 3 }
    if (d === 1) return { x: vw(30), y: vh(38), scale: 0.3, autoAlpha: 1, zIndex: 2 }
    return d < 0 ? { x: -vw(40), y: -vh(50), scale: 0.2, autoAlpha: 0, zIndex: 1 } : { x: vw(55), y: vh(60), scale: 0.15, autoAlpha: 0, zIndex: 1 }
  }

  function gGo(i, instant = false) {
    if (i === gCur) return
    const dir = i > gCur ? 1 : -1
    gCur = i
    gItems.forEach((el, k) => {
      const t = { ...gSlot(k - i), xPercent: -50, yPercent: -50 }
      instant ? gsap.set(el, t) : gsap.to(el, { ...t, duration: 1.1, ease: 'expo.inOut', overwrite: 'auto' })
    })
    // the step number rolls instead of fading
    gsap.to(gRoll, { yPercent: (-100 / G.length) * i, duration: instant ? 0 : 0.9, ease: 'expo.inOut', overwrite: 'auto' })
    // copy swaps through masks
    const old = $$('.g-line > *', gCopy)
    const next = h('div', 'g-set', copyHTML(G[i], i))
    if (instant || !old.length) {
      gCopy.innerHTML = ''
      gCopy.appendChild(next)
      return
    }
    gsap.to(old, { yPercent: -110 * dir, duration: 0.45, ease: 'power2.in', stagger: 0.05, onComplete: () => old[0] && old[0].closest('.g-set')?.remove() })
    gCopy.appendChild(next)
    gsap.set(next, { position: 'absolute', top: 0, left: 0, width: '100%' })
    gsap.fromTo($$('.g-line > *', next), { yPercent: 110 * dir }, {
      yPercent: 0, duration: 0.7, ease: 'expo.out', stagger: 0.06, delay: 0.35,
      onComplete: () => gsap.set(next, { clearProps: 'position,top,left,width' }),
    })
  }

  let gST
  const gStepY = (i) => gST.start + ((i + 0.5) / G.length) * (gST.end - gST.start)
  const gScrollTo = (i) => gST && lenis.scrollTo(gStepY(i), { duration: 1.2 })
  gCopy.addEventListener('click', (e) => {
    if (!e.target.closest('.g-view')) return
    e.preventDefault()
    openCase(gCur)
  })

  function initGallery() {
    gGo(0, true)
    gST = ScrollTrigger.create({
      trigger: gallery, start: () => `top top-=${vh(85)}`, end: () => `bottom-=${vh(60)} bottom`, invalidateOnRefresh: true,
      onUpdate: (st) => gGo(Math.min(G.length - 1, Math.floor(st.progress * G.length))),
      onRefresh: () => gItems.forEach((el, k) => gsap.set(el, { ...gSlot(k - gCur), xPercent: -50, yPercent: -50 })),
    })
    // the gallery slides in hidden under the blue and is switched on once the blue fills the screen
    ScrollTrigger.create({ trigger: gallery, start: 'top top', onToggle: (st) => gallery.classList.toggle('is-veiled', !st.isActive && st.progress === 0) })
    gallery.classList.add('is-veiled')
    // the heading rises in as the blue sinks away
    gsap.from([$('.g-header .t-mono', gallery), $('.js-g-heading')], {
      y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08,
      scrollTrigger: { trigger: gallery, start: () => `top top-=${vh(55)}`, toggleActions: 'play none none reverse', invalidateOnRefresh: true },
    })
  }

  /* =========================================================
     CASE STUDY SHEET
     Open: the other photos squeeze shut and the chosen photo flies into the first
     card while a frosted sheet slides in from the right; its text sharpens from a blur.
     Close (the strip on the left, the icon, Esc or browser back) plays it in reverse.
     ========================================================= */
  const UNDO = $('.js-case-cursor').innerHTML
  const caseEl = $('.js-case')
  const caseSheet = $('.js-case-panel')
  const caseBackdrop = $('.js-case-backdrop')
  const caseCursor = $('.js-case-cursor')
  const caseScroll = $('.js-case-scroll')
  const caseContent = $('.js-case-content')
  const caseLenis = new Lenis({ wrapper: caseScroll, content: caseContent, lerp: 0.1, smoothWheel: !reduced })
  gsap.ticker.add((t) => caseLenis.raf(t * 1000))
  let caseIdx = -1
  let caseBusy = false
  const ready = (on) => { caseEl.classList.toggle('is-ready', on); caseBusy = !on }
  const words = (t) => t.split(' ').map((w) => `<span class="w"><span>${w}</span></span>`).join(' ')
  function renderCase(i) {
    const g = G[i]
    const next = G[(i + 1) % G.length]
    caseContent.innerHTML = `
      <aside class="case-side">
        <h1 class="case-title">${words(g.title)}</h1>
        <div class="case-meta t-mono">
          <div><p>Project ${pad(i + 1)}</p><p>${g.year}</p></div>
          <div><p>${g.tag}</p><p>${g.role}</p></div>
        </div>
      </aside>
      <article class="case-main">
        <figure class="case-hero js-case-hero"><img src="${g.image}" alt="${g.title}, a collection by ${g.author}"></figure>
        <p class="case-lead t-h2">${g.intro}</p>
        <div class="case-figs">
          <figure><div class="case-fig"><img src="${g.mobileImage}" alt="" loading="lazy"></div></figure>
          <figure><div class="case-fig"><img src="${g.authorImage}" alt="${g.author}" loading="lazy"></div><figcaption class="case-caption t-mono">Collection by ${g.author}</figcaption></figure>
          <figure><div class="case-fig -wide"><img src="${g.thumb}" alt="" loading="lazy"></div></figure>
        </div>
        <button class="case-next js-case-next" type="button"><span class="t-mono">Next case · ${pad(((i + 1) % G.length) + 1)}</span><p class="case-next-title">${next.title}</p></button>
      </article>`
    $('.js-case-next', caseContent).addEventListener('click', () => nextCase())
    $('.js-case-icon').src = g.thumb
    caseIdx = i
  }
  const caseWords = () => $$('.case-title .w > span', caseContent)
  const caseRest = () => [...$$('.case-meta p', caseContent), ...$$('.case-main > :not(.case-hero)', caseContent)]
  const caseText = () => [...caseWords(), ...caseRest()]
  const textIn = (delay = 0) => {
    gsap.fromTo(caseWords(), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.06, delay })
    gsap.fromTo(caseRest(), { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: 'power2.out', stagger: 0.04, delay: delay + 0.2 })
  }
  const textOut = () => gsap.timeline()
    .to(caseWords(), { yPercent: -110, duration: 0.5, ease: 'power2.in', stagger: 0.03 }, 0)
    .to(caseRest(), { autoAlpha: 0, duration: 0.3 }, 0)

  const rectOf = (el) => {
    const r = el.getBoundingClientRect()
    return { left: r.left, top: r.top, width: r.width, height: r.height }
  }
  const onScreen = (r) => r.top + r.height > 0 && r.top < innerHeight
  const flyer = (src, from) => {
    const f = h('div', 'case-fly', `<img src="${src}" alt="">`)
    document.body.appendChild(f)
    gsap.set(f, from)
    return f
  }
  // everything in the gallery except the chosen photo
  const galleryRest = (i) => ({
    items: gItems.filter((_, k) => k !== i),
    text: [...$$('.g-line > *', gCopy), $('.g-header', gallery), $('.g-count', gallery)],
  })

  function openCase(i, { instant = false } = {}) {
    if (caseBusy || caseEl.classList.contains('is-open')) return
    caseBusy = true
    lenis.stop()
    renderCase(i)
    caseLenis.scrollTo(0, { immediate: true, force: true })
    if (location.hash !== `#case/${G[i].slug}`) history.pushState({ case: G[i].slug }, '', `#case/${G[i].slug}`)
    caseEl.setAttribute('aria-hidden', 'false')
    caseEl.classList.add('is-open')
    gsap.set(caseSheet, { xPercent: 0 })
    const hero = $('.js-case-hero', caseContent)

    if (instant) {
      gsap.set(caseBackdrop, { autoAlpha: 1 })
      textIn(0.1)
      ready(true)
      return
    }
    // measure the hero card where it will land, then park the sheet off to the right
    const to = rectOf(hero)
    gsap.set(caseSheet, { xPercent: 100 })
    gsap.set(caseRest(), { autoAlpha: 0 })
    gsap.set(caseWords(), { yPercent: 110 })
    gsap.set(hero, { autoAlpha: 0 })
    const item = gItems[i]
    const from = rectOf(item)
    const rest = galleryRest(i)
    const f = flyer(G[i].image, from)
    gsap.set(item, { autoAlpha: 0 })
    gsap.set(rest.items, { clipPath: 'inset(0% 0% 0% 0%)' })
    gsap.timeline({ onComplete: () => ready(true) })
      .to(rest.items, { clipPath: 'inset(50% 0% 50% 0%)', duration: 0.7, ease: 'power3.inOut', stagger: 0.03 }, 0)
      .to(rest.text, { autoAlpha: 0, y: -10, duration: 0.4, ease: 'power2.in' }, 0)
      .to(f, { left: from.left - from.width * 0.03, top: from.top - from.height * 0.03, width: from.width * 1.06, height: from.height * 1.06, duration: 0.5, ease: 'power2.out' }, 0)
      .fromTo(caseBackdrop, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'power2.out' }, 0.3)
      .to(caseSheet, { xPercent: 0, duration: 1.1, ease: 'expo.out' }, 0.35)
      .to(f, { ...to, duration: 1.1, ease: 'expo.inOut' }, 0.35)
      .add(() => { gsap.set(hero, { autoAlpha: 1 }); f.remove() })
      .add(() => textIn(), 0.75)
  }

  function closeCase({ fromHistory = false } = {}) {
    if (caseBusy || !caseEl.classList.contains('is-open')) return
    ready(false)
    caseCursor.classList.remove('is-on')
    if (!fromHistory && location.hash.startsWith('#case/')) history.pushState(null, '', location.pathname + location.search)
    // "next case" may have moved on: park the gallery on that project before flying back
    if (caseIdx !== gCur) {
      lenis.scrollTo(gStepY(caseIdx), { immediate: true, force: true })
      gGo(caseIdx, true)
      gItems.forEach((el, k) => k !== caseIdx && gsap.set(el, { clipPath: 'inset(50% 0% 50% 0%)' }))
      gsap.set(galleryRest(caseIdx).text, { autoAlpha: 0 })
    }
    const i = caseIdx
    const item = gItems[i]
    const hero = $('.js-case-hero', caseContent)
    const from = rectOf(hero)
    const rest = galleryRest(i)
    // fly the photo home only if it is still on screen; otherwise the gallery photo just fades back
    const f = onScreen(from) && flyer(G[i].image, from)
    gsap.set(item, { autoAlpha: 0, clipPath: 'none' })
    if (f) gsap.set(hero, { autoAlpha: 0 })
    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(item, { autoAlpha: 1 })
        gsap.set(gItems, { clearProps: 'clipPath' })
        f && f.remove()
        caseEl.classList.remove('is-open')
        caseEl.setAttribute('aria-hidden', 'true')
        caseContent.innerHTML = ''
        lenis.start()
        caseBusy = false
      },
    })
    tl.add(textOut(), 0)
      .to(caseSheet, { xPercent: 100, duration: 0.9, ease: 'expo.inOut' }, 0.1)
      .to(caseBackdrop, { autoAlpha: 0, duration: 0.6, ease: 'power2.inOut' }, 0.4)
      .to(rest.items, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power3.inOut', stagger: 0.03 }, 0.55)
      .to(rest.text, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0.8)
    if (f) tl.to(f, { ...rectOf(item), duration: 1, ease: 'expo.inOut' }, 0.15)
    else tl.to(item, { autoAlpha: 1, duration: 0.5 }, 0.7)
  }

  function nextCase() {
    if (caseBusy) return
    ready(false)
    const i = (caseIdx + 1) % G.length
    gsap.timeline({
      onComplete: () => {
        renderCase(i)
        history.replaceState({ case: G[i].slug }, '', `#case/${G[i].slug}`)
        caseLenis.scrollTo(0, { immediate: true, force: true })
        const hero = $('.js-case-hero', caseContent)
        gsap.fromTo(hero, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut', onComplete: () => ready(true) })
        textIn(0.35)
      },
    })
      .add(textOut(), 0)
      .to(caseScroll, { autoAlpha: 0, duration: 0.45, ease: 'power1.inOut' }, 0.15)
      .set(caseScroll, { autoAlpha: 1 })
  }

  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches

  function initCase() {
    caseBackdrop.addEventListener('click', () => closeCase())
    $('.js-case-back').addEventListener('click', () => closeCase())
    if (fine) {
      const move = (e) => gsap.set(caseCursor, { x: e.clientX, y: e.clientY })
      caseBackdrop.addEventListener('pointerenter', (e) => (move(e), caseCursor.classList.add('is-on')))
      caseBackdrop.addEventListener('pointermove', move)
      caseBackdrop.addEventListener('pointerleave', () => caseCursor.classList.remove('is-on'))
    }
    addEventListener('keydown', (e) => e.key === 'Escape' && caseEl.classList.contains('is-open') && !modal.classList.contains('-active') && closeCase())
    addEventListener('popstate', () => {
      const m = location.hash.match(/^#case\/(.+)$/)
      const i = m ? G.findIndex((g) => g.slug === m[1]) : -1
      if (i >= 0 && !caseEl.classList.contains('is-open')) openCase(i, { instant: true })
      else if (i < 0) closeCase({ fromHistory: true })
    })
    // a shared #case/<slug> link opens straight onto the case
    const m = location.hash.match(/^#case\/(.+)$/)
    const i = m ? G.findIndex((g) => g.slug === m[1]) : -1
    if (i >= 0) openCase(i, { instant: true })
  }

  /* =========================================================
     REVEAL: a soft blue hill rises over the reel and swells until its core fills
     the screen, then sinks back to the top to hand over to the gallery.
     Every band is the same hill drawn a little bigger, so the bands are thick at
     the peak and squeezed together at the feet. The ramp runs from the page beige
     to the site blue, so the outer band melts into the page and the core is flat blue.
     ========================================================= */
  const reveal = $('.js-reveal')
  const rctx = reveal.getContext('2d')
  const BANDS = 9
  const ramp = gsap.utils.interpolate('#f4f3f0', '#0671ff')
  const bandColors = Array.from({ length: BANDS }, (_, i) => ramp(Math.pow(i / (BANDS - 1), 0.75)))
  const swell = gsap.parseEase('power2.inOut')
  const R = { rise: 0, back: 0, lean: 0, W: 0, H: 0, pad: 0.12, dpr: 1, dirty: true }

  function sizeReveal() {
    R.dpr = Math.min(devicePixelRatio || 1, 1.5)
    R.W = innerWidth
    R.H = innerHeight
    reveal.width = Math.round(R.W * (1 + R.pad * 2) * R.dpr)
    reveal.height = Math.round(R.H * (1 + R.pad * 2) * R.dpr)
    rctx.setTransform(R.dpr, 0, 0, R.dpr, 0, 0)
    R.dirty = true
  }

  function drawReveal() {
    const handing = R.back > 0
    const p = handing ? 1 - R.back : R.rise
    const visible = p > 0.001
    reveal.style.visibility = visible ? 'visible' : 'hidden'
    if (!visible) return
    // the peak leans toward the cursor and lets go as the hill fills the screen
    const e = swell(p)
    const targetLean = (mouse.x - R.W / 2) * 0.18 * (1 - e)
    R.lean += (targetLean - R.lean) * 0.08
    const { W, H } = R
    const ox = W * R.pad, oy = H * R.pad
    const cw = W * (1 + R.pad * 2), ch = H * (1 + R.pad * 2)
    const cx = ox + W / 2 + R.lean
    const corePeak = e * H * 1.35
    const coreHalf = Math.max(W, H * 0.7) * (0.18 + 1.1 * e)
    const n = 2 + 5 * e // shoulders flatten as it swells
    const spread = Math.min(1, p * 4)
    reveal.style.filter = `blur(${(0.03 + 0.04 * e) * Math.sqrt(W * H)}px)`
    rctx.clearRect(0, 0, cw, ch)
    for (let i = 0; i < BANDS; i++) {
      const k = BANDS - 1 - i // 0 = core
      const peak = corePeak + k * H * (0.035 + 0.03 * (1 - e)) * spread
      const half = coreHalf * (1 + k * 0.13)
      rctx.fillStyle = bandColors[i]
      rctx.beginPath()
      // rising: the hill grows from the bottom edge; handing back: it hangs from the top edge and sinks away
      rctx.moveTo(0, handing ? 0 : ch)
      for (let x = 0; x <= cw + 8; x += 8) {
        const f = Math.max(0, 1 - Math.pow(Math.abs((x - cx) / half), n))
        const y = handing ? oy + peak * f : oy + H - peak * f
        rctx.lineTo(x, y)
      }
      rctx.lineTo(cw, handing ? 0 : ch)
      rctx.closePath()
      rctx.fill()
    }
  }

  function initReveal() {
    sizeReveal()
    const at = (n) => () => `top+=${vh(n)} top`
    gsap.to(R, { rise: 1, ease: 'none', scrollTrigger: { trigger: hero, start: at(220), end: at(295), scrub: true, invalidateOnRefresh: true } })
    gsap.to(R, {
      back: 1, ease: 'none',
      scrollTrigger: { trigger: gallery, start: () => `top top-=${vh(5)}`, end: () => `top top-=${vh(85)}`, scrub: true, invalidateOnRefresh: true },
    })
    gsap.ticker.add(drawReveal)
  }

  /* =========================================================
     CURATE YOUR TASTE
     ========================================================= */
  const curation = $('.js-curation')
  const sections = ['Curate', 'your', 'taste'].map((word, i) => {
    const s = h('div', 'section')
    s.innerHTML = `<div class="section-inner"><div class="el"><div class="t-huge" aria-hidden="true">${[...word].map((c, k) => `<span style="--index:${k}">${c}</span>`).join('')}</div>${i === 2 ? '<div class="doodle"></div>' : ''}<p class="sr-only">${word}</p></div></div>`
    curation.appendChild(s)
    return s
  })

  function initCuration() {
    let anim
    if (window.lottie) {
      anim = lottie.loadAnimation({ container: $('.doodle', sections[2]), renderer: 'svg', path: A.lottie, loop: true, autoplay: false })
    }
    sections.forEach((s, i) => {
      gsap.fromTo(s, { yPercent: 25 }, { yPercent: -50, ease: 'none', scrollTrigger: { trigger: s, start: 'top-=50% bottom', end: 'bottom-=50% top', scrub: true, invalidateOnRefresh: true } })
      const el = $('.el', s)
      let cs = $$('.t-huge span', s)
      if (i === 1) cs = cs.reverse()
      gsap.matchMedia().add({ desk: `(min-width: ${LG}px)`, mob: `(max-width: ${LG - 1}px)` }, (ctx) => {
        const desk = ctx.conditions.desk
        gsap.timeline({
          scrollTrigger: {
            trigger: s, scrub: true,
            start: desk ? (i === 2 ? 'top-=5% bottom' : 'top-=25% bottom') : 'top 90%',
            end: desk ? (i === 2 ? 'top+=40% bottom' : 'top+=25% bottom') : 'top+=35% 90%',
          },
        })
          .to(el, { x: 0, xPercent: 0, duration: 1, ease: 'power1.out' }, 0)
          .to(cs, { y: 0, yPercent: 0, stagger: 0.1, duration: 0.5, ease: 'power1.out' }, 0)
      })
    })
    ScrollTrigger.create({
      trigger: sections[2], start: 'top-=25% bottom', end: 'bottom top',
      onToggle: (st) => anim && (st.isActive ? anim.play() : anim.pause()),
    })
  }

  /* =========================================================
     WAITLIST (+ image-field canvas)
     ========================================================= */
  const waitlist = $('.js-waitlist')
  const wlIntro = $('.js-wl-intro')
  const wlBlock = $('.js-wl-block')
  const wlTitle = $('.js-wl-title')
  const wlBtn = $('.js-wl-btn')
  'Be among the first to try Telescope'.split(' ').forEach((w, i) => wlTitle.appendChild(h('span', 'word', `<span>${w}</span>`)))
  const canvas = $('.js-wl-canvas')
  const ctx = canvas.getContext('2d')
  const grid = {}
  const force = { s: 0 }
  const target = { x: innerWidth / 2, y: innerHeight / 2 }
  let pool = []
  let drawing = false

  function sizeCanvas() {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    canvas.width = innerWidth * dpr
    canvas.height = innerHeight * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (isDesktop()) (grid.imgSize = innerHeight * 0.075), (grid.maxDistance = innerHeight * 0.3)
    else (grid.imgSize = innerHeight * 0.05), (grid.maxDistance = innerHeight * 0.2)
    grid.gap = innerHeight * 0.06
    grid.step = grid.imgSize + grid.gap
    grid.cols = Math.ceil(innerWidth / grid.step)
    grid.rows = Math.ceil(innerHeight / grid.step)
    grid.orbit = Math.min(innerWidth * 0.75, innerHeight * 0.75)
  }
  const easeInOut = gsap.parseEase('power1.inOut')
  function drawField(time, dt) {
    ctx.clearRect(0, 0, innerWidth, innerHeight)
    if (isTouch) {
      target.x = innerWidth * 0.5 + grid.orbit * 0.75 * Math.cos(time * 0.75)
      target.y = innerHeight * 0.5 + grid.orbit * Math.sin(time * 0.75)
    } else {
      target.x = gsap.utils.interpolate(target.x, mouse.x, Math.min(1, dt * 0.005))
      target.y = gsap.utils.interpolate(target.y, mouse.y, Math.min(1, dt * 0.005))
    }
    if (!pool.length) return
    for (let r = -1; r < grid.rows + 1; r++) {
      for (let c = -1; c < grid.cols + 1; c++) {
        const item = pool[(((c * grid.cols + r) % pool.length) + pool.length) % pool.length]
        if (!item.img) continue
        let w, hh
        item.ratio > 1 ? ((w = grid.imgSize), (hh = w / item.ratio)) : ((hh = grid.imgSize), (w = hh * item.ratio))
        const x = gsap.utils.wrap(-grid.step - grid.gap, innerWidth + grid.step, c * grid.step + time * 100)
        const y = gsap.utils.wrap(-grid.step - grid.gap, innerHeight + grid.step, r * grid.step - time * 100)
        const dx = x + (grid.imgSize - w) / 2 + grid.imgSize * 0.5 - target.x
        const dy = y + (grid.imgSize - hh) / 2 + grid.imgSize * 0.5 - target.y
        const d = Math.sqrt(dx * dx + dy * dy)
        if (d < grid.maxDistance) {
          const k = Math.max(0, 4 - easeInOut(d / grid.maxDistance) * 4) * force.s
          const W = w * k, Hh = hh * k
          ctx.drawImage(item.img, x + (grid.imgSize - W) / 2, y + (grid.imgSize - Hh) / 2, W, Hh)
        }
      }
    }
  }
  const startField = () => {
    if (!drawing) gsap.ticker.add(drawField), (drawing = true)
    gsap.to(force, { s: 1, duration: 0.6, ease: 'power2.inOut', overwrite: true })
  }
  const stopField = () =>
    gsap.to(force, { s: 0, duration: 0.6, ease: 'power2.out', overwrite: true, onComplete: () => (gsap.ticker.remove(drawField), (drawing = false), ctx.clearRect(0, 0, innerWidth, innerHeight)) })

  function initWaitlist() {
    sizeCanvas()
    // load the 72 hero images for the field (they decode in the background)
    pool = gsap.utils.shuffle(A.heroSets.flatMap((s) => Array.from({ length: 6 }, (_, i) => ({ url: A.heroImage(s.id, i), ratio: s.ratio }))))
    pool.forEach((p) => {
      const im = new Image()
      im.onload = () => (p.img = im)
      im.src = p.url
    })

    const words = $$('.word', wlIntro)
    const introTl = gsap.timeline({
      paused: true, defaults: { duration: 0.4, ease: 'power1.inOut' },
      onComplete: () => $('.js-wl-svgword').classList.add('is-active'),
    }).to(words, { y: 0, opacity: 1, stagger: 0.08 })
    gsap.matchMedia().add({ desk: `(min-width: ${LG}px)`, mob: `(max-width: ${LG - 1}px)` }, (c) => {
      ScrollTrigger.create({ trigger: waitlist, start: c.conditions.desk ? 'top 25%' : 'top 50%', invalidateOnRefresh: true, onEnter: () => introTl.play() })
    })
    ScrollTrigger.create({ trigger: waitlist, start: 'top bottom', onLeaveBack: () => (introTl.pause(0), $('.js-wl-svgword').classList.remove('is-active')) })

    const blockTl = gsap.timeline({ paused: true })
      .set(wlBlock, { autoAlpha: 1 }, 0)
      .to(wlIntro, { opacity: 0, duration: 0.4, ease: 'power1.inOut' })
      .to(wlTitle.children, { opacity: 1, y: 0, stagger: 0.08, duration: 0.3, ease: 'power1.out' })
      .to(wlBtn, { opacity: 1, y: 0, duration: 0.4, ease: 'power1.inOut' })
    ScrollTrigger.create({
      trigger: waitlist, start: () => `top+=${vh(100)} top`, invalidateOnRefresh: true,
      onEnter: () => blockTl.timeScale(1).play(), onLeaveBack: () => blockTl.timeScale(2).reverse(),
    })
    ScrollTrigger.create({
      trigger: waitlist, start: 'top top', end: "bottom top", invalidateOnRefresh: true,
      onEnter: startField, onEnterBack: startField, onLeave: stopField, onLeaveBack: stopField,
    })
  }

  /* =========================================================
     FOOTER — the bottom bar expands into the full footer
     ========================================================= */
  const footer = $('.js-footer')
  const brand = $('.js-brand')
  const oAnim = $('.js-o-anim')
  const oImgs = A.footerO.map((o) => {
    const im = h('img', o.cls)
    im.src = o.src
    im.alt = ''
    im.dataset.index = o.index
    oAnim.appendChild(im)
    return im
  })
  let oTick, oCount = 0
  const showO = () => {
    oCount = (oCount + 1) % 12
    const hit = oImgs.find((im) => +im.dataset.index === oCount)
    oImgs.forEach((im) => im.classList.toggle('is-on', im === hit))
    brand.classList.toggle('has-o', !!hit)
  }

  function initFooter() {
    const main = $('#main')
    ScrollTrigger.create({
      trigger: main, start: 'bottom-=200 bottom', end: 'max',
      onEnter: () => (oTick = setInterval(showO, 700)),
      onLeaveBack: () => (clearInterval(oTick), brand.classList.remove('has-o')),
    })
    gsap.timeline({
      scrollTrigger: { trigger: main, start: () => `bottom-=${innerHeight} bottom`, end: 'bottom-=200 bottom', scrub: true, invalidateOnRefresh: true },
      onStart: () => gsap.set(waitlist, { pointerEvents: 'none' }),
      onReverseComplete: () => gsap.set(waitlist, { pointerEvents: '' }),
    })
      .to(waitlist, { backgroundColor: '#d8d7d1', duration: 1, ease: 'none' }, 0)
      .to(wlBlock, { opacity: 0, duration: 1, ease: 'power2.out' }, 0)
      .to(footer, { '--p': 1, duration: 1, ease: 'power2.inOut' }, 0)
    ScrollTrigger.create({
      trigger: main, start: 'bottom-=250 bottom', invalidateOnRefresh: true,
      onEnter: () => footer.classList.add('is-expanded'), onLeaveBack: () => footer.classList.remove('is-expanded'),
    })
  }

  /* =========================================================
     SIGN-IN MODAL (inert: nothing is submitted anywhere)
     ========================================================= */
  const modal = $('#signin-modal')
  const openModal = (e) => {
    e && e.preventDefault()
    modal.classList.add('-active')
    modal.setAttribute('aria-hidden', 'false')
    lenis.stop()
    setTimeout(() => $('input', modal).focus(), 300)
  }
  const closeModal = () => {
    modal.classList.remove('-active')
    modal.setAttribute('aria-hidden', 'true')
    $('form', modal).classList.remove('error')
    lenis.start()
  }
  $$('.js-open-signin').forEach((b) => b.addEventListener('click', openModal))
  $$('.js-modal-close', modal).forEach((b) => b.addEventListener('click', closeModal))
  addEventListener('keydown', (e) => e.key === 'Escape' && modal.classList.contains('-active') && closeModal())
  $('form', modal).addEventListener('submit', (e) => {
    e.preventDefault()
    e.currentTarget.classList.add('error')
  })
  $('input', modal).addEventListener('input', () => $('form', modal).classList.remove('error'))

  /* =========================================================
     BOOT
     ========================================================= */
  const boot = () => {
    window.scrollTo(0, 0)
    lenis.scrollTo(0, { immediate: true, force: true })
    initHero()
    initGallery()
    initReveal()
    initCase()
    initCuration()
    initWaitlist()
    initFooter()
    ScrollTrigger.refresh()
    // ScrollTrigger hands scroll memory back to the browser; the intro must always start at the top
    ScrollTrigger.clearScrollMemory('manual')
    window.scrollTo(0, 0)
    lenis.scrollTo(0, { immediate: true, force: true })
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot)
  else addEventListener('load', boot)
  // late images can change section heights: re-measure once everything has loaded
  addEventListener('load', () => {
    lenis.resize()
    ScrollTrigger.refresh()
  })

  let rt
  addEventListener('resize', () => {
    clearTimeout(rt)
    rt = setTimeout(() => {
      sizeCanvas()
      sizeReveal()
      ScrollTrigger.refresh()
    }, 150)
  })
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
})()
