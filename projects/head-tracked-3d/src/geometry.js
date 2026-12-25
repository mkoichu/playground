// All positions are millimetres from the screen centre: +x right, +y up, +z towards the viewer.

const EYE_DISTANCE = 63 // average adult pupil distance
const RIGHT_IRIS = 468
const LEFT_IRIS = 473

export function eyeFromLandmarks(marks, videoW, videoH, calib) {
  const a = marks[RIGHT_IRIS]
  const b = marks[LEFT_IRIS]
  const focal = videoW / 2 / Math.tan((calib.cameraFov * Math.PI) / 360)
  // Including depth (scaled like x) keeps the distance steady when the head turns.
  const pixels = Math.hypot((a.x - b.x) * videoW, (a.y - b.y) * videoH, (a.z - b.z) * videoW)
  const z = Math.max(150, (focal * EYE_DISTANCE) / pixels)
  const mmPerPixel = z / focal
  // The camera faces the viewer, so image right is the viewer's left.
  const x = (0.5 - (a.x + b.x) / 2) * videoW * mmPerPixel
  const y = (0.5 - (a.y + b.y) / 2) * videoH * mmPerPixel
  return {
    x: (x + calib.cameraX) * calib.trackingScale,
    y: (y + calib.cameraY) * calib.trackingScale,
    z,
  }
}

// Physical size of the page, and its centre relative to the screen centre.
export function viewport(calib, win) {
  const { screen } = win
  const mmX = calib.screenW / screen.width
  const mmY = calib.screenH / screen.height
  // shortcut: avail* excludes the menu bar, so windowed mode is a few mm off; use getScreenDetails() if that matters.
  const left = Math.max(0, win.screenX - screen.availLeft)
  const top = Math.max(0, win.screenY - screen.availTop) + win.outerHeight - win.innerHeight
  return {
    w: win.innerWidth * mmX,
    h: win.innerHeight * mmY,
    cx: (left + win.innerWidth / 2 - screen.width / 2) * mmX,
    cy: (screen.height / 2 - top - win.innerHeight / 2) * mmY,
  }
}

// Off-axis frustum: the page is a window at z = 0, seen from `eye`.
export function frustum(eye, w, h, near) {
  const k = near / eye.z
  return {
    left: (-w / 2 - eye.x) * k,
    right: (w / 2 - eye.x) * k,
    top: (h / 2 - eye.y) * k,
    bottom: (-h / 2 - eye.y) * k,
  }
}

// `amount` is the share of the gap left after one 60 Hz frame.
export function smooth(from, to, amount, dt) {
  return to + (from - to) * amount ** (dt * 60)
}
