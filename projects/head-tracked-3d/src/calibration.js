// Settings are stored per screen size, so a laptop and an external monitor keep their own.
const KEY = `head-tracked-3d:${screen.width}x${screen.height}`

// Starting guesses: a 34" ultrawide, otherwise a 16" MacBook Pro.
const ultrawide = screen.width / screen.height > 2
const FIELDS = {
  screenW: ['Screen width (mm)', ultrawide ? 797 : 345, 100, 3000, 1],
  screenH: ['Screen height (mm)', ultrawide ? 334 : 223, 50, 2000, 1],
  cameraY: ['Camera above screen center (mm)', ultrawide ? 180 : 109, -2000, 2000, 1],
  cameraX: ['Camera right of screen center (mm)', 0, -3000, 3000, 1],
  cameraFov: ['Camera field of view (°)', 68, 30, 140, 1],
  trackingScale: ['Tracking scale', 1, 0.1, 5, 0.1],
  smoothing: ['Smoothing (0–0.95)', 0.75, 0, 0.95, 0.05],
}

export function createCalibration(form, resetButton, onChange) {
  const calib = {}
  const inputs = {}

  function load(saved) {
    for (const [key, [, initial, min, max]] of Object.entries(FIELDS)) {
      const value = saved[key]
      calib[key] = Number.isFinite(value) && value >= min && value <= max ? value : initial
      inputs[key].value = calib[key]
    }
  }

  for (const [key, [text, , min, max, step]] of Object.entries(FIELDS)) {
    const label = document.createElement('label')
    const input = document.createElement('input')
    Object.assign(input, { type: 'number', min, max, step, required: true })
    input.addEventListener('input', () => {
      // Half-typed or out-of-range numbers are ignored until they are usable.
      const value = input.valueAsNumber
      if (!(value >= min && value <= max)) return
      calib[key] = value
      localStorage.setItem(KEY, JSON.stringify(calib))
      onChange()
    })
    input.addEventListener('change', () => (input.value = calib[key]))
    label.append(text, input)
    form.append(label)
    inputs[key] = input
  }
  form.addEventListener('submit', (event) => event.preventDefault())
  resetButton.addEventListener('click', () => {
    localStorage.removeItem(KEY)
    load({})
    onChange()
  })

  let saved = {}
  try {
    saved = JSON.parse(localStorage.getItem(KEY)) ?? {}
  } catch {
    // Unreadable settings: start from the defaults.
  }
  load(saved)
  return calib
}
