export interface Project {
  slug: string
  title: string
  location: string
  year: string
  typology: string
  image: string
  imagePosition?: string
  summary: string
  story: string
  quote: string
  attribution: string
  materials: { slug: string; note: string }[]
}

export const PROJECTS: Project[] = [
  {
    slug: 'casa-atlantica',
    title: 'Casa Atlântica',
    location: 'Comporta, Portugal',
    year: '2025',
    typology: 'Private residence',
    image: 'project-casa-atlantica.webp',
    imagePosition: '50% 45%',
    summary:
      'A low, curved timber house set among umbrella pines, wrapped in silvering larch and sheltering a shaded courtyard.',
    story:
      'The practice wanted a façade that would weather into the landscape rather than stand against it. Close to 900 m² of Silver Larch Rainscreen was machined to two widths and fixed on a ventilated cavity, with deeper fins marking the entrance and the sheltered loggia. Inside, Fumed Oak Cladding lines the living pavilion, its darker oiled tone balancing the pale sand floor.',
    quote:
      'Three summers on, the larch has turned the exact silver-grey of the pine trunks behind it. The house looks like it grew there.',
    attribution: 'Inês Carvalho, project architect',
    materials: [
      { slug: 'silver-larch-rainscreen', note: '260 m² · natural, 19 × 140 mm' },
      { slug: 'fumed-oak-cladding', note: '180 m² · smoked, interior lining' },
      { slug: 'sienna-limestone', note: '140 m² · honed, courtyard paving' },
    ],
  },
  {
    slug: 'koya-house',
    title: 'Koya House',
    location: 'Kanagawa, Japan',
    year: '2024',
    typology: 'Gallery & residence',
    image: 'project-koya-house.webp',
    imagePosition: '50% 55%',
    summary:
      'A curved gallery wing in pale fibre cement, pierced by a rhythm of deep-set slit windows that frame the garden.',
    story:
      'Two long curved walls wrap a small sculpture court. The outer skin is Fibre Cement Rainscreen in Chalk, cut on site to follow the radius and fixed with concealed clips for a seamless, monolithic read. Board-formed concrete forms the plinth and the garden wall, its board grain echoing the timber formwork used during the build.',
    quote:
      'We wanted one material that could be both precise and gentle. The fibre cement boards gave us crisp edges and a surface that quietly reflects the garden light.',
    attribution: 'Kenji Mori, design lead',
    materials: [
      { slug: 'fibre-cement-rainscreen', note: '320 m² · chalk, concealed fix' },
      { slug: 'board-formed-concrete', note: '85 m² · natural grey, plinth' },
      { slug: 'reeded-glass', note: '22 m² · low iron, entry screen' },
    ],
  },
  {
    slug: 'mesa-house',
    title: 'Mesa House',
    location: 'Austin, Texas',
    year: '2024',
    typology: 'Family residence',
    image: 'project-mesa-house.webp',
    imagePosition: '50% 55%',
    summary:
      'A calm, horizontal family home under a live oak, pairing board-formed concrete with warm timber and blackened steel.',
    story:
      'The house is arranged as two low bars around a shaded terrace. Board-Formed Concrete in Natural Grey anchors the street elevation and garden wall, while Fumed Oak soffits and screens soften the glazed living spaces. Blackened Steel was used for the front door surround, fireplace panel and the open tread stair.',
    quote:
      'The concrete has a softness you don’t expect. Every panel shows the timber grain, so the house feels hand-made rather than poured.',
    attribution: 'Elena Ruiz, studio principal',
    materials: [
      { slug: 'board-formed-concrete', note: '210 m² · natural grey, walls' },
      { slug: 'fumed-oak-cladding', note: '95 m² · natural oil, soffits' },
      { slug: 'blackened-steel-sheet', note: '14 sheets · waxed, stair & panels' },
    ],
  },
  {
    slug: 'salon-verde',
    title: 'Salon Verde',
    location: 'Cairo, Egypt',
    year: '2023',
    typology: 'Members’ lounge',
    image: 'project-salon-verde.webp',
    imagePosition: '50% 50%',
    summary:
      'A warm, low-lit members’ lounge in Zamalek where lime plaster, walnut slats and bronze create a cocooning atmosphere.',
    story:
      'The design team stripped the apartment back to its shell and rebuilt the rooms in layers of warm material. Roman Lime Plaster in Travertine Warm wraps the walls and ceilings, while Acoustic Walnut Slat panels absorb the hum of conversation. Patinated Bronze appears at the bar front and as slim trims around the arched openings.',
    quote:
      'Guests always reach out and touch the walls. The plaster and walnut give the room a softness that no paint or wallpaper could.',
    attribution: 'Layla Mansour, interior designer',
    materials: [
      { slug: 'roman-lime-plaster', note: '64 bags · travertine warm' },
      { slug: 'acoustic-walnut-slat', note: '46 panels · natural walnut' },
      { slug: 'patinated-bronze-panel', note: '9 m² · brushed bronze, bar front' },
    ],
  },
]

export const PROCESS_STEPS = [
  {
    index: '01',
    title: 'Source',
    text: 'We buy direct from quarries, forests and foundries we have worked with for years, choosing blocks and batches by hand.',
  },
  {
    index: '02',
    title: 'Finish',
    text: 'Every surface is worked in our own workshops — fumed, brushed, honed, blackened or oiled — never pulled off a shelf.',
  },
  {
    index: '03',
    title: 'Sample',
    text: 'Touch and compare up to six finishes in your own light. Sample boxes are hand-cut and dispatched within two working days.',
  },
  {
    index: '04',
    title: 'Deliver',
    text: 'Materials are packed by project, with a named contact watching lead times from confirmation to the site gate.',
  },
]

export const TRADE_BENEFITS = [
  {
    index: '01',
    title: 'Trade pricing',
    text: 'Tiered discounts of 8–20% off list on all materials, applied automatically to your project quotes and orders.',
  },
  {
    index: '02',
    title: 'Specification support',
    text: 'A named materials advisor helps with finish selection, custom formats, samples and technical documentation.',
  },
  {
    index: '03',
    title: 'Priority production',
    text: 'Reserved workshop capacity for approved practices, with priority dispatch on sample boxes and stock items.',
  },
  {
    index: '04',
    title: 'Flexible terms',
    text: 'Net 30 trade credit on approved accounts, consolidated invoicing and consolidated delivery for multi-phase projects.',
  },
]

export const TRADE_STEPS = [
  { index: '01', title: 'Apply', text: 'Tell us about your practice and the kind of projects you specify.' },
  { index: '02', title: 'Review', text: 'We reply within one working day to confirm your tier and ask for any missing details.' },
  { index: '03', title: 'Specify', text: 'Your advisor sets up a project board, pricing and samples — then stays with you through delivery.' },
]

export const FAQS = [
  {
    q: 'How do I place an order?',
    a: 'Add materials and finishes to your order, then send the request from the checkout page. Our trade desk checks stock and lead times and replies with a proforma invoice — no payment is taken on the website.',
  },
  {
    q: 'Can I order samples first?',
    a: 'Yes. Our sample box is complimentary and holds up to six finishes. Choose your finishes on the Samples page and we aim to dispatch within two working days.',
  },
  {
    q: 'How is freight calculated?',
    a: 'Standard delivery is complimentary on orders of $1,500 or more; below that, a flat $120 estimate applies. Priority delivery is $240 below the threshold and $140 above it. Collection from our Cairo warehouse is free. Final freight is confirmed on your proforma invoice.',
  },
  {
    q: 'What are the lead times?',
    a: 'Stock items ship within 2–3 working days. Made-to-order materials typically take 2–6 weeks depending on finish and quantity; each product page shows its current lead time, and we confirm the exact date in writing.',
  },
  {
    q: 'How do I pay?',
    a: 'Approved trade accounts can pay on Net 30 credit terms. Otherwise we issue a proforma invoice with bank transfer details, and production is released once payment clears.',
  },
  {
    q: 'Do you ship outside Egypt?',
    a: 'Yes — we ship internationally by air or sea freight. Share your delivery address in the order request and we will quote freight and duties with your proforma invoice.',
  },
]

export const STATS = [
  { value: '16', label: 'House materials' },
  { value: '6', label: 'Material families' },
  { value: '48', label: 'Finishes by hand' },
  { value: '2 days', label: 'Sample dispatch' },
]
