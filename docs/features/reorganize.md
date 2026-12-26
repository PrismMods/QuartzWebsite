# Reorganize

Reorganize places overlays on screen. The menu key opens it.

![The Reorganize hub over a level, with the combo overlay selected](../assets/reorganize-hub.webp)

1. The selected overlay, with handles at its corners and a knob above it.
2. **Bring Overlays On Screen**: moves every overlay that is off screen back inside.
3. **Saved Positions**: opens the [saved positions](#saved-positions) panel.
4. **Settings**: opens the settings window. Closing it returns to the hub.
5. **Close**: closes Quartz.
6. The exact values of the selected overlay.

++esc++ goes back one step: it deselects, then closes the settings window, then closes the hub.

## Move Overlays

Every movable overlay has a box and a name tag, even if it is empty.

| Task | Action |
|----|---------|
| Move | Drag the overlay. It snaps to edges, center and other overlays; hold ++alt++ to stop snapping. |
| Resize | Drag a corner of the selected overlay. |
| Rotate | Drag the knob above the selected overlay. |
| Select a covered overlay | Click again without dragging. |
| Deselect | Click empty space. |
| Set exact values | Use **X Position**, **Y Position**, **Size** and **Rotation** in the panel of the selected overlay. |
| Undo, redo | ++ctrl+z++, then ++ctrl+shift+z++ or ++ctrl+y++. The history is shared with the [Key Viewer](key-viewer.md) editor. |

Most overlay pages also have **Reset Position** (**Reset Popup Position** for Calibration).

## Saved Positions

1. In **Overlay**, select **All Overlays** or one overlay.
2. Type a name and press **Save Position**. An empty name becomes **Position 1**, **Position 2** and so on.
3. Press **Load** on a saved row to move the overlays back.

Press ++enter++ to rename a row, and hold **Delete** to remove it. Saved positions belong to the [profile](profiles.md). A panel save follows the panel's place in the list, so deleting or reordering panels can change its target.

## Anchors

Each overlay keeps its distance from one of nine points (corners, edge centers, screen center) when the screen size changes. A line shows the anchor of the selected overlay.

The **Anchor** setting on an overlay's page fixes it. The default, **Closest**, uses the nearest point as you move the overlay.
