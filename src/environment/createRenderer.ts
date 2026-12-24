import { WebGLRenderer } from 'three'
import { createCamera } from './createCamera'
import { createScene } from './createScene'
import { createTree } from './createTree'

export function createRenderer(host: HTMLElement) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: false })
  if (!context) return

  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: false })
  renderer.setClearColor(0x000000, 0)
  const world = createScene()
  const { camera, resize } = createCamera()
  const tree = world.debug ? null : createTree(world.treeGroup)
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  host.appendChild(canvas)

  let needsRender = true
  let frame: number | undefined
  let previous: number | undefined

  function draw(now: number) {
    frame = undefined
    if (tree && !motion.matches) {
      const changed = tree.update(previous === undefined ? 0 : Math.min((now - previous) / 1000, 0.1))
      previous = now
      schedule()
      if (!changed && !needsRender) return
    }
    needsRender = false
    renderer.render(world.scene, camera)
  }

  function schedule() {
    if (frame === undefined) frame = requestAnimationFrame(draw)
  }

  function stop() {
    if (frame !== undefined) cancelAnimationFrame(frame)
    frame = undefined
    previous = undefined
  }

  const observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    if (!width || !height) return stop()
    renderer.setDrawingBufferSize(width, height, Math.min(window.devicePixelRatio, 2))
    resize(width, height)
    tree?.resize(width, height)
    needsRender = true
    if (motion.matches) tree?.update(0)
    schedule()
  })
  observer.observe(host)
  motion.addEventListener('change', schedule)
  canvas.addEventListener('webglcontextlost', stop)
  canvas.addEventListener('webglcontextrestored', schedule)

  return () => {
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
