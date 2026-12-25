import { createCalibration } from './calibration.js'
import { eyeFromLandmarks, smooth, viewport } from './geometry.js'
import { createRoom } from './room.js'
import { startTracking } from './tracker.js'

const LOST_AFTER = 1000 // ms without a face before the view drifts back to centre

const $ = (id) => document.getElementById(id)
const video = $('preview')
const room = createRoom($('scene'))
const calib = createCalibration($('calibration'), $('reset'), layout)

let target // latest measured eye, relative to the screen centre
let lastSeen = 0
let failed = false
const eye = { x: 0, y: 0, z: 600 }

function layout() {
  const { w, h } = viewport(calib, window)
  room.resize(w, h)
}
layout()
addEventListener('resize', layout)

function setStatus(text, isError = false) {
  if ($('status').textContent !== text) $('status').textContent = text
  $('status').classList.toggle('error', isError)
}

$('fullscreen').addEventListener('click', () => {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen()
})

startTracking(
  video,
  (marks) => {
    if (failed) return
    if (marks) {
      target = eyeFromLandmarks(marks, video.videoWidth, video.videoHeight, calib)
      lastSeen = performance.now()
      setStatus('Tracking')
    } else if (performance.now() - lastSeen > LOST_AFTER) {
      target = undefined
      setStatus('No face found')
    }
  },
  (message) => {
    failed = true
    target = undefined
    setStatus(message, true)
  },
)

let previous = performance.now()
requestAnimationFrame(function frame(now) {
  const dt = Math.min(0.1, Math.max(0, now - previous) / 1000)
  previous = now
  // Dragging the window fires no event, so its position is read every frame.
  const { cx, cy } = viewport(calib, window)
  const goal = target ? { x: target.x - cx, y: target.y - cy, z: target.z } : { x: 0, y: 0, z: 600 }
  for (const axis of ['x', 'y', 'z']) eye[axis] = smooth(eye[axis], goal[axis], calib.smoothing, dt)
  room.render(eye, dt)
  requestAnimationFrame(frame)
})
