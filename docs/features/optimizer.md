# Optimizer

Performance options, on **Tweaks → Optimizer**.

## Memory and Loading

| Setting | Purpose | Default |
|---------|--------------|---------|
| **Smooth GC** | Holds back memory cleanup during a run, unless the game already spreads it over frames or memory runs short. | On |
| **Fix Game Memory Leaks** | Patches memory leaks in ADOFAI. | On |
| **Clean Heap On Load** | Cleans memory at each scene load. | On |
| **Lossy Texture Compression** | Cuts the memory use of custom textures to about a quarter or less, with some quality loss. Applies to textures loaded afterwards. | On |
| **Parallel Decoration Loading** | Loads decoration images in parallel. | On |
| **Show Decoration Load Progress** | Progress bar for the above. | On |

## Process

| Setting | Purpose | Default |
|---------|--------------|---------|
| **Boost Process Priority** | Requests more CPU time. Mostly effective on Windows. | On |
| **Run In Background** | Keeps full speed when the window loses focus. | On |
| **Low-Latency Frame Queue** | Reduces input-to-screen lag at some cost in FPS. | Off |

## Rendering and Updates

| Setting | Purpose | Default |
|---------|--------------|---------|
| **Fast Bloom** | Cheaper, softer bloom. | On |
| **Skip No-Op Screen Filters** | Skips filters that currently change nothing. | On |
| **Skip Redundant Screen Rescales** | Resizes screen flashes only when the camera changes. | On |
| **Skip Idle Particle Updates** | Skips unchanged particle settings. | On |
| **Pause Off-Screen Particles** | Stops particles off camera. Their timing can differ when they return. | Off |
| **Render All Hit Sounds** | Mixes all hit sounds into one track, so that dense levels lose none. Costs some CPU and memory. | On |
| **Cache Floor Mesh Keys** | Faster level loading and editing. | On |
| **Index Decoration Lookups** | Faster decoration search. | On |
| **Skip Empty Track Tweens** | Skips empty animations on Volume-colored tiles. | On |
| **Stop Idle Pause Camera** | Stops drawing the closed pause menu. | On |
| **Skip Idle Decoration Shader Updates** | Skips unchanged decoration materials. | Off |
| **Skip Idle Decoration Transform Updates** | Skips unchanged decoration positions. | Off |
| **Skip Idle Hold Updates** | Stops redrawing finished hold tiles. | Off |
| **Skip Drawing Invisible Tiles** | Does not draw fully transparent tiles. | Off |
