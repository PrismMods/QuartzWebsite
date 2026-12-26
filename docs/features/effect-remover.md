# Effect Remover

Removes visual effects from levels, for practice or recording. Open **Visuals → Effect Remover** and select a **Mode**.

## Simple Mode

Switches effects off while you play, without changing the level.

- **Disable Filters**, **Disable Advanced Filter**
- **Disable Bloom**, **Disable Flash**, **Disable Hall of Mirrors**
- **Disable Screen Shake**, **Disable Screen Tiling/Scroll**
- **Max Tile Movements**: limits how far one Move Track event moves tiles.

## Enhanced Mode

Removes the selected events from the level as it loads: filters, camera, particles, sounds, track, planet, frame rate, DLC events and others. Each category has **Toggle All**. Reload the level after a change.

!!! warning
    While Enhanced mode is on, saving in the editor is blocked. **Allow Saving in Editor** removes the block, and saving then permanently removes the effects from your level file. To edit and save normally, turn Enhanced off and reload the level.

| Setting | Purpose |
|---------|--------------|
| **Decoration Types** | Shown when **Decoration** is on: **Planet**, **Tiles**, **Image**, **Text**, **Particles** and **Judgement Limit (Fail Hitbox)**. |
| **Remove All Decorations** | Also removes decorations that judgement events use. |
| **Hide Tutorial Background Patterns** | Hides the pulsing pattern of the default background. Automatic when **Background** removal is on. |
| **Cap Track Opacity at 100%** | Limits track opacity values above 100%. |
