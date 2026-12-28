// Re-downloads the demo photography used by the storefront.
// Sources: Unsplash (Unsplash License) and Pexels (Pexels License).
// Usage: node scripts/download-assets.mjs
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const root = join(process.cwd(), 'public', 'images')
await mkdir(root, { recursive: true })

const unsplash = (id, w, h) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&crop=entropy&q=80&fm=webp`
const pexels = (id, w, h) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&h=${h}&fit=crop&fm=webp`

const portrait = [1000, 1250]
const landscape = [1600, 1100]

const assets = [
  // Hero
  ['hero-brutalist.webp', unsplash('1784407089139-0ea7d4c10c0d', 2200, 1500)],

  // Category tiles
  ['cat-concrete.webp', unsplash('1787228770216-669baf984e87', 1400, 900)],
  ['cat-stone.webp', unsplash('1789659529658-4ceaf4777f72', 1400, 900)],
  ['cat-timber.webp', unsplash('1794671602268-5e408d0b937c', 1400, 900)],
  ['cat-metal.webp', pexels('2038438', 1400, 900)],
  ['cat-glass.webp', unsplash('1780369088540-e74ded48209e', 1400, 900)],
  ['cat-facades.webp', unsplash('1761461535420-3c7fa9f379d0', 1400, 900)],

  // Product imagery — primary (4:5)
  ['p-board-formed-concrete.webp', unsplash('1787228770216-669baf984e87', ...portrait)],
  ['p-basalt-microcement.webp', unsplash('1635284305301-e485d088bf94', ...portrait)],
  ['p-roman-lime-plaster.webp', unsplash('1785850564762-e046c16fbcf9', ...portrait)],
  ['p-tidal-travertine.webp', unsplash('1789659529658-4ceaf4777f72', ...portrait)],
  ['p-verde-alpi-marble.webp', pexels('4705929', ...portrait)],
  ['p-sienna-limestone.webp', unsplash('1779620507270-166dc1aced26', ...portrait)],
  ['p-fumed-oak-cladding.webp', unsplash('1675528030748-d463ab87e8d5', ...portrait)],
  ['p-silver-larch-rainscreen.webp', unsplash('1648212947347-0703c653e06a', ...portrait)],
  ['p-acoustic-walnut-slat.webp', unsplash('1761773851037-d87ad6511baa', ...portrait)],
  ['p-blackened-steel.webp', unsplash('1585314062340-f1a5a7c9328d', ...portrait)],
  ['p-patinated-bronze.webp', pexels('7605492', ...portrait)],
  ['p-reeded-glass.webp', unsplash('1759036506873-9943261d4c55', ...portrait)],
  ['p-seeded-glass-block.webp', pexels('5512664', ...portrait)],
  ['p-terracotta-baguette.webp', unsplash('1761461535420-3c7fa9f379d0', ...portrait)],
  ['p-perforated-aluminium.webp', pexels('18354699', ...portrait)],
  ['p-fibre-cement-rainscreen.webp', pexels('34247761', ...portrait)],

  // Product imagery — secondary (4:5)
  ['alt-board-formed-concrete.webp', unsplash('1579492450119-80542d516179', ...portrait)],
  ['alt-basalt-microcement.webp', unsplash('1604233193955-0785a88e4d9c', ...portrait)],
  ['alt-roman-lime-plaster.webp', unsplash('1604147706283-d7119b5b822c', ...portrait)],
  ['alt-tidal-travertine.webp', unsplash('1788204997096-e47f1ca20e4b', ...portrait)],
  ['alt-verde-alpi-marble.webp', unsplash('1789815980512-5ff804bd31ba', ...portrait)],
  ['alt-sienna-limestone.webp', unsplash('1652792701770-6ce1f2cea1ea', ...portrait)],
  ['alt-fumed-oak-cladding.webp', unsplash('1783108808845-0cbb1f0ef661', ...portrait)],
  ['alt-silver-larch-rainscreen.webp', unsplash('1785709647217-74cd405f33e4', ...portrait)],
  ['alt-acoustic-walnut-slat.webp', unsplash('1794671602268-5e408d0b937c', ...portrait)],
  ['alt-blackened-steel.webp', pexels('17709770', ...portrait)],
  ['alt-patinated-bronze.webp', pexels('30484971', ...portrait)],
  ['alt-reeded-glass.webp', unsplash('1747301136652-63964ac1fd95', ...portrait)],
  ['alt-seeded-glass-block.webp', pexels('11161278', ...portrait)],
  ['alt-terracotta-baguette.webp', unsplash('1786626520648-7585b409dc39', ...portrait)],
  ['alt-perforated-aluminium.webp', pexels('2038438', ...portrait)],
  ['alt-fibre-cement-rainscreen.webp', unsplash('1775305381837-4d30617eeb7c', ...portrait)],

  // Editorial / projects
  ['project-hero.webp', unsplash('1785709647217-74cd405f33e4', ...landscape)],
  ['project-casa-atlantica.webp', unsplash('1783108808845-0cbb1f0ef661', ...landscape)],
  ['project-koya-house.webp', unsplash('1788440890075-8bc3ae9e31d6', ...landscape)],
  ['project-mesa-house.webp', unsplash('1600585154340-be6161a56a0c', ...landscape)],
  ['project-salon-verde.webp', unsplash('1600585154526-990dced4db0d', ...landscape)],
  ['trade-hero.webp', unsplash('1600607687920-4e2a09cf159d', ...landscape)],
]

async function download([file, url]) {
  const res = await fetch(url, { redirect: 'follow' })
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`)
  const type = res.headers.get('content-type') ?? ''
  if (!type.startsWith('image/')) throw new Error(`${file}: unexpected ${type}`)
  await writeFile(join(root, file), Buffer.from(await res.arrayBuffer()))
  return file
}

const queue = [...assets]
const failed = []
await Promise.all(
  Array.from({ length: 5 }, async () => {
    while (queue.length) {
      const item = queue.shift()
      if (!item) break
      try {
        let lastError
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            await download(item)
            lastError = undefined
            break
          } catch (error) {
            lastError = error
          }
        }
        if (lastError) throw lastError
      } catch (error) {
        failed.push(`${item[0]}: ${error.message}`)
      }
    }
  }),
)

if (failed.length) {
  console.error('Failed downloads:\n' + failed.join('\n'))
  process.exit(1)
}
console.log(`Downloaded ${assets.length} assets to public/images`)
