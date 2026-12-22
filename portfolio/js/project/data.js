/* =========================================================
   PROJECT PAGES: content (case/project.html?p=<slug>&v=<1-10>)
   One entry per project. Every layout version reads from here,
   so a project is written once. Copy and media are the real ones from
   case/xcloud.html; no numbers or claims are added.
   media: { v: video src, poster, w, h } or { img, w, h }. w/h reserve the box
   before anything loads, so nothing jumps.
   ========================================================= */
window.PROJECTS = (() => {
  const X = '../assets/case/xcloud/'
  const vid = (name, w, h, alt, v = 2) => ({ v: `${X}${name}.mp4?v=${v}`, poster: `${X}${name}.webp?v=${v}`, w, h, alt })
  const img = (name, w, h, alt, v = 3) => ({ img: `${X}${name}.webp?v=${v}`, w, h, alt })

  return {
    'xcloud-host': {
      slug: 'xcloud-host',
      name: 'xcloud.host',
      mark: 'xC',
      kind: 'Hosting website',
      headline: 'Hosting is hard to picture, so every section shows the screen you’d actually use.',
      summary: 'The marketing site for xCloud. I designed it, built it in Astro, and put it live.',
      live: { label: 'xcloud.host', href: 'https://xcloud.host' },
      facts: [
        { k: 'Role', v: ['Design', 'Build'] },
        { k: 'Services', v: ['UI Design', 'UX Design', 'Motion', 'Frontend Development'] },
        { k: 'Stack', v: ['Figma', 'Astro', 'GSAP', 'Lenis', 'Tailwind CSS'] },
        { k: 'Type', v: ['Hosting website'] },
      ],
      tldr: [
        { k: 'Problem', v: 'Hosting is hard to picture. A technical product has to read easily: what it hosts, how you deploy, and what it costs.' },
        { k: 'Solution', v: 'Every section shows the real screen. Designed in Figma, built in Astro one section at a time.' },
        { k: 'Result', v: 'A static-first site, live at xcloud.host. Motion only where it explains something.' },
      ],
      sections: [
        {
          id: 'intro', nav: 'Intro', lead: 'Show the screen you’d actually use',
          body: [
            'xcloud.host is the marketing site for xCloud, a hosting panel for WordPress, WooCommerce, Laravel, Node.js, n8n and AI tools.',
            'The job was to make a technical product easy to read: what it hosts, how you deploy, and what it costs.',
          ],
          media: [vid('hero', 2560, 2076, 'The xcloud.host hero: the Panel / AI Agents toggle switching the headline and the product view')],
        },
        {
          id: 'hero', nav: 'Two products, one hero', lead: 'The hero switches between Panel and AI Agents',
          body: ['One toggle swaps the headline and the product view, so both audiences land on their own product without a second page.'],
          media: [vid('hero-m', 780, 1688, 'The hero on a phone')],
        },
        {
          id: 'apps', nav: 'One click away', lead: 'Every app you need, one click away',
          body: ['The app orbit connects as it comes into view, so the list of what xCloud hosts reads as one picture instead of a wall of logos.'],
          media: [vid('oneclick', 2560, 1564, 'Every App You Need, One Click Away: the app orbit connecting', 3)],
        },
        {
          id: 'motion', nav: 'Motion', lead: 'Faster performance, stronger security, fully managed',
          body: [
            'The performance section pins and walks through its three promises as you scroll.',
            'Motion runs on GSAP and Lenis on one shared loop.',
          ],
          media: [vid('perf', 2560, 1600, 'Faster Performance, Stronger Security, Fully Managed: the pinned section walking through its three items')],
        },
        {
          id: 'build', nav: 'Designed, then built', lead: 'Designed in Figma, built one section at a time',
          body: ['Every section was designed in Figma, then built in Astro one section at a time, every value read from the design file.'],
          media: [img('pcard-self', 802, 1676, 'The Self-Managed Hosting plan card', 1), img('shipgit-visual', 1380, 1386, 'The Deploy from Git dashboard', 1)],
        },
        {
          id: 'outcome', nav: 'Outcome', lead: 'Still where it should be read at a glance',
          body: [
            'Static-first: the sections that need motion get it, the rest stay plain HTML.',
            'Pricing and Git deploy stay still on purpose, so the plans and the dashboard read at a glance.',
          ],
          media: [
            img('pricing', 2880, 2322, 'Choose How You Want To Host: xCloud Hosting, Self-Managed Hosting and Managed Billing'),
            img('shipgit', 2880, 1482, 'Fastest Way to Bring Your Projects to Production: Ship Straight from Git Repo'),
          ],
        },
      ],
      next: { slug: 'replyplex', name: 'ReplyPlex', kind: 'AI help desk', image: '../assets/work/replyplex.webp' },
    },
  }
})()

/* every project on the site, in the work section's order (copy from js/assets.js), so a
   project page can show the others. A project with an entry in PROJECTS opens as a page;
   the rest open in the home page's case sheet until they get one */
window.WORK = [
  { slug: 'replyplex', title: 'ReplyPlex', tag: 'AI help desk', by: 'Designed, built and shipped live' },
  { slug: 'xcloud-host', title: 'xcloud.host', tag: 'Hosting website', by: 'Designed and shipped in Astro' },
  { slug: 'xcloud-panel', title: 'xCloud panel', tag: 'Design system', by: 'Maintaining 250+ design tokens' },
  { slug: 'storeseo', title: 'StoreSEO', tag: 'Shopify app', by: 'Product design for 28,000+ active stores' },
  { slug: 'betterdocs', title: 'BetterDocs', tag: 'Plugin website', by: 'Designed the website' },
]

/* the other four projects. Their repos aren't here yet, so each page uses only what this repo
   already has: the cover, the detail and wide pictures, and the work section's own copy (js/assets.js).
   Nothing is added; a fuller page comes when the project's repo is shared */
;(() => {
  const W = '../assets/work/'
  const pic = (slug, k, w, h, alt) => ({ img: `${W}${slug}${k}.webp`, w, h, alt })
  const short = (slug, name, mark, kind, role, intro, by, head) => {
    const [first, ...rest] = intro.split(/(?<=\.)\s+/)
    return {
      slug, name, mark, kind,
      headline: first, summary: by,
      facts: [{ k: 'Role', v: role }, { k: 'Type', v: [kind] }],
      sections: [
        // a short heading (from the project's own words), the whole intro under it
        { id: 'overview', nav: 'Overview', lead: head, body: [intro], media: [pic(slug, '-wide', 1920, 1080, `${name}, wide view`)] },
        { id: 'detail', nav: 'Detail', lead: by, body: [], media: [pic(slug, '-detail', 1600, 1200, `${name}, a closer look`)] },
      ],
    }
  }
  Object.assign(window.PROJECTS, {
    replyplex: short('replyplex', 'ReplyPlex', 'Rp', 'AI help desk', ['Design', 'Build'],
      'ReplyPlex drafts support email from a team’s own docs. I designed and built its site around one promise: show the source, then let a person hit Send.', 'Designed, built and shipped live', 'Show the source, then hit Send'),
    'xcloud-panel': short('xcloud-panel', 'xCloud panel', 'xC', 'Design system', ['Design system'],
      'The panel where agencies run dozens of sites at once. I maintain the design system behind it, so every new screen looks like it belongs.', 'Maintaining 250+ design tokens', 'Every new screen belongs'),
    storeseo: short('storeseo', 'StoreSEO', 'SS', 'Shopify app', ['Product design'],
      'A score out of 100 tells you where you stand, not what to fix. So I split it into checks, and the red ones started turning green.', 'Product design for 28,000+ active stores', 'From a score to a fix list'),
    betterdocs: short('betterdocs', 'BetterDocs', 'BD', 'Plugin website', ['Design'],
      'A help center plugin that answers questions before they become tickets. I designed its site and put the real dashboard right under the headline.', 'Designed the website', 'The real dashboard, up front'),
  })

  // ReplyPlex: a scroll through the live site (the user's own recording, assets/case/replyplex/).
  // The words are the site's own headlines, as they appear in the video.
  const RP = '../assets/case/replyplex/'
  window.PROJECTS.replyplex.sections.splice(1, 0, {
    id: 'walkthrough', nav: 'Walkthrough',
    lead: 'One scroll through the live site',
    body: ['From “AI support that shows its work” to “Train it. Watch it. Track it.” and the pricing: your AI, your key, your cost.'],
    media: [{ v: `${RP}site.mp4?v=1`, poster: `${RP}site.webp?v=1`, w: 1920, h: 1080, alt: 'ReplyPlex website, scrolled from the hero to pricing' }],
  })
})()
