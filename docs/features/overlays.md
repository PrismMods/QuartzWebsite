# Overlays

The **Overlays** switch on **Overlay → General** controls every overlay, including the [Key Viewer](key-viewer.md) and [Panels](panels.md). To move and resize overlays, use [Reorganize](reorganize.md). Each overlay below has its own page in the **Overlay** category.

## Pop-In Animation

**Pop-In Animation** on **Overlay → General** slides overlays in from the screen edge when a run starts, and out again when it ends.

| Setting | Purpose |
|---------|--------------|
| **Direction** | **Nearest Edge**, **Left**, **Right**, **Top** or **Bottom**. |
| **Easing** | Curve of the movement. |
| **Duration** | Length of the movement. |
| **Slide Out on Death or Clear** | If off, overlays stay on screen when the run ends. |

## Combo

A combo counter with its own look, separate from the game's.

| Setting | Purpose |
|---------|--------------|
| **Show Caption** | A label beside the count, with its own text, offset, size and shadow. |
| **Low Combo Color**, **High Combo Color** | The color blends from low to high up to **Color Max Combo** (default 2000). |
| **Perfect Color (at Max)** | A different color at the maximum. |
| **Solid Color** | One color instead of the blend. |
| **No Pop Animation** | Stops the pop on each hit. |
| **Pulse Duration**, **Pop Share**, **Pop Ease**, **Settle Ease** | Timing of the pop. |
| **Pulse From** | **Top**, **Center** or **Bottom**. |
| **Count Pulse Scale**, **Label Pulse Scale**, **Label Pulse Offset Y** | Size and movement of the pop. |
| **Break Combo On** | **Non-Perfect** (default), **Early / Late or worse**, **Too Early / Too Late or worse** or **Miss / Death**. |
| **XPerfect Combo (X Only)** | Counts only X-Perfect hits, and replaces **Break Combo On**. Needs [X-Perfect](#x-perfect). |
| **Count Auto Hits** | Includes auto-play hits. On by default. |

## Judgement

A row of judgement counts, from Overload through Perfect to Miss. A midspin counts as one hit. **Font Size**, **Spacing** and **Text Shadow** set the look. **Show XPerfect** (on by default) splits the Perfect count into early, X and late; it needs [X-Perfect](#x-perfect).

To hide the game's own popups, use [Hide Judgements](visuals.md#hide-judgements).

## X-Perfect

X-Perfect options need the XPerfect mod, or an ADOFAI version that has X-Perfect built in (the r150 alpha and later) with the game's Perfect text setting showing X-Perfect grades.

## Progress Bar

A bar that shows how far into the level you are.

| Setting | Purpose |
|---------|--------------|
| **Style** | **Modern**: a floating bar with **Width**, **Height**, **Top Offset** and **Corner Rounding**. **Line**: a strip across the screen with **Line Thickness** and **Screen Edge** (**Top** or **Bottom**). |
| **Fill Color**, **Fill Color Gradient** | A flat color, or a gradient from 0% to 100%. |
| **Background Color**, **Outline Color**, **Outline Thickness** | The rest of the bar. |
| **Pre-fill to Start Position** | A run that starts in mid-level starts with the bar filled to that point. |
| **Smooth Fill (Map Time)** | Fills by time instead of by tiles. On by default. |

## Song Title

Replaces the game's level title with the artist and title of the song.

| Setting | Purpose |
|---------|--------------|
| **Format: use {artist} and {title}** | Text template. Default `{artist} - {title}`. |
| **Strip Rich Text** | Removes formatting tags and line breaks. |
| **Font Size**, **Master Size**, **Text Color**, **Shadow** | Look of the text. |
