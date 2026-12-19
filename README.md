# MYSTIC HAND

A cinematic, browser-based interaction prototype. Camera access is optional and must be explicitly enabled. The camera stream is processed locally; the app does not record or upload frames or landmarks.

## Run locally

Requires Node.js 18 or newer.

```sh
npm install
npm run dev
```

Open the displayed local URL. Camera access requires localhost or HTTPS and a compatible browser. For production, run `npm run build` and `npm run preview`. Vercel can deploy the repository using its Vite defaults (`npm run build`, output directory `dist`).

## What works

- A shared MediaPipe Tasks Vision hand tracker, up to two hands, with 21-point overlay, handedness, smoothing, camera switching, start/stop, and GPU-to-CPU fallback. It detects open palm, fist, pointing, pinch, victory and four swipe directions with temporal debouncing and cooldowns. The WebAssembly runtime is served with the application; the hand-tracking model is downloaded from Google on camera enable, so an internet connection is needed. A small live camera panel remains visible when the tracking dialog is closed, allowing tracking to continue in supported mobile browsers. Camera frames are not sent to these servers by the application.
- Magic: drag the energy orb or move it with a pinch.
- Create: draw using mouse, touch or a pointing hand; change color/size, undo/redo, clear, save/load one local drawing and export PNG.
- Space: rotate and zoom a miniature animated Three.js solar system.
- Control: drag floating windows and type in a notes panel. It does not control the operating system.
- Music: generate a locally synthesized tone and adjust frequency and volume.
- Automation: run a local demonstration action; no external device control is claimed.
- Hand Studio: test supported gestures, adjust sensitivity, recognition delay and cooldown, calibrate motion jitter, and map gestures to notifications or actions in Magic and Music. The profile persists locally. Settings persist sound and reduced-motion preferences locally.

## Tests

Run `npm test` for unit tests of pose classification, debouncing, tracking loss, swipe recognition, and cooldown behavior. Camera, browser, and mobile hardware still require manual testing.

## Current limitations

This is an initial functional foundation, **not** the complete master-project specification. Confidence display, gesture sequences, additional dynamic and two-hand gesture recognition, advanced telekinesis and elemental effects, 3D creation, project storage, music file playback, integrations, localization, and offline PWA support are not implemented. The Space scene is illustrative rather than a complete universe editor. The sound preference is saved, but the synthesizer is explicitly user-controlled. Tracking accuracy varies with lighting, camera, hand pose and device performance; gesture detection is heuristic rather than a certified accessibility control. Camera and mobile-device behavior should be tested on actual target hardware before production use. No footage is stored, but the browser contacts the model host when tracking is enabled.

## Troubleshooting gestures

1. Open **Hand tracking**, allow the camera, and wait for the status **Tracking active** and the landmark overlay. The tracking model must download successfully the first time.
2. Close the dialog; the small live camera panel should remain visible. In **Magic**, bring your thumb and index finger together and move your hand. In **Create**, point with the index finger to draw.
3. Use good, even lighting, keep your full hand in the camera frame, and hold the gesture briefly. In **Hand Studio**, increase sensitivity or adjust recognition delay if necessary. Most other modules do not yet have direct gesture controls.
4. If camera permission was denied, enable it in the browser site settings and retry. If the model cannot load, check your connection and access to Google Cloud Storage.
