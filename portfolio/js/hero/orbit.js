/* =========================================================
   HERO CONCEPT "orbit" (the default hero; ?hero=orbit too)
   After the heading types in, rectangular project thumbnails pop out of a blur
   and settle into a slow ring around it. Each tile stays upright as the
   ring turns, and every few seconds one of them swaps to another picture
   from the same project. Hovering slows the ring and names the project.
   A click on a tile opens that project's own page (case/project.html?p=<slug>, ASSETS.gallery[].page).
   On scroll the first project's tile leaves the ring and grows into the first photo of the work
   section (window.__workRect, js/main.js), while the ring holds still and the other tiles blur out
   where they stand and the heading fades; the work
   section then fades in over it, so the page carries on from that thumbnail (no white box).
   Pictures come from ASSETS.gallery (js/assets.js): one tile per project.
   ========================================================= */
window.HERO_CONCEPTS = Object.assign(window.HERO_CONCEPTS || {}, {
  orbit: {
    mount(stage, ctx) {
      const { title, gsap, reduced } = ctx
      const G = (window.ASSETS && window.ASSETS.gallery) || []
      if (!G.length) return
      // the ring: every project once (no repeats), with the extra tiles spaced between them
      const extras = (window.ASSETS && window.ASSETS.heroExtras) || []
      const items = G.map((g, p) => ({ g, p }))
      extras.forEach((g, i) => items.splice(Math.round(((i + 1) * items.length) / (extras.length + 1)) + i, 0, { g, p: -1 }))
      const N = items.length
      // speed and timing measured from the reference reel: tiles arrive ~0.1s apart going round,
      // the ring spins in fast (~one turn every 5s), passes the reel's ~11s a turn, and keeps slowing
      // once the tiles have landed, down to a gentle drift
      const TURN = 11 // seconds for one full turn at the reel's speed
      const SPIN_IN = 2.2 // how much faster it turns while the tiles arrive
      const DRIFT = 11 / 80 // at rest: one turn every 80s
      const INTRO_DELAY = 0.25 // after the heading has finished typing (hero:typed, js/main.js)
      // every tile is the same shape: landscape 4:3, or square with ?tile=square
      const RATIO = new URLSearchParams(location.search).get('tile') === 'square' ? 1 : 4 / 3
      const FLY = items.findIndex((it) => it.p === 0) // the tile that becomes the work section's first photo (the gallery opens on project 1)
      const FLY_FROM = 5, FLY_TO = 160 // vh of scroll; the work section fades in just after (css/hero/orbit.css)
      const wrap = title.closest('.title-wrapper') || title

      const el = (tag, cls, html) => {
        const n = document.createElement(tag)
        if (cls) n.className = cls
        if (html != null) n.innerHTML = html
        return n
      }

      /* ---------- the tiles ---------- */
      const label = el('div', 'hc-orbit-label', '<b></b><span></span>')
      const tiles = items.map(({ g, p }, k) => {
        // one picture per tile, the project's cover: the same picture the work section opens on,
        // so the tile that grows into it lands on exactly what it showed
        const b = el('button', 'hc-orbit-dot')
        b.type = 'button'
        if (p < 0) { b.tabIndex = -1; b.classList.add('is-extra') } // an extra: nothing to open yet
        else b.setAttribute('aria-label', `${g.title}: open the project`)
        b.innerHTML = `<span class="hc-orbit-in"><img src="${g.wide || g.image}" alt="" loading="eager" decoding="async"></span>`
        stage.appendChild(b)
        const t = { b, g, inner: b.firstElementChild, p, intro: reduced ? 1 : 0, hover: 0 }
        b.addEventListener('mouseenter', () => setHover(t))
        b.addEventListener('mouseleave', () => setHover(null))
        b.addEventListener('focus', () => setHover(t))
        b.addEventListener('blur', () => setHover(null))
        b.addEventListener('click', () => {
          if (p < 0) return
          setHover(null)
          // each project has its own page (case/project.html); the work section is the fallback
          const page = window.ASSETS && ASSETS.gallery[p] && ASSETS.gallery[p].page
          if (page) location.href = page
          else if (window.__goWork) window.__goWork(p)
        })
        return t
      })
      stage.appendChild(label)

      /* ---------- hover: the ring slows, the tile grows, the label names it ---------- */
      let hovered = null
      let speed = 1 // 1 = full speed, 0 = stopped
      function setHover(t) {
        hovered = t
        tiles.forEach((o) => gsap.to(o, { hover: o === t ? 1 : 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' }))
        if (t) {
          label.firstElementChild.textContent = t.g.title
          label.lastElementChild.textContent = t.g.tag
        }
        label.classList.toggle('is-on', !!t)
      }

      /* ---------- ring size, measured around the heading ---------- */
      let W = 0, H = 0, cx = 0, cy = 0, rx = 0, ry = 0, d = 0, tw = 0, th = 0
      function measure() {
        const s = stage.getBoundingClientRect()
        W = s.width
        H = s.height
        const r = title.getBoundingClientRect()
        cx = r.left - s.left + r.width / 2
        cy = r.top - s.top + r.height / 2
        const desk = W >= 1024
        // tile height (all tiles), cut down so a wider tile covers about the area the 4:5 one did
        d = Math.round(Math.max(70, Math.min(desk ? 168 : 92, W * (desk ? 0.105 : 0.21))) * Math.sqrt(0.8 / RATIO))
        stage.style.setProperty('--hc-orbit-d', `${d}px`)
        const edge = d * 0.62
        // a tall ellipse: tall enough that the diagonal tiles clear the heading's corners, and wide enough
        // that a tile level with the heading's top or bottom edge already sits past its ends
        // layout size, not the box: the heading is still scaling in on the first measure
        tw = (title.offsetWidth || r.width) / 2
        th = (title.offsetHeight || r.height) / 2
        // the ring is centred on the heading (above the screen's middle), so its top tiles must still clear the nav
        const nav = document.querySelector('.site-nav .nav-pill')
        const navB = nav ? nav.getBoundingClientRect().bottom - s.top : 0
        ry = Math.min(H / 2 - edge - (desk ? 24 : 40), cy - navB - 16 - d / 2, H - cy - 24 - d / 2, Math.max((th + d * 0.6) * 1.45, H * 0.3))
        const m = 10, band = (th + d / 2 + m) / ry
        const need = band < 1 ? (tw + (d * RATIO) / 2 + m) / Math.sqrt(1 - band * band) : Infinity
        // small screens can't fit that: the ring passes behind the heading and the tiles fade there (see the ticker)
        rx = Math.min(W / 2 - edge * RATIO, Math.max(need, W * 0.3))
      }
      measure()
      addEventListener('resize', measure)
      // and again once the heading has typed in and settled (its centre moves while it scales in)
      const settle = () => { measure(); setTimeout(measure, 1200) }
      if (ctx.hero.dataset.typed) settle()
      else ctx.hero.addEventListener('hero:typed', settle, { once: true })
      if (document.fonts) document.fonts.ready.then(measure)

      /* ---------- intro: one after another going round, out of a blur, from just inside the ring ---------- */
      const spin = { v: reduced ? 0 : SPIN_IN } // the ring is hidden until the reveal, so its turning then doesn't show
      if (!reduced) {
        tiles.forEach((t) => gsap.set(t.inner, { filter: 'blur(12px)', opacity: 0 }))
        // nothing moves until the heading has typed itself in
        let started = false
        const reveal = () => {
          if (started) return
          started = true
          tiles.forEach((t, n) => {
            const delay = INTRO_DELAY + n * 0.1
            gsap.to(t, { intro: 1, duration: 0.8, ease: 'power3.out', delay })
            gsap.to(t.inner, { filter: 'blur(0px)', opacity: 1, duration: 0.5, ease: 'power2.out', delay, clearProps: 'filter' })
          })
          // the ring turns fast while they arrive, then slows right down once they have landed
          gsap.timeline({ delay: INTRO_DELAY + 0.3 })
            .to(spin, { v: 1, duration: 1.4, ease: 'power2.out' })
            .to(spin, { v: DRIFT, duration: 2.6, ease: 'power2.inOut' })
        }
        if (ctx.hero.dataset.typed) reveal()
        else ctx.hero.addEventListener('hero:typed', reveal, { once: true })
        setTimeout(reveal, 6000) // in case the heading never reports back
      }

      /* ---------- every frame: place the tiles ---------- */
      let rot = -Math.PI / 2 // start with a tile at the top
      let last = 0
      gsap.ticker.add((time) => {
        if (document.hidden || !ctx.visible()) { last = 0; return }
        const dt = last ? Math.min(time - last, 0.1) : 0
        last = time
        speed += ((hovered ? 0.06 : 1) - speed) * Math.min(1, dt * 4)
        const vhs = (scrollY / innerHeight) * 100
        const clamp = (v) => Math.min(1, Math.max(0, v))
        const fade = clamp(vhs / 45) // the rest of the ring and the heading
        const fly = clamp((vhs - FLY_FROM) / (FLY_TO - FLY_FROM))
        const e = fly < 0.5 ? 4 * fly ** 3 : 1 - (-2 * fly + 2) ** 3 / 2 // cubic in-out
        // the ring holds still the moment the page scrolls, so nothing drifts during the hand-over
        if (!reduced && scrollY < 1) rot += ((Math.PI * 2) / TURN) * speed * spin.v * dt
        wrap.style.opacity = String(1 - fade)
        if (fade > 0 && hovered) setHover(null)
        // where the work section's first photo sits, in the stage's coordinates
        let to = null
        if (fly > 0 && window.__workRect) {
          const r = window.__workRect(tiles[FLY].p)
          const st = stage.getBoundingClientRect()
          if (r) to = { x: r.left - st.left + r.width / 2, y: r.top - st.top + r.height / 2, w: r.width, h: r.height }
        }
        tiles.forEach((t, k) => {
          const a = rot + (k / N) * Math.PI * 2
          const flying = k === FLY && to
          const reach = 0.72 + 0.28 * t.intro
          let x = cx + Math.cos(a) * rx * reach
          let y = cy + Math.sin(a) * ry * reach
          let sc = (0.6 + 0.4 * t.intro) * (1 + 0.14 * t.hover)
          let w = d * RATIO, hh = d
          // passing behind the heading (small screens, where the ring is narrower than it), a tile fades so the words stay readable;
          // the flying tile comes back to full as it leaves for the work section
          const pen = Math.min(tw + (w * sc) / 2 - Math.abs(x - cx), th + (hh * sc) / 2 - Math.abs(y - cy))
          let clear = pen > 0 ? 1 - 0.85 * Math.min(1, pen / 20) : 1
          if (flying) clear += (1 - clear) * Math.min(1, e * 4)
          if (flying) {
            // from its place in the ring to the photo's box, growing all the way
            w = (w * sc) + (to.w - w * sc) * e
            hh = (hh * sc) + (to.h - hh * sc) * e
            x += (to.x - x) * e
            y += (to.y - y) * e
            sc = 1
            t.b.style.width = `${w}px`
            t.b.style.height = `${hh}px`
            t.w = -1 // back in the ring, the width is written again
            t.b.style.setProperty('--r', `${10 * (1 - e)}px`)
          } else {
            if (t.w !== w) { t.w = w; t.b.style.width = `${w}px` } // no style write when nothing changed
            if (k === FLY) { t.b.style.height = ''; t.b.style.removeProperty('--r') }
          }
          t.b.style.transform = `translate3d(${x - w / 2}px, ${y - hh / 2}px, 0) scale(${sc})`
          t.b.style.opacity = String(Math.min(1, t.intro * 3) * (k === FLY ? 1 : 1 - fade) * clear)
          // the others leave the way they came: blurring out where they stand (the reverse of the intro)
          if (k !== FLY && t.intro >= 1) {
            const f = fade > 0 && fade < 1 ? `blur(${(fade * 10).toFixed(1)}px)` : ''
            if (t.f !== f) { t.f = f; t.inner.style.filter = f }
          }
          t.b.style.zIndex = k === FLY && fly > 0 ? 5 : t.hover > 0.01 ? 3 : 1
          t.b.style.pointerEvents = fade > 0 ? 'none' : ''
          t.b.style.visibility = k !== FLY && fade >= 1 ? 'hidden' : ''
          if (t === hovered) label.style.transform = `translate3d(${x}px, ${y + (hh / 2) * sc + 12}px, 0) translateX(-50%)`
        })
      })
    },
  },
})
