# Tweaks

Four small features. **Visual Tweaks** is described under [Visuals](visuals.md#visual-tweaks).

## General

**Tweaks → General**:

- **Disable Auto Pause** stops the game from pausing itself during auto-play, for example when the window loses focus.
- **Block Scroll While Playing** ignores the mouse wheel during a level.

## Special Days

**Halloween** and **April Fools** control the game's seasonal events. Changes apply at the next scene load.

| Option | Purpose |
|--------|--------------|
| **By date** | The game follows the calendar (default). |
| **Always on** | The event runs on any date, even before you clear the first world. |
| **Always off** | The event never runs. |

## Main Menu

| Setting | Purpose |
|---------|--------------|
| **Disable Menu Music** | Mutes the title and island-select music, including your own track. |
| **Custom Menu Music** | Loops an MP3 or WAV file instead of the menu theme. **Use Default Music** restores the theme. |
| **Custom Menu BPM** | Sets the menu rabbit's two speeds to **Slow BPM** and **High BPM** instead of 1x and 2x. Reopen the menu to apply. |

!!! note
    Quartz plays your music file from its own location. If you move, rename or delete it, pick it again.

## Bug Fixes

**Tweaks → Bug Fixes**. Both are on by default.

- **Fix Editor Song Pitch**: without it, the game resets the pitch after an editor playtest with whole numbers, so 120% becomes 100% and 50% becomes 0%.
- **Fix Windows Image Paths**: loads level images whose paths use `\` on macOS and Linux. It has no effect on Windows.
