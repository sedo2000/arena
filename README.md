# ARENA — Arcane Combat

Mobile-first, landscape-only 3D fantasy combat prototype powered by Three.js.

## Run

Serve this repository over localhost or HTTPS (camera permissions and ES modules do not work from a raw file URL):

```bash
python -m http.server 8080
```

Open `http://localhost:8080`.

## Implemented in the current build

- Real-time WebGL 3D arena with fog, PBR materials, lighting, shadows, gothic towers, ritual platform and braziers.
- Landscape-only interface, virtual joystick, touch attack/dodge/jump/guard controls, pause and spell selection.
- Health and **800 mana**, regeneration, spell costs and cooldowns.
- 12 spells: Fire, Ice, Lightning, Earth, Wind, Water, Void, Meteor, Healing, Time Slow, Tornado and Dual Burst.
- Projectile travel to the boss, boss health, incoming boss attacks, guard mitigation and defeat/victory states.
- Optional MediaPipe Hands camera with two-hand landmark overlay; open palm casts, two open palms empower the selected spell.
- Loads optional rigged models from `assets/characters/hero.glb` and `assets/characters/warden.glb`, plus optional `assets/environment/ruins.glb`. Procedural 3D fallback scene remains when these files are absent.

## Important art status

The fallback mage, boss and architecture are procedural 3D meshes, not photorealistic production assets. Realistic character quality requires actual rigged GLB/GLTF models with PBR textures and animation clips. The loader paths are prepared, but the model files have not yet been supplied/added.

### Expected assets

| Path | Content |
|---|---|
| `assets/characters/hero.glb` | Mage with idle/run/cast/dodge animations |
| `assets/characters/warden.glb` | Boss with idle/attack/hit/death animations |
| `assets/environment/ruins.glb` | Optimized modular ruin environment |

Use assets you own or have permission to redistribute. Keep their license/attribution files in the relevant folder. For Android performance, prefer GLB, compressed textures, 1K–2K maps, optimized meshes and short animation clips.

## Next development milestones

1. Add real licensed hero, boss and enemy models and connect animation state machines.
2. Add enemy waves, pathfinding, hitboxes, stagger, boss attack telegraphs and projectile collision.
3. Add per-spell gesture recognition/calibration (including distinct two-hand rune patterns).
4. Add sound design, settings/quality presets, save data and a proper mobile performance pass.
