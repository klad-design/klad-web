import assert from 'node:assert/strict'
import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const sharp = require(require.resolve('sharp', { paths: [require.resolve('next')] }))
await mkdir('src/assets/team-fav', { recursive: true })

for (const name of await readdir('public/images/team-fav')) {
  const image = sharp(`public/images/team-fav/${name}`).resize({ width: 48, height: 65 }).ensureAlpha()
  const png = await image.clone().png().toBuffer()
  assert.deepEqual(await sharp(png).ensureAlpha().raw().toBuffer(), await image.raw().toBuffer())
  await writeFile(`src/assets/team-fav/${name.replace('.avif', '.png')}`, png)
}

console.log('Prepared 48×65 lossless thumbnails.')
