// Run node scripts/generate-icons.mjs after changing the SANKH conch.
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import sharp from 'sharp'

const file = name => fileURLToPath(new URL('../public/' + name, import.meta.url))
const conch = await readFile(file('conch.svg'), 'utf8')
const cream = '#ffefd0'

async function render(name, size, padding) {
  // The original mark has a 64-unit viewBox. Match its cream details across
  // the entire square so the platform can apply its own corner shape.
  const side = 64 + 2 * padding
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size * 2}" height="${size * 2}" viewBox="0 0 ${side} ${side}">
    <rect width="${side}" height="${side}" fill="${cream}"/>
    ${conch.replace('<svg ', `<svg x="${padding}" y="${padding}" width="64" height="64" `)}
  </svg>`
  await sharp(Buffer.from(svg)).resize(size, size).removeAlpha().png().toFile(file(name))
}

await render('icon-192.png', 192, 7)
await render('icon-512.png', 512, 7)
await render('apple-touch-icon.png', 180, 7)
// Keep the entire conch inside the central 80%-diameter circle for masks.
await render('icon-maskable-512.png', 512, 16)
