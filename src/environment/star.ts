import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, Mesh, PlaneGeometry, Points, PointsMaterial, ShaderMaterial } from 'three'
import { treeConfig as config } from './treeConfig'

export function createStar(tree: Group) {
  const crown = new Group()
  crown.position.y = 45.5
  tree.add(crown)
  const vertices: number[] = []
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5
    const b = a + Math.PI / 5
    const r = i % 2 ? 3 : 7
    for (let j = 0; j < 7; j++) {
      const u = j / 7
      const x = Math.sin(a) * r * (1 - u) + Math.sin(b) * (10 - r) * u
      const y = Math.cos(a) * r * (1 - u) + Math.cos(b) * (10 - r) * u
      vertices.push(x * 1.12, y * .92, 0)
    }
  }
  const geometry = new BufferGeometry()
  const colors = new BufferAttribute(new Float32Array(vertices.length), 3)
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(vertices), 3))
  geometry.setAttribute('color', colors)
  const material = new PointsMaterial({ vertexColors: true, sizeAttenuation: false })
  const outline = new Points(geometry, material)
  outline.name = 'Star'
  crown.add(outline)
  const strength = { value: 0 }
  const glow = new Mesh(new PlaneGeometry(27, 27), new ShaderMaterial({
    uniforms: { strength },
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `
      varying vec2 local;
      void main() {
        local = uv - 0.5;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform float strength;
      varying vec2 local;
      void main() {
        float alpha = 1. - smoothstep(0., .5, length(local));
        gl_FragColor = vec4(1., .71, .28, alpha * alpha * strength);
      }`,
  }))
  crown.add(glow)

  const base = new Color('#FFCB70')
  const bright = new Color('#FFD987')
  const peak = new Color('#FFF1C1')
  const tint = new Color()
  let pulse = 0
  let target = 0
  let warmth = 0
  function typing(length: number, inserted: boolean) {
    target = Math.min(1, length / 90)
    if (inserted) pulse = 1
    if (!length) pulse = 0
  }

  function update(dt: number, time: number, flash: number, reduced: boolean) {
    // Let the star turn with the crown while keeping its outline readable edge-on.
    crown.rotation.y = -tree.rotation.y + .52 * Math.sin(tree.rotation.y)
    pulse = reduced ? 0 : Math.max(0, pulse - dt / config.typingPulseDuration)
    const final = Math.max(0, 1 - Math.abs(flash - .22) / .22)
    const goal = Math.max(pulse, final)
    warmth += (goal - warmth) * (1 - Math.exp(-dt * 13))
    const energy = reduced ? 0 : warmth
    const breath = reduced ? 0 : .065 * Math.sin(time * 1.65)
    crown.scale.setScalar(1 + .075 * energy)
    strength.value = config.starGlowIntensity * (.17 + breath + .36 * target + energy)
    for (let i = 0; i < colors.count; i++) {
      const sparkle = .65 + .35 * Math.sin(time * config.starTwinkleSpeed + i * 2.4)
      tint.copy(base).lerp(bright, .17 + breath + .58 * target).lerp(peak, energy * sparkle)
      colors.setXYZ(i, tint.r, tint.g, tint.b)
    }
    colors.needsUpdate = true
  }
  return { typing, update, resize(size: number) { material.size = size } }
}
