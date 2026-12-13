# Combo

A combo counter overlay that tracks your current hit streak, with color, size, and shadow settings independent of the game's own combo display.

## Where to find it

Open the Quartz menu in-game and pick **Overlay → Combo** from the sidebar.

!!! note
    The **Overlays** master switch on **Overlay → General** controls every overlay HUD — Panels, Progress Bar, Combo, Judgement, Song Title, and Key Viewer. Combo won't show if that's off.

## Highlights

- **Caption** — an optional label shown alongside the count, with its own offset, size, and shadow.
- **Color** — a low-combo and high-combo color that blend up to **Color Max Combo**, plus an optional **Perfect Color (at Max)** override once you hit the ceiling, or a flat **Solid Color** instead of the gradient.
- **Pulse** — the counter pops on every hit; **No Pop Animation** turns that off. **Pulse Duration** sets how long it lasts, **Pop Share** how much of that is spent growing, and **Pop Ease** / **Settle Ease** the easing of each part. **Pulse From** picks whether it grows from the **Top**, **Center**, or **Bottom**. **Count Pulse Scale** and **Label Pulse Scale** set how big the number and the caption get, and **Label Pulse Offset Y** nudges the caption on each hit.
- **Break Combo On** — choose which judgement breaks the combo (**Non-Perfect**, **Early / Late or worse**, **Too Early / Too Late or worse**, or **Miss / Death**). Hits better than the threshold keep building the combo; **XPerfect Combo (X Only)** overrides this while active.
- **XPerfect Combo (X Only)** — when the XPerfect mod is installed alongside Quartz, or on an ADOFAI version with X-Perfect built in (the r150 alpha and later), counts only X-Perfect hits toward the combo instead of every hit.
- **Combo Counts Auto Hits** — include autoplay-driven hits in the combo count.

!!! tip
    Drag Combo (and every other overlay) into place in [Reorganize](reorganize.md) mode — press the menu key to open it.
