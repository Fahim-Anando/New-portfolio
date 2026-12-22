// Every image and project the site uses lives here, so the whole set can be swapped in one place.
// Mockups are exported from the project files.
window.ASSETS = (() => {
  // hero floating media: one picture per tile, at its own aspect ratio (width / height), so nothing is cropped
  const ownSets = [0.802, 1.5, 1.5, 0.802, 1.5, 1.5, 1.5, 1.5, 1.633, 1.669].map((ratio, i) => ({ id: `h${String(i).padStart(2, '0')}`, ratio }))
  const ownImage = (id) => `assets/hero/${id}.webp?v=2` // shots and posters from recent work

  // STAND-IN, LOCAL ONLY: the reference site's photos (hot-linked from its CDN, six per tile; a click cycles them)
  // hold the hero's look until Fahim's own similar photos arrive. They never load on the live site:
  // anywhere but localhost the hero keeps the own shots above. Delete this block once the new photos are in.
  const LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  const REF_CDN = 'https://cdn.telescope.fyi/landing'
  const refSets = [
    ['home-tech1', 612], ['eac2', 428], ['fashion1', 559], ['eat-drinks2', 663], ['sports-outdoor3', 420], ['sports-outdoor1', 651],
    ['fashion3', 583], ['eac1', 428], ['home-tech2', 417], ['sports-outdoor2', 522], ['eat-drinks1', 544], ['fashion2', 488],
  ].map(([id, h]) => ({ id, ratio: 600 / h }))
  const refImage = (id, i = 0) => `${REF_CDN}/hero/${id}/${i}.jpg`

  const heroSets = LOCAL ? refSets : ownSets
  const heroImage = (id, i) => (id.startsWith('h') && /^h\d\d$/.test(id) ? ownImage(id) : refImage(id, i))

  // the work that went live. tag: the category in the meta line · by: the one-line credit · intro: the one-line plot
  // page (optional): a full case page to open instead of the case sheet
  const work = [
    { slug: 'replyplex', title: 'ReplyPlex', tag: 'AI help desk', by: 'Designed, built and shipped live',
      intro: 'ReplyPlex drafts support email from a team’s own docs. I designed and built its site around one promise: show the source, then let a person hit Send.' },
    { slug: 'xcloud-host', title: 'xcloud.host', tag: 'Hosting website', by: 'Designed and shipped in Astro',
      intro: 'Hosting is hard to picture, so every section shows the screen you’d actually use. I designed it, built it in Astro, and put it live.' },
    { slug: 'xcloud-panel', title: 'xCloud panel', tag: 'Design system', by: 'Maintaining 250+ design tokens',
      intro: 'The panel where agencies run dozens of sites at once. I maintain the design system behind it, so every new screen looks like it belongs.' },
    { slug: 'storeseo', title: 'StoreSEO', tag: 'Shopify app', by: 'Product design for 28,000+ active stores',
      intro: 'A score out of 100 tells you where you stand, not what to fix. So I split it into checks, and the red ones started turning green.' },
    { slug: 'betterdocs', title: 'BetterDocs', tag: 'Plugin website', by: 'Designed the website',
      intro: 'A help center plugin that answers questions before they become tickets. I designed its site and put the real dashboard right under the headline.' },
  ]
  // the cover (4:5) shows in the work; figs are the pictures further down the case page
  const W = 'assets/work/'
  const pics = {
    replyplex: { image: `${W}replyplex.webp`, figs: [`${W}replyplex-detail.webp`, `${W}replyplex-wide.webp`] },
    'xcloud-host': { image: `${W}xcloud-host.webp`, figs: [`${W}xcloud-host-detail.webp`, `${W}xcloud-host-wide.webp`] },
    'xcloud-panel': { image: `${W}xcloud-panel.webp`, figs: [`${W}xcloud-panel-detail.webp`, `${W}xcloud-panel-wide.webp`] },
    storeseo: { image: `${W}storeseo.webp`, figs: [`${W}storeseo-detail.webp`, `${W}storeseo-wide.webp`] },
    betterdocs: { image: `${W}betterdocs.webp`, figs: [`${W}betterdocs-detail.webp`, `${W}betterdocs-wide.webp`] },
  }
  // every project opens its own page (case/project.html), not the sheet
  const gallery = work.map((w) => ({ ...w, ...pics[w.slug], thumb: pics[w.slug].figs[pics[w.slug].figs.length - 1], page: `case/project.html?p=${w.slug}` }))

  // ?hero=mix: the tiles, and what the dots build along the bottom while one is hovered.
  // kind: work | photo | music. sym (optional) picks the drawing, otherwise the kind's default:
  //   work: nib, button, toggle, component, bezier, type · photo: aperture, camera · music: vinyl, note, wave
  // title: the word the dots spell beside the drawing (keep it short; ~14 letters max)
  // src: any image path; ratio: its width / height. To add one, copy a line and change it.
  const heroMix = [
    { src: ownImage('h00'), ratio: 0.802, kind: 'work', sym: 'nib', title: '48 hours' },
    { src: ownImage('h01'), ratio: 1.5, kind: 'work', sym: 'button', title: 'Camaro' },
    { src: ownImage('h02'), ratio: 1.5, kind: 'work', sym: 'component', title: 'WPDeveloper' },
    { src: ownImage('h03'), ratio: 0.802, kind: 'work', sym: 'type', title: 'Essay' },
    { src: ownImage('h04'), ratio: 1.5, kind: 'work', sym: 'toggle', title: 'xCloud deploy' },
    { src: ownImage('h05'), ratio: 1.5, kind: 'work', sym: 'bezier', title: 'Plainform' },
    { src: ownImage('h06'), ratio: 1.5, kind: 'work', sym: 'toggle', title: 'Dashboard' },
    { src: ownImage('h07'), ratio: 1.5, kind: 'work', sym: 'button', title: 'xCloud' },
    { src: ownImage('h08'), ratio: 1.633, kind: 'work', sym: 'nib', title: 'Version 3' },
    { src: ownImage('h09'), ratio: 1.669, kind: 'work', sym: 'component', title: 'Work' },
  ]

  // ?hero=orbit: extra tiles in the ring besides the work above (11 tiles in all).
  // 4:5 pictures, cropped round the laptop's screen (assets/hero/o0*.webp, 1199x1500 or a little less).
  // wide: a 4:3 crop of the same shot, for the landscape tiles of ?hero=orbit (o0*-wide.webp, 1600x1200).
  // No page to open, so no click.
  const heroShot = (name) => `assets/hero/${name}.webp?v=1`
  const heroExtras = [
    { title: 'Plainform Studio', tag: 'Studio website', image: heroShot('o01-plainform'), wide: heroShot('o01-plainform-wide') },
    { title: 'WPDeveloper', tag: 'Website', image: heroShot('o02-wpdeveloper'), wide: heroShot('o02-wpdeveloper-wide') },
    { title: 'Camaro', tag: 'Landing page', image: heroShot('o06-camaro'), wide: heroShot('o06-camaro-wide') },
    { title: 'BetterDocs AI Chatbot', tag: 'Product page', image: heroShot('o03-betterdocs-chatbot'), wide: heroShot('o03-betterdocs-chatbot-wide') },
    { title: 'xCloud', tag: 'Campaign page', image: heroShot('o05-xcloud-savings'), wide: heroShot('o05-xcloud-savings-wide') },
    { title: 'BetterDocs Content IQ', tag: 'Feature page', image: heroShot('o04-betterdocs-contentiq'), wide: heroShot('o04-betterdocs-contentiq-wide') },
  ]

  return { heroSets, heroImage, gallery, heroMix, heroExtras }
})()
