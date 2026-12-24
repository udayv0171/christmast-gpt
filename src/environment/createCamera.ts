import { OrthographicCamera } from 'three'

export function createCamera() {
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 2000)
  camera.position.z = 1000

  function resize(width: number, height: number) {
    camera.left = -width / 2
    camera.right = width / 2
    camera.top = height / 2
    camera.bottom = -height / 2
    camera.updateProjectionMatrix()
  }

  return { camera, resize }
}
