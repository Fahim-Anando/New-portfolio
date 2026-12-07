// Every image the clone uses lives here, so the whole set can be swapped in one place.
// They are currently hot-linked from the original site's CDN (reference build only).
window.ASSETS = (() => {
  const CDN = 'https://cdn.telescope.fyi/landing'

  const curators = [
    {
      id: 'zarah',
      name: 'Zarah Khan',
      title: 'Food\nHealth\nMusic',
      description:
        'Culinary innovator, former executive chef at London Plane, Botanica and Rustic Canyon, student of Ayurvedic healthcare, and chef to everyone’s favorite Hawaiian-born American.',
    },
    {
      id: 'kristian',
      name: 'Kristian Grove Møller',
      title: 'Culture\nArt\nDesign',
      description:
        'Co-Founder of STAN WORLDWIDE. Creative with 20+ years shaping brands at the intersection of culture, tech, art & design.',
    },
    {
      id: 'carla',
      name: 'Carla Poirier',
      title: 'Design\nFashion\nBeauty',
      description:
        'Creative Director and Brand Strategist whose work sits at the intersection of cultural curation and identity-building.',
    },
    {
      id: 'hasan',
      name: 'Hasan Khalid',
      title: 'Travel\nFood & wine\nMusic',
      description:
        'Anti-disciplinary artist and former Director of Creative Development for GQ magazine.',
    },
  ].map((c) => ({
    ...c,
    back: { portrait: `${CDN}/curators/mobile/${c.id}-back.webp`, landscape: `${CDN}/curators/desktop/${c.id}-back.webp` },
    mask: { portrait: `${CDN}/curators/mobile/${c.id}-mask.png`, landscape: `${CDN}/curators/desktop/${c.id}-mask.png` },
    thumbs: Array.from({ length: 6 }, (_, i) => `${CDN}/curators/thumbnails/${c.id}/${i}.jpg`),
  }))

  // hero floating media: folder + aspect ratio (ratios from the waitlist canvas)
  const heroSets = [
    { id: 'home-tech1', ratio: 600 / 612 },
    { id: 'eac2', ratio: 600 / 428 },
    { id: 'fashion1', ratio: 600 / 559 },
    { id: 'eat-drinks2', ratio: 600 / 663 },
    { id: 'sports-outdoor3', ratio: 600 / 420 },
    { id: 'sports-outdoor1', ratio: 600 / 651 },
    { id: 'fashion3', ratio: 600 / 583 },
    { id: 'eac1', ratio: 600 / 428 },
    { id: 'home-tech2', ratio: 600 / 417 },
    { id: 'sports-outdoor2', ratio: 600 / 522 },
    { id: 'eat-drinks1', ratio: 600 / 544 },
    { id: 'fashion2', ratio: 600 / 488 },
  ]
  const heroImage = (id, i) => `${CDN}/hero/${id}/${i}.jpg`

  const product = (file, title, tag) => ({ image: `${CDN}/about/${file}`, title, tag })
  const aboutColumn = [
    product('livre.jpg', 'Florida!', 'A24'),
    product('1.webp', 'Gia Vin & Grill', 'Restaurant'),
    product('poffy.jpg', 'Black V2 Hoodie', 'Seventh'),
  ]
  const collection = [
    [product('poffy.jpg', 'Black V2 Hoodie', 'Seventh'), product('3.webp', 'White Gum 001', 'Norda'), product('4.webp', 'Loose Tapered Ridge Pants', 'Gramicci')],
    [product('t-shirt.jpg', 'MothTech T-Shirt', 'Satisfy'), product('6.webp', 'Ski Mask - Storm Blue', 'JJJJound x Descente'), product('7.webp', 'Early Winter Gloves', 'Fingerscrossed')],
    [product('8.webp', 'Gel Quantum 360 VIII', 'Asics x Lack of Guidance'), product('9.webp', 'Zen Sherpa Jacket', "Captain's Zen Garden"), product('10.webp', 'Dreamin Man', 'Coffee Shop')],
    [product('11.webp', 'PNS x Salomon Daypack', 'Pas Normal Studios'), product('12.webp', 'Ægisíða Shell Jacket', '66°North'), product('13.webp', 'Ciao Socks', 'Fingerscrossed')],
  ]
  const collectionRatios = [350 / 430, 350 / 340, 350 / 400, 300 / 330, 350 / 300, 350 / 370, 350 / 360, 350 / 420, 350 / 500, 350 / 430, 350 / 380, 350 / 415]

  const discover = {
    back: { portrait: `${CDN}/discover/mobile-back.webp`, landscape: `${CDN}/discover/back.webp` },
    mask: { portrait: `${CDN}/discover/mobile-mask.png`, landscape: `${CDN}/discover/mask.png` },
    collections: [
      ['FFFFFound MMMMood', 'Alaa Mendili', 'back.webp', 'mobile-back.webp', '8.jpg'],
      ['Japanese Mini Trucks', 'Nick Doherty', '2.webp', 'mobile/2.jpg', '2.jpg'],
      ['Listening Rooms', 'Ricky Vega', '3.webp', 'mobile/3.jpg', '3.jpg'],
      ['Watchlist', 'Joakim Jansson', '4.webp', 'mobile/4.jpg', '4.jpg'],
      ['Cycling Fits', 'Ann Kaufman', '5.webp', 'mobile/5.jpg', '5.jpg'],
      ['Midjourney Inspo', 'Andrew Nedimyer', '6.webp', 'mobile/6.jpg', '6.jpg'],
      ['Porto City Guide', 'Raya Leary', '7.webp', 'mobile/7.jpg', '7.jpg'],
      ['Bookmarked', 'Stephen Bader', '8.webp', 'mobile/8.jpg', '9.jpg'],
      ['Montreal Bakeries', 'Kim Levan', '9.webp', 'mobile/9.jpg', '10.jpg'],
      ['Party Couture', 'Dinah Dimalanta', '10.webp', 'mobile/10.jpg', '11.jpg'],
      ['Perfect Vessels', 'Reva Keller', '0.webp', 'mobile/0.jpg', '0.jpg'],
      ['Dream Interiors', 'Zoe Rogers', '1.webp', 'mobile/1.jpg', '1.jpg'],
      ['FFFFFound MMMMood', 'Alaa Mendili', 'back.webp', 'mobile-back.webp', '8.jpg'],
    ].map(([title, author, image, mobileImage, authorImage]) => ({
      title,
      author,
      image: `${CDN}/discover/${image}`,
      mobileImage: `${CDN}/discover/${mobileImage}`,
      thumb: `${CDN}/discover/thumbnails/${image}`,
      authorImage: `${CDN}/discover/authors/${authorImage}`,
    })),
  }

  const footerO = ['o-1.svg', 'o-2.svg', 'o-3.png', 'o-4.svg', 'o-5.png', 'o-6.png', 'o-7.svg', 'o-8.png', 'o-9.svg'].map(
    (f, i) => ({ src: `${CDN}/footer/${f}`, cls: ['o-1', 'o-2', 'o-3', 'o-5', 'o-6', 'o-7', 'o-9', 'o-10', 'o-11'][i], index: [1, 2, 3, 5, 6, 7, 9, 10, 11][i] }),
  )

  // portfolio: the hero reel (built locally from the curator photos) and the diagonal gallery's projects
  const reel = { src: 'assets/reel.mp4', poster: 'assets/reel-poster.jpg' }
  const tags = { 'Japanese Mini Trucks': 'Automotive', 'Listening Rooms': 'Music', Watchlist: 'Film', 'Cycling Fits': 'Sport', 'Midjourney Inspo': 'Art', 'Porto City Guide': 'Travel', 'Montreal Bakeries': 'Food' }
  // placeholder case-study copy, one short intro per project
  const intros = {
    'Japanese Mini Trucks': 'A running collection of kei trucks found on roadsides, farms and harbours across Japan, chosen for their colour, their wear and the small changes owners make to keep them working.',
    'Listening Rooms': 'Bars, studios and living rooms built around a record player. Each entry notes the system, the room and what was playing when the photo was taken.',
    Watchlist: 'Films picked for how they look as much as for what they say: costume, light and framing first, with a short note on why each one stays on the list.',
    'Cycling Fits': 'Kit, frames and the people wearing them, collected from club rides and race days, with a link to every piece that is still made.',
    'Midjourney Inspo': 'Generated images kept as references for colour, texture and composition, grouped by the prompt ideas that produced them.',
    'Porto City Guide': 'Where to eat, swim and sit for an hour in Porto, built from a month of walking the city with the people who live there.',
    'Montreal Bakeries': 'Croissants, bagels and everything in between, ranked over one winter of early mornings across Montreal.',
  }
  const gallery = discover.collections
    .filter((c) => tags[c.title])
    .map((c) => ({ ...c, tag: tags[c.title], slug: c.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), year: '2026', role: 'Curation · Art direction', intro: intros[c.title] }))

  return { curators, heroSets, heroImage, aboutColumn, collection, collectionRatios, discover, footerO, reel, gallery, lottie: 'assets/icon-animation.json' }
})()
