# Head-tracked 3D

The webcam follows your head and the screen becomes a window onto a 3D room. Move sideways to look around objects; lean in or out to change the view.

Inspired by [this short](https://www.youtube.com/shorts/zj_pvfk1wuY).

## Run

```sh
npm install
npm run dev
```

Allow the camera when the browser asks. If you have several cameras, pick the one on the screen you are looking at. Tests: `npm test`.

## Calibrate

The defaults suit a 16" MacBook Pro and its built-in camera. For the strongest effect, go fullscreen, close one eye and click "Calibration" to collapse the panel.

| Setting | How to set it |
|---|---|
| Screen width / height | Measure the visible area with a ruler |
| Camera above / right of screen center | Measure from the middle of the screen to the lens. Use a negative number for below / left |
| Camera field of view | Horizontal angle. Raise it if the room reacts as if you were too far away; lower it if too close |
| Tracking scale | 1 is physically accurate; higher exaggerates movement |
| Smoothing | Higher is steadier but slower to react |

Settings are saved in the browser per screen size. Reload after moving the window to another monitor.

## Privacy

Video is processed on this computer. The page's Content Security Policy blocks requests to other servers, including the usage statistics MediaPipe tries to send. The console shows an error about `odml.pa.googleapis.com` when that happens; it is expected.

## How it works

| File | Job |
|---|---|
| `src/tracker.js` | Camera and MediaPipe face landmarks |
| `src/geometry.js` | Landmarks to eye position in millimetres, and the off-axis projection |
| `src/room.js` | The Three.js scene |
| `src/calibration.js` | Settings panel and storage |
| `src/main.js` | Connects them |

See [docs/design.md](docs/design.md) for the reasoning. `public/face_landmarker.task` is Google's MediaPipe face model, stored here so the app works offline.
