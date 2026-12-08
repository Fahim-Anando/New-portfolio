// Every image and project the site uses lives here, so the whole set can be swapped in one place.
// Mockups are exported from the project files.
window.ASSETS = (() => {
  // hero floating media: one picture per set, at its own aspect ratio (width 600 / height)
  const heroSets = [612, 428, 559, 663, 420, 651, 583, 428, 417, 522, 544, 488].map((hgt, i) => ({ id: `h${String(i).padStart(2, '0')}`, ratio: 600 / hgt }))
  const heroImage = (id) => `assets/hero/${id}.webp` // crops of the xCloud, BetterDocs, ReplyPlex and StoreSEO screens

  // the work, told as chapters. tag: the category in the meta line · by: the one-line credit · intro: the one-line plot
  const work = [
    { slug: 'replyplex', title: 'ReplyPlex', tag: 'AI help desk', by: 'Designed and built the website',
      intro: 'An AI that answers support email, and shows where every claim came from before a person hits Send.' },
    { slug: 'xcloud-host', title: 'xcloud.host', tag: 'Hosting website', by: 'Designed and built in Astro, with Nabil Emon',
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

  return { heroSets, heroImage, gallery }
})()
