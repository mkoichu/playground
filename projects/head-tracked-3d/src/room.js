import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { LineMaterial } from 'three/addons/lines/LineMaterial.js'
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js'
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js'
import { frustum } from './geometry.js'

const NEAR = 10
const FAR = 20000
const BACKGROUND = 0x04041a
const COLORS = [0x8a2be2, 0x19c37d, 0xe0a020, 0x1e5bff, 0xff2d6f, 0x18b4d8]
const GEM_COUNT = 18

// Grid lines on the floor, ceiling, side walls and back wall of a 1x1x1 box whose open front is z = 0.
function gridPoints(columns, rows, slices) {
  const points = []
  for (let i = 0; i <= columns; i++) {
    const x = i / columns - 0.5
    points.push(x, -0.5, 0, x, -0.5, -1, x, 0.5, 0, x, 0.5, -1, x, -0.5, -1, x, 0.5, -1)
  }
  for (let i = 0; i <= rows; i++) {
    const y = i / rows - 0.5
    points.push(-0.5, y, 0, -0.5, y, -1, 0.5, y, 0, 0.5, y, -1, -0.5, y, -1, 0.5, y, -1)
  }
  for (let i = 0; i <= slices; i++) {
    const z = -i / slices
    points.push(-0.5, -0.5, z, 0.5, -0.5, z, -0.5, 0.5, z, 0.5, 0.5, z)
    points.push(-0.5, -0.5, z, -0.5, 0.5, z, 0.5, -0.5, z, 0.5, 0.5, z)
  }
  return points
}

export function createRoom(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  const camera = new THREE.PerspectiveCamera()
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(BACKGROUND)
  scene.fog = new THREE.Fog(BACKGROUND)
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture
  scene.environmentIntensity = 0.5
  const sun = new THREE.DirectionalLight(0xffffff, 2.5)
  sun.position.set(-1, 2, 3)
  scene.add(sun)

  const grid = new THREE.LineSegments(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(gridPoints(12, 6, 12), 3)),
    new THREE.LineBasicMaterial({ color: 0x2a3f8f }),
  )
  const edges = new LineSegments2(
    new LineSegmentsGeometry().setPositions(gridPoints(1, 1, 1)),
    new LineMaterial({ color: 0x2fe6ff, linewidth: 2.5, fog: true }),
  )
  const box = new THREE.Group()
  box.add(grid, edges)
  scene.add(box)

  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.13, 0.042, 200, 32),
    new THREE.MeshStandardMaterial({ color: 0xc87a10, metalness: 0.85, roughness: 0.22 }),
  )
  // `at` is a fraction of the room size, so objects stay inside any window shape.
  knot.userData = { at: [0.08, 0.04, -0.06], spin: 0.5 }

  const shapes = [new THREE.IcosahedronGeometry(0.075), new THREE.BoxGeometry(0.1, 0.07, 0.1)]
  const gems = Array.from({ length: GEM_COUNT }, (_, i) => {
    const gem = new THREE.Mesh(
      shapes[i % 2],
      new THREE.MeshStandardMaterial({ color: COLORS[Math.floor(i / 2) % COLORS.length], roughness: 0.45, flatShading: true }),
    )
    // Fractional multiples of irrational numbers scatter evenly without clumps, the same way every time.
    const spread = (step) => ((i + 1) * step) % 1
    gem.userData = {
      at: [(spread(0.8192) - 0.5) * 0.75, (spread(0.671) - 0.5) * 0.7, -0.15 - spread(0.5497) * 0.7],
      spin: 0.1 + spread(0.37) * 0.3,
    }
    gem.rotation.set(i, i * 2, 0)
    return gem
  })
  const objects = [knot, ...gems]
  scene.add(...objects)

  const still = matchMedia('(prefers-reduced-motion: reduce)')
  let size = { w: 1, h: 1 }
  let depth = 1

  return {
    // w and h are the physical size of the page in millimetres.
    resize(w, h) {
      renderer.setSize(innerWidth, innerHeight)
      size = { w, h }
      depth = Math.max(w, h) * 1.2
      box.scale.set(w, h, depth)
      for (const object of objects) {
        const [x, y, z] = object.userData.at
        object.position.set(x * w, y * h, z * depth)
        object.scale.setScalar(Math.min(w, h))
      }
    },
    render(eye, dt) {
      if (!still.matches) {
        for (const object of objects) {
          object.rotation.x += object.userData.spin * dt
          object.rotation.y += object.userData.spin * dt * 0.7
        }
      }
      camera.position.set(eye.x, eye.y, eye.z)
      const { left, right, top, bottom } = frustum(eye, size.w, size.h, NEAR)
      camera.projectionMatrix.makePerspective(left, right, top, bottom, NEAR, FAR)
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
      scene.fog.near = eye.z
      scene.fog.far = eye.z + depth * 2
      renderer.render(scene, camera)
    },
  }
}
