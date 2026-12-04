// Copies the MediaPipe WASM runtime from node_modules into public/ before each
// build, so face detection is served by this app (same version as the JS
// package) instead of depending on a CDN being reachable from the venue.
import { cpSync, mkdirSync } from 'fs'

mkdirSync('public/mediapipe/wasm', { recursive: true })
cpSync('node_modules/@mediapipe/tasks-vision/wasm', 'public/mediapipe/wasm', { recursive: true })
console.log('Copied MediaPipe WASM runtime to public/mediapipe/wasm')
