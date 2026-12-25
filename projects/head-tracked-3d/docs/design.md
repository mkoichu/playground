# Head-tracked 3D: design

Approved 2026-12-25.

**Goal:** recreate the app from the short: a 3D room whose perspective follows the viewer's head, using the Mac's camera.

**What it shows:** a navy room with glowing cyan edges and a grid, a rotating gold knot, coloured gems and boxes at several depths, a webcam preview and a calibration panel.

## Approaches

- **Browser app with Three.js and MediaPipe (chosen).** One command to run, with fast face tracking built in.
- **Native Mac app.** Far more work for the same effect.
- **Python with OpenCV.** Adds a second process and lag between tracking and drawing.

## How the illusion works

1. The pixel distance between the irises, compared with the average 63 mm, gives the head's distance. Depth is included so that turning the head does not read as leaning back.
2. The eye position is converted to millimetres from the centre of the page, using the calibration.
3. The camera sits at that position with an off-axis projection whose edges always meet the page's edges. The page therefore behaves like a real window.

## Limits

- One viewer at a time; the first face found is used.
- The camera is assumed to point straight out of the screen it is calibrated for. A laptop camera used with an external monitor is less accurate.
- No mobile support.
