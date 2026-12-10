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

  // the work, told as chapters. tag: the category in the meta line · by: the one-line credit · intro: the one-line plot
  const work = [
    { slug: 'replyplex', title: 'ReplyPlex', tag: 'AI help desk', by: 'Designed and built the website',
      intro: 'An AI that answers support email, and shows where every claim came from before a person hits Send.' },
    { slug: 'xcloud-host', title: 'xcloud.host', tag: 'Hosting website', by: 'Designed and built in Astro',
      intro: 'A hosting homepage I designed, then built in Astro with another designer.' },
    { slug: 'xcloud-panel', title: 'xCloud panel', tag: 'Design system', by: '250+ tokens, kept with another designer',
      intro: 'The token system that lets the panel ship new screens faster than one designer can draw them.' },
    { slug: 'storeseo', title: 'StoreSEO', tag: 'Shopify app', by: 'Product design for 28,000+ active stores',
      intro: 'One SEO score became a list of checks a shop owner can fix. The red checks started turning green.' },
    { slug: 'betterdocs', title: 'BetterDocs', tag: 'Knowledge base', by: 'Designed the website',
      intro: 'A help center site for a plugin that answers questions before they become tickets.' },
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
  const gallery = work.map((w) => ({ ...w, ...pics[w.slug], thumb: pics[w.slug].figs[pics[w.slug].figs.length - 1] }))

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

  return { heroSets, heroImage, gallery, heroMix }
})()
