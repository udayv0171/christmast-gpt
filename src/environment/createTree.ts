import { BufferAttribute, BufferGeometry, Group, Points, PointsMaterial } from 'three'

import { createDecorations } from './decorations'
import { snowConfig as config } from './snowConfig'

const { sin, cos, abs, PI, max, min } = Math

// A 104-cell silhouette. Heights are measured down from the star.
const tiers = [
  { top: 15, bottom: 39, inner: 0, outer: 25, lobes: 7 },
  { top: 42, bottom: 58, inner: 18, outer: 36, lobes: 8 },
  { top: 72, bottom: 89, inner: 27, outer: 45, lobes: 9 },
]

export function createTree(group: Group, scatter: (x: number, y: number, impulse: number) => void) {
  const geometry = new BufferGeometry()
  const positions = new BufferAttribute(new Float32Array(3 * 12000), 3)
  const colors = new BufferAttribute(new Float32Array(3 * 12000), 3)
  geometry.setAttribute('position', positions)
  geometry.setAttribute('color', colors)
  const material = new PointsMaterial({ vertexColors: true, sizeAttenuation: false })
  const points = new Points(geometry, material)
  points.frustumCulled = false
  group.add(points)
  const decorations = createDecorations(group, tiers)

  let flash = 2
  let count = 0
  let elapsed = 0
  let lastTick = -1

  let flare = 0
  function dot(x: number, y: number, z: number, light: number, gold = false) {
    positions.setXYZ(count, x, 52 - y, z)
    if (gold) colors.setXYZ(count, light, light * (.71 + .29 * flare), light * (.18 + .75 * flare))
    else colors.setXYZ(count, .042 * light, .68 * light, .25 * light)
    count++
  }

  // Sample a fluted 3D skirt, keeping only the nearest surface per grid cell.
  const depth = new Float32Array(104 * 100)
  const shade = new Float32Array(depth.length)
  const visible = new Uint8Array(depth.length)
  const settled = new Float32Array(depth.length)
  const exposure = new Float32Array(depth.length)
  const coverage = new Float32Array(tiers.length)
  let offset = 0
  let velocity = 0
  let cursor = 0
  let target = 0
  let impulse = 0

  function hit(x: number, y: number) {
    const col = Math.round((x - offset) / group.scale.x) + 50
    const row = Math.round(52 - y / group.scale.y)
    if (col < 1 || col > 98) return false
    for (let r = row - 1; r <= row + 1; r++) {
      for (let c = col - 1; c <= col + 1; c++) {
        if (visible[r * 100 + c]) return true
      }
    }
    return false
  }

  function shake(amount: number, speed: number, reduced: boolean) {
    for (let i = 0; i < coverage.length; i++) {
      coverage[i] = max(0, coverage[i] - amount * (1.1 - i * .1))
    }
    if (!reduced) {
      velocity = max(-500, min(500, velocity + speed * min(.32, amount * 6)))
      if (abs(speed) > abs(impulse)) impulse = speed
    }
    lastTick = -1
  }

  function draw(turn: number, dt: number) {
    count = 0
    depth.fill(-1)
    visible.fill(0)
    const scale = 1 + .055 * turn
    const yaw = turn * 1.04 + cursor + offset * .005
    for (let index = 0; index < tiers.length; index++) {
      const tier = tiers[index]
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
          exposure[k] = t
          const hollow = cos(a * tier.lobes + 1.4 + index) + cos(7 * (t - .57))
          const shadow = max(0, cos(a * 3.2 - 3)) * turn
          shade[k] = (light - .32 * t * t + .09 * lobe) *
            (1 - min(1, max(0, hollow - 1.48) * 2.7)) * (1 - .84 * shadow)
        }
      }
    }

    for (let k = 0; k < depth.length; k++) {
      if (depth[k] < 0) {
        settled[k] = 0
        continue
      }
      const x = k % 100 - 50
      const y = Math.floor(k / 100)
      const light = shade[k]
      const grain = ((k * 2654435761) >>> 24) / 256
      const threshold = (x + y) % 2 ? .09 + grain * .19 : .85 + grain * .64
      if (light <= threshold) {
        settled[k] = 0
        continue
      }
      visible[k] = 1
      const tier = y < 42 ? 0 : y < 72 ? 1 : 2
      // Stable, clustered patches advance down each skirt from the exposed rim.
      const patch = .09 * sin(x * .38 + y * .59) + .06 * cos(x * .74 - y * .22)
      const t = exposure[k]
      const rank = (tier === 0 ? t * t : t * (.75 + .25 * t)) + patch + .18 * (grain - .5)
      const covered = max(.008 + grain * .04, rank) < coverage[tier]
      const old = settled[k]
      if (impulse && !covered && old > .65 && grain < .48) {
        scatter(x * group.scale.x + offset, (52 - y) * group.scale.y, impulse)
      }
      const snow = settled[k] = covered ? min(1, old + dt * 5) : max(0, old - dt * 4)
      const green = min(1, .05 + light * light * (.78 + grain * .32)) * (1 - snow)
      const wave = max(0, 1 - abs(y - (flash - .12) * 115) / 17)
      const white = snow * (.76 + .23 * grain) + .24 * wave * wave
      positions.setXYZ(count, x, 52 - y, depth[k])
      colors.setXYZ(count++, .042 * green + white, .68 * green + white, .25 * green + white)
    }

    for (let y = 96; y <= 104; y++) {
      for (let x = -6; x <= 6; x++) {
        if ((x + y) % 2 || abs(x) > min(6, y - 94)) continue
        dot(x, y, 0, .75 - .04 * (x + 6) - .035 * (y - 96))
      }
    }

    decorations.draw(yaw, scale, elapsed)

    // Project a five-point outline as the crown turns.
    for (let i = 0; i < 10; i++) {
      const a = i * PI / 5
      const b = a + PI / 5
      const r = i % 2 ? 3 : 7
      for (let j = 0; j < 3; j++) {
        const u = j / 3
        const x = sin(a) * r * (1 - u) + sin(b) * (10 - r) * u
        const y = cos(a) * r * (1 - u) + cos(b) * (10 - r) * u
        dot(x * cos(yaw) * 1.12, 6.5 - y * .92, x * sin(yaw), 1.055 + .08 * sin(elapsed * 1.65), true)
      }
    }
    geometry.setDrawRange(0, count)
    positions.needsUpdate = colors.needsUpdate = true
  }

  function resize(width: number, height: number) {
    const unit = min(height * .0075, width * .0097)
    group.scale.setScalar(unit)
    decorations.resize(unit)
    material.size = max(1, unit * .98)
    lastTick = -1
  }

  let pending = 0
  function update(delta: number, reduced: boolean) {
    if (!reduced) elapsed += delta
    flash = reduced ? 2 : min(2, flash + delta)
    flare = max(0, 1 - abs(flash - .22) / .22)
    pending += delta
    if (reduced) offset = velocity = cursor = 0
    else {
      cursor += (target - cursor) * (1 - Math.exp(-delta * 4))
      velocity += (-180 * offset - config.springDamping * velocity) * delta
      offset += velocity * delta
    }
    group.position.x = offset
    const tick = Math.floor(elapsed * 20)
    if (!reduced && lastTick === tick && !impulse) return
    lastTick = tick
    for (let i = 0; i < coverage.length; i++) {
      coverage[i] = min(config.maxCoverage, coverage[i] +
        pending * config.maxCoverage / (config.accumulationSeconds * (.93 + .07 * i)))
    }
    const phase = (elapsed % 10) / 10
    const t = min(1, max(0, (min(phase, 1 - phase) - .06) / .32))
    draw(t * t * (3 - 2 * t), pending)
    impulse = pending = 0
  }

  return { resize, update, hit, shake, illuminate: () => { flash = 0 }, look: (x: number) => { target = x * .32 } }
}
