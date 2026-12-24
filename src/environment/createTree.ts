import { BufferAttribute, BufferGeometry, Group, Points, PointsMaterial } from 'three'

const { sin, cos, abs, PI, max, min } = Math

// A 104-cell silhouette. Heights are measured down from the star.
const tiers = [
  { top: 15, bottom: 36, inner: 0, outer: 25, lobes: 7 },
  { top: 47, bottom: 58, inner: 18, outer: 36, lobes: 8 },
  { top: 72, bottom: 89, inner: 27, outer: 45, lobes: 9 },
]

export function createTree(group: Group) {
  const geometry = new BufferGeometry()
  const positions = new BufferAttribute(new Float32Array(3 * 12000), 3)
  const colors = new BufferAttribute(new Float32Array(3 * 12000), 3)
  geometry.setAttribute('position', positions)
  geometry.setAttribute('color', colors)
  const material = new PointsMaterial({ vertexColors: true, sizeAttenuation: false })
  const points = new Points(geometry, material)
  points.frustumCulled = false
  group.add(points)

  let count = 0
  let elapsed = 0
  let lastTick = -1

  function dot(x: number, y: number, z: number, light: number, gold = false) {
    positions.setXYZ(count, x, 52 - y, z)
    if (gold) colors.setXYZ(count, light, light * .71, light * .18)
    else colors.setXYZ(count, .042 * light, .68 * light, .25 * light)
    count++
  }

  // Sample a fluted 3D skirt, keeping only the nearest surface per grid cell.
  const depth = new Float32Array(104 * 100)
  const shade = new Float32Array(depth.length)
  function draw(turn: number) {
    count = 0
    depth.fill(-1)
    const scale = 1 + .055 * turn
    const yaw = turn * 1.04
    for (const [index, tier] of tiers.entries()) {
      for (let i = -160; i <= 160; i++) {
        const angle = i * PI / 320
        const a = angle + yaw + index * .32
        const lobe = (1 + cos(tier.lobes * a)) / 2
        const front = cos(angle)
        const edge = sin(angle)
        const tip = tier.bottom + (index + 2) * front * lobe
        const start = tier.top + (index ? front * (1.5 - lobe) : 0)
        const light = .64 + .27 * cos(angle + .8) + .15 * sin(a * tier.lobes)
        for (let j = 0; j <= 84; j++) {
          const t = j / 84
          const radius = (tier.inner + (tier.outer - tier.inner) * t) *
            (1 - .105 * (1 - lobe) * t) * scale
          const x = Math.round(edge * radius)
          const y = Math.round(start + (tip - start) * t)
          const k = y * 100 + x + 50
          const z = radius * front
          if (z <= depth[k]) continue
          depth[k] = z
          const hollow = cos(a * tier.lobes + 1.4 + index) + cos(7 * (t - .57))
          const shadow = max(0, cos(a * 3.2 - 3)) * turn
          shade[k] = (light - .32 * t * t + .09 * lobe) *
            (1 - min(1, max(0, hollow - 1.48) * 2.7)) * (1 - .84 * shadow)
        }
      }
    }

    for (let k = 0; k < depth.length; k++) {
      if (depth[k] < 0) continue
      const x = k % 100 - 50
      const y = Math.floor(k / 100)
      const light = shade[k]
      const grain = ((k * 2654435761) >>> 24) / 256
      const threshold = (x + y) % 2 ? .09 + grain * .19 : .85 + grain * .64
      if (light > threshold) dot(x, y, depth[k], min(1, .05 + light * light * (.78 + grain * .32)))
    }

    for (let y = 96; y <= 104; y++) {
      for (let x = -6; x <= 6; x++) {
        if ((x + y) % 2 || abs(x) > min(6, y - 94)) continue
        dot(x, y, 0, .75 - .04 * (x + 6) - .035 * (y - 96))
      }
    }

    // Project a five-point outline as the crown turns.
    for (let i = 0; i < 10; i++) {
      const a = i * PI / 5
      const b = a + PI / 5
      const r = i % 2 ? 3 : 7
      for (let j = 0; j < 3; j++) {
        const u = j / 3
        const x = sin(a) * r * (1 - u) + sin(b) * (10 - r) * u
        const y = cos(a) * r * (1 - u) + cos(b) * (10 - r) * u
        dot(x * cos(yaw) * 1.12, 6.5 - y * .92, x * sin(yaw), .95, true)
      }
    }
    geometry.setDrawRange(0, count)
    positions.needsUpdate = colors.needsUpdate = true
  }

  function resize(width: number, height: number) {
    const unit = min(height * .0075, width * .0097)
    group.scale.setScalar(unit)
    material.size = max(1, unit * .98)
    lastTick = -1
  }

  function update(delta: number) {
    elapsed += delta
    const tick = Math.floor(elapsed * 20)
    if (lastTick === tick) return false
    lastTick = tick
    const phase = (elapsed % 10) / 10
    const t = min(1, max(0, (min(phase, 1 - phase) - .06) / .32))
    draw(t * t * (3 - 2 * t))
    return true
  }

  return { resize, update }
}
