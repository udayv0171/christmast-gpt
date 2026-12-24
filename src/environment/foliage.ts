import { BufferAttribute, BufferGeometry, Float32BufferAttribute, Group, Points, PointsMaterial } from 'three'
import { treeConfig } from './treeConfig'

export const tiers = [
  { top: 15, bottom: 39, inner: 0, outer: 25, lobes: 7 },
  { top: 42, bottom: 58, inner: 18, outer: 36, lobes: 8 },
  { top: 72, bottom: 89, inner: 27, outer: 45, lobes: 9 },
]

// Both the garlands and the needles use the same fluted surface.
export function surface(index: number, angle: number, t: number) {
  const tier = tiers[index]
  const lobe = (1 + Math.cos(tier.lobes * (angle + index * .32))) / 2
  const radius = (tier.inner + (tier.outer - tier.inner) * t) * (1 - .105 * (1 - lobe) * t)
  const start = tier.top + (index ? 1.5 - lobe : 0)
  const tip = tier.bottom + (index + 2) * lobe
  return { radius, y: 52 - start - t * (tip - start), lobe }
}

export function createFoliage(group: Group) {
  const xyz: number[] = []
  const attributes: number[] = []
  let seed = 712
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  const density = treeConfig.particleDensity
  for (let n = 0; n <= tiers.length; n++) {
    const trunk = n === tiers.length
    const tier = tiers[n] ?? { top: 96, bottom: 104, inner: 5, outer: 6, lobes: 0 }
    const rows = Math.round((tier.bottom - tier.top) * density)
    for (let row = 0; row <= rows; row++) {
      const radius = tier.inner + (tier.outer - tier.inner) * row / rows
      const samples = Math.max(1, Math.round(2 * Math.PI * radius * density))
      for (let j = 0; j < samples; j++) {
        // Stagger rows with a low-discrepancy offset and break up regular bands.
        const angle = (j + (row * .618034 % 1) + .34 * (random() - .5)) * 2 * Math.PI / samples
        const t = (row + .45 * (random() - .5)) / rows
        const { radius: r, y, lobe } = trunk
          ? { radius, y: -44 - 8 * t, lobe: 0 }
          : surface(n, angle, t)
        const phase = (angle + n * .32) * tier.lobes
        const hollow = Math.cos(phase + 1.4 + n) + Math.cos(7 * (t - .57))
        const shade = (.76 + .15 * Math.sin(phase) + .1 * lobe - .33 * t * t) *
          (1 - Math.min(.96, Math.max(0, hollow - 1.48) * 2.7))
        const order = ((j * 5 + row * 3) % 8 + random()) / 8
        if (order > .56 + .42 * shade + .08 * random()) continue
        const x = Math.sin(angle) * r
        xyz.push(x, y, Math.cos(angle) * r)
        const patch = .09 * Math.sin(x * .38 - y * .59) + .06 * Math.cos(x * .74 + y * .22)
        const rank = (n === 0 ? t * t : t * (.75 + .25 * t)) + patch + .18 * (random() - .5)
        attributes.push(n, Math.max(.008 + random() * .04, rank), shade * (.82 + random() * .3), random())
      }
    }
  }

  const data = new Float32Array(attributes)
  const positions = new Float32BufferAttribute(xyz, 3)
  const colors = new BufferAttribute(new Float32Array(xyz.length), 3)
  const settled = new Float32Array(positions.count)
  const indices = new BufferAttribute(new Uint32Array(positions.count), 1)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', positions)
  geometry.setAttribute('color', colors)
  geometry.setIndex(indices)
  const material = new PointsMaterial({ vertexColors: true, sizeAttenuation: false })
  const points = new Points(geometry, material)
  points.name = 'Foliage and trunk'
  group.add(points)

  const visible = new Uint8Array(120 * 100)
  function hit(x: number, y: number) {
    const col = Math.round((x - group.position.x) / group.scale.x) + 50
    const row = Math.round(60 - y / group.scale.y)
    if (col < 1 || col > 98) return false
    for (let r = row - 1; r <= row + 1; r++) {
      for (let c = col - 1; c <= col + 1; c++) if (visible[r * 100 + c]) return true
    }
    return false
  }

  function update(dt: number, coverage: Float32Array, flash: number, impulse: number,
    scatter: (x: number, y: number, speed: number) => void) {
    // Use the group matrix for hit testing and snow release, without moving vertices.
    group.updateMatrix()
    const m = group.matrix.elements
    const unit = group.scale.x
    visible.fill(0)
    let count = 0
    for (let i = 0; i < positions.count; i++) {
      const k = i * 4
      const tier = data[k]
      const grain = data[k + 3]
      const old = settled[i]
      const covered = tier < 3 && data[k + 1] < coverage[tier]
      const snow = settled[i] = covered ? Math.min(1, old + dt * 5) : Math.max(0, old - dt * 4)
      const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i)
      const front = (m[2] * x + m[10] * z) / unit
      if (front < 0) continue
      const px = (m[0] * x + m[8] * z) / unit
      const py = (m[1] * x + m[5] * y + m[9] * z) / unit
      // Thin the projected edges to prevent solid bands at grazing angles.
      if (front < Math.abs(px) * (.86 * grain - .06)) continue
      indices.setX(count++, i)
      const light = data[k + 2] * (.88 - .34 * px / (front + Math.abs(px) + .01))
      const wave = Math.max(0, 1 - Math.abs(52 - y - (flash - .12) * 115) / 17)
      const white = snow * (.76 + .23 * grain) + .24 * wave * wave
      const green = Math.min(1, .025 + light * light) * (1 - snow)
      colors.setXYZ(i, (.027 + grain * .026) * green + white, .68 * green + white, (.22 + grain * .06) * green + white)
      if (tier === 3 || light < .12) continue
      visible[Math.round(60 - py) * 100 + Math.round(px) + 50] = 1
      if (impulse && !covered && old > .65 && grain < .09) {
        scatter(px * unit + group.position.x, py * unit, impulse)
      }
    }
    geometry.setDrawRange(0, count)
    indices.needsUpdate = colors.needsUpdate = true
  }

  return { hit, update, resize(size: number) { material.size = size } }
}
