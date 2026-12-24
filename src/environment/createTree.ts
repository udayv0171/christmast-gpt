import { Group, MathUtils } from 'three'
import { createDecorations } from './decorations'
import { createFoliage, tiers } from './foliage'
import { createStar } from './star'
import { snowConfig as snow } from './snowConfig'
import { treeConfig as config } from './treeConfig'

export function createTree(group: Group, scatter: (x: number, y: number, impulse: number) => void) {
  const foliage = createFoliage(group)
  const decorations = createDecorations(group)
  const star = createStar(group)
  const coverage = new Float32Array(tiers.length)
  let elapsed = 0
  let flash = 2
  let offset = 0
  let velocity = 0
  let impulse = 0
  let dragging = false
  let lastMove = -Infinity
  let yaw = 0
  let idle = 1
  let aim = 0
  let tilt = 0
  let targetTilt = 0

  function look(x: number, y: number) {
    const nx = x / (group.scale.x * 46)
    const ny = y / (group.scale.y * 53)
    if (Math.abs(nx) > 1 || Math.abs(ny) > 1 || dragging) return
    aim = MathUtils.degToRad(config.horizontalInfluence) * MathUtils.clamp(nx * config.cursorSensitivity, -1, 1)
    targetTilt = MathUtils.degToRad(config.verticalInfluence) * MathUtils.clamp(ny * config.cursorSensitivity, -1, 1)
    lastMove = elapsed
  }

  function shake(amount: number, speed: number, reduced: boolean) {
    for (let i = 0; i < coverage.length; i++) {
      coverage[i] = Math.max(0, coverage[i] - amount * (1.1 - i * .1))
    }
    if (!reduced) {
      velocity = MathUtils.clamp(velocity + speed * Math.min(.32, amount * 6), -500, 500)
      if (Math.abs(speed) > Math.abs(impulse)) impulse = speed
    }
  }

  function resize(width: number, height: number) {
    const unit = Math.min(height * .0075, width * .0097)
    group.scale.setScalar(unit)
    decorations.resize(unit)
    const size = Math.min(config.particleSize, Math.max(1, unit * .41))
    foliage.resize(size)
    star.resize(size)
  }

  let cursor = 0
  function update(dt: number, reduced: boolean) {
    if (!reduced) {
      elapsed += dt
      const active = elapsed - lastMove < config.idleTimeout
      idle = MathUtils.damp(idle, active || dragging ? 0 : 1, config.damping, dt)
      if (!dragging) {
        yaw += config.idleRotationSpeed * idle * dt
        // Retain the last cursor offset when idle so rotation continues in place.
        if (active) cursor = MathUtils.damp(cursor, aim, config.damping, dt)
        tilt = MathUtils.damp(tilt, active ? targetTilt : 0, config.damping, dt)
      }
      velocity += (-180 * offset - snow.springDamping * velocity) * dt
      offset += velocity * dt
    } else {
      offset = velocity = tilt = 0
    }
    group.position.x = offset
    group.rotation.set(tilt, yaw + cursor + offset * .005, 0, 'XYZ')
    flash = reduced ? 2 : Math.min(2, flash + dt)
    for (let i = 0; i < coverage.length; i++) {
      coverage[i] = Math.min(snow.maxCoverage, coverage[i] +
        dt * snow.maxCoverage / (snow.accumulationSeconds * (.93 + .07 * i)))
    }
    foliage.update(dt, coverage, flash, impulse, scatter)
    decorations.draw(elapsed)
    star.update(dt, elapsed, flash, reduced)
    impulse = 0
  }

  return {
    resize, update, hit: foliage.hit, shake, look, typing: star.typing,
    drag(active: boolean) { dragging = active },
    illuminate() { flash = 0; star.typing(0, false) },
  }
}
