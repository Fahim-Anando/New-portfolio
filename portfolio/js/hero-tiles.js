// Alternative hero sets, switched on with ?hero=<name> (see the script at the top of index.html).
// Without the switch the hero shows the screenshots listed in assets.js.
// Drawn tiles are inline SVG, so they use the page's fonts and follow the light / dark ground
// through the --ht-* colours in site.css (the .ht rules list the fill and stroke classes used here).
window.HERO_TILES = (() => {
  const t = (w, h, inner) => ({ ratio: +(w / h).toFixed(3), html: `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><rect class="bg" width="${w}" height="${h}"/>${inner}</svg>` })
  const mono = (x, y, s, cls = 'mut', a = 'start') => `<text class="mono ${cls}" x="${x}" y="${y}" font-size="8" text-anchor="${a}">${s}</text>`
  const handle = (x, y) => `<rect class="hd" x="${x - 4}" y="${y - 4}" width="8" height="8"/>`

  /* ---------- tools: what the work looks like inside a design tool ---------- */
  const tools = [
    // type specimen
    t(300, 375,
      mono(24, 38, 'Display') + mono(276, 38, '01', 'mut', 'end') +
      `<text class="ink" x="20" y="236" font-size="196" font-weight="500" letter-spacing="-10">Aa</text>` +
      `<path class="ln" d="M24 280H276M24 312H276"/>` +
      mono(24, 300, 'Weight') + mono(276, 300, '500', 'ink', 'end') + mono(24, 332, 'Tracking') + mono(276, 332, '−2%', 'ink', 'end')),
    // colour tokens
    t(300, 200,
      [['ink', 'ink / 900', '#1A1915'], ['blue', 'blue / 500', '#0671FF'], ['lime', 'lime / 300', '#E3F794'], ['soft', 'sand / 100', '#F4F3F0']]
        .map(([c, n, hex], i) => `<rect class="${c}" x="${22 + i * 66}" y="24" width="58" height="108" rx="8"/>` + mono(22 + i * 66, 152, n, 'ink') + mono(22 + i * 66, 166, hex)).join('')),
    // pen tool: a curve with its anchors and handles
    t(300, 200,
      `<path class="st" stroke-width="2.5" d="M40 150C90 30 160 30 190 100S250 170 270 62"/>` +
      `<path class="sb" d="M160 30L220 170"/><circle class="blue" cx="160" cy="30" r="3.5"/><circle class="blue" cx="220" cy="170" r="3.5"/>` +
      handle(40, 150) + handle(190, 100) + handle(270, 62) + mono(24, 34, 'Pen · P')),
    // two cursors with name tags
    t(240, 240,
      `<path class="blue" d="M64 54v58l16-14 11 25 10-5-11-24h22z"/><rect class="blue" x="104" y="124" width="74" height="30" rx="15"/><text class="wt" x="141" y="144" font-size="13" font-weight="500" text-anchor="middle">Fahim</text>` +
      `<path class="lime st" stroke-width="1" d="M150 30v34l9-8 7 15 6-3-7-14h13z"/><rect class="lime" x="172" y="70" width="46" height="22" rx="11"/><text class="dk" x="195" y="85" font-size="10" font-weight="500" text-anchor="middle">You</text>`),
    // spacing redlines
    t(300, 200,
      `<rect class="soft" x="40" y="36" width="220" height="128" rx="12"/><rect class="bg" x="64" y="60" width="172" height="80" rx="6"/><rect class="ln" x="64" y="60" width="172" height="80" rx="6"/>` +
      `<path class="sr" d="M40 100H64M150 36V60M236 100H260"/>` +
      `<text class="red" x="52" y="94" font-size="9" text-anchor="middle">24</text><text class="red" x="160" y="52" font-size="9">24</text><text class="red" x="248" y="94" font-size="9" text-anchor="middle">24</text>` +
      `<rect class="ink" x="84" y="82" width="90" height="8" rx="4"/><rect class="mut" x="84" y="100" width="130" height="6" rx="3" opacity=".5"/><rect class="mut" x="84" y="114" width="70" height="6" rx="3" opacity=".5"/>`),
    // layers panel
    t(250, 300,
      mono(22, 36, 'Layers') + `<path class="ln" d="M0 50H250"/>` +
      [['# Hero', 0, 0], ['T Title', 1, 0], ['◆ Say hello', 1, 1], ['▢ Tiles', 1, 0], ['# Work', 0, 0], ['# Contact', 0, 0]]
        .map(([n, ind, sel], i) => (sel ? `<rect class="blue" x="10" y="${62 + i * 38}" width="230" height="32" rx="6"/>` : '') +
          `<text class="${sel ? 'wt' : ind ? 'ink' : 'ink'}" x="${24 + ind * 18}" y="${83 + i * 38}" font-size="14" ${ind ? '' : 'font-weight="500"'}>${n}</text>`).join('')),
    // layout grid
    t(240, 240,
      Array.from({ length: 6 }, (_, i) => `<rect class="blue" opacity=".14" x="${20 + i * 34.4}" y="0" width="28" height="240"/>`).join('') +
      `<rect class="ink" x="20" y="48" width="131" height="18" rx="3"/><rect class="mut" opacity=".55" x="20" y="78" width="200" height="8" rx="4"/><rect class="mut" opacity=".55" x="20" y="94" width="165" height="8" rx="4"/>` +
      `<rect class="soft" x="20" y="124" width="97" height="72" rx="6"/><rect class="soft" x="123" y="124" width="97" height="72" rx="6"/>` + mono(20, 224, '6 col · 24 gutter', 'blue')),
    // a selected component
    t(320, 200,
      `<rect class="soft" width="320" height="200"/><rect class="ink" x="90" y="72" width="140" height="56" rx="28"/><text class="pp" x="160" y="106" font-size="18" font-weight="500" text-anchor="middle">Say hello</text>` +
      `<rect class="sb" stroke-width="1.5" x="82" y="64" width="156" height="72"/>` + handle(82, 64) + handle(238, 64) + handle(82, 136) + handle(238, 136) +
      `<text class="blue" x="82" y="54" font-size="10" font-weight="500">◆ Button / Primary</text><rect class="blue" x="128" y="146" width="64" height="20" rx="4"/><text class="wt" x="160" y="160" font-size="10" text-anchor="middle">140 × 56</text>`),
    // corner radius
    t(240, 240,
      `<rect class="soft" x="56" y="56" width="260" height="260" rx="64"/><rect class="st" stroke-width="2" x="56" y="56" width="260" height="260" rx="64"/>` +
      `<path class="sb" stroke-dasharray="3 4" d="M120 56V120H56"/><circle class="hd" cx="92" cy="92" r="6"/>` +
      `<rect class="blue" x="104" y="104" width="76" height="24" rx="12"/><text class="wt" x="142" y="120" font-size="11" text-anchor="middle">Radius 24</text>`),
    // contrast check
    t(300, 214,
      `<rect class="k" width="130" height="214"/><text class="lime" x="65" y="132" font-size="64" font-weight="500" text-anchor="middle">Aa</text>` +
      mono(152, 40, 'Contrast') + `<text class="ink" x="150" y="118" font-size="44" font-weight="500" letter-spacing="-2">12.6</text><text class="mut" x="252" y="118" font-size="16">: 1</text>` +
      `<rect class="lime" x="152" y="146" width="50" height="24" rx="12"/><text class="dk" x="177" y="162" font-size="11" font-weight="600" text-anchor="middle">AAA</text><text class="mut" x="212" y="162" font-size="11">Pass</text>`),
  ]

  /* ---------- ui: small pieces of product interface ---------- */
  const toggle = (x, y, on) => `<rect class="${on ? 'blue' : 'tr'}" x="${x}" y="${y}" width="40" height="24" rx="12"/><circle class="wt" cx="${x + (on ? 28 : 12)}" cy="${y + 12}" r="9"/>`
  const ui = [
    // settings toggles
    t(250, 300,
      mono(22, 36, 'Settings') + `<path class="ln" d="M0 50H250M22 132H228M22 214H228"/>` +
      [['Auto-save', 'Every change is kept', 1], ['Email alerts', 'Only when a check fails', 0], ['Dark mode', 'Follows your system', 1]]
        .map(([a, b, on], i) => `<text class="ink" x="22" y="${88 + i * 82}" font-size="15" font-weight="500">${a}</text><text class="mut" x="22" y="${108 + i * 82}" font-size="10.5">${b}</text>` + toggle(188, 76 + i * 82, on)).join('')),
    // score gauge
    t(300, 200,
      Array.from({ length: 25 }, (_, i) => { const a = Math.PI * (1 - i / 24), on = i <= 20; return `<path class="${on ? 'sok' : 'ln'}" stroke-width="4" stroke-linecap="round" d="M${(96 + Math.cos(a) * 54).toFixed(1)} ${(128 - Math.sin(a) * 54).toFixed(1)}L${(96 + Math.cos(a) * 70).toFixed(1)} ${(128 - Math.sin(a) * 70).toFixed(1)}"/>` }).join('') +
      `<text class="ink" x="96" y="130" font-size="40" font-weight="500" text-anchor="middle" letter-spacing="-1">92</text>` + mono(96, 150, 'SEO score', 'mut', 'middle') +
      `<text class="ink" x="186" y="96" font-size="20" font-weight="500">Grade A</text><rect class="lime" x="186" y="110" width="62" height="22" rx="11"/><text class="dk" x="217" y="125" font-size="10.5" font-weight="600" text-anchor="middle">+17 pts</text>`),
    // command palette
    t(300, 200,
      `<circle class="st" stroke-width="1.6" cx="30" cy="30" r="6"/><path class="st" stroke-width="1.6" d="M35 35l5 5"/><text class="ink" x="50" y="35" font-size="15">Jacket</text><path class="sb" stroke-width="1.5" d="M97 22V40"/><path class="ln" d="M0 54H300"/>` +
      [['All', 1, 22, 34], ['Products', 0, 62, 62], ['Pages', 0, 130, 48], ['Commands', 0, 184, 70]].map(([n, on, x, w]) => `<rect class="${on ? 'ink' : 'soft'}" x="${x}" y="66" width="${w}" height="22" rx="6"/><text class="${on ? 'pp' : 'ink'}" x="${x + w / 2}" y="81" font-size="10" text-anchor="middle">${n}</text>`).join('') +
      `<rect class="soft" x="14" y="100" width="272" height="42" rx="8"/><rect class="ink" x="24" y="108" width="26" height="26" rx="6"/><text class="ink" x="60" y="126" font-size="13"><tspan class="hl">Jacket</tspan> for Men</text><circle class="sok" stroke-width="4" stroke-dasharray="52 18" cx="262" cy="121" r="11"/><text class="ink" x="262" y="124.500" font-size="8" font-weight="600" text-anchor="middle">75</text>` +
      `<circle class="blue" cx="37" cy="168" r="9"/><text class="ink" x="60" y="172" font-size="13">Ask the assistant</text><text class="mut" x="276" y="172" font-size="12" text-anchor="end">↵</text>`),
    // saved toast
    t(300, 110,
      `<rect class="ink" x="18" y="27" width="264" height="56" rx="28"/><circle class="lime" cx="50" cy="55" r="14"/><path class="sd" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M44 55l4.500 4.500 8-9"/>` +
      `<text class="pp" x="76" y="60" font-size="15" font-weight="500">Changes saved</text><text class="blue" x="258" y="60" font-size="13" text-anchor="end">Undo</text>`),
    // growth chart
    t(300, 200,
      mono(22, 36, 'Active stores') + `<text class="ink" x="20" y="84" font-size="42" font-weight="500" letter-spacing="-2">28,000+</text>` +
      [26, 34, 30, 44, 52, 48, 64, 78, 92].map((v, i) => `<rect class="${i === 8 ? 'blue' : 'soft'}" x="${22 + i * 29}" y="${184 - v}" width="22" height="${v}" rx="4"/>`).join('') +
      `<rect class="lime" x="226" y="22" width="52" height="22" rx="11"/><text class="dk" x="252" y="37" font-size="10.5" font-weight="600" text-anchor="middle">↑ 24%</text>`),
    // a reply that shows its source
    t(250, 300,
      `<rect class="ink" x="74" y="24" width="154" height="40" rx="20"/><text class="pp" x="151" y="49" font-size="12.500" text-anchor="middle">Where is my refund?</text>` +
      `<rect class="soft" x="22" y="80" width="190" height="124" rx="18"/><rect class="mut" opacity=".6" x="40" y="100" width="150" height="7" rx="3.500"/><rect class="mut" opacity=".6" x="40" y="116" width="128" height="7" rx="3.500"/><rect class="mut" opacity=".6" x="40" y="132" width="142" height="7" rx="3.500"/>` +
      `<rect class="bg" x="40" y="158" width="150" height="28" rx="14"/><rect class="sb" x="40" y="158" width="150" height="28" rx="14"/><text class="blue" x="115" y="176" font-size="10.500" font-weight="500" text-anchor="middle">↗ Refund policy · §2</text>` +
      `<rect class="ln" x="22" y="236" width="206" height="42" rx="21"/><text class="mut" x="42" y="262" font-size="12">Reply…</text><circle class="blue" cx="206" cy="257" r="14"/><path class="sw" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M206 263V251m-5 5l5-5 5 5"/>`),
    // button states
    t(300, 200,
      [['Default', 'ink', 'pp', 40], ['Hover', 'blue', 'wt', 92], ['Disabled', 'soft', 'mut', 144]].map(([n, f, c, y]) => mono(24, y + 22, n) + `<rect class="${f}" x="118" y="${y}" width="150" height="36" rx="18"/><text class="${c}" x="193" y="${y + 23}" font-size="13" font-weight="500" text-anchor="middle">Save changes</text>`).join('') +
      `<path class="wt st" stroke-width="1" d="M238 108v24l7-6 5 11 4-2-5-10h9z"/>`),
    // a user flow
    t(320, 200,
      `<path class="st" stroke-width="1.5" d="M96 60H122M220 60H246V100M246 140V152H206M114 152H74"/><path class="ink" d="M120 56l8 4-8 4zM242 96l4 8 4-8zM208 148l-8 4 8 4zM76 148l-8 4 8 4z"/>` +
      `<rect class="soft" x="22" y="42" width="74" height="36" rx="8"/><text class="ink" x="59" y="64" font-size="11" text-anchor="middle">Sign up</text>` +
      `<rect class="soft" x="128" y="42" width="92" height="36" rx="8"/><text class="ink" x="174" y="64" font-size="11" text-anchor="middle">Connect store</text>` +
      `<path class="bg st" stroke-width="1.5" d="M246 100l40 20-40 20-40-20z"/><text class="ink" x="246" y="124" font-size="9.500" text-anchor="middle">Verified?</text>` +
      `<rect class="soft" x="114" y="134" width="86" height="36" rx="8"/><text class="ink" x="157" y="156" font-size="11" text-anchor="middle">First scan</text>` +
      `<rect class="lime" x="22" y="134" width="46" height="36" rx="18"/><text class="dk" x="45" y="156" font-size="11" font-weight="600" text-anchor="middle">Done</text>` + mono(22, 26, 'Onboarding · 4 steps')),
    // checklist
    t(250, 300,
      `<text class="ink" x="22" y="42" font-size="17" font-weight="500">SEO checks</text><text class="mut" x="228" y="42" font-size="13" text-anchor="end">4 / 5</text><rect class="soft" x="22" y="58" width="206" height="6" rx="3"/><rect class="okf" x="22" y="58" width="165" height="6" rx="3"/>` +
      [['Meta title', 1], ['Image alt text', 1], ['Focus keyword', 1], ['Description length', 0], ['Clean URL', 1]].map(([n, ok], i) =>
        `<circle class="${ok ? 'okf' : 'redf'}" cx="34" cy="${104 + i * 40}" r="10"/><path class="sw" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="${ok ? `M29.500 ${104 + i * 40}l3 3 6-6.500` : `M30 ${100 + i * 40}l8 8m0-8l-8 8`}"/><text class="ink" x="56" y="${108.5 + i * 40}" font-size="13.500">${n}</text>`).join('')),
    // slider + segmented control
    t(300, 150,
      mono(22, 34, 'Radius') + `<text class="ink" x="278" y="36" font-size="15" font-weight="500" text-anchor="end">12</text>` +
      `<rect class="soft" x="22" y="56" width="256" height="6" rx="3"/><rect class="blue" x="22" y="56" width="120" height="6" rx="3"/><circle class="wt" cx="142" cy="59" r="11"/><circle class="sb" stroke-width="2" cx="142" cy="59" r="11"/>` +
      `<rect class="soft" x="22" y="92" width="256" height="38" rx="10"/><rect class="bg" x="108" y="96" width="84" height="30" rx="7"/><rect class="ln" x="108" y="96" width="84" height="30" rx="7"/>` +
      ['Small', 'Medium', 'Large'].map((n, i) => `<text class="${i === 1 ? 'ink' : 'mut'}" x="${65 + i * 85}" y="115" font-size="11.500" ${i === 1 ? 'font-weight="500"' : ''} text-anchor="middle">${n}</text>`).join('')),
  ]

  /* ---------- crops: close-ups cut from your own product screens (files written by the scratch script) ---------- */
  const crops = [1.0, 2.176, 1.733, 1.882, 1.953, 1.435, 0.902, 3.155, 1.106, 1.414].map((ratio, i) => ({ ratio, src: `assets/hero/c${String(i).padStart(2, '0')}.webp?v=1` }))


  /* ---------- glyph: bold single-idea tiles in the site's lime / blue / black (the 404 page's language) ---------- */
  const g = (w, h, bgc, inner) => ({ ratio: +(w / h).toFixed(3), html: `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><rect class="${bgc}" width="${w}" height="${h}"/>${inner}</svg>` })
  const glyph = [
    g(240, 300, 'lime', `<path class="dk" d="M70 60v170l46-40 32 72 30-14-32-70h66z"/>`),
    g(300, 200, 'k', `<path class="sl" stroke-width="6" stroke-linecap="round" d="M40 150C90 20 150 20 180 100S250 170 264 50"/><path class="sw" stroke-width="1.5" d="M150 20L210 180"/><circle class="wt" cx="150" cy="20" r="6"/><circle class="wt" cx="210" cy="180" r="6"/><rect class="wt" x="172" y="92" width="16" height="16"/>`),
    g(300, 200, 'blue', `<text class="wt" x="150" y="150" font-size="170" font-weight="500" letter-spacing="-8" text-anchor="middle">Aa</text>`),
    g(240, 240, 'wt', Array.from({ length: 16 }, (_, i) => `<circle class="${i === 5 ? 'blue' : 'dk'}" cx="${45 + (i % 4) * 50}" cy="${45 + ((i / 4) | 0) * 50}" r="${i === 5 ? 16 : 7}"/>`).join('')),
    g(300, 200, 'lime', `<path class="dk" d="M150 28l32 32-32 32-32-32zM106 72l32 32-32 32-32-32zM194 72l32 32-32 32-32-32zM150 116l32 32-32 32-32-32z"/>`),
    g(300, 240, 'k', `<rect class="lime" x="50" y="70" width="200" height="100" rx="50"/><circle class="dk" cx="200" cy="120" r="38"/>`),
    g(240, 240, 'blue', `<path class="lime" d="M0 240A240 240 0 0 1 240 0V240Z"/><circle class="wt" cx="70" cy="70" r="12"/><path class="sw" stroke-width="2" stroke-dasharray="4 6" d="M70 70L240 240"/>`),
    g(320, 200, 'lime', `<rect class="dk" x="40" y="60" width="240" height="80" rx="40"/><text class="lime" x="150" y="110" font-size="30" font-weight="500" text-anchor="middle">Say hello</text><path class="wt st" stroke-width="2" d="M236 104v62l17-15 12 27 11-5-12-26h23z"/>`),
    g(240, 240, 'wt', `<path class="dk" d="M0 0H240V120A120 120 0 0 1 0 120Z"/><circle class="lime" cx="120" cy="120" r="62"/><circle class="blue" cx="120" cy="120" r="24"/>`),
    g(300, 214, 'k', `<path class="sw" stroke-width="2" d="M50 44H250M50 170H250M50 44V170M250 44V170M150 44V170M50 107H250"/><rect class="lime" x="150" y="44" width="100" height="63"/><rect class="blue" x="50" y="107" width="100" height="63"/><text class="dk" x="200" y="86" font-size="30" font-weight="600" text-anchor="middle">#</text><text class="wt" x="100" y="150" font-size="30" font-weight="600" text-anchor="middle">→</text>`),
  ]

  /* ---------- wire: the thinking before the pixels — wireframes, flows, notes ---------- */
  const xb = (x, y, w, h, r = 4) => `<rect class="soft" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/><path class="ln" d="M${x} ${y}L${x + w} ${y + h}M${x + w} ${y}L${x} ${y + h}"/><rect class="ln" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`
  const bar = (x, y, w, c = 'mut', hgt = 6) => `<rect class="${c}" ${c === 'mut' ? 'opacity=".5"' : ''} x="${x}" y="${y}" width="${w}" height="${hgt}" rx="${hgt / 2}"/>`
  const wire = [
    // a phone screen
    t(300, 375, `<rect class="st" stroke-width="2" x="62" y="24" width="176" height="327" rx="26"/><rect class="ink" x="126" y="36" width="48" height="8" rx="4"/>` + xb(80, 62, 140, 96, 8) + bar(80, 176, 96, 'ink', 10) + bar(80, 198, 140) + bar(80, 212, 118) + bar(80, 226, 132) +
      `<rect class="ink" x="80" y="254" width="140" height="34" rx="17"/>` + [0, 1, 2, 3].map((i) => `<circle class="${i === 0 ? 'ink' : 'ln'}" cx="${98 + i * 35}" cy="322" r="7"/>`).join('')),
    // a browser window
    t(300, 200, `<rect class="st" stroke-width="1.5" x="16" y="16" width="268" height="168" rx="10"/><path class="st" stroke-width="1.5" d="M16 42H284"/><circle class="mut" cx="32" cy="29" r="3.500"/><circle class="mut" cx="44" cy="29" r="3.500"/><circle class="mut" cx="56" cy="29" r="3.500"/>` +
      bar(34, 70, 92, 'ink', 12) + bar(34, 90, 70, 'ink', 12) + bar(34, 116, 104) + bar(34, 130, 86) + `<rect class="ink" x="34" y="150" width="58" height="18" rx="9"/>` + xb(160, 60, 106, 108, 6)),
    // a card grid
    t(300, 200, [0, 1, 2].map((i) => `<rect class="ln" x="${18 + i * 91}" y="34" width="82" height="132" rx="8"/>` + xb(26 + i * 91, 42, 66, 58) + bar(26 + i * 91, 112, 50, 'ink', 8) + bar(26 + i * 91, 130, 66) + bar(26 + i * 91, 143, 44)).join('')),
    // a form
    t(240, 240, [0, 1].map((i) => bar(30, 40 + i * 62, 60, 'ink', 7) + `<rect class="${i ? 'ln' : 'sb'}" ${i ? '' : 'stroke-width="1.5"'} x="30" y="${56 + i * 62}" width="180" height="32" rx="8"/>`).join('') + `<path class="sb" stroke-width="1.5" d="M44 64V80"/>` +
      `<rect class="ln" x="30" y="166" width="16" height="16" rx="4"/>` + bar(56, 171, 96) + `<rect class="ink" x="30" y="196" width="180" height="30" rx="15"/>`),
    // a sitemap
    t(300, 200, `<path class="st" stroke-width="1.5" d="M150 52V76M60 100V76H240V100M150 76V100M60 128V148M150 128V148M240 128V148"/><rect class="ink" x="112" y="24" width="76" height="28" rx="6"/><text class="pp" x="150" y="42" font-size="11" text-anchor="middle">Home</text>` +
      ['Work', 'Process', 'Contact'].map((n, i) => `<rect class="bg st" stroke-width="1.5" x="${24 + i * 90}" y="100" width="72" height="28" rx="6"/><text class="ink" x="${60 + i * 90}" y="118" font-size="11" text-anchor="middle">${n}</text><rect class="soft" x="${34 + i * 90}" y="148" width="52" height="22" rx="5"/>`).join('')),
    // a wireframe with a note on it
    t(250, 300, `<rect class="ln" x="20" y="28" width="170" height="232" rx="10"/>` + bar(36, 48, 84, 'ink', 9) + xb(36, 70, 138, 70) + bar(36, 156, 138) + bar(36, 170, 110) + bar(36, 184, 124) + `<rect class="ink" x="36" y="212" width="80" height="26" rx="13"/><rect class="ln" x="124" y="212" width="50" height="26" rx="13"/>` +
      `<g transform="rotate(5 190 150)"><rect class="lime" x="138" y="112" width="98" height="84"/><text class="dk" x="148" y="136" font-size="11.500" font-weight="500">Too many</text><text class="dk" x="148" y="152" font-size="11.500" font-weight="500">steps here?</text><text class="dk" x="148" y="182" font-size="8.500" opacity=".6">— test with 5 users</text></g>`),
    // a journey line
    t(240, 240, mono(22, 34, 'Journey') + `<path class="ln" d="M22 196H218M22 60V196"/><path class="st" stroke-width="2" d="M30 150C60 150 62 86 92 86S124 168 154 168 186 70 214 70"/>` +
      [[30, 150, 'ink'], [92, 86, 'okf'], [154, 168, 'redf'], [214, 70, 'okf']].map(([x, y, c]) => `<circle class="${c}" cx="${x}" cy="${y}" r="6"/>`).join('') +
      mono(30, 214, 'Find') + mono(92, 214, 'Try', 'mut', 'middle') + mono(154, 214, 'Stuck', 'red', 'middle') + mono(214, 214, 'Done', 'mut', 'end')),
    // two screens linked in a prototype
    t(320, 200, [0, 1].map((i) => `<rect class="bg st" stroke-width="1.5" x="${34 + i * 162}" y="24" width="90" height="152" rx="12"/>` + bar(46 + i * 162, 40, 46, 'ink', 8) + (i ? bar(208, 62, 66) + bar(208, 76, 52) + xb(208, 96, 66, 62, 6) : xb(46, 60, 66, 50, 6) + bar(46, 122, 66) + `<rect class="ink" x="46" y="142" width="66" height="20" rx="10"/>`)).join('') +
      `<path class="sb" stroke-width="2" d="M112 152C150 152 150 62 190 62"/><path class="blue" d="M186 56l10 6-10 6z"/><circle class="blue" cx="112" cy="152" r="6"/><circle class="sb" stroke-width="1.5" opacity=".5" cx="112" cy="152" r="12"/>`),
    // research notes
    t(240, 240, [[28, 30, 'lime', -4, 'dk'], [122, 44, 'blue', 3, 'wt'], [48, 126, 'soft', 2, 'ink'], [138, 136, 'lime', -3, 'dk']].map(([x, y, c, r, tc], i) =>
      `<g transform="rotate(${r} ${x + 40} ${y + 40})"><rect class="${c}" x="${x}" y="${y}" width="82" height="82"/><rect class="${tc}" opacity=".75" x="${x + 12}" y="${y + 16}" width="${[52, 44, 58, 40][i]}" height="5" rx="2.500"/><rect class="${tc}" opacity=".75" x="${x + 12}" y="${y + 29}" width="${[40, 56, 36, 54][i]}" height="5" rx="2.500"/><rect class="${tc}" opacity=".75" x="${x + 12}" y="${y + 42}" width="${[48, 30, 50, 34][i]}" height="5" rx="2.500"/></g>`).join('')),
    // one layout at three sizes
    t(300, 214, `<rect class="st" stroke-width="1.5" x="18" y="40" width="150" height="100" rx="6"/><path class="st" stroke-width="1.5" d="M68 154H118M93 140V154"/>` + bar(30, 54, 50, 'ink', 7) + xb(30, 72, 60, 54) + bar(100, 76, 54) + bar(100, 90, 44) + bar(100, 104, 50) +
      `<rect class="bg st" stroke-width="1.5" x="182" y="66" width="62" height="88" rx="6"/>` + bar(191, 78, 30, 'ink', 6) + xb(191, 92, 44, 30) + bar(191, 132, 44) +
      `<rect class="bg st" stroke-width="1.5" x="252" y="92" width="34" height="62" rx="6"/>` + bar(258, 102, 16, 'ink', 5) + xb(258, 114, 22, 18, 3) + bar(258, 140, 22, 'mut', 4) + mono(18, 190, '1440') + mono(182, 190, '768') + mono(252, 190, '375')),
  ]

  // slot 6 (right side) has another tile close below it, so a tall tile there collides: trade it with slot 10's wide one
  const roomy = (set) => (([set[5], set[9]] = [set[9], set[5]]), set)
  return { tools: roomy(tools), ui: roomy(ui), crops, glyph, wire: roomy(wire) }
})()
