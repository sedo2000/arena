# Character asset specifications

Add licensed, optimized rigged GLB files in this directory.

## Required model paths
- `hero.glb`: player wizard. The runtime scales the root to 1.45 and places it at the player spawn.
- `warden.glb`: arena boss. The runtime scales the root to 3.1 and places it at the boss spawn.

## Recommended animation clip names
Use clear clip names so the game can select suitable defaults: `Idle`, `Run`, `Cast`, `Dodge`, `Attack`, `Hit`, `Death`.

## Export guidance
- Apply transforms and use a consistent forward axis (character faces local -Z).
- Include a humanoid skeleton and animation clips in the same GLB.
- Use PBR materials; pack textures where practical; target 1K–2K textures.
- Keep hero mesh around 30k–60k triangles and boss around 60k–100k triangles for mobile, then profile and reduce as needed.
- Include a LICENSE/ATTRIBUTION file for every third-party asset. Do not commit assets without redistribution permission.
