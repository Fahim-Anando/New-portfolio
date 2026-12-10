/* build — one product window rises from the bottom edge and builds itself on a loop:
   01 wireframe → 02 components → 03 finished → back to wireframe.
   The stages are classes on the window root (css/hero/build.css does the drawing); this file builds the DOM,
   gives every piece its turn (--d) and sequences the classes with one GSAP timeline. */
window.HERO_CONCEPTS = Object.assign(window.HERO_CONCEPTS || {}, {
  build: {
    mount(stage, ctx) {
      const { gsap } = ctx
      const C = 'hc-build-'
      const X = `<svg class="${C}x" viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="0" y1="0" x2="100" y2="100"/><line x1="100" y1="0" x2="0" y2="100"/></svg>`
      const t = (s, cls = '') => `<span class="${C}t${cls ? ' ' + cls : ''}">${s}</span>`

      const nav = ['Overview', 'Reports', 'Customers', 'Channels', 'Settings']
        .map((n, i) => `<div class="${C}b ${C}nav${i ? '' : ' hc-build-is-cur'}"><i class="${C}b ${C}ico"></i>${t(n)}</div>`).join('')

      const stats = [
        { k: 'rev', label: 'Revenue', delta: '+12.4%', up: true },
        { k: 'acc', label: 'Active accounts', delta: '+8.1%', up: true },
        { k: 'cvr', label: 'Conversion', delta: '−0.4%', up: false },
      ].map((s) => `
        <div class="${C}b ${C}card ${C}stat">
          ${t(s.label, C + 'sub')}
          ${t('', `${C}num" data-k="${s.k}`)}
          <div class="${C}delta"><span class="${C}b ${C}chip${s.up ? ' hc-build-is-up' : ''}">${s.delta}</span>${t('vs last month', `${C}sub ${C}opt`)}</div>
        </div>`).join('')

      // twelve months of bars (% of plot height) and a target line in the plot's 100 × 24 box
      const bars = [38, 46, 42, 55, 50, 62, 58, 70, 66, 78, 74, 88]
      const lineY = [17.2, 16, 14.6, 13.9, 12.2, 11.6, 9.9, 9.1, 7.7, 6.5, 4.6, 1.6]
      const lineX = (i) => 4.167 + 8.333 * i // the bars' centres (1.1% side padding, 2.2% gaps)
      const path = lineY.map((y, i) => `${i ? 'L' : 'M'}${lineX(i).toFixed(2)} ${y}`).join(' ')
      const last = lineY.length - 1

      const rows = [
        ['Harbor & Pine', 'HP', 'a', 'Active', 'up', '$12,480', 86],
        ['Northfield Co.', 'NC', 'b', 'Review', 'rev', '$9,310', 64],
        ['Lattice Works', 'LW', 'c', 'Active', 'up', '$7,925', 58],
        ['Oda Studio', 'OS', 'a', 'Paused', '', '$5,160', 37],
        ['Brightwell', 'BW', 'b', 'Active', 'up', '$4,870', 33],
        ['Marlow Goods', 'MG', 'c', 'Review', 'rev', '$3,640', 26],
        ['Quarry Labs', 'QL', 'a', 'Active', 'up', '$2,915', 19],
        ['Fern & Field', 'FF', 'b', 'Paused', '', '$1,780', 12],
      ].map(([name, ini, tone, status, st, amt, pct]) => `
        <div class="${C}row">
          <div class="${C}who"><span class="${C}b ${C}av hc-build-is-${tone}">${X}${ini}</span>${t(name)}</div>
          <span class="${C}b ${C}chip${st ? ' hc-build-is-' + st : ''}">${status}</span>
          ${t(amt, C + 'amt')}
          <div class="${C}b ${C}prog"><i style="width:${pct}%"></i></div>
        </div>`).join('')

      stage.innerHTML = `
        <div class="${C}sink"><div class="${C}win hc-build-is-s1" aria-hidden="true">
          <div class="${C}bar">
            <div class="${C}dots"><i></i><i></i><i></i></div>
            <div class="${C}file">Halden / Overview</div>
            <div class="${C}stages"><span class="hc-build-is-on">01 Wireframe</span><span>·</span><span>02 Components</span><span>·</span><span>03 Finished</span></div>
          </div>
          <div class="${C}body">
            <div class="${C}side">
              <div class="${C}brand"><span class="${C}b ${C}mark">${X}</span>${t('Halden')}</div>
              ${nav}
            </div>
            <div class="${C}main">
              <div class="${C}head">
                <div>${t('Overview', C + 'h')}${t('Last 30 days · all channels', C + 'sub')}</div>
                <span class="${C}b ${C}btn ${C}opt">Export</span>
                <span class="${C}b ${C}btn hc-build-is-pri">New report</span>
              </div>
              <div class="${C}stats">${stats}</div>
              <div class="${C}b ${C}card ${C}chart">
                <div class="${C}chart-head">
                  ${t('Revenue')}
                  <div class="${C}key"><i class="${C}b ${C}dot hc-build-is-bar"></i>${t('This year')}</div>
                  <div class="${C}key"><i class="${C}b ${C}dot hc-build-is-ln"></i>${t('Target')}</div>
                </div>
                <div class="${C}b ${C}plot">
                  ${X}
                  <div class="${C}grid"><i></i><i></i><i></i><i></i></div>
                  <div class="${C}bars">${bars.map((b, i) => `<i style="height:${b}%"${i === bars.length - 1 ? ' class="hc-build-is-hi"' : ''}></i>`).join('')}</div>
                  <svg class="${C}line" viewBox="0 0 100 24"><path pathLength="1" d="${path}"/></svg>
                  <i class="${C}end" style="left:${lineX(last).toFixed(2)}%;top:${((lineY[last] / 24) * 100).toFixed(2)}%"></i>
                </div>
              </div>
              <div class="${C}b ${C}card ${C}table">
                <div class="${C}row">${t('Account')}${t('Status')}${t('Revenue', C + 'amt')}${t('Share of total', C + 'progh')}</div>
                ${rows}
              </div>
            </div>
          </div>
        </div></div>`

      const win = stage.querySelector(`.${C}win`)
      const labels = [...win.querySelectorAll(`.${C}stages span`)].filter((_, i) => i % 2 === 0)

      // each piece gets its turn, in reading order, spread over ~2.2s
      const pieces = [...win.querySelectorAll(`.${C}body :is(.${C}t, .${C}b, .${C}bars i, .${C}prog i)`)]
      pieces.forEach((el, i) => el.style.setProperty('--d', ((i / pieces.length) * 2.2).toFixed(3) + 's'))
      // a crossed box leaves with the block it sits in
      win.querySelectorAll(`.${C}x`).forEach((x) => x.style.setProperty('--d', x.parentNode.style.getPropertyValue('--d') || '0s'))
      win.querySelectorAll(`.${C}grid`).forEach((g) => g.style.setProperty('--d', g.parentNode.style.getPropertyValue('--d') || '0s'))

      // the three figures count up when the finished stage arrives
      const nums = {
        rev: { el: win.querySelector('[data-k="rev"]'), f: (p) => '$' + Math.round(48290 * p).toLocaleString('en-US') },
        acc: { el: win.querySelector('[data-k="acc"]'), f: (p) => Math.round(1284 * p).toLocaleString('en-US') },
        cvr: { el: win.querySelector('[data-k="cvr"]'), f: (p) => (3.62 * p).toFixed(2) + '%' },
      }
      const count = { p: 0 }
      const render = () => { for (const k in nums) if (nums[k].el) nums[k].el.textContent = nums[k].f(count.p) }
      render()

      let countTween = null
      function setStage(n) {
        win.classList.remove('hc-build-is-s1', 'hc-build-is-s2', 'hc-build-is-s3')
        win.classList.add('hc-build-is-s' + n)
        labels.forEach((l, i) => l.classList.toggle('hc-build-is-on', i === n - 1))
        if (n === 2) { // figures start empty; reset while they are still hidden under their bars
          if (countTween) countTween.kill()
          count.p = 0
          render()
        }
        if (n === 3 && !ctx.reduced) {
          if (countTween) countTween.kill()
          countTween = gsap.fromTo(count, { p: 0 }, { p: 1, duration: 1.8, delay: 0.35, ease: 'power3.out', onUpdate: render })
        }
      }

      if (ctx.reduced) {
        win.classList.add('hc-build-is-static')
        count.p = 1
        render()
        setStage(3)
        return
      }

      // arrival: the window comes up from below the fold while the heading types in
      gsap.fromTo(win, { y: () => window.innerHeight * 0.32, opacity: 0 }, { y: 0, opacity: 1, duration: 1.6, delay: 0.35, ease: 'expo.out' })

      // the loop (12s): wireframe ~3.2s → components 3.8s → finished 5s (builds, then holds) → dissolve
      const tl = gsap.timeline({ repeat: -1, delay: 1 })
      tl.call(setStage, [2], 2.4)
        .call(setStage, [3], 6.2)
        .call(setStage, [1], 11.2) // dissolve; the wireframe then holds across the loop point
        .to({}, { duration: 0.8 }, 11.2)

      // no work once the hero is scrolled past or the tab is hidden (read-only listeners)
      const sync = () => {
        const on = ctx.visible() && !document.hidden
        if (on === !tl.paused()) return
        on ? tl.resume() : tl.pause()
      }
      window.addEventListener('scroll', sync, { passive: true })
      window.addEventListener('resize', sync, { passive: true })
      document.addEventListener('visibilitychange', sync)
      sync() // the page may load already scrolled past the hero
    },
  },
})
