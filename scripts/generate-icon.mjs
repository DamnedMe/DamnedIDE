// Genera resources/icon.ico (16,32,48,64,128,256), resources/icon.png (512),
// src/assets/logo.png e resources/icons/<N>x<N>.png (set Linux) dal logo
// src/assets/logo.svg (o logo.png se l'SVG manca). Esegui: node scripts/generate-icon.mjs
//
// Il set denominato NxN serve a electron-builder per installare le icone nelle
// cartelle freedesktop corrette (hicolor/512x512/apps/...): con il solo
// resources/icon.png la dimensione non è deducibile e finisce in hicolor/0x0,
// che nessun desktop environment legge (icona assente su Arch/GNOME/KDE).
import { readFile, writeFile, mkdir, stat } from 'fs/promises'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'resources')

// the SVG logo (Ideal) is the source of truth; logo.png is rendered from it
let source
for (const candidate of ['src/assets/logo.svg', 'src/assets/logo.png']) {
  try { await stat(join(root, candidate)); source = join(root, candidate); break } catch { /* next */ }
}
if (!source) {
  console.error('Nessun logo trovato (logo.svg / logo.png)')
  process.exit(1)
}
console.log('Fonte logo:', source)

await mkdir(outDir, { recursive: true })

const sizes = [16, 32, 48, 64, 128, 256]

// PNG entries for the ICO (Vista+ supports PNG-compressed icons)
const pngs = []
for (const size of sizes) {
  const buf = await sharp(source, { density: 600 }).resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
  pngs.push({ size, buf })
}

// Assemble the ICO container (ICONDIR + ICONDIRENTRY + PNG data)
const header = Buffer.alloc(6)
header.writeUInt16LE(0, 0) // reserved
header.writeUInt16LE(1, 2) // type: icon
header.writeUInt16LE(pngs.length, 4)

const entries = Buffer.alloc(16 * pngs.length)
const images = []
let offset = 6 + entries.length
for (let i = 0; i < pngs.length; i++) {
  const { size, buf } = pngs[i]
  const e = i * 16
  entries.writeUInt8(size === 256 ? 0 : size, e) // width
  entries.writeUInt8(size === 256 ? 0 : size, e + 1) // height
  entries.writeUInt8(0, e + 2) // palette
  entries.writeUInt8(0, e + 3) // reserved
  entries.writeUInt16LE(1, e + 4) // planes
  entries.writeUInt16LE(32, e + 6) // bpp
  entries.writeUInt32LE(buf.length, e + 8)
  entries.writeUInt32LE(offset, e + 12)
  offset += buf.length
  images.push(buf)
}
const ico = Buffer.concat([header, entries, ...images])
await writeFile(join(outDir, 'icon.ico'), ico)

// 512px PNG for linux/mac + electron-builder fallback
const png512 = await sharp(source, { density: 600 }).resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
await writeFile(join(outDir, 'icon.png'), png512)

// Freedesktop icon set for the Linux packages: the filename carries the size,
// so electron-builder installs every icon in hicolor/<NxN>/apps/.
const linuxSizes = [16, 24, 32, 48, 64, 128, 256, 512]
const iconsDir = join(outDir, 'icons')
await mkdir(iconsDir, { recursive: true })
for (const size of linuxSizes) {
  const buf = await sharp(source, { density: 600 }).resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
  await writeFile(join(iconsDir, `${size}x${size}.png`), buf)
}

console.log(`OK: resources/icon.ico ${ico.length} bytes; resources/icon.png ${png512.length} bytes; resources/icons (${linuxSizes.join(', ')})`)

// The renderer's raster logo (status bar) follows the SVG too.
if (source.endsWith('.svg')) {
  await writeFile(join(root, 'src/assets/logo.png'), png512)
  console.log('OK: src/assets/logo.png (512)')
}
