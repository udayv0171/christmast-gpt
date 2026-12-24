import { WebGLRenderer } from 'three'
import { createCamera } from './createCamera'
import { createScene } from './createScene'
import { createTree } from './createTree'

import { createSnow } from './createSnow'
import { bindTree } from './treeInteraction'

export function createRenderer(host: HTMLElement) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: false })
  if (!context) return

  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: false })
  renderer.setClearColor(0x000000, 0)
  const world = createScene()
  const { camera, resize } = createCamera()
  const snow = world.debug ? null : createSnow(world.snowGroup)
  const tree = snow && createTree(world.treeGroup, snow.scatter)
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  host.appendChild(canvas)

  const unbind = tree && bindTree(host, tree, motion)
  function celebrate() {
    if (!tree || !snow || motion.matches) return
    draft = ''
    tree.illuminate()
    const unit = world.treeGroup.scale.x
    for (let i = 0; i < 18; i++) {
      const side = i % 2 ? 1 : -1
      const tier = i % 3
      snow.scatter(side * (20 + tier * 9) * unit, (15 - tier * 25) * unit, side * 80)
    }
  }
  host.addEventListener('wish', celebrate)
  const field = host.parentElement?.querySelector('textarea')
  let draft = field?.value ?? ''
  tree?.typing(draft.length, false)
  function onInput(event: Event) {
    const next = field?.value ?? ''
    const inserted = next.length > draft.length ||
      (event instanceof InputEvent && event.inputType.startsWith('insert') && next !== draft)
    tree?.typing(next.length, inserted)
    draft = next
  }
  field?.addEventListener('input', onInput)
  let ready = false
  let frame: number | undefined
  let previous: number | undefined

  function draw(now: number) {
    frame = undefined
    if (tree && snow) {
      const reduced = motion.matches
      const delta = previous === undefined ? 0 : Math.min((now - previous) / 1000, reduced ? .3 : .05)
      if (delta && delta < (reduced ? .25 : .03)) {
        schedule()
        return
      }
      previous = now
      world.snowGroup.visible = !reduced
      tree.update(delta, reduced)
      if (!reduced) snow.update(delta)
      schedule()
    }
    renderer.render(world.scene, camera)
  }

  function schedule() {
    if (ready && !document.hidden && frame === undefined) frame = requestAnimationFrame(draw)
  }

  function stop() {
    if (frame !== undefined) cancelAnimationFrame(frame)
    frame = undefined
    previous = undefined
  }

  const observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    ready = !!width && !!height
    if (!ready) return stop()
    renderer.setDrawingBufferSize(width, height, Math.min(window.devicePixelRatio, 2))
    resize(width, height)
    tree?.resize(width, height)
    snow?.resize(width, height)
    schedule()
  })
  function visibility() {
    if (document.hidden) stop()
    else schedule()
  }
  document.addEventListener('visibilitychange', visibility)
  observer.observe(host)
  motion.addEventListener('change', schedule)
  canvas.addEventListener('webglcontextlost', stop)
  canvas.addEventListener('webglcontextrestored', schedule)

  return () => {
    host.removeEventListener('wish', celebrate)
    field?.removeEventListener('input', onInput)
    unbind?.()
    document.removeEventListener('visibilitychange', visibility)
    observer.disconnect()
    motion.removeEventListener('change', schedule)
    canvas.removeEventListener('webglcontextlost', stop)
    canvas.removeEventListener('webglcontextrestored', schedule)
    stop()
    world.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  }
}
