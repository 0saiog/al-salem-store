// Re-downloads the demo photography used by the storefront.
// Source: Pexels (Pexels License) — https://www.pexels.com/license/
// Usage: node scripts/download-assets.mjs
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const root = join(process.cwd(), 'public', 'images')
await mkdir(root, { recursive: true })

const pexels = (id, w, h) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&h=${h}&fit=crop&fm=webp`

const portrait = [1000, 1250]
const landscape = [1600, 1100]

const assets = [
  // Hero
  ['hero-site.webp', pexels(15532135, 2200, 1500)],

  // Category tiles
  ['cat-cement.webp', pexels(37121348, 1400, 900)],
  ['cat-steel.webp', pexels(36003987, 1400, 900)],
  ['cat-aggregates.webp', pexels(16466053, 1400, 900)],
  ['cat-masonry.webp', pexels(33160441, 1400, 900)],
  ['cat-insulation.webp', pexels(5511085, 1400, 900)],
  ['cat-finishes.webp', pexels(17334586, 1400, 900)],

  // Product imagery — primary (4:5)
  ['p-portland-cement.webp', pexels(29817952, ...portrait)],
  ['p-ready-mix-concrete.webp', pexels(37121406, ...portrait)],
  ['p-repair-mortar.webp', pexels(38561968, ...portrait)],
  ['p-deformed-rebar.webp', pexels(5623179, ...portrait)],
  ['p-reinforcement-mesh.webp', pexels(36398160, ...portrait)],
  ['p-steel-sections.webp', pexels(36003978, ...portrait)],
  ['p-limestone-aggregate.webp', pexels(10921738, ...portrait)],
  ['p-washed-sand.webp', pexels(38862399, ...portrait)],
  ['p-base-course.webp', pexels(7690440, ...portrait)],
  ['p-red-clay-brick.webp', pexels(14484353, ...portrait)],
  ['p-aac-block.webp', pexels(15360457, ...portrait)],
  ['p-interlocking-pavers.webp', pexels(7441901, ...portrait)],
  ['p-xps-insulation.webp', pexels(5511085, ...portrait)],
  ['p-waterproofing-membrane.webp', pexels(39238328, ...portrait)],
  ['p-porcelain-facade-tile.webp', pexels(7078239, ...portrait)],
  ['p-fibre-cement-board.webp', pexels(9458996, ...portrait)],

  // Product imagery — secondary (4:5)
  ['alt-portland-cement.webp', pexels(29519165, ...portrait)],
  ['alt-ready-mix-concrete.webp', pexels(12519386, ...portrait)],
  ['alt-repair-mortar.webp', pexels(38561969, ...portrait)],
  ['alt-deformed-rebar.webp', pexels(36815365, ...portrait)],
  ['alt-reinforcement-mesh.webp', pexels(36398139, ...portrait)],
  ['alt-steel-sections.webp', pexels(36003962, ...portrait)],
  ['alt-limestone-aggregate.webp', pexels(414765, ...portrait)],
  ['alt-washed-sand.webp', pexels(4888564, ...portrait)],
  ['alt-base-course.webp', pexels(27986719, ...portrait)],
  ['alt-red-clay-brick.webp', pexels(33160441, ...portrait)],
  ['alt-aac-block.webp', pexels(11341077, ...portrait)],
  ['alt-interlocking-pavers.webp', pexels(15360454, ...portrait)],
  ['alt-xps-insulation.webp', pexels(38749883, ...portrait)],
  ['alt-waterproofing-membrane.webp', pexels(40720613, ...portrait)],
  ['alt-porcelain-facade-tile.webp', pexels(7078634, ...portrait)],
  ['alt-fibre-cement-board.webp', pexels(27728635, ...portrait)],

  // Editorial / projects
  ['project-nile-quarter.webp', pexels(34188660, ...landscape)],
  ['project-sahel-villas.webp', pexels(35372560, ...landscape)],
  ['project-ramadan-hub.webp', pexels(34111837, ...landscape)],
  ['project-zamalek-club.webp', pexels(38539357, ...landscape)],
  ['trade-hero.webp', pexels(37121403, ...landscape)],
]

async function download([file, url]) {
  const res = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0' } })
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
