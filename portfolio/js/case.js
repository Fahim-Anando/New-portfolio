// CASE PAGE motion: smooth scroll, the headline rising word by word, tiles unmasking as they arrive,
// a slow drift inside each tile, videos that play only while seen, and the chapter rail following the scroll.
;(() => {
  const $ = (s, r = document) => r.querySelector(s)
  const $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  gsap.registerPlugin(ScrollTrigger)

  // every tile gets an inner layer, so the drift and the reveal never fight over one transform
  $$('.tile').forEach((t) => { const inner = document.createElement('div'); inner.className = 'tile-in'; inner.append(...t.childNodes); t.append(inner) })

  // mobile: copy each chapter's text above its group (the rail is hidden there)
  $$('.rail-item').forEach((item) => {
    const grp = $(`[data-grp="${item.dataset.for}"]`); if (!grp) return
    const box = document.createElement('div'); box.className = 'grp-text'
    box.innerHTML = `<h2>${$('.rail-name', item).textContent.trim()}</h2>` + $('.rail-text > div', item).innerHTML
    grp.prepend(box)
  })

  // videos: play only while on screen
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target
    if (e.isIntersecting) { const p = v.play(); if (p) p.catch(() => {}) } else v.pause()
  }), { threshold: 0.25 })
  $$('.js-vid').forEach((v) => io.observe(v))

  // chapter rail: the group under the middle of the screen opens its item
  const items = $$('.rail-item')
  const setOn = (key) => items.forEach((it) => it.classList.toggle('is-on', it.dataset.for === key))
  $$('.grp').forEach((g) => ScrollTrigger.create({ trigger: g, start: 'top 55%', end: 'bottom 55%', onToggle: (st) => st.isActive && setOn(g.dataset.grp) }))

  if (reduced) { items.forEach((it) => $('.rail-name', it).addEventListener('click', () => $(`[data-grp="${it.dataset.for}"]`).scrollIntoView())); return }

  // smooth scroll on the GSAP ticker
  const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
  items.forEach((it) => $('.rail-name', it).addEventListener('click', () => lenis.scrollTo($(`[data-grp="${it.dataset.for}"]`), { offset: -24, duration: 1.4 })))

  // headline: each word rises out of its own mask
  const title = $('.js-split')
  title.innerHTML = title.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ')
  const words = $$('.w > span', title)
  gsap.set(words, { yPercent: 110 })
  gsap.timeline({ delay: 0.15 })
    .to(words, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.035 })
    .from('.cs-tags li', { y: 10, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06 }, 0)
    .from('.cs-rail', { autoAlpha: 0, y: 14, duration: 1, ease: 'power3.out' }, 0.5)
    .from('.back', { yPercent: 160, duration: 1.1, ease: 'expo.out' }, 0.6)

  // tiles: unmask upward as they arrive, the content settling from a slight zoom
  $$('.tile').forEach((t) => {
    const inner = $('.tile-in', t)
    gsap.timeline({ scrollTrigger: { trigger: t, start: 'top 92%', once: true } })
      .fromTo(t, { clipPath: 'inset(18% 0% 0% 0% round 8px)', y: 40 }, { clipPath: 'inset(0% 0% 0% 0% round 8px)', y: 0, duration: 1.5, ease: 'expo.out' })
      .fromTo(inner, { scale: 1.12 }, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0)
    // slow drift while it crosses the screen (on the media, not the tile)
    const media = inner.firstElementChild
    if (media) gsap.fromTo(media, { yPercent: -2.5 }, { yPercent: 2.5, ease: 'none', scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: true } })
  })

  $$('.js-fade').forEach((el) => { if (el.closest('.cs-head')) return; gsap.from(el, { y: 24, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }) })

  addEventListener('load', () => ScrollTrigger.refresh())
})()
