// GitHub Pages serves 404.html for unknown paths, which lets the client-side
// router handle deep links such as /al-salem-store/materials/portland-cement.
import { copyFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const dist = join(process.cwd(), 'dist')
await copyFile(join(dist, 'index.html'), join(dist, '404.html'))
await writeFile(join(dist, '.nojekyll'), '')
console.log('postbuild: wrote dist/404.html and dist/.nojekyll')
