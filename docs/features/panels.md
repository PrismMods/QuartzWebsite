# Panels

Panels are stat overlays that you build. Open **Overlay → Panels**, press **Create Panel**, name the panel and press **+ Add Stat**. Move panels in [Reorganize](reorganize.md).

![The Panels page with one panel open, which has three stats](../assets/panels-page.webp)

1. **Create Panel**: adds an empty panel.
2. **Panel Name**: the name of the panel.
3. **+ Add Stat**: adds a row.
4. The buttons of a row: two dots show or hide the label and the stat, **Setting** opens the settings of the row, **Swap** replaces the stat, and **X** removes it.
5. **Anchor**: the screen position of the panel.

## Stats

A row can show accuracy, X-accuracy, X-Score, KPS, auto KPS, BPM, progress, timing scale, holds, checkpoints, attempt, best, total attempts, map time, music time, music or map time, pitch, FPS, your own **Text** or an **Image**.

| Stat | Note |
|------|------|
| **X-Score** | The score and `(MAX-n)`, the points lost against a perfect run. Needs an ADOFAI version with X-Score and the game's X-Score display on. |
| **Music/Map Time** | Music time, or map time for a level without a song, with a **Music Label** and a **Map Label**. In a **Text** row, use `{musicmaptime}`. |
| **FPS** | **FPS Update Interval** (0 to 2 seconds) slows the readout. |
| **Image** | **Choose Image** picks a PNG or JPG. Files in the folder from **Open Images Folder** need only the file name; a full path also works. **Image Size** scales it. |

## Panel and Row Settings

| Setting | Purpose |
|---------|--------------|
| **Anchor** | One of nine screen positions, or **Closest**. See [Anchors](reorganize.md#anchors). |
| **Prefix** | An extra line at the top of the panel. |
| **Label Separator** | The text between a label and its value. |
| **Font Size**, **Line Spacing**, **Text Color** | Text of the panel. |
| **Text Shadow** | A shadow behind the text, with its place, softness and color. |
| **Background Panel** | Fill behind the text, with color and opacity. |
| **Percent Decimals**, **Trim Trailing Zeros** | Decimal places; trimming shows 99.50% as 99.5%. |
| **Localize Stat Labels** | Translates stat labels. Off by default. |
| **Label** | Renames a stat, up to 32 characters. |
| Stat color | A gradient for stats with a range, with an optional color at 100%; one color for the others. |

**Clear All Stats** removes every row. **Reset Position** and **Delete Panel** are at the end of the panel. Drag rows to reorder stats, or panels to change which one is on top. Quartz warns above 10 panels, which can affect performance.
