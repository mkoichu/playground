import { FaceLandmarker } from '@mediapipe/tasks-vision'
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url'
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url'

const CAMERA_ERRORS = {
  NotAllowedError:
    'Camera blocked. Allow it for this page in the address bar, and for your browser in System Settings > Privacy & Security > Camera. Then reload.',
  NotFoundError: 'No camera found. Connect one, then reload.',
  NotReadableError: 'Camera is unavailable. Close other apps using it, then reload.',
}

// Calls onFace(landmarks | undefined) for every camera frame, and onError(message) if tracking stops.
export async function startTracking(video, onFace, onError) {
  try {
    if (!navigator.mediaDevices) throw new Error('The camera needs http://localhost or https.')
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
    })
    stream.getVideoTracks()[0].addEventListener('ended', () => onError('Camera disconnected. Reload to retry.'))
    video.srcObject = stream

    const landmarker = await FaceLandmarker.createFromOptions(
      { wasmLoaderPath, wasmBinaryPath },
      { baseOptions: { modelAssetPath: '/face_landmarker.task', delegate: 'CPU' }, runningMode: 'VIDEO' },
    )

    const onFrame = () => {
      try {
        onFace(landmarker.detectForVideo(video, performance.now()).faceLandmarks[0])
        video.requestVideoFrameCallback(onFrame)
      } catch (error) {
        onError(`Tracking stopped: ${error.message}. Reload to retry.`)
      }
    }
    video.requestVideoFrameCallback(onFrame)
  } catch (error) {
    onError(CAMERA_ERRORS[error.name] ?? `Could not start tracking: ${error.message}`)
  }
}
