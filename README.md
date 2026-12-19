# MYSTIC HAND

A cinematic, browser-based interaction prototype. Camera access is optional and must be explicitly enabled. The camera stream is processed locally; the app does not record or upload frames or landmarks.

## Run locally

Requires Node.js 18 or newer.

```sh
npm install
npm run dev
```

Open the displayed local URL. Camera access requires localhost or HTTPS and a compatible browser. For production, run `npm run build` and `npm run preview`. Vercel can deploy the repository using its Vite defaults (`npm run build`, output directory `dist`).

## Hand Lab / مساحة اليد

Open **Hand Lab** from the navigation or the highlighted home card. Enable the camera, close the camera dialog, then point your index finger at the workspace. Bring your thumb and index finger together and hold briefly to select, draw, or drag; open them to release. Tracking loss cancels the action rather than selecting an item. The pause button disables hand input without stopping the camera; use the camera Stop button to stop it.

- **Control:** drag three cards with mouse, touch or pinch.
- **Board:** pinch and move to draw, choose color and brush, undo, clear, save a single drawing locally, and export PNG.
- **Slides:** edit text with a keyboard or touch; add, save and navigate slides locally using buttons or hand input. This is a text-slide tool, not PowerPoint/PDF import.
- **3D:** rotate the geometric model by dragging, and use two visible hands to rotate and zoom. Mouse drag and wheel also work.
- **Media:** select a user-owned audio file locally, play/pause, seek and adjust volume; browsers may require an initial physical tap for playback.
- **Calibration:** move an index finger around a comfortable range for five seconds; the stored range maps to the lab workspace. Sensitivity, lighting and camera angle affect accuracy.
- **Performance:** battery, balanced, and high modes request approximately 10, 20, and 30 tracking analyses per second respectively; actual rates depend on the device. The displayed time is model inference time, not end-to-end latency. Three.js resolution is lowered outside high mode.

These controls act only inside Hand Lab, not on the operating system. Camera frames are not saved or uploaded. Test real-world accuracy, browser audio restrictions and performance on target devices before relying on them.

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

This is an initial functional foundation, **not** the complete master-project specification. Confidence display, gesture sequences, additional dynamic and two-hand gesture recognition outside Hand Lab, advanced telekinesis and elemental effects, 3D creation, project storage, full music library/track navigation, integrations, full localization, and offline PWA support are not implemented. The Space scene is illustrative rather than a complete universe editor. The sound preference is saved, but the synthesizer is explicitly user-controlled. Tracking accuracy varies with lighting, camera, hand pose and device performance; gesture detection is heuristic rather than a certified accessibility control. Camera and mobile-device behavior should be tested on actual target hardware before production use. No footage is stored, but the browser contacts the model host when tracking is enabled.

## Troubleshooting gestures

1. Open **Hand tracking**, allow the camera, and wait for the status **Tracking active** and the landmark overlay. The tracking model must download successfully the first time.
2. Close the dialog; the small live camera panel should remain visible. In **Magic**, bring your thumb and index finger together and move your hand. In **Create**, point with the index finger to draw.
3. Use good, even lighting, keep your full hand in the camera frame, and hold the gesture briefly. In **Hand Studio**, increase sensitivity or adjust recognition delay if necessary. Most other modules do not yet have direct gesture controls.
4. If camera permission was denied, enable it in the browser site settings and retry. If the model cannot load, check your connection and access to Google Cloud Storage.

## Chrome extension (experimental)

A separate Manifest V3 extension lives in `extension/`. To build it:

```sh
npm ci
npm run build:extension
```

In desktop Chrome, open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select the generated `extension-dist` folder. This is a local developer installation, not a Chrome Web Store release. If the extension was already loaded, reload it after rebuilding.

Click the extension icon, open its camera page, press **تشغيل الكاميرا**, allow camera access and wait for tracking to initialize. Press **تفعيل التحكم في الصفحات**, leave the camera tab open, then switch to an ordinary HTTP or HTTPS page. Move your index finger to move the pointer; hold thumb and index together briefly to press, move to drag, and separate to release. Swipe up/down to scroll. On supported pages, tap the floating **✦ اليد** button to open the controls. Once the camera is running, choose **عرض الكاميرا** to show a small live preview; choose **إخفاء الكاميرا** to hide it. Preview follows the active supported tab while enabled. The overlay also lets you pause control; Escape also pauses. Turning off the camera or closing its tab stops control. Reload a page that was already open before installation if the overlay does not appear.

The extension requests camera permission and access to HTTP/HTTPS pages so its local content script can interact with them. The camera runs in the extension page, frames are processed locally. Normalized pointer/gesture messages go to the extension content script in the active tab. When the user requests the preview, small JPEG frames are passed locally through the extension to a token-authorized extension-origin iframe in the active tab; they are not stored or uploaded by the extension. Websites can nevertheless observe the synthetic DOM events produced on their own pages. The MediaPipe model is downloaded from Google when camera tracking starts. Do not use this prototype for sensitive, irreversible actions without reviewing them.

**Limitations:** this is not a full OS mouse replacement. Chrome prevents extensions from controlling browser chrome (address bar, settings, permission prompts, extension pages, Chrome Web Store), native dialogs and many protected contexts. Script-generated events are untrusted, so some websites, drag/drop widgets, games, embedded frames and secure actions will not accept them. Some sites or browsers may block the embedded camera preview; use the camera tab if it does not appear. Use a physical mouse/keyboard when required. Desktop Chrome with a real camera, background-tab performance, website compatibility, security behavior and actual end-to-end latency still require manual testing; a successful build or unit test does not establish real-world accuracy. Chrome on Android does not generally support ordinary desktop extensions.
