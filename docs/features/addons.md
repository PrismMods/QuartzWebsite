# Addons

Addons are community files that add settings pages, panel stats and text tags. Open **Features → Addons**.

!!! warning
    An addon has the same access to the game as Quartz. Install addons only from people you trust.

## Install an Addon

1. Open **Features → Addons**.
2. Press **Add Addon**.
3. Select the `.qaddon` or `.dll` file. It appears in the list.

You can also press **Open Folder**, copy the file there and press **Reload Addons**.

## Manage Addons

| Control | Purpose |
|---------|--------------|
| Row switch | Enables or disables the addon. Some ask for a game restart. |
| **Reload Addons** | Reads the folder again. |
| **Remove** | Hold to delete the file, its settings and its data. This cannot be undone. |
| Update notice | Opens the release page of a newer version. |

A row shows the error if an addon fails to load, for example because it was built for an older Quartz or needs another addon. An addon's page appears as a tab under **Features**, or as its own sidebar entry.

## Write an Addon

The **QuartzAddon SDK** (a `.props` file and a guide) is in `sdk/` in the [Quartz repository](https://github.com/PrismMods/Quartz), with an example in `examples/AddonExample`.

1. Download [`QuartzAddon.dll`](https://github.com/PrismMods/Quartz/releases/download/latest-stable/QuartzAddon.dll) next to the `.props` file.
2. Reference the SDK, subclass the addon base type and build.
3. Install the resulting `.qaddon`. It runs on both MelonLoader and UnityModManager.
