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
  // the variation page (process v1) types every text block in, storytelling-collage style
  const TYPE = !!document.querySelector('.process.-v1')
  if (TYPE) document.documentElement.classList.add('is-type')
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
    if (TYPE) {
      typeOn($('.hero .title'), { speed: 0.05 }).play({ delay: 0.6 })
      $$('.hero .launch').forEach((l) => typeOn(l).play({ delay: 2.4 }))
    }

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
  let gCopyT = []
  let gTyped = false // the gallery header has typed in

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
      if (TYPE) {
        gCopyT = $$('.g-line > *', next).map((e) => typeOn(e))
        if (gTyped) gCopyT.forEach((t) => t.show())
      }
      return
    }
    gsap.to(old, { yPercent: -110 * dir, duration: 0.45, ease: 'power2.in', stagger: 0.05, onComplete: () => old[0] && old[0].closest('.g-set')?.remove() })
    gCopy.appendChild(next)
    gsap.set(next, { position: 'absolute', top: 0, left: 0, width: '100%' })
    if (TYPE) {
      gCopyT.forEach((t) => t.reset())
      gCopyT = $$('.g-line > *', next).map((e) => typeOn(e))
      gCopyT.forEach((t, k) => t.play({ delay: 0.35 + k * 0.22 }))
      gsap.delayedCall(0.75, () => gsap.set(next, { clearProps: 'position,top,left,width' }))
      return
    }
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
    // the heading rises in as the blue sinks away (types in on the variation page)
    if (TYPE) {
      const hs = [$('.g-header .t-mono', gallery), $('.js-g-heading')].map((e) => typeOn(e))
      ScrollTrigger.create({
        trigger: gallery, start: () => `top top-=${vh(55)}`, invalidateOnRefresh: true,
        onEnter: () => {
          gTyped = true
          hs[0].play(); hs[1].play({ delay: 0.4 })
          gCopyT.forEach((t, k) => t.play({ delay: 1 + k * 0.22 }))
        },
        onLeaveBack: () => { gTyped = false; hs.forEach((t) => t.reset()); gCopyT.forEach((t) => t.reset()) },
      })
    } else gsap.from([$('.g-header .t-mono', gallery), $('.js-g-heading')], {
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
      if (TYPE) {
        gsap.set(el, { x: 0, xPercent: 0 })
        gsap.set(cs, { y: 0, yPercent: 0 })
        typeWhen($('.t-huge', s), s, 'top 70%', { speed: 0.11 })
        return
      }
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
    let wlTitleT
    if (TYPE) {
      gsap.set([...words, ...wlTitle.children], { y: 0, opacity: 1 })
      const t = typeOn(wlIntro, { speed: 0.04 })
      wlTitleT = typeOn(wlTitle, { speed: 0.04 })
      const svgWord = $('.js-wl-svgword')
      var introTl = { play: () => t.play({ onDone: () => svgWord.classList.add('is-active') }), pause: () => t.reset() }
    } else var introTl = gsap.timeline({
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
    if (!TYPE) blockTl.to(wlTitle.children, { opacity: 1, y: 0, stagger: 0.08, duration: 0.3, ease: 'power1.out' })
    blockTl.to(wlBtn, { opacity: 1, y: 0, duration: 0.4, ease: 'power1.inOut' }, TYPE ? '+=1.4' : '>')
    ScrollTrigger.create({
      trigger: waitlist, start: () => `top+=${vh(100)} top`, invalidateOnRefresh: true,
      onEnter: () => { blockTl.timeScale(1).play(); wlTitleT && wlTitleT.play({ delay: 0.35 }) },
      onLeaveBack: () => { blockTl.timeScale(2).reverse(); wlTitleT && wlTitleT.reset() },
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
    const fT = TYPE ? $$('.app-footer .launching, .app-footer .extra-buttons a').map((e) => typeOn(e)) : []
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
      onEnter: () => { footer.classList.add('is-expanded'); fT.forEach((t, k) => t.play({ delay: 0.25 + k * 0.12 })) },
      onLeaveBack: () => { footer.classList.remove('is-expanded'); fT.forEach((t) => t.reset()) },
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

  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches

  /* =========================================================
     PROCESS INTRO — scrubbed with scroll, lines drift with the pointer
     ========================================================= */
  function initProcessIntro() {
    const section = $('.js-p-intro')
    if (!section) return
    const title = $('.js-pi-title', section)
    const ins = $$('.pi-in', title)
    if (TYPE) {
      // variation page: the heading types in once the section has arrived
      typeWhen(title, section, 'top 35%', { speed: 0.045 })
    } else {
      ins.forEach((el) => (el.innerHTML = el.textContent.split(' ').map((w) => `<span class="w">${w}</span>`).join(' ')))
      const words = $$('.w', title)
      // 1 · arrive: lines rise from opposite sides as the section scrolls up
      gsap.timeline({ scrollTrigger: { trigger: section, start: 'top 85%', end: 'top top', scrub: true } })
        .fromTo(ins, { yPercent: 105, xPercent: (k) => (k ? 12 : -12) }, { yPercent: 0, xPercent: 0, duration: 1, ease: 'power3.out', stagger: 0.15 }, 0)
      // 2 · pinned: words fill grey → ink
      gsap.timeline({ scrollTrigger: { trigger: section, start: 'top top', end: '55% bottom', scrub: true } })
        .to(words, { color: '#1a1915', duration: 0.3, stagger: 0.12, ease: 'none' }, 0)
    }
    // 3 · leave: the heading eases up and away as the process arrives
    gsap.timeline({ scrollTrigger: { trigger: section, start: '62% bottom', end: 'bottom bottom', scrub: true } })
      .to(title, { yPercent: -18, scale: 0.9, autoAlpha: 0, ease: 'power2.in', duration: 1 }, 0)

    // pointer: the two lines drift apart a little
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const q = ins.map((el) => gsap.quickTo(el, 'x', { duration: 1, ease: 'power3' }))
      section.addEventListener('mousemove', (e) => {
        const n = (e.clientX / innerWidth - 0.5) * 2
        q[0](n * -22); q[1](n * 22)
      })
      section.addEventListener('mouseleave', () => q.forEach((f) => f(0)))
    }
  }

  /* =========================================================
     PROCESS — sentence → word grid, three parts, one travelling box.
     Each part has its own layout; the cursor lights the grid, pushes
     the big word's letters and floats a photo over the grey words.
     ========================================================= */
  const PARTS = [
    { name: 'Design brief &amp; exploration', lines: ['Every project starts', 'with [] <em>listening,</em> a sharp', 'brief and <em>wide exploration.</em>'],
      word: 'Explore', tiles: ['Discovery', 'Brief', 'Research', 'Moodboards', 'Sketches', 'User flows', 'Direction'] },
    { name: 'Design &amp; development', lines: ['Ideas turn into', '<em>real screens,</em> then []', 'clean and <em>robust code.</em>'],
      word: 'Build', tiles: ['UX/UI design', 'Design system', 'Prototypes', 'Front end', 'GSAP', 'Tailwind', 'CMS'] },
    { name: 'Test &amp; ship', lines: ['Tested with <em>care,</em>', 'polished [] in detail', 'and <em>shipped with confidence.</em>'],
      word: 'Ship', tiles: ['Usability', 'QA', 'Accessibility', 'Performance', 'Launch', 'Handoff', 'Iterate'] },
  ]
  const P_BG = ['#f4f3f0', '#e3f794', '#ffffff']
  const P_BOX = ['#ffffff', '#ffffff', '#f4f3f0']
  // tile + landing cell positions in a 24-cell grid (8×3 desktop, 4×6 phone), one pattern per part
  const P_LAYOUT = {
    desk: [{ tiles: [3, 7, 9, 14, 16, 18, 23], land: 21 }, { tiles: [1, 4, 6, 8, 15, 17, 20], land: 2 }, { tiles: [0, 2, 7, 9, 17, 19, 22], land: 5 }],
    mob: [{ tiles: [0, 3, 5, 6, 17, 18, 23], land: 20 }, { tiles: [1, 2, 4, 7, 16, 19, 22], land: 21 }, { tiles: [2, 4, 7, 17, 18, 20, 23], land: 1 }],
  }

  function processPlay(panel, isGrid) {
    if (!finePointer) return
    if (!isGrid) return
    // cells light up under the pointer and fade out behind it
    let last
    panel.addEventListener('mousemove', (e) => {
      const cell = e.target.closest('.p-cell')
      if (!cell || cell === last) return
      last = cell
      cell.classList.add('is-lit')
      clearTimeout(cell._t)
      cell._t = setTimeout(() => cell.classList.remove('is-lit'), 90)
    })
    // big word: letters lean away from the pointer
    const letters = $$('.p-title .mask span', panel).map((el) => ({
      el, qx: gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' }), qy: gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' }),
    }))
    panel.addEventListener('mousemove', (e) => {
      letters.forEach((l) => {
        const r = l.el.getBoundingClientRect()
        const dx = r.left + r.width / 2 - e.clientX, dy = r.top + r.height / 2 - e.clientY
        const d = Math.hypot(dx, dy), R = 260
        const f = d < R ? (1 - d / R) ** 2 * 38 : 0
        l.qx((dx / (d || 1)) * f); l.qy((dy / (d || 1)) * f * 0.2)
      })
    })
    panel.addEventListener('mouseleave', () => letters.forEach((l) => (l.qx(0), l.qy(0))))
  }

  function initProcess() {
    const section = $('.js-process')
    const sticky = $('.js-p-sticky')
    const track = $('.js-p-track')
    const box = $('.js-p-box')
    const icons = $$('svg', box)

    gsap.matchMedia().add({ desk: `(min-width: ${LG}px)`, mob: `(max-width: ${LG - 1}px)` }, (mm) => {
      const LAY = mm.conditions.desk ? P_LAYOUT.desk : P_LAYOUT.mob
      let em = 0
      track.innerHTML = PARTS.map((p, i) => {
        const L = LAY[i]
        const sentence = p.lines.map((l) => `<span class="ln">${l
          .replace('[]', '<span class="p-slot"></span>')
          .replace(/<em>/g, () => `<span class="p-em" data-pic="${(em += 5)}">`)
          .replace(/<\/em>/g, '</span>')}</span>`).join(' ')
        const cells = Array.from({ length: 24 }, (_, c) => {
          const t = L.tiles.indexOf(c)
          return t > -1 ? `<div class="p-cell -tile"><span class="t-mono">${p.tiles[t]}</span></div>` : `<div class="p-cell${c === L.land ? ' -land' : ''}"></div>`
        }).join('')
        const word = [...p.word].map((ch) => `<span>${ch}</span>`).join('')
        return `
          <div class="p-panel p-say -a${i} -c${i}">
            <p class="p-num" aria-hidden="true">0${i + 1}</p>
            <h2 class="p-sentence">${sentence}</h2>
          </div>
          <div class="p-panel p-board -c${i}">
            <div class="p-grid">${cells}</div>
            <p class="p-title" aria-hidden="true"><span class="mask">${word}</span></p>
            <p class="p-cap t-mono">${p.name}</p>
          </div>`
      }).join('')

      const panels = $$('.p-panel', track)
      panels.forEach((pn, k) => processPlay(pn, k % 2 === 1))
      const W = () => sticky.clientWidth
      const panelX = (n) => -n * W()
      // where an element sits (inside the sticky) once the track rests on panel n
      const at = (el, n) => {
        const r = el.getBoundingClientRect()
        const s = sticky.getBoundingClientRect()
        return { x: r.left - s.left - gsap.getProperty(track, 'x') + panelX(n), y: r.top - s.top, width: r.width, height: r.height }
      }
      const slot = (i) => $('.p-slot', panels[i * 2])
      const land = (i) => $('.-land', panels[i * 2 + 1])
      const fly = (fromEl, fromN, toEl, toN) => [
        { x: () => at(fromEl(), fromN).x, y: () => at(fromEl(), fromN).y, width: () => at(fromEl(), fromN).width, height: () => at(fromEl(), fromN).height },
        { x: () => at(toEl(), toN).x, y: () => at(toEl(), toN).y, width: () => at(toEl(), toN).width, height: () => at(toEl(), toN).height, duration: 1, ease: 'power2.inOut', immediateRender: false },
      ]
      const spin = (tl, t) => tl
        .to(box, { rotation: 45, duration: 0.5, ease: 'power2.in' }, t)
        .to(box, { rotation: 90, duration: 0.5, ease: 'power2.out' }, t + 0.5)
        .set(box, { rotation: 0 }, t + 1)

      gsap.set(icons, { autoAlpha: (k) => (k === 0 ? 1 : 0) })
      gsap.set(sticky, { backgroundColor: P_BG[0] })
      gsap.set(box, { backgroundColor: P_BOX[0], rotation: 0 })

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
      })
      tl.fromTo(track, { x: 0 }, { x: 0, duration: 0.6 }, 0)
      const hold = fly(() => slot(0), 0, () => slot(0), 0)
      tl.fromTo(box, hold[0], { ...hold[1], duration: 0.6, ease: 'none', immediateRender: true }, 0)
      // the giant part number drifts against the slide
      $$('.p-num', track).forEach((n) => gsap.set(n, { xPercent: 0 }))
      let t = 0.6
      PARTS.forEach((p, i) => {
        const S = panels[i * 2], T = panels[i * 2 + 1]
        tl.to(track, { x: () => panelX(i * 2 + 1), duration: 1, ease: 'power2.inOut' }, t)
        tl.to($('.p-num', S), { xPercent: -60, duration: 1, ease: 'power2.inOut' }, t)
        tl.fromTo(box, ...fly(() => slot(i), i * 2, () => land(i), i * 2 + 1), t)
        spin(tl, t)
        tl.fromTo($$('.p-cell', T), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, stagger: { each: 0.012, from: 'random' } }, t + 0.45)
        tl.fromTo($$('.p-cell.-tile .t-mono', T), { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.3, stagger: 0.03, ease: 'power2.out' }, t + 0.7)
        tl.fromTo($$('.p-title .mask span', T), { yPercent: 110 }, { yPercent: 0, duration: 0.45, stagger: 0.04, ease: 'power3.out' }, t + 0.55)
        t += 1.7
        if (i === PARTS.length - 1) return
        const S2 = panels[i * 2 + 2]
        tl.to(track, { x: () => panelX(i * 2 + 2), duration: 1, ease: 'power2.inOut' }, t)
        tl.fromTo($('.p-num', S2), { xPercent: 60 }, { xPercent: 0, duration: 1, ease: 'power2.inOut' }, t)
        tl.fromTo(box, ...fly(() => land(i), i * 2 + 1, () => slot(i + 1), i * 2 + 2), t)
        spin(tl, t)
        tl.to(sticky, { backgroundColor: P_BG[i + 1], duration: 1 }, t)
        tl.to(box, { backgroundColor: P_BOX[i + 1], duration: 1 }, t)
        tl.to(icons[i], { autoAlpha: 0, duration: 0.15 }, t + 0.4)
        tl.to(icons[i + 1], { autoAlpha: 1, duration: 0.15 }, t + 0.55)
        t += 1.6
      })
      tl.to({}, { duration: 0.8 }, t)
      track.style.width = `${panels.length * 100}vw`
    })
  }

  /* =========================================================
     PROCESS v1 — the first exploration (variation page): centred
     sentence → word grid, one tile pattern, no cursor play
     ========================================================= */
  /* =========================================================
     TYPE-ON — storytelling-collage text reveal: characters arrive one
     by one, soft (blurred) then crisp, with a blinking caret and short
     pauses on punctuation. Letters keep their space, so layout is stable.
     ========================================================= */
  function typeOn(el, { speed = 0.032 } = {}) {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    const nodes = []
    while (walk.nextNode()) nodes.push(walk.currentNode)
    nodes.forEach((n) => {
      const frag = document.createDocumentFragment()
      n.textContent.split(/(\s+)/).forEach((tok) => {
        if (!tok) return
        if (/^\s+$/.test(tok)) return frag.appendChild(document.createTextNode(' '))
        const w = h('span', 'tw-w')
        w.innerHTML = [...tok].map((c) => `<span class="tw-c">${c}</span>`).join('')
        frag.appendChild(w)
      })
      n.replaceWith(frag)
    })
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative'
    const chars = $$('.tw-c', el)
    const caret = h('i', 'tw-caret')
    caret.setAttribute('aria-hidden', 'true')
    el.appendChild(caret)
    let tl
    const place = (c) => {
      const r = c.getBoundingClientRect()
      const s = el.getBoundingClientRect()
      const k = s.width / el.offsetWidth || 1 // undo any parent scale
      gsap.set(caret, { autoAlpha: 1, x: (r.right - s.left) / k + 2, y: (r.top - s.top) / k + r.height * 0.14 / k, height: (r.height * 0.78) / k })
    }
    const reset = () => {
      if (tl) tl.kill()
      gsap.set(chars, { opacity: 0, filter: 'blur(10px)' })
      gsap.set(caret, { autoAlpha: 0 })
    }
    const show = () => {
      if (tl) tl.kill()
      gsap.set(chars, { opacity: 1, filter: 'blur(0px)' })
      gsap.set(caret, { autoAlpha: 0 })
    }
    const play = ({ delay = 0, onDone } = {}) => {
      reset()
      if (reduced) return show(), onDone && onDone()
      tl = gsap.timeline()
      let at = 0.15 + delay
      chars.forEach((c) => {
        tl.call(place, [c], at)
        tl.to(c, { opacity: 1, filter: 'blur(0px)', duration: 0.5, ease: 'power2.out' }, at)
        at += /[,.;:!?]/.test(c.textContent) ? speed * 8 : speed
      })
      if (onDone) tl.call(onDone, null, at + 0.2)
      tl.to(caret, { autoAlpha: 0, duration: 0.3 }, at + 0.9)
    }
    reset()
    return { play, reset, show }
  }
  // type an element in when it scrolls into view; hide it again when scrolled back above
  const typeWhen = (el, trigger, start, opts = {}) => {
    const t = typeOn(el, opts)
    ScrollTrigger.create({ trigger, start, invalidateOnRefresh: true, onEnter: () => t.play(opts), onLeaveBack: () => t.reset() })
    return t
  }

  function initProcessV1() {
    const section = $('.js-process')
    const sticky = $('.js-p-sticky')
    const track = $('.js-p-track')
    const box = $('.js-p-box')
    const icons = $$('svg', box)

    gsap.matchMedia().add({ desk: `(min-width: ${LG}px)`, mob: `(max-width: ${LG - 1}px)` }, (mm) => {
      const L = (mm.conditions.desk ? P_LAYOUT.desk : P_LAYOUT.mob)[0]
      track.innerHTML = PARTS.map((p, i) => {
        const sentence = p.lines.map((l) => l.replace('[]', '<span class="p-slot"></span>').replace(/<em>/g, '<span class="p-em">').replace(/<\/em>/g, '</span>')).join('<br>')
        const cells = Array.from({ length: 24 }, (_, c) => {
          const t = L.tiles.indexOf(c)
          return t > -1 ? `<div class="p-cell -tile"><span class="t-mono">${p.tiles[t]}</span></div>` : `<div class="p-cell${c === L.land ? ' -land' : ''}"></div>`
        }).join('')
        const word = [...p.word].map((ch) => `<span>${ch}</span>`).join('')
        return `
          <div class="p-panel -c${i}"><h2 class="p-sentence">${sentence}</h2></div>
          <div class="p-panel -c${i}"><div class="p-grid">${cells}</div><p class="p-title" aria-hidden="true"><span class="mask">${word}</span></p></div>`
      }).join('')

      const panels = $$('.p-panel', track)
      const W = () => sticky.clientWidth
      // type each sentence in as its panel slides into view; re-type on return
      const typers = PARTS.map((_, i) => typeOn($('.p-sentence', panels[i * 2])))
      let live = -1
      const typeCheck = (self) => {
        const on = !!self && self.isActive
        const n = Math.round(-gsap.getProperty(track, 'x') / W())
        const s = on && n % 2 === 0 ? n / 2 : live
        if (!on) { if (live > -1) typers[live].reset(); live = -1; return }
        if (s !== live) { if (live > -1) typers[live].reset(); live = s; typers[s].play() }
      }
      const typeST = ScrollTrigger.create({ trigger: section, start: 'top 55%', end: 'bottom top', onToggle: typeCheck })
      const panelX = (n) => -n * W()
      const at = (el, n) => {
        const r = el.getBoundingClientRect()
        const s = sticky.getBoundingClientRect()
        return { x: r.left - s.left - gsap.getProperty(track, 'x') + panelX(n), y: r.top - s.top, width: r.width, height: r.height }
      }
      const slot = (i) => $('.p-slot', panels[i * 2])
      const land = (i) => $('.-land', panels[i * 2 + 1])
      const fly = (fromEl, fromN, toEl, toN) => [
        { x: () => at(fromEl(), fromN).x, y: () => at(fromEl(), fromN).y, width: () => at(fromEl(), fromN).width, height: () => at(fromEl(), fromN).height },
        { x: () => at(toEl(), toN).x, y: () => at(toEl(), toN).y, width: () => at(toEl(), toN).width, height: () => at(toEl(), toN).height, duration: 1, ease: 'power2.inOut', immediateRender: false },
      ]
      const spin = (tl, t) => tl
        .to(box, { rotation: 45, duration: 0.5, ease: 'power2.in' }, t)
        .to(box, { rotation: 90, duration: 0.5, ease: 'power2.out' }, t + 0.5)
        .set(box, { rotation: 0 }, t + 1)

      gsap.set(icons, { autoAlpha: (k) => (k === 0 ? 1 : 0) })
      gsap.set(sticky, { backgroundColor: P_BG[0] })
      gsap.set(box, { backgroundColor: P_BOX[0], rotation: 0 })

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
      })
      tl.eventCallback('onUpdate', () => typeCheck(typeST)) // runs after the track has moved
      tl.fromTo(track, { x: 0 }, { x: 0, duration: 0.6 }, 0)
      const hold = fly(() => slot(0), 0, () => slot(0), 0)
      tl.fromTo(box, hold[0], { ...hold[1], duration: 0.6, ease: 'none', immediateRender: true }, 0)
      let t = 0.6
      PARTS.forEach((p, i) => {
        const T = panels[i * 2 + 1]
        tl.to(track, { x: () => panelX(i * 2 + 1), duration: 1, ease: 'power2.inOut' }, t)
        tl.fromTo(box, ...fly(() => slot(i), i * 2, () => land(i), i * 2 + 1), t)
        spin(tl, t)
        tl.fromTo($$('.p-cell', T), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, stagger: { each: 0.012, from: 'random' } }, t + 0.45)
        tl.fromTo($$('.p-cell.-tile .t-mono', T), { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.3, stagger: 0.03, ease: 'power2.out' }, t + 0.7)
        tl.fromTo($$('.p-title .mask span', T), { yPercent: 110 }, { yPercent: 0, duration: 0.45, stagger: 0.04, ease: 'power3.out' }, t + 0.55)
        t += 1.7
        if (i === PARTS.length - 1) return
        tl.to(track, { x: () => panelX(i * 2 + 2), duration: 1, ease: 'power2.inOut' }, t)
        tl.fromTo(box, ...fly(() => land(i), i * 2 + 1, () => slot(i + 1), i * 2 + 2), t)
        spin(tl, t)
        tl.to(sticky, { backgroundColor: P_BG[i + 1], duration: 1 }, t)
        tl.to(box, { backgroundColor: P_BOX[i + 1], duration: 1 }, t)
        tl.to(icons[i], { autoAlpha: 0, duration: 0.15 }, t + 0.4)
        tl.to(icons[i + 1], { autoAlpha: 1, duration: 0.15 }, t + 0.55)
        t += 1.6
      })
      tl.to({}, { duration: 0.8 }, t)
      track.style.width = `${panels.length * 100}vw`
      return () => { typeST.kill(); typers.forEach((x) => x.reset()) }
    })
  }

  /* =========================================================
     STICKY CURSOR — spring-follow dot that stretches with speed,
     snaps behind small links/icons and stretches as it lets go
     ========================================================= */
  function initCursor() {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const el = h('div', 'sticky-cursor', '<i></i>')
    el.setAttribute('aria-hidden', 'true')
    document.body.appendChild(el)
    const blob = el.firstChild
    const DOT = 12
    const p = { x: mouse.x, y: mouse.y }
    const v = { x: 0, y: 0 }
    const size = { w: 0, h: 0 }
    let target = null // element the dot is stuck to
    let mode = 'free' // free | stick | hide | off
    let shown = false

    const pick = (node) => {
      if (!(node instanceof Element)) return { mode: 'free', target: null }
      if (node.closest('.case-backdrop')) return { mode: 'off', target: null }
      const t = node.closest('a, button, [data-sticky]')
      if (!t) return { mode: 'free', target: null }
      const r = t.getBoundingClientRect()
      if (t.classList.contains('is-btn') || r.width > 260 || r.height > 90) return { mode: t.matches('.ui-button') ? 'hide' : 'free', target: null }
      return { mode: 'stick', target: t }
    }
    addEventListener('pointerover', (e) => ({ mode, target } = pick(e.target)), { passive: true })
    addEventListener('pointermove', () => { if (!shown) { shown = true; p.x = mouse.x; p.y = mouse.y } }, { passive: true })
    document.documentElement.addEventListener('pointerleave', () => (shown = false))

    gsap.ticker.add(() => {
      let tx = mouse.x, ty = mouse.y, tw = DOT, th = DOT
      let ang = 0, sx = 1, sy = 1
      if (mode === 'stick' && target && target.isConnected) {
        const r = target.getBoundingClientRect()
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2
        const dx = mouse.x - cx, dy = mouse.y - cy
        tx = cx + dx * 0.18
        ty = cy + dy * 0.18
        const round = r.width / r.height < 1.6
        tw = round ? Math.max(r.width, r.height) + 18 : r.width + 22
        th = round ? tw : r.height + 14
        if (round) {
          // goo: the blob leans out toward the pointer before it lets go
          const pull = Math.min(Math.hypot(dx, dy) / tw, 0.6) * 0.5
          ang = Math.atan2(dy, dx)
          sx = 1 + pull
          sy = 1 - pull * 0.45
        }
      } else if (mode === 'hide' || mode === 'off' || !shown) {
        tw = th = 0
      }
      // spring
      v.x = (v.x + (tx - p.x) * 0.22) * 0.62
      v.y = (v.y + (ty - p.y) * 0.22) * 0.62
      p.x += v.x
      p.y += v.y
      size.w += (tw - size.w) * 0.2
      size.h += (th - size.h) * 0.2
      if (mode !== 'stick') {
        // squash & stretch along the direction of travel
        const sp = Math.hypot(v.x, v.y)
        const s = Math.min(sp / 30, 0.55)
        if (sp > 0.1) ang = Math.atan2(v.y, v.x)
        sx = 1 + s
        sy = 1 - s * 0.5
      }
      el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${ang}rad)`
      blob.style.cssText = `width:${size.w}px;height:${size.h}px;transform:translate(-50%,-50%) scale(${sx},${sy})`
    })
  }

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
    initProcessIntro()
    if ($('.js-process').classList.contains('-v1')) initProcessV1()
    else initProcess()
    initCuration()
    initWaitlist()
    initFooter()
    initCursor()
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
