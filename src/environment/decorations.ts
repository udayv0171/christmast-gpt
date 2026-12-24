import { BufferAttribute, BufferGeometry, Color, Group, Points, PointsMaterial } from 'three'

import { surface, tiers } from './foliage'

const gold = new Color('#F5C76B')
const white = new Color('#FFF1CF')
const baubles = [new Color('#D94B4B'), gold, new Color('#BAC3CC')]

export function createDecorations(group: Group) {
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

  let depth = 0
  function pixel(x: number, y: number, color: Color, strength: number) {
    positions.setXYZ(count, x, y, depth)
    colors.setXYZ(count++, color.r * strength, color.g * strength, color.b * strength)
  }

  const anchors: Array<{ ax: number; az: number; anchor: ReturnType<typeof surface>; i: number; n: number; lamp: boolean }> = []
  for (let n = 0; n < tiers.length; n++) {
    // Full rings keep the visible ornament count steady through every turn.
    const bulbs = 19 + 4 * n
    for (let i = 0; i < bulbs + 9; i++) {
      const lamp = i < bulbs
      const angle = lamp ? i * 2 * Math.PI / bulbs : (i - bulbs) * 2 * Math.PI / 9 + .11 * n
      const t = lamp ? .68 + .105 * Math.cos(5 * angle + n) : .34 + .073 * Math.sin(i * 17)
      const anchor = surface(n, angle, t)
      const ax = (anchor.radius + .55) * Math.sin(angle)
      const az = (anchor.radius + .55) * Math.cos(angle)
      anchors.push({ ax, az, anchor, i, n, lamp })
    }
  }

  function draw(time: number) {
    count = 0
    points.quaternion.copy(group.quaternion).invert()
    const m = group.matrix.elements
    const unit = group.scale.x
    for (let k = 0; k < anchors.length; k++) {
      const { ax, az, anchor, i, n, lamp } = anchors[k]
      if (m[2] * ax + m[10] * az < .18 * unit * anchor.radius) continue
      const x = (m[0] * ax + m[8] * az) / unit
      const y = (m[1] * ax + m[5] * anchor.y + m[9] * az) / unit
      depth = (m[2] * ax + m[6] * anchor.y + m[10] * az) / unit + 2
      if (lamp) {
        const light = (i + n) % 3 ? gold : white
        const brightness = .86 + .14 * Math.sin(time * (1.4 + i * .1) + i * 4 + n)
        for (let j = 0; j < 4; j++) pixel(x + (j % 2 - .5) * .46, y + ((j >> 1) - .5) * .46, light, brightness)
      } else {
        const color = baubles[(i + n) % 3]
        pixel(x, y + 1.38, gold, .7)
        for (let row = -2; row <= 2; row++) {
          for (let col = -2; col <= 2; col++) {
            if (Math.abs(row * col) === 4) continue
            const highlight = row === -1 && col === -1
            pixel(x + col * .46, y - row * .46, highlight ? white : color, highlight ? .9 : .78 - .1 * (row + col))
          }
        }
      }
    }
    geometry.setDrawRange(0, count)
    positions.needsUpdate = colors.needsUpdate = true
  }

  return { draw, resize(unit: number) { material.size = Math.max(1, unit * .49) } }
}
