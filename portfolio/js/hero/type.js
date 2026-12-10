/* =========================================================
   HERO CONCEPT "type" — the heading as a live type specimen.
   Metric guides (cap height, x-height, baseline, descender) are measured
   from the rendered heading and ruled across the whole viewport; a small
   readout reports face, size, weight and tracking; the cursor's x position
   drives the weight (variable 300–700 on the light page, the four static
   cuts 400/500/600/700 on the dark one).
   Heading size/weight go through two custom properties on the title
   element (--hc-type-fs, --hc-type-wght) that css/hero/type.css reads.
   ========================================================= */
window.HERO_CONCEPTS = Object.assign(window.HERO_CONCEPTS || {}, {
  type: {
    mount(stage, ctx) {
      const { title, gsap, dark, reduced } = ctx
      const LINE_HEIGHT = 1.04 // keep in step with css/hero/type.css
      const TRACKING = -0.04   // em, ditto
      const W_MIN = dark ? 400 : 300
      const W_MAX = 700
      const MINUS = '−'
      const mq = matchMedia('(min-width: 1024px)')
      const el = (tag, cls, html) => {
        const n = document.createElement(tag)
        if (cls) n.className = cls
        if (html != null) n.innerHTML = html
        return n
      }
      const signed = (n) => (n < 0 ? MINUS + Math.abs(n) : String(n))

      stage.setAttribute('aria-hidden', 'true')

      /* ---------- furniture ---------- */
      const probe = el('span', 'hc-type-probe', 'Hx<i></i>')
      const lines = el('div', 'hc-type-lines')
      const axis = el('div', 'hc-type-axis', '<i class="hc-type-axis-in"></i><span class="hc-type-axis-lab"><span>Wght</span><b>400</b></span>')
      const read = el('div', 'hc-type-read',
        '<div class="hc-type-read-in">' +
          '<div class="hc-type-cell"><span>Typeface</span><b data-k="face"></b></div>' +
          '<div class="hc-type-cell"><span>Size</span><b data-k="size"></b></div>' +
          '<div class="hc-type-cell"><span>Weight</span><b data-k="wght">400</b></div>' +
          '<div class="hc-type-cell"><span>Tracking</span><b data-k="track"></b></div>' +
        '</div>')
      stage.append(probe, lines, axis, read)
      const out = {}
      read.querySelectorAll('b').forEach((b) => (out[b.dataset.k] = b))
      const axisVal = axis.querySelector('b')

      /* ---------- the heading's text, as lines and as unbreakable units ---------- */
      const words = [...title.querySelectorAll('.word')]
      const brLines = [[]] // words per authored line (split at <br>)
      ;[...title.childNodes].forEach((n) => {
        if (n.nodeName === 'BR') brLines.push([])
        else if (n.nodeType === 1 && n.classList.contains('word')) brLines[brLines.length - 1].push(n)
      })
      const textOf = (ws) => ws.map((w) => w.textContent.trim()).join(' ')
      const deskUnits = brLines.filter((l) => l.length).map(textOf)
      // small screens: the fading words stack one per line, the sliding pair stays together
      const smallUnits = []
      brLines.forEach((l) => {
        if (!l.length) return
        if (l[0].classList.contains('line')) smallUnits.push(textOf(l))
        else l.forEach((w) => smallUnits.push(textOf([w])))
      })

      const cx = document.createElement('canvas').getContext('2d')
      let family = getComputedStyle(title).fontFamily
      let fsSet = ''

      /* ---------- size: as large as the widest line allows at the heaviest weight ---------- */
      const fit = () => {
        const W = stage.clientWidth, H = stage.clientHeight
        if (!W || !H || !cx) return
        const desk = mq.matches
        const units = desk ? deskUnits : smallUnits
        if (!units.length) return
        family = getComputedStyle(title).fontFamily
        cx.font = `${W_MAX} 1000px ${family}`
        let em = 0
        units.forEach((t) => (em = Math.max(em, cx.measureText(t).width / 1000 + t.length * TRACKING)))
        if (!(em > 0)) return
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 17
        // leave the edges to the labels, the top to the nav and the bottom to the role label
        const side = desk ? 138 : 46
        const clearY = desk ? 5.2 * rem : 7.6 * rem
        const byW = Math.max(W - side * 2, W * 0.6) / em
        const byH = (H - clearY * 2) / (units.length * LINE_HEIGHT)
        const fs = Math.max(desk ? 40 : 22, Math.min(byW, byH))
        const v = fs.toFixed(1) + 'px'
        if (v !== fsSet) title.style.setProperty('--hc-type-fs', (fsSet = v))
      }

      /* ---------- guides ---------- */
      const KINDS = [
        { k: 'cap', name: 'Cap height' },
        { k: 'x', name: 'X-height' },
        { k: 'base', name: 'Baseline' },
        { k: 'desc', name: 'Descender' },
      ]
      let built = [] // [{ wrap, guides: { cap: { g, v }, ... } }]
      let drawn = false

      const build = (groups) => {
        lines.textContent = ''
        built = groups.map((grp, i) => {
          const slide = grp.words[0].classList.contains('line')
          const wrap = el('div', `hc-type-line ${slide ? 'is-slide' : 'is-fade'} ${i % 2 ? 'is-r' : 'is-l'}`)
          const guides = {}
          KINDS.forEach(({ k, name }) => {
            const g = el('div', `hc-type-g hc-type-g--${k}`,
              `<i class="hc-type-tick"></i><span class="hc-type-lab"><span class="hc-type-k">${name}</span><b class="hc-type-v"></b></span><i class="hc-type-rule"></i>`)
            wrap.appendChild(g)
            guides[k] = { g, v: g.querySelector('.hc-type-v') }
          })
          lines.appendChild(wrap)
          return { wrap, guides, slide, px: i % 2 === 1 }
        })
        if (!drawn) {
          drawn = true
          if (!reduced) {
            // rules draw in from the edge their label sits on; labels and the readout follow
            gsap.fromTo(lines.querySelectorAll('.hc-type-rule'), { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: 'expo.out', delay: 0.3, stagger: 0.07 })
            gsap.fromTo(lines.querySelectorAll('.hc-type-tick, .hc-type-lab'), { opacity: 0 }, { opacity: 1, duration: 0.8, ease: 'power2.out', delay: 0.6, stagger: 0.035 })
            gsap.fromTo(read.firstElementChild, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: 1 })
          }
        }
      }

      const measure = () => {
        const sr = stage.getBoundingClientRect()
        if (!sr.width || !words.length) return
        const cs = getComputedStyle(title)
        const fs = parseFloat(cs.fontSize)
        if (!(fs > 0)) return
        family = cs.fontFamily

        // where the baseline falls inside one line box of this font: ask the layout engine
        probe.style.fontFamily = family
        probe.style.fontSize = cs.fontSize
        probe.style.fontWeight = cs.fontWeight
        probe.style.lineHeight = cs.lineHeight
        const baseOff = probe.lastElementChild.getBoundingClientRect().top - probe.getBoundingClientRect().top

        // glyph metrics as a share of the em, from the font itself
        let capR = 0.7, xR = 0.49, descR = 0.2
        if (cx) {
          cx.font = `400 1000px ${family}`
          const H = cx.measureText('H'), X = cx.measureText('x'), P = cx.measureText('p')
          if (H.actualBoundingBoxAscent > 0) capR = H.actualBoundingBoxAscent / 1000
          if (X.actualBoundingBoxAscent > 0) xR = X.actualBoundingBoxAscent / 1000
          if (P.actualBoundingBoxDescent > 0) descR = P.actualBoundingBoxDescent / 1000
        }

        // lines of text as laid out (offsetTop ignores transforms)
        const groups = []
        words.forEach((w) => {
          const top = w.offsetTop
          let grp = groups.find((x) => Math.abs(x.top - top) < fs * 0.3)
          if (!grp) groups.push((grp = { top, words: [] }))
          grp.words.push(w)
        })
        groups.sort((a, b) => a.top - b.top)
        if (groups.length !== built.length) build(groups)

        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 17
        const units = { cap: Math.round(capR * 1000), x: Math.round(xR * 1000), base: 0, desc: -Math.round(descR * 1000) }
        const pixels = { cap: Math.round(capR * fs), x: Math.round(xR * fs), base: 0, desc: -Math.round(descR * fs) }
        groups.forEach((grp, i) => {
          const b = built[i]
          // the .word box is one line box tall and is not touched by the scroll transforms (those sit on its inner span)
          const base = grp.words[0].getBoundingClientRect().top - sr.top + baseOff
          const y = { cap: base - capR * fs, x: base - xR * fs, base, desc: base + descR * fs }
          KINDS.forEach(({ k }) => {
            const o = b.guides[k]
            o.g.style.transform = `translate3d(0,${Math.round(y[k])}px,0)`
            const text = b.px ? signed(pixels[k]) + (k === 'base' || !mq.matches ? '' : ' px') : signed(units[k])
            if (o.v.textContent !== text) o.v.textContent = text
          })
          if (b.slide) {
            // matches .hero .line > span in site.css: up .65rem on desktop, half its own height below that
            const inner = grp.words[0].firstElementChild
            const shift = mq.matches ? -0.65 * rem : -0.5 * ((inner && inner.offsetHeight) || fs * LINE_HEIGHT)
            b.wrap.style.setProperty('--hc-type-shift', shift.toFixed(2) + 'px')
          }
        })

        // readout
        const face = family.split(',')[0].replace(/["']/g, '').trim()
        if (out.face.textContent !== face) out.face.textContent = face
        const size = Math.round(fs) + ' px'
        if (out.size.textContent !== size) out.size.textContent = size
        const ls = parseFloat(cs.letterSpacing)
        const track = signed(Math.round(((isNaN(ls) ? TRACKING * fs : ls) / fs) * 1000))
        if (out.track.textContent !== track) out.track.textContent = track
      }

      const layout = () => { fit(); measure() }

      /* ---------- weight, driven by the cursor's x ---------- */
      let wght = 400
      const weightAt = (t) => {
        t = Math.min(1, Math.max(0, t))
        if (dark) return 400 + Math.min(3, Math.floor(t * 4)) * 100 // the four static cuts
        const w = W_MIN + t * (W_MAX - W_MIN)
        return reduced ? Math.round(w / 100) * 100 : Math.round(w)
      }
      const vw = () => stage.clientWidth || innerWidth
      // start where the resting weight (400) lives on the axis, so the first move eases away from it
      let x = vw() * (dark ? 0.125 : 0.25)
      let tx = x
      let moved = false
      let axisOn = false
      const applyWeight = () => {
        const W = vw()
        const w = weightAt(x / W)
        if (w !== wght) {
          wght = w
          title.style.setProperty('--hc-type-wght', w)
          out.wght.textContent = w
          axisVal.textContent = w
        }
        axis.style.transform = `translate3d(${Math.round(x)}px,0,0)`
        axis.classList.toggle('is-flip', x > W - 120)
      }
      addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return // phones keep the resting weight; a scrolling thumb is not a cursor
        tx = e.clientX
        moved = true
        if (e.pointerType === 'mouse' && !axisOn) { axisOn = true; axis.classList.add('is-on') }
      }, { passive: true })

      /* ---------- re-measure when anything that moves the letters changes ---------- */
      let dirty = false
      const flag = () => { dirty = true }
      addEventListener('resize', flag, { passive: true })
      addEventListener('orientationchange', flag, { passive: true })
      if (document.fonts) {
        if (document.fonts.ready) document.fonts.ready.then(flag)
        if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', flag)
        // make sure every cut the cursor can ask for is in (they are declared by the page; this only brings them forward)
        try {
          const cuts = dark ? [400, 500, 600, 700] : [300, 400, 700]
          Promise.all(cuts.map((w) => document.fonts.load(`${w} 16px ${family}`))).then(flag, flag)
        } catch (e) { /* older engines: fonts.ready above still covers the first face */ }
      }
      if (window.ResizeObserver) {
        // weight changes only move the letters sideways; the guides care about height
        let lastH = -1
        new ResizeObserver((entries) => {
          const h = Math.round(entries[0].contentRect.height)
          if (h !== lastH) { lastH = h; flag() }
        }).observe(title)
      }

      const tick = () => {
        if (document.hidden || !ctx.visible()) return
        if (dirty) { dirty = false; layout() }
        if (!moved) return
        const d = tx - x
        if (d === 0) return
        x = reduced || Math.abs(d) < 0.3 ? tx : x + d * 0.14
        applyWeight()
      }
      gsap.ticker.add(tick)

      layout()
      applyWeight()
      // once more after the first paint, in case styles or the first face landed in between
      requestAnimationFrame(() => requestAnimationFrame(flag))
    },
  },
})
