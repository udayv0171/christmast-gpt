import { BufferAttribute, BufferGeometry, Color, Group, Points, PointsMaterial } from 'three'

type Tier = { top: number; bottom: number; inner: number; outer: number; lobes: number }

const gold = new Color('#F5C76B')
const white = new Color('#FFF1CF')
const baubles = [new Color('#D94B4B'), gold, new Color('#BAC3CC')]

export function createDecorations(group: Group, tiers: Tier[]) {
  const geometry = new BufferGeometry()
  const positions = new BufferAttribute(new Float32Array(1024 * 3), 3)
  const colors = new BufferAttribute(new Float32Array(1024 * 3), 3)
  geometry.setAttribute('position', positions)
  geometry.setAttribute('color', colors)
  const material = new PointsMaterial({ vertexColors: true, sizeAttenuation: false })
  const points = new Points(geometry, material)
  points.frustumCulled = false
  group.add(points)
  let count = 0

  function pixel(x: number, y: number, color: Color, strength: number) {
    positions.setXYZ(count, x, 52 - y, 50)
    colors.setXYZ(count++, color.r * strength, color.g * strength, color.b * strength)
  }

  function draw(yaw: number, scale: number, time: number) {
    count = 0
    for (let n = 0; n < tiers.length; n++) {
      const tier = tiers[n]
      // Continue the strands around the sides so new lights appear as the tree turns.
      const bulbs = 11 + 2 * n
      for (let i = 0; i < bulbs + 5; i++) {
        const lamp = i < bulbs
        const angle = lamp ? -1.28 + i * 3.58 / (bulbs - 1) : -1.05 + (i - bulbs) * .77 + .11 * n
        const view = angle - yaw
        if (Math.abs(view) > 1.38) continue
        const phase = angle + n * .32
        const lobe = (1 + Math.cos(tier.lobes * phase)) / 2
        const t = lamp ? .68 + .105 * Math.cos(5 * angle + n) : .34 + .073 * Math.sin(i * 17)
        const radius = (tier.inner + (tier.outer - tier.inner) * t) * (1 - .105 * (1 - lobe) * t) * scale
        const front = Math.cos(view)
        const start = tier.top + (n ? front * (1.5 - lobe) : 0)
        const end = tier.bottom + (n + 2) * front * lobe
        const x = radius * Math.sin(view)
        const y = start + t * (end - start)
        if (lamp) {
          const light = (i + n) % 3 ? gold : white
          const brightness = .86 + .14 * Math.sin(time * (1.4 + i * .1) + i * 4 + n)
          for (let j = 0; j < 4; j++) pixel(x + (j % 2 - .5) * .46, y + ((j >> 1) - .5) * .46, light, brightness)
        } else {
          const color = baubles[(i + n) % 3]
          pixel(x, y - 1.38, gold, .7)
          for (let row = -2; row <= 2; row++) {
            for (let col = -2; col <= 2; col++) {
              if (Math.abs(row * col) === 4) continue
              const highlight = row === -1 && col === -1
              pixel(x + col * .46, y + row * .46, highlight ? white : color, highlight ? .9 : .78 - .1 * (row + col))
            }
          }
        }
      }
    }
    geometry.setDrawRange(0, count)
    positions.needsUpdate = colors.needsUpdate = true
  }

  return { draw, resize(unit: number) { material.size = Math.max(1, unit * .49) } }
}
