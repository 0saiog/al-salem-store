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
    slug: 'nile-quarter',
    title: 'Nile Quarter',
    location: 'New Cairo, Egypt',
    year: '2025',
    typology: 'Mixed-use residential',
    image: 'project-nile-quarter.webp',
    imagePosition: '50% 50%',
    summary:
      'Six residential blocks and a podium of shops poured in a single 14-month programme, with every truckload batched to a Cairo mixer schedule.',
    story:
      'The main contractor ran three pours a week across two towers and a podium. We supplied C30/37 and C35/40 ready-mix from plants in 6th of October and Obour, backed by B400B rebar cut and bundled to the bar schedule and palletised CEM I cement for the blockwork and screeds. Batch tickets, mill certificates and delivery notes were filed against each pour record.',
    quote:
      'The pour dates held. When you are placing 400 m³ a week, a supplier who confirms the night before and arrives on time is worth more than a lower rate.',
    attribution: 'Ahmed Farouk, site director',
    materials: [
      { slug: 'ready-mix-concrete', note: '3,800 m³ · C30/37 & C35/40' },
      { slug: 'deformed-rebar', note: '420 t · 12 & 16 mm B400B' },
      { slug: 'portland-cement', note: '1,600 bags · CEM I 42.5N' },
    ],
  },
  {
    slug: 'sahel-villas',
    title: 'Sahel Villas',
    location: 'North Coast, Egypt',
    year: '2024',
    typology: 'Coastal villas',
    image: 'project-sahel-villas.webp',
    imagePosition: '50% 50%',
    summary:
      'A row of beachfront villas built for salt air and winter rain, with AAC walls, torch-on roof terraces and a porcelain rainscreen.',
    story:
      'Coastal exposure drove every specification. AAC blocks were laid with thin-bed adhesive for straight, insulated walls, roof terraces were built up over XPS boards sealed with SBS torch-on membrane and finished with 80 mm pavers, and the seaward elevation was clad in Charcoal Structured porcelain on aluminium rails — all carried north from our Shaq El-Thoaban yard on the same delivery schedule.',
    quote:
      'Two winters in, not a single damp patch on the terraces. The membrane detailing and the XPS build-up have done their job.',
    attribution: 'Dalia Samir, project engineer',
    materials: [
      { slug: 'aac-block', note: '9,400 blocks · 200 mm external' },
      { slug: 'waterproofing-membrane', note: '310 rolls · 4 mm SBS torch-on' },
      { slug: 'porcelain-facade-tile', note: '740 m² · Charcoal Structured' },
    ],
  },
  {
    slug: 'ramadan-hub',
    title: 'Ramadan Hub',
    location: '10th of Ramadan City, Egypt',
    year: '2024',
    typology: 'Logistics & light industrial',
    image: 'project-ramadan-hub.webp',
    imagePosition: '50% 50%',
    summary:
      'A 28,000 m² distribution shed with a hot-rolled steel frame, ground-bearing slab and a heavily trafficked yard.',
    story:
      'The steel frame was erected on roller-shutter schedules from our section stock — HEA 200 columns, IPN 240 rafters and SHS bracing — while the slab was reinforced with A193 and A252 mesh sheets and placed on a crushed limestone base course. The yard was finished with 80 mm charcoal pavers and kerbed with base-course shoulders sized for articulated trucks.',
    quote:
      'Deliveries arrived in erection order. The frame went up ahead of programme, and the slab was ready for racking on the date we promised the tenant.',
    attribution: 'Mostafa El-Gohary, construction manager',
    materials: [
      { slug: 'steel-sections', note: '310 t · HEA 200, IPN 240 & SHS' },
      { slug: 'reinforcement-mesh', note: '2,600 sheets · A193 & A252' },
      { slug: 'base-course', note: '1,900 t · crushed limestone 0/31.5' },
    ],
  },
  {
    slug: 'zamalek-club',
    title: 'Zamalek Club',
    location: 'Zamalek, Cairo',
    year: '2023',
    typology: 'Sports & social club',
    image: 'project-zamalek-club.webp',
    imagePosition: '50% 50%',
    summary:
      'A members’ club refurbishment in the heart of Cairo: repaved courts, insulated roofs and restored fair-faced brick walls.',
    story:
      'Work was phased around the club’s calendar, with deliveries booked for early mornings through narrow Zamalek streets. Old roofs were stripped, re-laid over 50 mm XPS boards and finished with waterproofing membrane and terracotta pavers; exposed red brick walls were repaired with face-grade units and lime mortar, while a new terrace was paved and edged with charcoal units for heavy footfall.',
    quote:
      'They planned every load around our members. The terraces reopened on time and the brickwork looks like it has always been there.',
    attribution: 'Sherif Nabil, facilities chair',
    materials: [
      { slug: 'interlocking-pavers', note: '1,100 m² · terracotta & charcoal' },
      { slug: 'xps-insulation', note: '820 m² · 50 mm, 500 kPa' },
      { slug: 'red-clay-brick', note: '18,000 · face-grade smooth' },
    ],
  },
]

export const PROCESS_STEPS = [
  {
    index: '01',
    title: 'Specify',
    text: 'Tell us the element, the drawing and the date it has to be on site. We match grade, quantity and delivery slot to your programme.',
  },
  {
    index: '02',
    title: 'Confirm',
    text: 'Our trade desk checks stock, batch dates and mill certificates, then sends a proforma invoice with a firm price and lead time.',
  },
  {
    index: '03',
    title: 'Load',
    text: 'Materials are palletised, tagged and bundled by delivery date, with certificates and delivery notes prepared for the site file.',
  },
  {
    index: '04',
    title: 'Deliver',
    text: 'Our fleet and partner hauliers cover Cairo, the Delta, Alexandria and the coast, with honest call-ahead times to the site gate.',
  },
]

export const TRADE_BENEFITS = [
  {
    index: '01',
    title: 'Contractor pricing',
    text: 'Tiered discounts of 5–15% off list on volume orders, locked for the duration of a project framework.',
  },
  {
    index: '02',
    title: 'Technical support',
    text: 'A named materials engineer helps with mix design, submittals, test certificates and Egyptian code compliance.',
  },
  {
    index: '03',
    title: 'Scheduled deliveries',
    text: 'Reserved loading slots and priority dispatch so pours, blockwork and steel erection never wait on a truck.',
  },
  {
    index: '04',
    title: 'Flexible terms',
    text: 'Credit terms on approved accounts, consolidated monthly invoicing and delivery notes per site and per pour.',
  },
]

export const TRADE_STEPS = [
  { index: '01', title: 'Apply', text: 'Tell us about your company and the projects you have coming up.' },
  { index: '02', title: 'Review', text: 'We reply within one working day to confirm your tier and request any missing documents.' },
  { index: '03', title: 'Build', text: 'Your account manager sets up pricing and delivery slots, then stays with you from first load to final account.' },
]

export const FAQS = [
  {
    q: 'How do I place an order?',
    a: 'Add materials and grades to your order, then send the request from the checkout page. Our trade desk checks stock and delivery slots and replies with a proforma invoice — no payment is taken on the website.',
  },
  {
    q: 'Are prices in US dollars or Egyptian pounds?',
    a: 'All prices are in Egyptian pounds (EGP), exclusive of VAT, and are shown per bag, tonne, sheet or cubic metre. Final pricing, VAT and any unloading charges are confirmed on your proforma invoice.',
  },
  {
    q: 'How is delivery calculated?',
    a: 'Delivery is complimentary on orders of EGP 30,000 or more within our standard delivery zone; below that, a flat EGP 900 applies. Priority scheduled delivery is EGP 1,600 below the threshold and EGP 1,100 above it. Collection from our Shaq El-Thoaban yard is free. Final freight for Upper Egypt, Sinai and remote sites is confirmed on your proforma invoice.',
  },
  {
    q: 'What are the lead times?',
    a: 'Stocked items ship within 2–3 working days. Ready-mix concrete and long steel or rebar lengths are booked against your pour or erection date, usually 48 hours ahead; each product page shows its lead time, and we confirm dates in writing.',
  },
  {
    q: 'How do I pay?',
    a: 'Approved contractor accounts can pay on agreed credit terms. Otherwise we issue a proforma invoice with our bank transfer details, and dispatch is released once payment clears.',
  },
  {
    q: 'Do you deliver outside Cairo?',
    a: 'Yes — we deliver across Egypt. Standard rates cover Greater Cairo, the Delta and Alexandria; Upper Egypt, the Canal cities, the North Coast and Sinai are quoted per load in your proforma invoice. Share the site address and access notes in your order request.',
  },
]

export const STATS = [
  { value: '16', label: 'Core site materials' },
  { value: '6', label: 'Material families' },
  { value: '27', label: 'Governorates served' },
  { value: '48 h', label: 'Ready-mix booking' },
]
