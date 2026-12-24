import { BufferAttribute, BufferGeometry, Group, Points, PointsMaterial } from 'three'
import { snowConfig as config } from './snowConfig'

export function createSnow(group: Group) {
  let width = 0
  let height = 0
  let time = 0
  let cursor = 0

  function pool(size: number, opacity: number) {
    const geometry = new BufferGeometry()
    const position = new BufferAttribute(new Float32Array(512 * 3), 3)
    geometry.setAttribute('position', position)
    const material = new PointsMaterial({
      size, transparent: true, opacity, depthWrite: false, sizeAttenuation: false,
    })
    const points = new Points(geometry, material)
    points.frustumCulled = false
    group.add(points)
    geometry.setDrawRange(0, 0)
    return { position, geometry, speed: new Float32Array(position.count) }
  }

  const layers = config.sizes.map((size, i) => pool(size, [.35, .64, 1][i]))
  const debris = pool(config.sizes[1], .95)
  const vx = new Float32Array(debris.position.count)

  function resize(w: number, h: number) {
    width = w
    height = h
    const total = w * h * config.density / 1e6
    layers.forEach(({ position, geometry, speed }, layer) => {
      const count = Math.min(position.count, Math.ceil(total * [.52, .35, .13][layer]))
      geometry.setDrawRange(0, count)
      for (let i = 0; i < count; i++) {
        position.setXYZ(i, (Math.random() - .5) * w, (Math.random() - .5) * h, layer ? 600 : -1)
        speed[i] = .45 + layer * .3 + Math.random() * .45
      }
      position.needsUpdate = true
    })
  }

  function scatter(x: number, y: number, impulse: number) {
    const i = cursor++ % vx.length
    debris.position.setXYZ(i, x, y, 601)
    vx[i] = impulse * .18 + (Math.sign(x) + Math.random() - .5) * (40 + Math.random() * 110)
    debris.speed[i] = 30 + Math.random() * 125
  }

  function update(dt: number) {
    time += dt
    for (let layer = 0; layer < layers.length; layer++) {
      const { position, speed, geometry } = layers[layer]
      for (let i = 0; i < geometry.drawRange.count; i++) {
        let x = position.getX(i) + config.wind * Math.sin(time * .8 + i * 7 + layer) * dt
        let y = position.getY(i) - config.fallSpeed * speed[i] * dt
        if (y < -height / 2) {
          y += height
          x = (Math.random() - .5) * width
        }
        if (Math.abs(x) > width / 2) x -= Math.sign(x) * width
        position.setXY(i, x, y)
      }
      position.needsUpdate = true
    }
    const { position, speed, geometry } = debris
    let end = 0
    for (let i = 0; i < vx.length; i++) {
      if (!position.getZ(i)) continue
      speed[i] -= 460 * dt
      const y = position.getY(i) + speed[i] * dt
      if (y < -height / 2) position.setXYZ(i, 0, -height, 0)
      else {
        position.setXY(i, position.getX(i) + vx[i] * dt, y)
        end = i + 1
      }
    }
    geometry.setDrawRange(0, end)
    position.needsUpdate = end > 0
  }

  return { resize, update, scatter }
}
