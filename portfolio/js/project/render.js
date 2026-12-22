/* =========================================================
   PROJECT PAGES: one template, ten layouts (case/project.html?p=<slug>&v=<1-10>)
   Content: js/project/data.js. Look: css/project/base.css + css/project/v<N>.css.
   Each version below builds its own structure (not just a reskin): where the
   navigation lives, how the hero opens, how the media is laid out.
   Speed: no GSAP, no smooth-scroll library, no home-page scripts. Videos carry a
   poster, preload nothing, and play only while on screen.
   ========================================================= */
;(() => {
  const q = new URLSearchParams(location.search)
  const P = window.PROJECTS[q.get('p')] || window.PROJECTS['xcloud-host']
  const V = Math.min(18, Math.max(1, parseInt(q.get('v'), 10) || 18)) // 18 is the page; other numbers are the drafts
  const root = document.getElementById('project')
  const S = P.sections

  /* ---------- pieces every version shares ---------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const ar = (m) => `--ar:${m.w}/${m.h}`
  const media = (m, cls = '') => m.v
    ? `<figure class="m ${cls}${m.h > m.w ? ' -tall' : ''}" style="${ar(m)}"><video src="${m.v}" poster="${m.poster}" muted loop playsinline preload="none" aria-label="${esc(m.alt)}"></video></figure>`
    : `<figure class="m ${cls}${m.h > m.w ? ' -tall' : ''}" style="${ar(m)}"><img src="${m.img}" alt="${esc(m.alt)}" loading="lazy" decoding="async" width="${m.w}" height="${m.h}"></figure>`
  const all = S.flatMap((s) => s.media)
  const paras = (s) => s.body.map((b) => `<p>${esc(b)}</p>`).join('')
  const pills = (f) => f.v.map((x) => `<span class="pill">${esc(x)}</span>`).join('')
  const factsPills = () => `<div class="facts-pills">${P.facts.map((f) => `<div><p class="fk">${f.k}</p><div class="fv">${pills(f)}</div></div>`).join('')}</div>`
  const factsRow = (n = 4) => `<dl class="facts-row">${P.facts.slice(0, n).map((f) => `<div><dt>${f.k}</dt><dd>${esc(f.v.join(', '))}</dd></div>`).join('')}<div><dt>Live</dt><dd><a href="${P.live.href}" target="_blank" rel="noopener">${P.live.label} ↗</a></dd></div></dl>`
  const navList = (cls = '', num = false) => `<nav class="toc ${cls}" aria-label="Sections">${S.map((s, i) => `<a href="#${s.id}" data-to="${s.id}">${num ? `<i>${String(i + 1).padStart(2, '0')}</i>` : ''}<span>${esc(s.nav)}</span></a>`).join('')}</nav>`
  // the site's square-arrow button (site.css .sq-btn)
  const btn = (label, href, cls = '', ext = false) => `<a class="sq-btn ${cls}" href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}><span class="sq -in" aria-hidden="true"><i></i></span><span class="sq-label t-mono">${esc(label)}</span><span class="sq -out" aria-hidden="true"><i></i></span></a>`
  const live = () => P.live ? btn(`Visit ${P.live.label}`, P.live.href, '-sm live', true) : ''
  const mark = () => `<span class="mark" aria-hidden="true">${P.mark}</span>`
  // back to the work section, keeping the home page's own query (?hero=orbit etc.) when we came from it
  const home = (() => {
    try { const r = new URL(document.referrer); if (r.origin === location.origin && !r.pathname.includes('/case/')) return r.pathname + r.search + '#work/' + P.slug } catch (e) {}
    return '../#work/' + P.slug
  })()
  // the way back is the site's own nav (logo pill + button), so layouts carry no back link of their own
  const back = () => ''
  const siteNav = () => `<nav class="site-nav" aria-label="Site"><a class="nav-pill nav-logo" href="${home.split('#')[0]}"><img class="nav-mark" src="../assets/logo.svg" alt="" width="25" height="25">Fahim Anando</a>${btn('All work', home, '-sm -back')}</nav>`
  const next = () => `<a class="next" href="../#case/${P.next.slug}"><span class="next-k">Next project</span><span class="next-n">${esc(P.next.name)}</span><span class="next-t">${esc(P.next.kind)}</span></a>`
  const rail = () => '<span class="rail" aria-hidden="true"></span>'
  const pad = (i) => String(i).padStart(2, '0')


  /* ---------- the other projects (v14–18) ---------- */
  const W = window.WORK || []
  const wi = Math.max(0, W.findIndex((w) => w.slug === P.slug))
  const wHref = (w) => w.slug === P.slug ? '#top' : window.PROJECTS[w.slug] ? `project.html?p=${w.slug}${q.has('v') ? `&v=${V}` : ''}` : `../#case/${w.slug}`
  const others = W.filter((w) => w.slug !== P.slug)
  const prevW = W[(wi - 1 + W.length) % W.length], nextW = W[(wi + 1) % W.length]
  const wImg = (w, k = '-wide') => `../assets/work/${w.slug}${k}.webp`
  const card = (w) => `<a class="wcard" href="${wHref(w)}"><span class="wimg"><img src="${wImg(w)}" alt="" loading="lazy" width="1920" height="1080"></span><span class="wmeta"><span class="wn">${esc(w.title)}</span><span class="wt">/ ${esc(w.tag)}</span><span class="wb">${esc(w.by)}</span></span></a>`
  // the facts, first: role, services, stack, type, live (as on the current site's case pages)
  const factsTop = (cls = '') => `<dl class="facts-top ${cls}">${P.facts.map((f) => `<div><dt>${f.k}</dt><dd>${esc(f.v.join(', '))}</dd></div>`).join('')}${P.live ? `<div><dt>Live</dt><dd><a href="${P.live.href}" target="_blank" rel="noopener">${P.live.label} ↗</a></dd></div>` : ''}</dl>`
  const tagLine = () => `<p class="tagl"><span>${esc(P.kind)}</span><i></i><span>${P.facts[0].v.join(' + ')}</span></p>`
  const capSec = (s) => `<section id="${s.id}" data-sec>${s.media.map((m) => media(m, '-panel')).join('')}<div class="cap2"><h3 class="cap2-h">${esc(s.lead.replace(/\.$/, ''))}</h3>${s.body[0] ? `<p class="cap2-s">${esc(s.body[0])}</p>` : ''}</div></section>`
  const headSec = (s) => `<section id="${s.id}" data-sec><h2>${esc(s.lead)}</h2>${paras(s)}${s.media.map((m) => media(m, '-panel')).join('')}</section>`
  const chapters = () => `<nav class="toc" aria-label="Sections">${S.map((s) => `<a href="#${s.id}" data-to="${s.id}">${esc(s.nav)}</a>`).join('')}</nav>`
  const workList = (cls = '') => `<nav class="wlist ${cls}" aria-label="Other projects">${W.map((w) => `<a href="${wHref(w)}"${w.slug === P.slug ? ' aria-current="page"' : ''}>${esc(w.title)}</a>`).join('')}</nav>`

  /* ---------- the layouts ---------- */
  const L = {
    // 1 · SHEET (claire.io/work/chronicle): a card over the page, a fixed column with the
    // project's name, its sections and the live link; one narrow column of media, a bold lead
    // and short paragraphs under each; the facts as pills at the very end
    1: () => `
      <a class="close" href="${home}" aria-label="Close and go back to work">×</a>
      <article class="sheet">
        <aside class="side">
          <header>${mark()}<p class="t">${esc(P.name)}</p><p class="s">${esc(P.kind)}</p></header>
          ${navList()}
          ${live()}
        </aside>
        <main class="col">
          ${S.map((s) => `<section id="${s.id}" data-sec>${s.media.map((m) => media(m, '-panel')).join('')}<p class="lead t-h4">${esc(s.lead)}</p>${paras(s)}</section>`).join('')}
          <section class="end">${factsPills()}</section>
        </main>
      </article>`,

    // 2 · INDEX (minwookshin.com): almost no chrome. A fixed list of chapter names at the
    // left, a small title, and each picture with one sentence under it
    2: () => `
      <aside class="rail">${back('Back')}${navList()}</aside>
      <main class="col">
        <header class="head"><h1>${esc(P.name)}</h1><p class="s">${esc(P.kind)}</p><p class="h">${esc(P.headline)}</p></header>
        ${S.map((s) => `<section id="${s.id}" data-sec>${s.media.map((m) => media(m, '-panel')).join('')}<p class="cap"><b>${esc(s.lead)}.</b> ${esc(s.body[0])}</p></section>`).join('')}
        ${factsRow()}
      </main>`,

    // 3 · HEADLINE + FACTS (kaplin.design, mjongbloet.com): a big outcome sentence, the intro,
    // a facts row, then a wide hero; chapters with the heading in a narrow column beside the text
    3: () => `
      <header class="hero">
        <p class="who">${mark()} ${esc(P.name)}</p>
        <h1>${esc(P.headline)}</h1>
        <p class="intro">${esc(P.summary)}</p>
        ${factsRow(3)}
      </header>
      <div class="wide">${media(S[0].media[0], '-wide')}</div>
      ${S.slice(1).map((s) => `<section id="${s.id}" data-sec class="ch"><div class="txt"><h2>${esc(s.lead)}</h2><div>${paras(s)}</div></div><div class="ms ${s.media.length > 1 ? '-two' : ''}">${s.media.map((m) => media(m)).join('')}</div></section>`).join('')}
      ${next()}`,

    // 4 · FULL BLEED (bogdan.vision): the hero video fills the screen with the title laid over
    // it, a facts bar under it, then a mosaic of full, two-thirds and half-width tiles
    4: () => `
      <header class="bleed">${media(S[0].media[0], '-cover')}<div class="over">${back()}<h1>${esc(P.headline)}</h1></div></header>
      ${factsRow(3)}
      <main class="mosaic">
        ${S.map((s, i) => `<section id="${s.id}" data-sec class="row r${i % 3}"><div class="lbl"><h2>${esc(s.lead)}</h2>${paras(s)}</div>${(i === 0 ? s.media.slice(1) : s.media).map((m) => media(m)).join('')}</section>`).join('')}
      </main>
      ${next()}`,

    // 5 · NUMBERED CONTENTS (ningzh.design): mono labels, a TL;DR beside the hero video, a
    // numbered contents list stuck to the right while the chapters scroll
    5: () => `
      <header class="top"><span>${esc(P.name)}</span><span>${esc(P.kind)}</span></header>
      <header class="hero"><p class="kick">${esc(P.kind)} · ${P.facts[2].v.slice(0, 2).join(' · ')}</p><h1>${esc(P.name)}</h1><p class="h">${esc(P.headline)}</p></header>
      <div class="tldr"><div class="lab"><p class="kick">TL;DR</p>${P.tldr.map((t) => `<p class="kick">${t.k}</p><p>${esc(t.v)}</p>`).join('')}</div>${media(S[0].media[0])}</div>
      <div class="body">
        <main>${S.slice(1).map((s, i) => `<section id="${s.id}" data-sec><p class="kick">${String(i + 2).padStart(2, '0')} · ${esc(s.nav)}</p><h2>${esc(s.lead)}</h2>${paras(s)}${s.media.map((m) => media(m)).join('')}</section>`).join('')}${next()}</main>
        <aside>${navList('', true)}</aside>
      </div>`,

    // 6 · DARK + TICKS (deeepatel.com): near-black, one narrow column, the hero video in a dark
    // panel, a facts row, a tl;dr, and a tick-mark scrubber pinned at the left edge
    6: () => `
      <nav class="ticks" aria-label="Sections">${S.map((s) => `<a href="#${s.id}" data-to="${s.id}" title="${esc(s.nav)}"><i></i><span>${esc(s.nav)}</span></a>`).join('')}</nav>
      <main class="col">
        ${back('Back')}
        <h1>${esc(P.name)}</h1><p class="s">${esc(P.summary)}</p>
        <section id="${S[0].id}" data-sec>${media(S[0].media[0], '-panel')}</section>
        ${factsRow(3)}
        <div class="tl"><h2>tl;dr</h2><p>${esc(P.headline)} ${esc(S[0].body[1])}</p></div>
        ${S.slice(1).map((s) => `<section id="${s.id}" data-sec><h2>${esc(s.lead)}</h2>${paras(s)}${s.media.map((m) => media(m, '-panel')).join('')}</section>`).join('')}
        ${next()}
      </main>`,

    // 7 · OUTCOME FIRST (meetluc.com): the headline is the result, then the challenge in one
    // line, a "What I did" row, and chapters with their label stuck to the left
    7: () => `
      <header class="hero">
        <p class="who">${mark()} <b>${esc(P.name)}</b> <span>${esc(P.summary)}</span></p>
        <h1>${esc(P.headline)}</h1>
        <p class="kick">Challenge</p><p class="ch">${esc(P.tldr[0].v)}</p>
        <p class="kick">What I did</p>
        <ul class="did">${P.facts[1].v.map((d, i) => `<li><svg viewBox="0 0 24 24" aria-hidden="true">${['<rect x="4" y="5" width="16" height="12" rx="2"/><path d="M8 20h8"/>', '<circle cx="12" cy="9" r="3.5"/><path d="M5 20c1.5-3.5 4-5 7-5s5.5 1.5 7 5"/>', '<path d="M5 12h10M11 7l5 5-5 5"/><path d="M19 5v14"/>', '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>'][i % 4]}</svg>${esc(d)}</li>`).join('')}</ul>
      </header>
      <div class="big">${media(S[0].media[0])}</div>
      ${S.slice(1).map((s) => `<section id="${s.id}" data-sec class="ch2"><p class="stick kick">${esc(s.nav)}</p><div><h2>${esc(s.lead)}</h2>${paras(s)}${s.media.map((m) => media(m)).join('')}</div></section>`).join('')}
      <section class="res"><p class="kick">Results</p><p class="big-t">${esc(P.tldr[2].v)}</p>${factsRow(3)}</section>
      ${next()}`,

    // 8 · STICKY SPLIT (jedashford.com): the media is pinned on one side and changes with the
    // step you are reading on the other; numbered steps
    8: () => `
      <header class="hero"><p class="kick">${esc(P.kind)} / project story</p><h1>${esc(P.headline)}</h1><p class="s">${esc(P.summary)}</p></header>
      <div class="split">
        <div class="pin"><div class="stage">${S.map((s, i) => `<div class="slot${i ? '' : ' is-on'}" data-slot="${s.id}">${media(s.media[0])}</div>`).join('')}</div></div>
        <ol class="steps">${S.map((s, i) => `<li id="${s.id}" data-sec><p class="n">${String(i + 1).padStart(2, '0')} / ${esc(s.nav)}</p><h2>${esc(s.lead)}</h2>${paras(s)}<div class="inline">${media(s.media[0])}</div></li>`).join('')}</ol>
      </div>
      ${factsRow(3)}
      ${next()}`,

    // 9 · EDITORIAL (hahaijia.com): a big title with the meta set to its right, a wide hero,
    // the challenge / approach / outcome in three columns, then strips of pictures
    9: () => `
      <header class="hero"><div><h1>${esc(P.name)}</h1><p class="s">${esc(P.headline)}</p></div><dl class="meta">${P.facts.slice(0, 3).map((f) => `<div><dt>${f.k}</dt><dd>${esc(f.v.join(' · '))}</dd></div>`).join('')}</dl></header>
      <div class="wide">${media(S[0].media[0])}</div>
      <div class="three">${P.tldr.map((t, i) => `<div><h2>The ${['challenge', 'approach', 'outcome'][i]}</h2><p>${esc(t.v)}</p></div>`).join('')}</div>
      ${S.slice(1).map((s) => `<section id="${s.id}" data-sec><h2 class="caps">${esc(s.lead)}</h2>${paras(s)}<div class="strip n${s.media.length}">${s.media.map((m) => media(m)).join('')}</div></section>`).join('')}
      ${next()}`,

    // 10 · PRESENTATION (suryajayanata.web.id): a split header (title left, summary right),
    // then the work as numbered slides; click any slide to see it full screen
    10: () => `
      <header class="top t-mono"><span>Home / Work / ${esc(P.name)}</span><span>${all.length} slides</span></header>
      <header class="hero"><div><p class="kick">${esc(P.kind)} · ${all.length} slides</p><h1>${esc(P.name)}</h1></div><div>${S[0].body.map((b) => `<p>${esc(b)}</p>`).join('')}</div></header>
      <p class="kick bar"><span>Presentation</span><span>Click any slide to zoom</span></p>
      <main class="slides">${S.map((s) => s.media.map((m, j) => `<section ${j ? '' : `id="${s.id}" data-sec`} class="slide"><button class="zoom" type="button" aria-label="Zoom: ${esc(s.lead)}">${media(m)}</button><p class="cap"><span>${esc(s.lead)}</span><span>${String(all.indexOf(m) + 1).padStart(2, '0')} / ${String(all.length).padStart(2, '0')}</span></p></section>`).join('')).join('')}</main>
      ${factsRow(3)}
      ${next()}
      <div class="lb" hidden><button class="lb-x" type="button" aria-label="Close">×</button><div class="lb-in"></div></div>`,
    // 11 · LAMP (inspora.design/posts/lamp-follows-cursor): the page sits in low light; a small
    // lamp slides along the rail under whichever heading you are near, following the cursor
    // (or the scroll on touch), and lights that part of the page. Each band is a different kind
    // of section: hero, full-bleed video, phone + text, three columns, wide, offset, pair, outcome
    11: () => `
      <div class="dim" aria-hidden="true"></div>
      <div class="lamp" aria-hidden="true"><i></i></div>
      <header class="hero band"><p class="kick">${esc(P.kind)} · ${P.facts[0].v.join(' + ')}</p><h1 class="t-h1">${esc(P.headline)}</h1>${rail()}<p class="intro">${esc(P.summary)}</p>${factsRow(3)}</header>
      <section id="${S[0].id}" data-sec class="band full">${media(S[0].media[0])}<div class="cap2"><h2 class="t-h4">${esc(S[0].lead)}</h2>${rail()}${paras(S[0])}</div></section>
      <section id="${S[1].id}" data-sec class="band phone"><div class="ph">${media(S[1].media[0])}</div><div class="tx"><p class="kick">${pad(2)} · ${esc(S[1].nav)}</p><h2 class="t-h2">${esc(S[1].lead)}</h2>${rail()}${paras(S[1])}</div></section>
      <section class="band trio">${P.tldr.map((t) => `<div><p class="kick">${t.k}</p><p class="t-h4">${esc(t.v)}</p>${rail()}</div>`).join('')}</section>
      <section id="${S[2].id}" data-sec class="band wide"><div class="tx"><p class="kick">${pad(3)} · ${esc(S[2].nav)}</p><h2 class="t-h2">${esc(S[2].lead)}</h2>${rail()}</div>${S[2].media.map((m) => media(m)).join('')}<div class="cols">${paras(S[2])}</div></section>
      <section id="${S[3].id}" data-sec class="band offset"><div class="tx"><p class="kick">${pad(4)} · ${esc(S[3].nav)}</p><h2 class="t-h2">${esc(S[3].lead)}</h2>${rail()}${paras(S[3])}</div>${media(S[3].media[0])}</section>
      <section id="${S[4].id}" data-sec class="band pair"><div class="tx"><p class="kick">${pad(5)} · ${esc(S[4].nav)}</p><h2 class="t-h2">${esc(S[4].lead)}</h2>${rail()}${paras(S[4])}</div><div class="two">${S[4].media.map((m) => media(m)).join('')}</div></section>
      <section id="${S[5].id}" data-sec class="band out"><p class="kick">${pad(6)} · ${esc(S[5].nav)}</p><h2 class="t-h1">${esc(S[5].lead)}</h2>${rail()}${paras(S[5])}<div class="two">${S[5].media.map((m) => media(m)).join('')}</div>${factsPills()}</section>
      <div class="band">${next()}${rail()}</div>`,

    // 12 · CHAPTERS (designme.agency/projects/datawizz): an overview with the headline, fact
    // cards and service tags; then numbered chapters whose label sticks at the left above a drawn
    // rule, each followed by its media at full width; tick marks at the edge; a bar at the bottom
    12: () => `
      <nav class="ticks" aria-label="Sections">${S.map((s) => `<a href="#${s.id}" data-to="${s.id}" title="${esc(s.nav)}"><i></i><span>${esc(s.nav)}</span></a>`).join('')}</nav>
      <header class="ov">
        <p class="kick">Overview</p>
        <h1 class="t-h1">${esc(P.headline)}</h1>
        <p class="intro">${esc(P.summary)}</p>
        <div class="cards">
          <div class="facts">${P.facts.filter((f) => f.k !== 'Services').map((f) => `<div class="card"><p class="t-h4">${esc(f.v.slice(0, 3).join(' + '))}</p><p class="kick">${f.k}</p></div>`).join('')}</div>
          <div class="card -say"><p class="kick">In one line</p><p class="t-h4">${esc(P.tldr[1].v)}</p><p class="by">${esc(P.tldr[2].v)}</p></div>
        </div>
        <ul class="tags">${P.facts[1].v.map((v) => `<li>${esc(v)}</li>`).join('')}</ul>
      </header>
      ${S.map((s, i) => `
      <section id="${s.id}" data-sec class="chap">
        <div class="idx"><p class="line"><span class="num">${pad(i + 1)}</span><span class="t-h4">${esc(s.nav)}</span></p><span class="rule"></span></div>
        <div class="body"><p class="lead t-h4">${esc(s.lead)}</p>${paras(s)}${i === 0 ? `<dl class="points">${P.tldr.map((t, j) => `<div><span class="num">${pad(j + 1)}</span><dt>${t.k}</dt><dd>${esc(t.v)}</dd></div>`).join('')}</dl>` : ''}</div>
      </section>
      <div class="media ${s.media.length > 1 ? '-two' : ''}">${s.media.map((m) => media(m)).join('')}</div>`).join('')}
      <section class="more"><p class="kick">Keep reading</p>${next()}</section>
      <div class="dock"><p><span class="kick">Client</span><i></i>${esc(P.name)}</p><div class="dock-b">${live()}${btn('Say hello', 'mailto:fahim.anando@gmail.com', '-sm -line')}</div><p><span class="kick">Type</span><i></i>${esc(P.kind)}</p></div>`,

    // 13 · SIMPLE (acedesign.io/work/twin): one narrow column with the icon, name and a paragraph,
    // then every picture stacked wide with nothing between them, then more work and a sign-off
    13: () => `
      <header class="intro">${mark()}<h1>${esc(P.name)}</h1><p>${esc(P.summary)} ${esc(P.headline)}</p>${live()}</header>
      <main class="stack">${S.map((s, i) => `<section id="${s.id}" data-sec>${s.media.map((m) => media(m)).join('')}</section>`).join('')}</main>
      <section class="more"><h2>More work</h2><a class="card" href="../#case/${P.next.slug}"><img src="${P.next.image}" alt="" loading="lazy"><span class="nm">${esc(P.next.name)}</span><span class="kd">${esc(P.next.kind)}</span></a></section>
      <footer class="sign"><p>Bring the messy idea. I’ll bring a live link.</p>${btn('Say hello', 'mailto:fahim.anando@gmail.com', '-sm')}</footer>`,

    // 14 · INDEX A, after the current site's case page: tag, title, summary, button and the
    // facts all come first; sections read heading, paragraph, pictures; a 2×2 "More work" at the end
    14: () => `
      <aside class="rail">${chapters()}</aside>
      <main class="col" id="top">
        <header class="head">${tagLine()}<h1>${esc(P.name)}</h1><p class="lede">${esc(P.headline)}</p><p class="sum">${esc(P.summary)}</p>${live()}${factsTop('-two')}</header>
        ${S.map(headSec).join('')}
      </main>
      <section class="more"><p class="kick">More work</p><h2>Projects I’m proud of</h2><div class="grid">${others.map(card).join('')}</div></section>`,

    // 15 · INDEX B: the facts as one row under the title; the rail keeps the chapters on top
    // and every other project under them, so another page is always one click away
    15: () => `
      <aside class="rail">${chapters()}<p class="kick">Work</p>${workList()}</aside>
      <main class="col" id="top">
        <header class="head">${tagLine()}<h1>${esc(P.name)}</h1><p class="lede">${esc(P.headline)}</p>${factsTop('-row')}</header>
        ${S.map(capSec).join('')}
        <nav class="pager" aria-label="Projects"><a href="${wHref(prevW)}"><span class="kick">Previous</span><span class="pn">${esc(prevW.title)}</span></a><a href="${wHref(nextW)}"><span class="kick">Next</span><span class="pn">${esc(nextW.title)}</span></a></nav>
      </main>`,

    // 16 · INDEX C: the facts live in a card in the fixed rail beside the chapters, so they stay
    // in view the whole way down; a small pager at the bottom moves between projects
    16: () => `
      <aside class="rail"><div class="fcard">${tagLine()}<p class="nm">${esc(P.name)}</p>${factsTop('-stack')}</div>${chapters()}</aside>
      <main class="col" id="top">
        <header class="head"><h1>${esc(P.headline)}</h1><p class="sum">${esc(P.summary)}</p>${factsTop('-row -inline')}</header>
        ${S.map(capSec).join('')}
      </main>
      <nav class="dockpager" aria-label="Projects"><a href="${wHref(prevW)}" aria-label="Previous project: ${esc(prevW.title)}">←</a><span><b>${wi + 1}</b> / ${W.length} · ${esc(P.name)}</span><a href="${wHref(nextW)}" aria-label="Next project: ${esc(nextW.title)}">→</a></nav>`,

    // 17 · INDEX D: every project as a strip of tabs at the top (this one lit); a split header
    // with the summary on the left and the facts on the right; an index of the other work at the end
    17: () => `
      <nav class="strip" aria-label="Projects">${W.map((w) => `<a href="${wHref(w)}"${w.slug === P.slug ? ' aria-current="page"' : ''}><img src="${wImg(w, '')}" alt="" loading="lazy" width="1199" height="1500"><span>${esc(w.title)}</span></a>`).join('')}</nav>
      <aside class="rail">${chapters()}</aside>
      <main class="col" id="top">
        <header class="head"><div>${tagLine()}<h1>${esc(P.name)}</h1><p class="lede">${esc(P.headline)}</p>${live()}</div>${factsTop('-stack')}</header>
        ${S.map(capSec).join('')}
        <section class="windex"><p class="kick">More work</p>${others.map((w) => `<a href="${wHref(w)}"><span class="wn">${esc(w.title)}</span><span class="wt">${esc(w.tag)}</span><span class="wb">${esc(w.by)}</span><span class="ar" aria-hidden="true">→</span><img src="${wImg(w)}" alt="" loading="lazy"></a>`).join('')}</section>
      </main>`,

    // 18 · INDEX E: the facts as a table of rows; an "All work" button opens a panel with every
    // project; the page ends on the next project, large, with its picture
    18: () => `
      <button class="allw" type="button" aria-expanded="false">Projects <b>${W.length}</b></button>
      <div class="panel" hidden><div class="panel-in"><p class="kick">All work</p><div class="pgrid">${W.map((w) => `<a href="${wHref(w)}"${w.slug === P.slug ? ' aria-current="page"' : ''}><img src="${wImg(w)}" alt="" loading="lazy"><span class="wn">${esc(w.title)}</span><span class="wt">${esc(w.tag)}</span></a>`).join('')}</div></div></div>
      <aside class="rail">${chapters()}</aside>
      <main class="col" id="top">
        <header class="head">${tagLine()}<h1>${esc(P.name)}</h1><p class="lede">${esc(P.headline)}</p>${factsTop('-table')}</header>
        ${S.map(capSec).join('')}
      </main>
      <section class="more3"><div class="more3-h"><div><p class="t-mono">More work</p><h2 class="t-h2">Work that went live</h2></div><div class="m3-nav"><span class="m3-count t-mono"></span><button class="sq-btn -sm m3-btn -back m3-prev" type="button" aria-label="Previous projects"><span class="sq -out" aria-hidden="true"><i></i></span></button><button class="sq-btn -sm m3-btn m3-next" type="button" aria-label="Next projects"><span class="sq -out" aria-hidden="true"><i></i></span></button></div></div><div class="row3" tabindex="0" aria-label="More projects, scroll sideways">${W.slice(wi + 1).concat(W.slice(0, wi)).map((w, k) => `<a class="w3" href="${wHref(w)}"><span class="w3-img"><img src="${wImg(w, '')}" alt="" loading="lazy" width="1199" height="1500"></span><span class="w3-meta t-mono"><span>${k ? '' : 'Next · '}${esc(w.tag)}</span><span>${pad(W.indexOf(w) + 1)} / ${pad(W.length)}</span></span><span class="w3-t">${esc(w.title)}</span><span class="w3-by">${esc(w.by)}</span></a>`).join('')}</div></section>`,
  }

  document.documentElement.dataset.v = V
  if ([6, 11].includes(V)) document.documentElement.classList.add('-dark')
  if (V === 1) document.documentElement.classList.add('-bare')
  root.innerHTML = L[V]()
  if (V !== 1) root.insertAdjacentHTML('beforebegin', siteNav())
  // the content is built after load, so a #section link has to be followed by hand
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) requestAnimationFrame(() => t.scrollIntoView({ behavior: 'instant' })) }
  document.title = `${P.name} · ${P.kind} · Fahim Anando`

  // which version is this: a small switcher to compare all ten (only for choosing a layout)
  const sw = document.createElement('nav')
  sw.className = 'vswitch'
  sw.setAttribute('aria-label', 'Layout versions')
  const names = ['Sheet', 'Index', 'Headline', 'Full bleed', 'Contents', 'Dark ticks', 'Outcome', 'Sticky split', 'Editorial', 'Slides', 'Lamp', 'Chapters', 'Simple', 'Index A', 'Index B', 'Index C', 'Index D', 'Index E']
  sw.innerHTML = `<span class="vs-k">${names[V - 1]}</span>` + names.map((n, i) => `<a href="?p=${P.slug}&v=${i + 1}" title="${n}" ${i + 1 === V ? 'aria-current="page"' : ''}>${i + 1}</a>`).join('')
  if (q.has('v')) document.body.appendChild(sw)

  /* ---------- behaviour every version shares ---------- */
  // videos: nothing loads until one is near the screen; it plays only while it is on screen
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target
    if (e.isIntersecting && !v.closest('[hidden]')) { const p = v.play(); if (p) p.catch(() => {}) } else v.pause()
  }), { threshold: 0.2 })
  document.querySelectorAll('#project video').forEach((v) => vio.observe(v))

  // reveal: figures and text fade up once, as they arrive
  const rio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' })
  document.querySelectorAll('#project .m, #project [data-sec] > p, #project [data-sec] > h2').forEach((el) => rio.observe(el))
  const cio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-seen'); cio.unobserve(e.target) } }), { rootMargin: '0px 0px -30% 0px' })
  document.querySelectorAll('.chap').forEach((el) => cio.observe(el))

  // the section under the middle of the screen lights up its link (and, in v8, its media)
  const links = [...document.querySelectorAll('[data-to]')]
  const slots = [...document.querySelectorAll('[data-slot]')]
  const setOn = (id) => {
    links.forEach((a) => a.classList.toggle('is-on', a.dataset.to === id))
    slots.forEach((s) => {
      const on = s.dataset.slot === id
      s.classList.toggle('is-on', on)
      const v = s.querySelector('video')
      if (v) { if (on) { const p = v.play(); if (p) p.catch(() => {}) } else v.pause() }
    })
  }
  const sio = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
  document.querySelectorAll('[data-sec]').forEach((s) => sio.observe(s))
  setOn(S[0].id)
  // pinned slots in v8 are always on screen: they play by step, not by the observer
  slots.forEach((s) => { const v = s.querySelector('video'); if (v) vio.unobserve(v) })

  // v10: any slide opens full screen
  const lb = document.querySelector('.lb')
  if (lb) {
    const box = lb.querySelector('.lb-in')
    const shut = () => { lb.hidden = true; box.innerHTML = ''; document.body.style.overflow = '' }
    document.querySelectorAll('.zoom').forEach((b) => b.addEventListener('click', () => {
      box.innerHTML = b.innerHTML
      const v = box.querySelector('video'); if (v) { v.preload = 'auto'; v.controls = true; v.play().catch(() => {}) }
      lb.hidden = false
      document.body.style.overflow = 'hidden'
    }))
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lb-x')) shut() })
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lb.hidden) shut() })
  }

  // v14 / v18: the fixed chapter rail steps aside once the closing "More work" section reaches it
  // "More work" slider (v18): arrows step one card, drag with the mouse, swipe/trackpad scroll natively (scroll-snap)
  const track = document.querySelector('.more3 .row3')
  if (track) {
    const prev = document.querySelector('.m3-prev'), nextB = document.querySelector('.m3-next'), count = document.querySelector('.m3-count')
    const cards = [...track.children]
    const stepW = () => cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth
    const sync = () => {
      const max = track.scrollWidth - track.clientWidth - 2
      prev.disabled = track.scrollLeft <= 2
      nextB.disabled = track.scrollLeft >= max
      const first = Math.round(track.scrollLeft / stepW()), shown = Math.max(1, Math.round(track.clientWidth / stepW()))
      count.textContent = `${pad(first + 1)}${shown > 1 ? '–' + pad(Math.min(cards.length, first + shown)) : ''} / ${pad(cards.length)}`
      document.querySelector('.m3-nav').hidden = max <= 0
    }
    prev.addEventListener('click', () => track.scrollBy({ left: -stepW(), behavior: 'smooth' }))
    nextB.addEventListener('click', () => track.scrollBy({ left: stepW(), behavior: 'smooth' }))
    track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true })
    addEventListener('resize', sync)
    sync()
    // mouse drag (touch already swipes); a drag doesn't count as a click on the card
    let down = null, moved = false
    track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = { x: e.clientX, s: track.scrollLeft }; moved = false; track.classList.add('-drag') })
    addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - down.x; if (Math.abs(dx) > 4) moved = true; track.scrollLeft = down.s - dx })
    addEventListener('pointerup', () => {
      if (!down) return
      down = null; track.classList.remove('-drag')
      const k = Math.round(track.scrollLeft / stepW()); track.scrollTo({ left: k * stepW(), behavior: 'smooth' })
    })
    track.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false } }, true)
    track.addEventListener('dragstart', (e) => e.preventDefault())
  }

  const railEl = document.querySelector('#project > .rail'), endEl = document.querySelector('#project > .more3, #project > .more')
  if (railEl && endEl) {
    let tick = 0
    const fit = () => { tick = 0; railEl.classList.toggle('-off', endEl.getBoundingClientRect().top < railEl.getBoundingClientRect().bottom + 32) }
    const ask = () => { if (!tick) tick = requestAnimationFrame(fit) }
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); fit()
  }

  // v18: the "All work" panel
  const allw = document.querySelector('.allw'), panel = document.querySelector('.panel')
  if (allw && panel) {
    const set = (open) => { panel.hidden = !open; allw.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : '' }
    allw.addEventListener('click', () => set(panel.hidden))
    panel.addEventListener('click', (e) => { if (e.target === panel) set(false) })
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) set(false) })
    // phones: the pill sits over the text, so past the first screen it shows only on the way back up, and once the end is in view
    const phone = matchMedia('(max-width: 480px)'), end = document.querySelector('.more3')
    let lastY = scrollY, tuckTick = 0
    const tuck = () => {
      tuckTick = 0
      const y = scrollY, up = y < lastY - 2, down = y > lastY + 2
      if (!phone.matches || !panel.hidden) allw.classList.remove('-tuck')
      else if (end && end.getBoundingClientRect().top < innerHeight) allw.classList.remove('-tuck')
      else if (y < innerHeight) allw.classList.add('-tuck') // the first screen keeps to the nav's own All work button
      else if (down) allw.classList.add('-tuck')
      else if (up) allw.classList.remove('-tuck')
      lastY = y
    }
    addEventListener('scroll', () => { if (!tuckTick) tuckTick = requestAnimationFrame(tuck) }, { passive: true })
    addEventListener('resize', tuck); tuck()
  }

  // v11: the lamp. It rides the rail nearest the pointer (or the middle of the screen on touch),
  // slides along it with the cursor, and moves the pool of light with it
  if (V === 11) {
    const de = document.documentElement
    const rails = [...document.querySelectorAll('.rail')]
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let mx = innerWidth / 2, my = innerHeight * 0.55, used = false
    let x = mx, y = my, raf = 0, on = null
    const target = () => {
      const ay = fine && used ? my : innerHeight * 0.55
      let best = null, bd = Infinity
      for (const r of rails) {
        const b = r.getBoundingClientRect()
        if (b.bottom < -40 || b.top > innerHeight + 40) continue
        const d = Math.abs(b.top - ay)
        if (d < bd) { bd = d; best = [r, b] }
      }
      if (!best) return null
      const [r, b] = best
      // on touch the lamp walks along the rail as the rail travels up the screen
      const t = fine && used ? (mx - b.left) / b.width : 1 - Math.min(1, Math.max(0, b.top / innerHeight))
      return { r, x: b.left + Math.min(1, Math.max(0, t)) * b.width, y: b.top }
    }
    const tick = () => {
      raf = 0
      const t = target()
      if (!t) return
      if (on !== t.r) { if (on) on.classList.remove('is-on'); t.r.classList.add('is-on'); on = t.r }
      const k = still ? 1 : 0.16
      x += (t.x - x) * k; y += (t.y - y) * k
      de.style.setProperty('--lx', x.toFixed(1) + 'px')
      de.style.setProperty('--ly', y.toFixed(1) + 'px')
      if (Math.abs(t.x - x) > 0.3 || Math.abs(t.y - y) > 0.3) raf = requestAnimationFrame(tick)
    }
    const go = () => { if (!raf) raf = requestAnimationFrame(tick) }
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mx = e.clientX; my = e.clientY; used = true; go() } }, { passive: true })
    addEventListener('scroll', go, { passive: true })
    addEventListener('resize', go)
    const t0 = target(); if (t0) { x = t0.x; y = t0.y } go()
  }
})()
