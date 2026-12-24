import { WebGLRenderer } from 'three'
import { createCamera } from './createCamera'
import { createScene } from './createScene'

// Without an update callback, draw only on resize or context restoration.
export function createRenderer(host: HTMLElement, update?: (deltaSeconds: number) => void) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: false })
  if (!context) return

  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: false })
  renderer.setClearColor(0x000000, 0)
  const world = createScene()
  const { camera, resize } = createCamera()
  host.appendChild(canvas)

  let frame: number | undefined
  let previous: number | undefined

  function draw(now: number) {
    frame = undefined
    if (update) {
      update(previous === undefined ? 0 : Math.min((now - previous) / 1000, 0.1))
      previous = now
      schedule()
    }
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
    schedule()
  })
  observer.observe(host)
  canvas.addEventListener('webglcontextlost', stop)
  canvas.addEventListener('webglcontextrestored', schedule)

  return () => {
    observer.disconnect()
    canvas.removeEventListener('webglcontextlost', stop)
    canvas.removeEventListener('webglcontextrestored', schedule)
    stop()
    world.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  }
}
