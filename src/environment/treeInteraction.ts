import { snowConfig as config } from './snowConfig'
import type { createTree } from './createTree'

export function bindTree(host: HTMLElement, tree: ReturnType<typeof createTree>, motion: MediaQueryList) {
  let id: number | undefined
  let lastX = 0
  let lastTime = 0
  let velocity = 0
  const events = new AbortController()
  const options = { signal: events.signal }

  host.addEventListener('pointerdown', e => {
    if (id !== undefined || e.button !== 0) return
    const rect = host.getBoundingClientRect()
    if (!tree.hit(e.clientX - rect.left - rect.width / 2, rect.top + rect.height / 2 - e.clientY)) return
    tree.drag(true)
    id = e.pointerId
    host.setPointerCapture(id)
    lastX = e.clientX
    lastTime = e.timeStamp
    velocity = 0
  }, options)

  host.addEventListener('pointermove', e => {
    if (id === undefined) {
      if (e.pointerType === 'mouse' && !motion.matches) {
        const rect = host.getBoundingClientRect()
        tree.look(e.clientX - rect.left - rect.width / 2, rect.top + rect.height / 2 - e.clientY)
      }
      return
    }
    if (id !== e.pointerId) return
    const dx = e.clientX - lastX
    const speed = Math.max(-1500, Math.min(1500, dx * 1000 / Math.max(8, e.timeStamp - lastTime)))
    const reversal = velocity * speed < 0 ? 1.8 : 1
    const intensity = Math.abs(dx) * (.0003 + Math.abs(speed) * .000003) * reversal
    tree.shake(intensity * config.shakeSensitivity, speed, motion.matches)
    if (speed) velocity = speed
    lastX = e.clientX
    lastTime = e.timeStamp
  }, options)

  host.addEventListener('lostpointercapture', () => {
    id = undefined
    tree.drag(false)
  }, options)
  return () => events.abort()
}
