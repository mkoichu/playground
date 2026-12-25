import test from 'node:test'
import assert from 'node:assert/strict'
import { eyeFromLandmarks, frustum, smooth, viewport } from '../src/geometry.js'

const calib = {
  screenW: 345, screenH: 223, cameraX: 0, cameraY: 110,
  cameraFov: 90, trackingScale: 1, smoothing: 0.75,
}
const W = 1280, H = 720 // a 90 degree FOV makes the focal length W / 2 = 640 px
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} is not close to ${b}`)

// Inverse of the tracker: pixels a face would produce at a spot relative to the camera.
function face({ x = 0, y = 0, z = 600, yaw = 0 }) {
  const marks = []
  for (const [index, side] of [[468, -1], [473, 1]]) {
    const dx = side * 31.5 * Math.cos(yaw)
    const dz = side * 31.5 * Math.sin(yaw)
    marks[index] = { x: 0.5 + ((-x + dx) * 640) / z / W, y: 0.5 - (y * 640) / z / H, z: (dz * 640) / z / W }
  }
  return marks
}

test('a centred face sits level with the camera', () => {
  const eye = eyeFromLandmarks(face({ z: 600 }), W, H, calib)
  near(eye.x, 0); near(eye.y, 110); near(eye.z, 600)
})

test('moving right, down and closer is reported in millimetres', () => {
  const eye = eyeFromLandmarks(face({ x: 120, y: -80, z: 400 }), W, H, calib)
  near(eye.x, 120); near(eye.y, 30); near(eye.z, 400)
})

test('turning the head does not look like leaning back', () => {
  near(eyeFromLandmarks(face({ z: 600, yaw: 0.6 }), W, H, calib).z, 600)
})

test('camera offset and tracking scale apply', () => {
  const eye = eyeFromLandmarks(face({}), W, H, { ...calib, cameraX: -300, trackingScale: 2 })
  near(eye.x, -600); near(eye.y, 220)
})

test('an extremely close face is clamped', () => {
  assert.equal(eyeFromLandmarks(face({ z: 40 }), W, H, calib).z, 150)
})

test('the window edges stay fixed on screen wherever the eye is', () => {
  for (const eye of [{ x: 0, y: 0, z: 600 }, { x: 200, y: -90, z: 350 }, { x: -400, y: 50, z: 900 }]) {
    const f = frustum(eye, 345, 223, 10)
    const k = eye.z / 10
    near(eye.x + f.left * k, -172.5); near(eye.x + f.right * k, 172.5)
    near(eye.y + f.bottom * k, -111.5); near(eye.y + f.top * k, 111.5)
  }
})

const win = (o) => ({ innerWidth: 1000, innerHeight: 500, outerWidth: 1000, outerHeight: 500, screenX: 0, screenY: 0,
  screen: { width: 1000, height: 500, availLeft: 0, availTop: 0 }, ...o })

test('a fullscreen window is centred and fills the screen', () => {
  assert.deepEqual(viewport({ screenW: 400, screenH: 200 }, win()), { w: 400, h: 200, cx: 0, cy: 0 })
})

test('a small window on a second monitor is placed relative to that monitor', () => {
  const v = viewport({ screenW: 400, screenH: 200 }, win({ innerWidth: 500, innerHeight: 200, outerHeight: 250, outerWidth: 500,
    screenX: 1500, screenY: 0, screen: { width: 1000, height: 500, availLeft: 1000, availTop: 0 } }))
  assert.deepEqual(v, { w: 200, h: 80, cx: 100, cy: 40 })
})

test('smoothing gives the same motion at 60 and 120 frames per second', () => {
  near(smooth(smooth(0, 100, 0.75, 1 / 120), 100, 0.75, 1 / 120), smooth(0, 100, 0.75, 1 / 60))
  assert.equal(smooth(0, 100, 0, 1 / 60), 100)
})
