/* Contact version: chat-type
   The chat, with a real composer. Fahim asks, the visitor picks a suggestion or types in their own words.
   His replies come from plain keyword matching (said so in the header: auto-replies, Fahim reads the email),
   and the conversation ends in an email draft the visitor can edit in place before opening it in mail. */
;(() => {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

  // the async clipboard first; if it is missing or refused, the old textarea route
  function copyText(text) {
    const legacy = () => new Promise((res, rej) => {
      const ta = document.createElement('textarea')
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0'
      document.body.appendChild(ta); ta.select()
      try { document.execCommand('copy') ? res() : rej() } catch (e) { rej(e) }
      ta.remove()
    })
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).catch(legacy)
    return legacy()
  }

  const NOT_SURE = /\b(not sure|unsure|no idea|don'?t know|dont know|dunno|idk|undecided|no clue)\b|^\s*\?+\s*$/i
  const REDESIGN = /\b(re-?design\w*|rethink\w*|refresh\w*|revamp\w*|rework\w*|overhaul\w*|re-?build\w*|makeover)\b/i

  // the conversation. Each step asks, offers suggestions, and knows which words point at which answer.
  // Rules run in order, so the more specific ones come first.
  const FLOW = {
    what: {
      ask: ['Hi, I’m Fahim.', 'What are we making?'],
      key: 'making',
      hint: 'A website, an app, a product…',
      chips: [
        { t: 'A product', v: 'a product', re: /\b(products?|saas|platform|dashboards?|startup|software|web ?app)\b/i, reply: 'A product, then.' },
        { t: 'A website', v: 'a website', re: /\b(web ?sites?|sites?|landing( page)?|home ?page|portfolio|blog|shop|store|web page)\b/i, reply: 'A website. Good.' },
        { t: 'An app', v: 'an app', re: /\b(apps?|mobile|ios|android|iphone)\b/i, reply: 'An app. Noted.' },
        { t: 'A design system', v: 'a design system', re: /\b(design ?systems?|component( library|s)|ui ?kit|tokens|style ?guide)\b/i, reply: 'A design system. A tidy kind of problem.' },
        { t: 'Not sure yet', v: 'not sure yet', re: NOT_SURE, reply: 'That’s fine. We’ll figure it out together.', next: 'help' },
      ],
      // an app asks which phones, a design system asks where it lives; everything else goes straight to "where is it"
      next: (a) => (a.making && a.making.v === 'an app' ? 'platform' : a.making && a.making.v === 'a design system' ? 'tools' : 'where'),
    },
    platform: {
      ask: ['Is it for iOS, Android, or both?'],
      key: 'platform',
      hint: 'iOS, Android, both…',
      chips: [
        { t: 'iOS', v: 'iOS', re: /\b(ios|iphone|ipad|apple)\b/i },
        { t: 'Android', v: 'Android', re: /\b(android|pixel|samsung|google play)\b/i },
        { t: 'Both', v: 'iOS and Android', re: /\b(both|all|cross[- ]platform|flutter|react native|expo)\b/i, reply: 'Both. Then one design that feels at home on each.' },
      ],
      order: [2, 0, 1],
      next: 'where',
    },
    tools: {
      ask: ['Where does it live, or where should it?'],
      key: 'tools',
      hint: 'Figma, code, both…',
      chips: [
        { t: 'Figma', v: 'Figma', re: /\b(figma|sketch|penpot|design file)\b/i },
        { t: 'In code', v: 'code', re: /\b(code|react|vue|svelte|tailwind|css|storybook|components?)\b/i },
        { t: 'Both, kept in sync', v: 'Figma and code, kept in sync', re: /\b(both|sync\w*|tokens?)\b/i, reply: 'Both, kept in sync. My favourite kind.' },
      ],
      order: [2, 1, 0],
      next: 'where',
    },
    where: {
      ask: ['Where is it right now?'],
      key: 'stage',
      hint: 'An idea, a draft, already live…',
      chips: [
        { t: 'Just an idea', v: 'just an idea', reply: 'Good. Nothing to undo yet.', re: /\b(ideas?|concept|thinking|planning|nothing yet|scratch|napkin|in my head)\b/i },
        { t: 'A messy first draft', v: 'a messy first draft', reply: 'Messy is a fine place to start.', re: /\b(drafts?|wireframes?|prototypes?|figma|mvp|sketch\w*|mock-?ups?|beta|in progress|half[- ]built|building)\b/i },
        { t: 'Live, needs a rethink', v: 'live, but it needs a rethink', reply: 'Then we start by reading what’s already there.', re: /\b(live|launched|shipped|released|users|customers|production|existing|out there)\b/i },
      ],
      order: [2, 1, 0], // live before draft before idea: "an early version, live with users" is live
      fallback: 'Noted, in your words. I’ll put it in the email as you wrote it.',
      // live asks for the link, a draft asks for the file, an idea asks for it in one line
      next: (a) => {
        const v = a.stage && a.stage.v
        return v === 'live, but it needs a rethink' ? 'link' : v === 'a messy first draft' ? 'draft' : v === 'just an idea' ? 'idea' : 'help'
      },
    },
    link: {
      ask: ['Can I see it? Paste the link.'],
      key: 'link',
      hint: 'yoursite.com',
      chips: [{ t: 'It’s not public', v: '', reply: 'No problem. You can show me on a call.' }, { t: 'Later, in the email', v: '' }],
      free: true,
      url: true,
      next: 'help',
    },
    draft: {
      ask: ['Is there something I could look at? A Figma file, a prototype, a doc.'],
      key: 'draftLink',
      hint: 'A link, if there is one',
      chips: [{ t: 'Not yet', v: '', reply: 'That’s fine. We’ll start from the conversation.' }, { t: 'I’ll attach it', v: '' }],
      free: true,
      url: true,
      next: 'help',
    },
    idea: {
      ask: ['Tell me the idea in one line.'],
      key: 'idea',
      hint: 'One sentence is plenty',
      chips: [{ t: 'Better over email', v: '' }],
      free: true,
      reply: 'Good. That’s a clear place to start.',
      next: 'help',
    },
    help: {
      ask: ['What would help most?'],
      key: 'help',
      hint: 'Design, build, a second look…',
      chips: [
        { t: 'Design it', v: 'design', re: /\b(re-?design\w*|design\w*|ux|ui|interface|brand\w*|visual\w*|figma)\b/i },
        { t: 'Design and build it', v: 'design and build', re: /\b(build\w*|code|coding|develop\w*|front-?end|implement\w*|react|webflow|end to end|end-to-end)\b/i, reply: 'Design and build. Then we put it live.' },
        { t: 'A second opinion', v: 'a second opinion', re: /\b(opinion|review\w*|audit\w*|feedback|critique|advice|look at|second look|second pair)\b/i, reply: 'A second look, then.' },
      ],
      order: [2, 1, 0],
      // building asks about the stack; a second opinion has no deadline to ask about
      next: (a) => (a.help && a.help.v === 'design and build' ? 'stack' : a.help && a.help.v === 'a second opinion' ? 'more' : 'when'),
    },
    stack: {
      ask: ['Any stack in mind?'],
      key: 'stack',
      hint: 'React, Astro, Webflow…',
      chips: [
        { t: 'React / Next.js', v: 'React or Next.js', re: /\b(react|next(\.?js)?|remix|vite)\b/i },
        { t: 'Astro', v: 'Astro', re: /\bastro\b/i },
        { t: 'Webflow', v: 'Webflow', re: /\b(webflow|framer|wordpress|wp|shopify|no[- ]?code)\b/i },
        { t: 'You pick', v: '', re: /\b(you (pick|choose|decide)|whatever|any|no preference|up to you|open)\b/i, reply: 'Then I’ll pick what fits it best.' },
      ],
      order: [3, 0, 1, 2],
      next: 'when',
    },
    when: {
      ask: ['When would you like to start?'],
      key: 'when',
      hint: 'Soon, in a month, no rush…',
      chips: [
        { t: 'As soon as we can', v: 'as soon as we can', re: /\b(asap|now|soon|urgent\w*|this week|right away|immediately|yesterday)\b/i },
        { t: 'In a month or two', v: 'in a month or two', re: /\b(months?|weeks?|next quarter|q[1-4]|later this year|summer|spring|autumn|fall|winter)\b/i },
        { t: 'Just exploring', v: '', re: /\b(explor\w*|no rush|whenever|someday|not sure|just looking|curious)\b/i, reply: 'No rush, then. Exploring is how good things start.' },
      ],
      order: [2, 0, 1],
      next: 'more',
    },
    more: {
      ask: ['Anything else I should know?'],
      key: 'more',
      hint: 'Optional. A link, a deadline, a sentence…',
      chips: [{ t: 'That’s it', v: '', next: 'end' }],
      free: true,
      next: 'end',
    },
  }

  function mount(stage, ctx) {
    const { gsap, ScrollTrigger, section, email, resume, socials = [], reduced, touch } = ctx

    stage.innerHTML = `
      <div class="ct-side">
        <p class="t-mono ct-kicker">Contact · Based in ${esc(ctx.city || 'Dhaka')}</p>
        <h2 class="ct-title">Let's ship something real</h2>
        <p class="ct-note">Bring the messy idea. I'll bring a live link.</p>
        <ul class="ct-links t-mono">
          <li><a href="${esc(resume)}" target="_blank" rel="noopener">Resume</a></li>
          ${socials.map((s) => `<li><a href="${esc(s.href)}">${esc(s.label)}</a></li>`).join('')}
        </ul>
      </div>
      <div class="ct-panel" tabindex="-1">
        <div class="ct-head t-mono">
          <span class="ct-av" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path class="ct-av-bub" d="M5.5 4.5h13a2.5 2.5 0 0 1 2.5 2.5v7.5a2.5 2.5 0 0 1-2.5 2.5h-6.2L8 20.2V17H5.5A2.5 2.5 0 0 1 3 14.5V7a2.5 2.5 0 0 1 2.5-2.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path class="ct-av-spark" d="M12 6.9l1.05 2.75 2.75 1.05-2.75 1.05L12 14.5l-1.05-2.75L8.2 10.7l2.75-1.05Z"/></svg>
            <i class="ct-av-live"></i>
          </span>
          <span class="ct-who"><span class="ct-name">Fahim</span><span class="ct-sub"><span class="-idle">Assistant · online</span><span class="-busy">typing<em>.</em><em>.</em><em>.</em></span></span></span>
          <span class="ct-head-r">Auto-replies · Fahim reads the email</span>
        </div>
        <div class="ct-thread" data-lenis-prevent role="log" aria-live="polite" aria-label="Conversation with Fahim"></div>
        <div class="ct-dock">
          <div class="ct-chips" role="group" aria-label="Suggested answers" data-lenis-prevent></div>
          <form class="ct-compose" autocomplete="off">
            <label class="ct-sr" for="ct-input">Your answer</label>
            <input class="ct-input" id="ct-input" type="text" maxlength="280" enterkeyhint="send" placeholder="Type your answer, or pick one above" />
            <button class="ct-send" type="submit" aria-label="Send" disabled>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 16V4M4.5 9.5 10 4l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
          </form>
          <div class="ct-foot t-mono">
            <span class="ct-match" aria-live="polite"></span>
            <button class="ct-skip sq-btn -sm -line t-mono" type="button"><span class="sq -in" aria-hidden="true"><i></i></span><span class="sq-label">Skip, just give me the email</span><span class="sq -out" aria-hidden="true"><i></i></span></button>
          </div>
        </div>
      </div>`

    const thread = stage.querySelector('.ct-thread')
    const chipsEl = stage.querySelector('.ct-chips')
    const form = stage.querySelector('.ct-compose')
    const input = stage.querySelector('.ct-input')
    const send = stage.querySelector('.ct-send')
    const matchEl = stage.querySelector('.ct-match')
    const skip = stage.querySelector('.ct-skip')
    const panel = stage.querySelector('.ct-panel')

    const answers = {} // key -> { v, raw, chip }
    let current = null // the step waiting for an answer
    let busy = true // Fahim is "typing"; the composer waits
    let done = false
    let lastFrom = ''
    let focusNext = false // keyboard / pointer chip users get focus moved to the next chips

    let timers = []
    const later = (fn, ms) => { const id = setTimeout(fn, reduced ? 0 : ms); timers.push(id); return id }
    const clearTimers = () => { timers.forEach(clearTimeout); timers = [] }

    const scrollDown = () => thread.scrollTo({ top: thread.scrollHeight, behavior: reduced ? 'auto' : 'smooth' })
    const reveal = (el, from) => {
      thread.appendChild(el)
      if (!reduced) {
        gsap.fromTo(el, { autoAlpha: 0, y: 14, scale: from === 'you' ? 0.96 : 1, transformOrigin: from === 'you' ? '100% 100%' : '0% 100%' },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.65, ease: 'expo.out' })
      }
      scrollDown()
      return el
    }
    const bubble = (from, html, tag) => {
      const row = document.createElement('div')
      row.className = `ct-row -${from}${from === lastFrom ? ' -cont' : ''}`
      row.innerHTML = `${from !== lastFrom ? `<span class="ct-who t-mono">${from === 'me' ? 'Fahim' : 'You'}</span>` : ''}<p class="ct-b">${html}</p>${tag ? `<span class="ct-tag t-mono">${tag}</span>` : ''}`
      lastFrom = from
      return reveal(row, from)
    }
    const typing = () => {
      const row = document.createElement('div')
      row.className = 'ct-row -me -typing' + (lastFrom === 'me' ? ' -cont' : '')
      row.innerHTML = '<p class="ct-b" aria-label="Fahim is typing"><i></i><i></i><i></i></p>'
      return reveal(row, 'me')
    }
    const setBusy = (b) => { busy = b; panel.classList.toggle('is-busy', b); updateSend() }

    // Fahim says a few lines, each after a short typing beat that grows with the line; then cb()
    const say = (lines, cb) => {
      setBusy(true)
      const next = (i) => {
        if (i >= lines.length) { setBusy(false); return cb && cb() }
        const t = reduced ? null : typing()
        later(() => {
          t && t.remove()
          bubble('me', esc(lines[i]))
          later(() => next(i + 1), 320)
        }, 480 + Math.min(lines[i].length * 16, 720))
      }
      next(0)
    }

    const setChips = (list) => {
      chipsEl.innerHTML = ''
      chipsEl.scrollLeft = 0
      list.forEach((c, i) => {
        const b = document.createElement('button')
        b.type = 'button'; b.className = 'ct-chip' + (c.ghost ? ' -ghost' : ''); b.textContent = c.t
        b.addEventListener('click', () => c.onPick())
        chipsEl.appendChild(b)
        if (!reduced) gsap.fromTo(b, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out', delay: i * 0.05 })
      })
      chipsEl.classList.toggle('is-empty', !list.length)
    }
    const focusFirstChip = () => { if (focusNext) { const b = chipsEl.querySelector('button'); b && b.focus({ preventScroll: true }) } }

    // what typed words point at, for the step that is open
    const match = (step, text) => {
      const s = text.trim()
      if (!s || step.free) return null
      if (step.key === 'making') {
        const notSure = NOT_SURE.test(s)
        const re = REDESIGN.test(s)
        if (notSure && !re) return { chip: step.chips[4] }
        const kind = step.chips.slice(0, 4).sort((a, b) => (a.v === 'a design system' ? -1 : b.v === 'a design system' ? 1 : 0)).find((c) => c.re.test(s))
        if (re) return { chip: kind, redesign: true }
        return kind ? { chip: kind } : null
      }
      if (NOT_SURE.test(s)) return { notSure: true }
      const order = step.order || step.chips.map((_, i) => i)
      for (const i of order) if (step.chips[i].re && step.chips[i].re.test(s)) return { chip: step.chips[i] }
      return null
    }

    // live: as the visitor types, the suggestion it reads as lights up
    const updateSend = () => {
      const has = input.value.trim().length > 0
      send.disabled = busy || done || !has
      chipsEl.querySelectorAll('.ct-chip').forEach((b) => b.classList.remove('is-match'))
      matchEl.textContent = ''
      if (!current || busy || !has) return
      const m = match(current, input.value)
      if (m && m.chip) {
        const b = [...chipsEl.children].find((n) => n.textContent === m.chip.t)
        if (b) {
          b.classList.add('is-match')
          // phones: the suggestions scroll sideways, so bring the lit one into view
          if (chipsEl.scrollWidth > chipsEl.clientWidth) chipsEl.scrollTo({ left: Math.max(0, b.offsetLeft - chipsEl.offsetLeft - 16), behavior: reduced ? 'auto' : 'smooth' })
        }
        matchEl.textContent = m.redesign ? `Reads as: ${m.chip.v} redesign` : `Reads as: ${m.chip.t.toLowerCase()}`
      } else if (m && (m.redesign || m.notSure)) {
        matchEl.textContent = m.redesign ? 'Reads as: a redesign' : 'Reads as: not sure yet'
      } else if (!current.free) {
        matchEl.textContent = 'Kept in your words'
      }
    }

    // one way in for both chips and typing
    const answer = (step, chip, raw) => {
      current = null
      setChips([])
      matchEl.textContent = ''
      let next = (chip && chip.next) || step.next
      let reply = null
      let tag = ''
      if (raw != null) {
        const m = match(step, raw)
        if (step.free && /^(no|nope|nah|none|not yet|nothing( else)?( for now)?|that['’]?s (it|all)|all good|i['’]?m good)[.!]*$/i.test(raw)) {
          answers[step.key] = { v: '' }
        } else if (step.free && step.url) {
          // a link step: anything that looks like an address is kept as one, anything else as a note
          const url = (raw.match(/(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/[^\s]*)?/i) || [])[0]
          answers[step.key] = { v: url ? (/^https?:/i.test(url) ? url : `https://${url}`) : raw, raw, isUrl: !!url }
          reply = url ? 'Thanks. I’ll have a look before we talk.' : 'Noted. That goes in the email as you wrote it.'
          tag = url ? 'Read as: a link' : 'Kept in your words'
        } else if (step.free) {
          answers[step.key] = { v: raw, raw }
          reply = step.reply || 'Thanks. That goes in the email as you wrote it.'
        } else if (step.key === 'making' && m && m.redesign) {
          const v = m.chip ? `${m.chip.v} redesign` : 'a redesign'
          answers.making = { v, raw }
          answers.stage = { v: 'live, but it needs a rethink' }
          reply = 'A redesign, so it’s already out there. Then we start by reading what’s there.'
          tag = `Read as: ${v}`
          next = 'link'
        } else if (m && m.chip) {
          answers[step.key] = { v: m.chip.v, raw }
          reply = m.chip.reply || 'Got it.'
          tag = `Read as: ${m.chip.t.toLowerCase()}`
          next = m.chip.next || step.next
        } else if (m && m.notSure) {
          answers[step.key] = { v: '', raw }
          reply = 'That’s fine. We can work it out together.'
          tag = 'Read as: not sure yet'
        } else {
          answers[step.key] = { v: '', raw }
          reply = step.fallback || 'Noted, in your words. I’ll put it in the email as you wrote it.'
          tag = 'Kept in your words'
        }
        bubble('you', esc(raw), tag)
      } else {
        answers[step.key] = { v: chip.v, chip: chip.t }
        reply = chip.reply
        bubble('you', esc(chip.t))
      }
      if (typeof next === 'function') next = next(answers)
      setBusy(true)
      later(() => (reply ? say([reply], () => go(next)) : go(next)), 420)
    }

    const ask = (id) => {
      const step = FLOW[id]
      setChips([])
      input.placeholder = step.hint ? `${step.hint}` : 'Type your answer'
      say(step.ask, () => {
        current = step
        setChips(step.chips.map((c) => ({ t: c.t, ghost: step.free, onPick: () => { focusNext = true; answer(step, c, null) } })))
        updateSend()
        focusFirstChip()
      })
    }
    const go = (id) => (id === 'end' ? finish() : ask(id))

    form.addEventListener('submit', (e) => {
      e.preventDefault()
      if (e.isComposing) return
      const raw = input.value.trim()
      if (!raw || busy || done || !current) return
      input.value = ''
      focusNext = false
      answer(current, null, raw)
    })
    input.addEventListener('input', updateSend)

    // the drafted email: subject and body from the answers, the visitor's own words quoted as written
    const draft = () => {
      const a = answers
      const making = a.making && a.making.v && a.making.v !== 'not sure yet' ? a.making.v : ''
      const subject = making ? `Project idea: ${making}` : 'Hello from your portfolio'
      const words = (r) => r && r.raw && r.raw.split(/\s+/).length > 3 && !(r.v && r.raw.toLowerCase().includes(r.v)) ? ` In my words: “${r.raw}”` : ''
      const lines = ['Hi Fahim,', '']
      if (a.making) {
        if (making) lines.push(`We're making ${making}.${words(a.making)}`)
        else if (a.making.raw && !NOT_SURE.test(a.making.raw)) lines.push(`What we're making, in my words: “${a.making.raw}”`)
        else lines.push(`We're not sure yet what it is.`)
      }
      if (a.platform) lines.push(a.platform.v ? `It's for ${a.platform.v}.` : `Platforms, in my words: “${a.platform.raw}”`)
      if (a.tools) lines.push(a.tools.v ? `It lives in ${a.tools.v}.` : `Where it lives, in my words: “${a.tools.raw}”`)
      if (a.stage) lines.push(a.stage.v ? `Right now it's ${a.stage.v}.${words(a.stage)}` : `Where it is now, in my words: “${a.stage.raw}”`)
      if (a.link && a.link.v) lines.push(a.link.isUrl ? `Here it is: ${a.link.v}` : `About the site: “${a.link.v}”`)
      if (a.draftLink && a.draftLink.v) lines.push(a.draftLink.isUrl ? `The draft: ${a.draftLink.v}` : `About the draft: “${a.draftLink.v}”`)
      else if (a.draftLink && a.draftLink.chip === 'I’ll attach it') lines.push(`I've attached the draft.`)
      if (a.idea && a.idea.v) lines.push(`The idea in one line: “${a.idea.v}”`)
      if (a.help) {
        if (!a.help.v) lines.push(`What would help, in my words: “${a.help.raw}”`)
        else lines.push((a.help.v === 'a second opinion' ? `I'd like a second opinion.` : `I'd like help with ${a.help.v}.`) + words(a.help))
      }
      if (a.stack) lines.push(a.stack.v ? `Stack: ${a.stack.v}.` : a.stack.raw ? `Stack, in my words: “${a.stack.raw}”` : `Stack: whatever fits best.`)
      if (a.when) lines.push(a.when.v ? `I'd like to start ${a.when.v}.` : a.when.raw ? `Timing, in my words: “${a.when.raw}”` : `No rush, I'm exploring.`)
      if (lines.length > 2) lines.push('')
      if (a.more && a.more.v) lines.push(a.more.v, '')
      else lines.push('A little more about it:', '', '')
      return { subject, body: lines.join('\n') }
    }

    const grow = (ta) => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px' }

    const finish = () => {
      if (done) return
      done = true
      current = null
      clearTimers()
      thread.querySelectorAll('.-typing').forEach((n) => n.remove())
      // the composer is about to hide; if it had focus, keep keyboard users in the conversation
      if (document.activeElement === input || document.activeElement === send) { focusNext = true; panel.focus({ preventScroll: true }) }
      setChips([])
      input.value = ''
      updateSend()
      skip.hidden = true
      panel.classList.add('is-done')
      const had = Object.keys(answers).length
      const lines = had ? [answers.more && answers.more.v ? 'I drafted the email for you.' : 'Got it. I drafted the email for you.', 'Change anything you like, then send it.'] : ['Of course. Here it is, ready to edit.']
      say(lines, () => {
        const { subject, body } = draft()
        const card = document.createElement('div')
        card.className = 'ct-row -me -cont -card'
        card.innerHTML = `
          <div class="ct-mail">
            <p class="ct-mail-l t-mono"><span>To</span><span>${esc(email)}</span></p>
            <label class="ct-mail-l t-mono"><span>Subject</span><input class="ct-mail-subj" type="text" maxlength="120" value="${esc(subject)}" /></label>
            <label class="ct-sr" for="ct-mail-body">Email body</label>
            <textarea class="ct-mail-body" id="ct-mail-body" rows="5" maxlength="1500" spellcheck="true">${esc(body.replace(/\n+$/, '\n'))}</textarea>
            <p class="ct-mail-hint t-mono">Editable · nothing is sent until your mail app opens</p>
            <div class="ct-mail-act">
              <a class="ct-btn sq-btn -sm t-mono" href="#"><span class="sq -in" aria-hidden="true"><i></i></span><span class="sq-label">Open in mail</span><span class="sq -out" aria-hidden="true"><i></i></span></a>
              <button class="ct-btn sq-btn -sm t-mono js-copy" type="button"><span class="sq -in" aria-hidden="true"><i></i></span><span class="sq-label">Copy address</span><span class="sq -out" aria-hidden="true"><i></i></span></button>
            </div>
            <p class="ct-status t-mono" aria-live="polite"></p>
          </div>`
        lastFrom = 'me'
        reveal(card, 'me')
        const subj = card.querySelector('.ct-mail-subj'), ta = card.querySelector('.ct-mail-body'), link = card.querySelector('a')
        const sync = () => {
          link.href = `mailto:${email}?subject=${encodeURIComponent(subj.value.trim() || 'Hello from your portfolio')}&body=${encodeURIComponent(ta.value.slice(0, 1500))}`
        }
        sync(); grow(ta)
        subj.addEventListener('input', sync)
        ta.addEventListener('input', () => { sync(); grow(ta) })
        const copyBtn = card.querySelector('.js-copy'), status = card.querySelector('.ct-status'), label = copyBtn.querySelector('.sq-label')
        let t
        copyBtn.addEventListener('click', () => {
          copyText(email).then(() => {
            label.textContent = 'Copied'; copyBtn.classList.add('is-done'); status.textContent = `${email} is on your clipboard`
            clearTimeout(t); t = setTimeout(() => { label.textContent = 'Copy address'; copyBtn.classList.remove('is-done'); status.textContent = '' }, 2400)
          }, () => { status.textContent = `Couldn't copy. The address is ${email}` })
        })
        setChips([{ t: 'Start over', ghost: true, onPick: () => { focusNext = true; restart() } }])
        if (focusNext) later(() => link.focus({ preventScroll: true }), 120) // after the reveal makes it visible
        later(scrollDown, 120)
      })
    }

    const restart = () => {
      clearTimers()
      Object.keys(answers).forEach((k) => delete answers[k])
      done = false; lastFrom = ''; current = null
      thread.innerHTML = ''
      input.value = ''
      skip.hidden = false
      panel.classList.remove('is-done')
      ask('what')
    }

    skip.addEventListener('click', () => { focusNext = true; finish() })

    // phones: when the on-screen keyboard opens, lift the panel above it
    const vv = window.visualViewport
    if (vv && touch) {
      const lift = () => {
        const kb = document.activeElement && stage.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName)
          ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0
        stage.style.setProperty('--ct-kb', kb + 'px')
      }
      vv.addEventListener('resize', lift)
      stage.addEventListener('focusin', () => setTimeout(lift, 300))
      stage.addEventListener('focusout', () => setTimeout(lift, 100))
    }

    // the conversation starts when the section comes into view
    let started = false
    const start = () => { if (started) return; started = true; ask('what') }
    if (!reduced) gsap.set(stage.querySelectorAll('.ct-side > *, .ct-panel'), { autoAlpha: 0, y: 30 })
    ScrollTrigger.create({
      trigger: section, start: 'top 45%', end: 'bottom top', once: true,
      onEnter: () => {
        if (!reduced) gsap.to(stage.querySelectorAll('.ct-side > *, .ct-panel'), { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08 })
        later(start, 450)
      },
    })
  }

  window.CONTACT_CONCEPTS = Object.assign(window.CONTACT_CONCEPTS || {}, { 'chat-type': { mount } })
})()
