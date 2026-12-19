# ARENA — Arcane Combat

ARENA is a landscape-first mobile 3D fantasy combat game prototype built with Three.js.

## Run locally

Camera access and ES modules require localhost or HTTPS:

```bash
python -m http.server 8080
```

Open `http://localhost:8080` on desktop, or use an HTTPS deployment on mobile.

## Current foundation

- Three.js real-time 3D scene, lighting, fog, shadows and modular gothic arena architecture.
- Landscape-only play layout with virtual movement joystick and touch combat controls.
- Player health, **800 mana**, mana regeneration, spell costs and cooldowns.
- Fire, Ice, Lightning, Earth, Wind, Water, Void, Meteor, Healing, Time Slow, Tornado and Dual Burst.
- Optional MediaPipe Hands tracking for two hands, landmark overlay, one-palm casting and empowered two-palm casting.
- Optional rigged hero loading from `assets/characters/hero.glb`; a temporary 3D fallback is used when the file is absent.

## Real character and environment assets

This is a playable 3D foundation, not yet a finished photorealistic AAA game. The current mage and boss are temporary procedural 3D meshes. Replace them with rigged, licensed GLB/GLTF assets:

- `assets/characters/hero.glb` — player mage with idle/run/cast/dodge animations.
- `assets/characters/warden.glb` — boss with idle/attack/hit/death animations.
- `assets/characters/enemy_*.glb` — enemy roster.
- `assets/environment/` — modular architecture, props, rocks and foliage.
- `assets/vfx/` — optional textures and particle flipbooks.

Use optimized, licensed assets (prefer GLB, PBR materials, 1–2K maps, sensible polygon counts and compressed delivery). Keep attribution/license files beside downloaded assets.

## Performance targets

- Mobile-first render scale capped at 1.5 device pixel ratio.
- Limit shadow maps and real-time lights on lower-end devices.
- Prefer baked lighting, instancing, LODs, compressed textures and animation reuse.
- Hand tracking is optional and must never block touch controls.

## Roadmap

1. Replace placeholder mage and boss with licensed rigged fantasy GLB characters.
2. Add animation state machine, hit reactions, enemy AI, projectiles and collision.
3. Add a two-hand gesture vocabulary per spell and a calibration screen.
4. Add level streaming, environmental props, sound, progression and save data.
5. Profile on target Android devices and tune quality presets.
