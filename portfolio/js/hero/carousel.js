/* =========================================================
   HERO CONCEPT "carousel" (?hero=carousel)
   After the heading types in, rectangular thumbnails pop out of a blur into a
   dense ring around it, neighbours overlapping, every tile upright. Once they
   have landed the ring moves like the reference carousel: a step of 1/8 turn
   clockwise, eased in and out, then a short hold, every 2.5s (one turn per 20s).
   Where tiles overlap, the one further right sits on top, so along the top a
   tile slides under the one ahead and along the bottom it slides over it.
   Hovering slows the ring and names the project.
   A click on a tile scrolls down to that project in the work section (window.__goWork, js/main.js).
   On scroll the first project's tile leaves the ring and grows into the first photo of the work
   section (window.__workRect, js/main.js), while the ring holds still and the other tiles blur out
   where they stand and the heading fades; the work
   section then fades in over it, so the page carries on from that thumbnail (no white box).
   Pictures come from ASSETS.gallery (js/assets.js): one tile per project.
   ========================================================= */
window.HERO_CONCEPTS = Object.assign(window.HERO_CONCEPTS || {}, {
  carousel: {
    mount(stage, ctx) {
      const { title, gsap, reduced } = ctx
      const G = (window.ASSETS && window.ASSETS.gallery) || []
      if (!G.length) return
      // the ring: every project once (no repeats), with the extra tiles spaced between them
      const extras = (window.ASSETS && window.ASSETS.heroExtras) || []
      const items = G.map((g, p) => ({ g, p }))
      extras.forEach((g, i) => items.splice(Math.round(((i + 1) * items.length) / (extras.length + 1)) + i, 0, { g, p: -1 }))
      const N = items.length
      // the intro: tiles arrive ~0.1s apart going round while the ring spins in and slows to a stop
      const SPIN_TURN = 5 // seconds a turn at the start of the spin-in
      // then the carousel, measured frame by frame from the reference (Glean, 20s loop = one turn):
      // 8 steps a turn, each a 2s move (fastest ~0.6s in, a long settle) and a 0.5s hold
      const STEP = (Math.PI * 2) / 8
      const STEP_MOVE = 2, STEP_HOLD = 0.5
      const OVERLAP = 0.84 // gap between neighbours' centres, in tile widths (<1: they overlap)
      const SHAPE = 2.4 // superellipse power: 2 = ellipse, higher = squarer
      const INTRO_DELAY = 0.25 // after the heading has finished typing (hero:typed, js/main.js)
      const RATIO = 1199 / 1500 // every tile is the same size: the 4:5 project cover (as in the work section)
      const FLY = items.findIndex((it) => it.p === 0) // the tile that becomes the work section's first photo (the gallery opens on project 1)
      const FLY_FROM = 5, FLY_TO = 160 // vh of scroll; the work section fades in just after (css/hero/carousel.css)
      const wrap = title.closest('.title-wrapper') || title

      const el = (tag, cls, html) => {
        const n = document.createElement(tag)
        if (cls) n.className = cls
        if (html != null) n.innerHTML = html
        return n
      }

      // the step's ease, as measured: still at both ends, fastest ~30% of the way in, then a long settle
      // (a cubic in-out on t^0.58 moves its peak from the middle to 0.3)
      const stepEase = (t) => { const u = Math.pow(t, 0.58); return u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2 }

      /* ---------- the tiles ---------- */
      const label = el('div', 'hc-carousel-label', '<b></b><span></span>')
      const tiles = items.map(({ g, p }, k) => {
        // one picture per tile, the project's cover: the same picture the work section opens on,
        // so the tile that grows into it lands on exactly what it showed
        const b = el('button', 'hc-carousel-dot')
        b.type = 'button'
        if (p < 0) { b.tabIndex = -1; b.classList.add('is-extra') } // an extra: nothing to open yet
        else b.setAttribute('aria-label', `${g.title}: go to the project`)
        b.innerHTML = `<span class="hc-carousel-in"><img src="${g.image}" alt="" loading="eager" decoding="async"></span>`
        stage.appendChild(b)
        const t = { b, g, inner: b.firstElementChild, p, intro: reduced ? 1 : 0, hover: 0 }
        b.addEventListener('mouseenter', () => setHover(t))
        b.addEventListener('mouseleave', () => setHover(null))
        b.addEventListener('focus', () => setHover(t))
        b.addEventListener('blur', () => setHover(null))
        b.addEventListener('click', () => {
          if (p < 0) return
          setHover(null)
          if (window.__goWork) window.__goWork(p)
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
      let W = 0, H = 0, cx = 0, cy = 0, rx = 0, ry = 0, d = 0
      // the ring as 360 points evenly spaced along its length, so the tiles keep even gaps and an
      // even speed round the corners
      let path = [], pathLen = 0
      function buildPath(n) {
        const M = 720, raw = [], e = 2 / n
        for (let i = 0; i <= M; i++) {
          const a = (i / M) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a)
          raw.push([rx * Math.sign(c) * Math.abs(c) ** e, ry * Math.sign(sn) * Math.abs(sn) ** e])
        }
        const cum = [0]
        for (let i = 1; i <= M; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]))
        pathLen = cum[M]
        path = []
        for (let k = 0, j = 0; k < 360; k++) {
          const want = (k / 360) * pathLen
          while (cum[j + 1] < want) j++
          const f = (want - cum[j]) / (cum[j + 1] - cum[j] || 1)
          path.push([raw[j][0] + (raw[j + 1][0] - raw[j][0]) * f, raw[j][1] + (raw[j + 1][1] - raw[j][1]) * f])
        }
      }
      // a point on the ring, u = 0..1 round it (0 = right, going clockwise)
      const at = (u) => {
        const f = (((u % 1) + 1) % 1) * 360, i = Math.floor(f), t = f - i
        const p0 = path[i], p1 = path[(i + 1) % 360]
        return [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t]
      }
      function measure() {
        const s = stage.getBoundingClientRect()
        W = s.width
        H = s.height
        const r = title.getBoundingClientRect()
        cx = r.left - s.left + r.width / 2
        cy = r.top - s.top + r.height / 2
        const desk = W >= 1024
        // a rounded rectangle (a superellipse) hugging the heading, like the reference: its width and
        // height come from the heading's box (both lines, as typed in) plus half a tile, the tiles are
        // spaced evenly along it, and they are sized so neighbours overlap a little. If a tile would
        // still touch the heading anywhere in the turn the ring opens out a touch. On every screen size:
        // on phones the side tiles run off the edges rather than over the text.
        const box = [wrap.getBoundingClientRect(), r]
        const gap = desk ? 22 : 14
        const hb = {
          l: Math.min(...box.map((b) => b.left)) - s.left - gap, r: Math.max(...box.map((b) => b.right)) - s.left + gap,
          t: Math.min(...box.map((b) => b.top)) - s.top - gap, b: Math.max(...box.map((b) => b.bottom)) - s.top + gap,
        }
        cx = (hb.l + hb.r) / 2
        cy = (hb.t + hb.b) / 2
        const hw0 = (hb.r - hb.l) / 2, hh0 = (hb.b - hb.t) / 2
        const dMin = desk ? 190 : W >= 640 ? 150 : 120
        const dMax = desk ? Math.min(H * 0.3, 280) : W >= 640 ? 190 : 150
        const hits = () => path.some(([px, py]) => {
          const x = cx + px, y = cy + py, hw = (d * RATIO) / 2, hh = d / 2
          return x + hw > hb.l && x - hw < hb.r && y + hh > hb.t && y - hh < hb.b
        })
        const fit = () => {
          rx = hw0 + (d * RATIO) / 2
          ry = hh0 + d / 2
          // nearly an ellipse (like the reference), so neighbours step up and down along an arch rather
          // than sitting in flat rows; it opens out evenly until it clears the heading (running off the screen is fine)
          buildPath(SHAPE)
          for (let n = 0; n < 120 && hits(); n++) { rx *= 1.01; ry *= 1.01; buildPath(SHAPE) }
        }
        d = dMin
        for (let n = 0; n < 10; n++) {
          fit()
          const next = Math.max(dMin, Math.min(dMax, pathLen / N / OVERLAP / RATIO))
          if (Math.abs(next - d) < 1) break
          d = next
        }
        fit()
        d = Math.round(d) // tile height (all tiles)
        stage.style.setProperty('--hc-carousel-d', `${d}px`)
      }
      measure()
      addEventListener('resize', measure)
      ctx.hero.addEventListener('hero:typed', measure) // the heading's full size, once typed in
      if (document.fonts) document.fonts.ready.then(measure)

      /* ---------- intro: one after another going round, out of a blur, from just outside the ring ---------- */
      const spin = { v: reduced ? 0 : 1 } // the ring is hidden until the reveal, so its turning then doesn't show
      let stepping = false, clock = 0 // the carousel starts once the spin-in has stopped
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
          // the ring turns fast while they arrive and comes to rest as the last ones land,
          // then the carousel's steps begin
          gsap.to(spin, { v: 0, duration: 2.4, ease: 'power2.out', delay: INTRO_DELAY + 0.4, onComplete: () => { stepping = true } })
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
        if (!reduced && scrollY < 1) {
          rot += ((Math.PI * 2) / SPIN_TURN) * speed * spin.v * dt
          if (stepping) clock += dt * speed
        }
        const ph = clock % (STEP_MOVE + STEP_HOLD)
        const turn = rot + (Math.floor(clock / (STEP_MOVE + STEP_HOLD)) + stepEase(Math.min(1, ph / STEP_MOVE))) * STEP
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
          const [px, py] = at(turn / (Math.PI * 2) + k / N)
          const flying = k === FLY && to
          const reach = 1.14 - 0.14 * t.intro // they come in from just outside: inside is the heading
          let x = cx + px * reach
          let y = cy + py * reach
          let sc = (0.6 + 0.4 * t.intro) * (1 + 0.14 * t.hover)
          let w = d * RATIO, hh = d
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
            t.b.style.setProperty('--r', `${4 * (1 - e)}px`)
          } else {
            if (t.w !== w) { t.w = w; t.b.style.width = `${w}px` } // no style write when nothing changed
            if (k === FLY) { t.b.style.height = ''; t.b.style.removeProperty('--r') }
          }
          t.b.style.transform = `translate3d(${x - w / 2}px, ${y - hh / 2}px, 0) scale(${sc})`
          t.b.style.opacity = String(Math.min(1, t.intro * 3) * (k === FLY ? 1 : 1 - fade))
          // the others fade out where they stand (opacity only: a blur on a dozen stacked tiles stutters)
          // stacking: further right is on top; the hovered and the flying tile above all
          const z = k === FLY && fly > 0 ? 500 : t.hover > 0.01 ? 400 : 10 + Math.round((x / W) * 300)
          if (t.z !== z) { t.z = z; t.b.style.zIndex = z }
          t.b.style.pointerEvents = fade > 0 ? 'none' : ''
          t.b.style.visibility = k !== FLY && fade >= 1 ? 'hidden' : ''
          if (t === hovered) label.style.transform = `translate3d(${x}px, ${y + (hh / 2) * sc + 12}px, 0) translateX(-50%)`
        })
      })
    },
  },
})
