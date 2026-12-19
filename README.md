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

- A shared MediaPipe Tasks Vision hand tracker, up to two hands, with 21-point overlay, handedness, smoothing, camera switching, start/stop, and GPU-to-CPU fallback. It detects open palm, fist, pointing, pinch, victory and four swipe directions with temporal debouncing and cooldowns. Tracking model and WebAssembly runtime are downloaded from Google and jsDelivr on camera enable; an internet connection is needed. Camera frames are not sent to these servers by the application.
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

This is an initial functional foundation, **not** the complete master-project specification. Confidence display, gesture sequences, additional dynamic and two-hand gesture recognition, advanced telekinesis and elemental effects, 3D creation, project storage, music file playback, integrations, localization, and offline PWA support are not implemented. The Space scene is illustrative rather than a complete universe editor. The sound preference is saved, but the synthesizer is explicitly user-controlled. Tracking accuracy varies with lighting, camera, hand pose and device performance; gesture detection is heuristic rather than a certified accessibility control. Camera and mobile-device behavior should be tested on actual target hardware before production use. No footage is stored, but the browser contacts the model/runtime hosts when tracking is enabled.
