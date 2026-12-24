import '@fontsource/caveat/latin-500.css'

export type Wish = { number: string; date: string; text: string }

function stamp(date: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="330" height="330" viewBox="0 0 110 110">
    <defs>
      <path id="top" d="M15 55a40 40 0 0 1 80 0"/>
      <path id="bottom" d="M9 55a46 46 0 0 0 92 0"/>
    </defs>
    <g transform="rotate(12 55 55)" fill="#a63832" text-anchor="middle" font-family="monospace" font-weight="bold">
      <g stroke="#a63832" fill="none">
        <circle cx="55" cy="55" r="52" stroke-width="2"/>
        <circle cx="55" cy="55" r="49.5" stroke-width=".6"/>
        <circle cx="55" cy="55" r="35"/>
        <path d="M17 45H93M17 65H93"/>
      </g>
      <text font-size="10" letter-spacing="2"><textPath xlink:href="#top" startOffset="50%">NORTH POLE</textPath></text>
      <text font-size="9" letter-spacing="1.6"><textPath xlink:href="#bottom" startOffset="50%">CHRISTMAS MAIL</textPath></text>
      <text x="55" y="58.5" font-size="10">${date}</text>
      <text x="55" y="38" font-size="14">★</text>
      <path d="M46 75h18m-14 4h10" stroke="#a63832"/>
      <circle cx="13" cy="55" r="1.8"/><circle cx="97" cy="55" r="1.8"/>
    </g></svg>`
  const image = new Image()
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  return image
}

function wrap(ctx: CanvasRenderingContext2D, text: string) {
  const lines: string[] = []
  const segments = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  for (const paragraph of text.split('\n')) {
    let line = ''
    for (const word of paragraph.split(/(\s+)/)) {
      if (line && ctx.measureText(line + word).width > 460) {
        lines.push(line)
        line = ''
      }
      for (const { segment } of segments.segment(word)) {
        if (line && ctx.measureText(line + segment).width > 460) {
          lines.push(line)
          line = ''
        }
        line += segment
      }
    }
    lines.push(line)
  }
  return lines
}

function miniature(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.fillStyle = '#b88522'
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 2 : 5
    ctx.lineTo(r * Math.sin(i * Math.PI / 5), -r * Math.cos(i * Math.PI / 5))
  }
  ctx.fill()
  ctx.fillStyle = '#285b43'
  for (let row = 0; row < 25; row++) {
    const width = row < 8 ? row : row < 15 ? row - 4 : row < 22 ? row - 8 : 2
    for (let col = -width; col <= width; col++) {
      if ((row + col) % 2 || row === 8 || row === 15) continue
      ctx.fillRect(col * 1.75 - .9, row * 1.75 + 6, 1.85, 1.85)
    }
  }
  for (const [i, [col, row]] of [[0, 4], [-3, 7], [4, 10], [-5, 13], [1, 13], [7, 17], [-8, 18], [-1, 19]].entries()) {
    ctx.fillStyle = i % 2 ? '#c99531' : '#d94b4b'
    ctx.fillRect(col * 1.75 - 1.4, row * 1.75 + 5.5, 2.8, 2.8)
  }
  ctx.restore()
}

export async function drawWish(canvas: HTMLCanvasElement, wish: Wish) {
  const seal = stamp(wish.date)
  await Promise.all([seal.decode(), document.fonts.load('500 32px Caveat').catch(() => [])])
  await document.fonts.ready
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  const size = wish.text.length > 160 ? 23 : wish.text.length > 75 ? 27 : 32
  const font = `500 ${size}px Caveat, "Segoe Print", cursive`
  ctx.font = font
  const lines = wrap(ctx, wish.text)
  const step = Math.ceil(size * 1.32)
  const rows = Math.max(Math.ceil(128 / step), lines.length)
  const height = 231 + rows * step
  // Keep line-break-heavy input within mobile canvas limits.
  const scale = Math.min(3, Math.sqrt(16_000_000 / (540 * height)), 16000 / height)
  canvas.width = Math.ceil(540 * scale)
  canvas.height = Math.ceil(height * scale)
  ctx.scale(scale, scale)
  ctx.fillStyle = '#f3efe3'
  ctx.fillRect(0, 0, 540, height)
  ctx.fillStyle = '#285b43'
  ctx.font = 'bold 12px monospace'
  ctx.letterSpacing = '2px'
  ctx.fillText('CHRISTMAS WISH', 36, 53)
  ctx.fillStyle = '#77736b'
  ctx.font = '11px monospace'
  ctx.letterSpacing = '1px'
  ctx.fillText('NO. ' + wish.number, 36, 74)
  ctx.letterSpacing = '0px'
  ctx.drawImage(seal, 405, 18, 105, 105)
  ctx.fillStyle = '#d6d0bf'
  for (let i = 1; i <= rows; i++) ctx.fillRect(36, 132 + i * step, 468, .8)
  ctx.fillStyle = '#242421'
  ctx.font = font
  lines.forEach((line, i) => ctx.fillText(line, 40, 125 + (i + 1) * step, 460))
  ctx.font = 'italic 17px Georgia, serif'
  ctx.fillText('Ravwolf wishes you a Merry Christmas.', 36, height - 36, 401)
  miniature(ctx, 478, height - 73)

  // Reuse one small tile of paper fibres across even very tall cards.
  const tile = document.createElement('canvas')
  tile.width = tile.height = 256
  const grain = tile.getContext('2d')!
  const pixels = grain.createImageData(256, 256)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const tone = Math.random() < .5 ? 30 : 255
    pixels.data.fill(tone, i, i + 3)
    pixels.data[i + 3] = Math.random() * 17
  }
  grain.putImageData(pixels, 0, 0)
  ctx.resetTransform()
  ctx.fillStyle = ctx.createPattern(tile, 'repeat')!
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.scale(scale / 3, scale / 3)
  ctx.fillStyle = '#f3efe3'
  for (let i = 0; i < 900; i++) {
    ctx.fillRect(1215 + Math.random() * 315, 54 + Math.random() * 315, 2, 2)
  }
}
