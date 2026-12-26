# Key Viewer

An on-screen key display with press counters, KPS (keys per second) and a total. It reads DM Note presets. Open **Overlay → Key Viewer**. It is also available as a [standalone edition](../install.md#standalone-key-viewer).

## Quick Setup

The page opens on **Quick Setup**.

![The Key Viewer page on Quick Setup with a 10-key layout and its preview at the bottom](../assets/key-viewer-quick.webp)

1. **Layout**: pick a key count, then one of your layouts, a stock layout or **+ New Layout**. A changed layout is never overwritten. **Foot Keys** adds pedal keys. The name box renames the layout, and holding **Delete Layout** removes it.
2. **Keys**: press **Bind Keys**, then press your keys left to right and top to bottom. ++esc++ stops and keeps the keys pressed so far. To change one key, click it and press the new key.
3. **Look**: pick a theme (**Quartz**, **Purple**, **Ocean**, **Mint**, **Dark**, **Light**), one **Base Color** or **Custom** colors. Set the font, **Size**, **Gap Between Keys** and **Key Outline**.
4. **Your Layout**: a live preview that reacts to your keys.
5. **Customize Layout…**: opens the [layout editor](#layout-editor).

The last step, **Rain and Counters**, is below **Look**. It has **Note Rain**, **Rain Speed**, **Rain Height**, **Press Counters**, **KPS Box**, **Total Box** and **Show Outside Gameplay**.

**Move It on Screen** opens [Reorganize](reorganize.md), **Undo Last Change** (++ctrl+z++) takes back a layout or look change, and **Advanced Settings** holds fine-tuning. In a number box, click **−** or **+**, click the value to type, drag it or use the mouse wheel.

## Layout Editor

![The layout editor with one key selected, its settings on the right and the toolbar at the bottom](../assets/key-viewer-editor.webp)

1. **Back to Quick Setup**: closes the editor.
2. **Element**: the settings of the selection, in tabs.
3. **Hand**: the tabs with hand keys.
4. **Foot**: the tabs with foot keys.
5. Layers icon: adds a key, stat, graph or image.
6. Grid icon: turns snapping on or off.
7. Folder icon: [imports and exports](#import-and-export) layouts.

### Canvas

| Task | Action |
|----|---------|
| Move, resize | Drag an element or its handles. |
| Select several | Drag a box, or ++shift++ and click. ++ctrl+a++ selects all. |
| Reverse snapping | Hold ++alt++ while dragging. |
| Lock the axis | Hold ++shift++ while dragging. |
| Pan | Scroll, or drag with the middle or right mouse button. |
| Zoom | ++plus++, ++minus++, ++0++ for 100%; ++f++ fits the selection, or the whole tab when nothing is selected. |
| Nudge, delete | Arrow keys (++shift++ for larger steps), ++delete++. |
| Duplicate | ++ctrl+d++ |
| Copy and paste a style | ++ctrl+shift+c++, ++ctrl+shift+v++. Keys and stats share styles; graphs and knobs do not. |
| Undo, redo | ++ctrl+z++, ++ctrl+shift+z++ or ++ctrl+y++ |

### Elements

The layers icon opens a menu with **Add Key**, **Add Stat** (KPS, average, maximum, total), **Add Graph** (line or bar) and **Add Image**. The settings of the selection have the tabs **Element**, **Style**, **Rain**, **Counter** and **Settings**. Larger **X** and **Y** values, including rain offsets, move right and up.

| Setting | Purpose |
|---------|--------------|
| **Rebind Key**, **Set Ghost Key** | Main key and a second key for ghost rain. |
| **Count Toward Total** | Whether presses count in the total. |
| **Bind Keys in Order** | Binds the selected keys one after another. |
| **Disabled** | Hides the element in the game and stops counting. |
| **Show Label** | Off centers the counter. |
| **Label While Pressed (empty = same)** | A second label while the key is held. |
| **Show Counter While Pressing** | Off hides the counter while the key is held. |
| **Edge Spacing** | Distance of label and counter from the edges, 0 to 128 px. |
| **Image (path or URL)**, **Image While Pressed (path or URL)** | A picture from a file path, `file://` or web URL, or `data:` URI, with **Cover**, **Contain**, **Stretch** or **None**. |

Color rows open a picker with hex, RGB and HSV; the **Style** tab also has gradients.

### Tabs and Foot Keys

Each tab is a layout. **+** beside **Hand** adds a tab from a preset layout, up to **108 Keys**; the layers icon duplicates the open tab, and holding **−** deletes it. Name the tab in **Tab Name** on the **Settings** tab, and drag tabs to reorder them. One **Hand** tab and one **Foot** tab are active at a time; the other shows faintly on the canvas.

The foot keys are a separate panel that moves with the hand panel. Place them in Reorganize, and set their size with **Foot Scale**. **Reset Position** puts them back beside the hand keys. They do not count toward the total. **−** beside **Foot** offers **Hide foot keys** or **Delete this foot tab**.

## Rain

Streaks rise from a key for as long as you hold it. You can set speed, height, fade and direction. Ghost keys have their own rain, solid or dotted. Short taps can be delayed so that their streaks stay readable.

## Key Input

| Setting | Purpose |
|---------|--------------|
| **Independent Key Input** | Reads timed key events, so very short taps register. Falls back to per-frame reading if the game is unfocused or the hook is not running. |
| **Minimum Lit Time** | Shortest time that a key stays lit, 0 to 500 ms. |

## Hide Your Tapping Pattern

**This Tabub Is Mine** stops the rain and covers the keys with a picture, while presses still count.

| Setting | Purpose |
|---------|--------------|
| **Hide Tabub From** | Level percentage at which the picture appears. It fades out in the last second. |
| **Custom Tabub Image** | Your picture. **Use Built-in Image** restores the default. |
| **Tabub Image Size** | Scale. Move the picture in Reorganize; **Reset Tabub Position** restores it. |

## Import and Export

The folder icon at the bottom right of the layout editor opens this menu:

| Button | Purpose |
|--------|--------------|
| **Import** | Loads a `.qkv` file or a DM Note preset into the tab, with its CSS and images. |
| **Open Presets Folder** | Opens the preset folder. |
| **Export .qkv (Quartz)** | Layout, all Key Viewer settings and press counts. Use it between Quartz installations. |
| **Export .json (DM Note)** | DM Note preset. A message lists what it cannot hold. |

Exports embed local images; web images stay as links.

**Import Custom CSS** applies a DM Note CSS file over the layout, including web fonts, images and KPS graphs (`--graph-*` variables; `--graph-speed` 500 to 5000 ms).

## JavaScript Plugins

DM Note JavaScript plugins are not supported. Custom CSS is.

## Key Limiter Sync

With [Key Limiter](key-limiter.md) on, **Sync Keys to Key Limiter** (on both pages) replaces its allowed keys with the keys in the viewer and keeps them matched. Blocked keys still light up. The standalone edition has no such switch.
