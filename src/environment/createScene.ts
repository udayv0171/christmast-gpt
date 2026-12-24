import { BufferGeometry, Float32BufferAttribute, Group, Material, Points, PointsMaterial, Scene } from 'three'

export function createScene() {
  const scene = new Scene()
  const treeGroup = new Group()
  const snowGroup = new Group()
  const effectsGroup = new Group()
  treeGroup.name = 'treeGroup'
  snowGroup.name = 'snowGroup'
  effectsGroup.name = 'effectsGroup'
  scene.add(treeGroup, snowGroup, effectsGroup)

  const debug = import.meta.env.DEV && new URLSearchParams(location.search).get('debugParticles') === '1'
  if (debug) {
    const geometry = new BufferGeometry()
    const positions = []
    for (let i = -4; i <= 4; i++) positions.push(i * 32, i * 32, 0)
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
    effectsGroup.add(new Points(geometry, new PointsMaterial({
      color: 0x00ff00, size: 6, sizeAttenuation: false,
    })))
  }

  function dispose() {
    const geometries = new Set<BufferGeometry>()
    const materials = new Set<Material>()
    scene.traverse(object => {
      if ('geometry' in object && object.geometry instanceof BufferGeometry) {
        geometries.add(object.geometry)
      }
      if ('material' in object) {
        const list = Array.isArray(object.material) ? object.material : [object.material]
        for (const material of list) {
          if (material instanceof Material) materials.add(material)
        }
      }
    })
    geometries.forEach(geometry => geometry.dispose())
    materials.forEach(material => material.dispose())
    scene.clear()
  }

  return { debug, scene, treeGroup, snowGroup, effectsGroup, dispose }
}
