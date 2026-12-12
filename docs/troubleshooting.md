# Troubleshooting

## Quartz does not appear

[Open your game folder](install.md#find-your-game-folder) and check these in order.

With NeoUMM, open the app and look at **Mods**. Quartz must be in the list and switched on, with no red **failed** mark. If NeoUMM says **Launch option needed**, copy the line it shows into the game's launch options in Steam.

With MelonLoader:

1. **Did MelonLoader start?** Open the `MelonLoader` folder and look at the date of `Latest.log`. It should be the last time you started the game. If it is older or missing, the loader is the problem, not Quartz. On Windows, install MelonLoader again. On macOS and Linux, start the game from Steam and install MelonLoader again with Celestine Client if that doesn't help.
2. **Is Quartz in the right place?** Open the `Mods` folder. `Quartz.Bootstrap.dll` must be directly inside, and `UserData` must have a `Quartz` folder. If they are inside another `Quartz` or `Mods` folder, move them up.
3. **Is it the right zip?** `Quartz.zip` is for MelonLoader and `QuartzUmm.zip` is for UnityModManager and NeoUMM.
4. **Is it the right key?** ++alt+k++, or ++option+k++ on a Mac, unless you changed it.

## Find and send the log

The log is a text file that says what happened while the game ran. It is replaced each time the game starts, so get it before you start the game again.

1. [Open your game folder](install.md#find-your-game-folder).
2. Open the `MelonLoader` folder. The log is `Latest.log`. Windows may show it as just `Latest`.
3. Drag that file into a message in the [Discord](https://discord.gg/mAzAghu5Xq). Write which system you use and what went wrong. Send the file, not a screenshot.

With NeoUMM, the log is `Log.txt` in the `UnityModManager` folder of your game folder. UnityModManager keeps the same file in the game's `Managed` folder. If the game crashes or no loader starts, send the game's own log, `Player.log`. Copy its folder from this table:

| System | Folder |
|--------|--------|
| Windows | `%USERPROFILE%\AppData\LocalLow\7th Beat Games\A Dance of Fire and Ice` |
| macOS | `~/Library/Logs/7th Beat Games/A Dance of Fire and Ice` |
| Linux | `~/.config/unity3d/7th Beat Games/A Dance of Fire and Ice` |

To open a folder you copied:

- **Windows:** press ++windows+e++, click the empty part of the address bar, paste and press ++enter++.
- **macOS:** click the desktop, press ++cmd+shift+g++, paste and press ++enter++.
- **Linux:** in the file manager, press ++ctrl+l++, paste and press ++enter++.

## The log says "no usable runtime — reinstall Quartz"

Some installers extract the mod folder without its `Runtime/` folder, which leaves Quartz with nothing to load. Since `v2.0.0-alpha-115` Quartz repairs this on its own: it re-downloads its own release and restores the missing runtime during startup, so the message should be followed by "the runtime was restored" in the same log and the game starts with Quartz working. If you see the error on an older build, or the restore fails because you were offline, install the latest release once by hand — extract the zip over your install (MelonLoader: over the game folder; UnityModManager: the `Quartz` folder into your mods directory) — and it will not come back.

## UnityModManager: Quartz downloads itself again on every launch

Up to `v2.0.0-alpha-124` and `v2.0.0-beta-6`, UnityModManager installs moved Quartz's `Runtime/` folder into `UserData/` at every start, so Quartz fetched its release again each launch. Update to a newer build and it stops. The old copies are left at `Mods/Quartz/UserData/Runtime/` — delete that folder by hand to get the space back. Only that one: the `Mods/Quartz/Runtime/` folder is the live install.

## The game starts but settings are missing

Press the mod's keybind (default ++alt+k++). It opens the reorganize hub first — press **Settings** there to open the menu itself. For UMM installs, Quartz settings live in the Quartz menu rather than inside the UMM panel.

## A feature's tab is missing

A feature that is switched off has no tab, and a sidebar category whose features are all off is hidden. Switch the feature on in the [Features tab](features/features-tab.md). If a feature failed to load, its tile there shows the error in red. Include it when you report the problem.

## The Key Viewer won't start next to other mods

Builds up to `v3.0.0-alpha-6` could fail to load the Key Viewer with `Could not load file or assembly 'Jint, Version=4.16.0.0'` when another mod brought its own copy of the JavaScript engine, and reinstalling didn't help. Update to a newer build. Quartz now uses its own copy, and if the plugin engine still can't load, the Key Viewer runs without [JavaScript plugins](features/key-viewer.md#javascript-plugins) and its plugin status says so.

## Every page says "Quartz is inactive"

Quartz itself is switched off. Press **Turn On** on the cover, or the power button at the bottom of the sidebar.

## A setting resets or goes missing after a restart

If a saved value cannot be read back — a keybind, a collapsed section, a profile's name, a stored key count — Quartz drops that one entry and keeps the rest of the file. It records what it dropped in your loader's log, so the log will name the setting rather than leaving you guessing. MelonLoader keeps its log at `MelonLoader/Latest.log` beside the game.

If the same setting keeps resetting, the log line is the thing to include when you report it.

## The game keeps loading an old version

Restart Steam and confirm only one Quartz package is installed. Remove any leftover `Koren.dll` from older installs — Quartz migrates old Koren data automatically, but the old DLL itself should not stay loaded.

## Quartz did not update itself at launch

Since `v2.0.0-alpha-113`, Quartz checks for a new release when the game starts and loads it in the same launch. If a release is out but you are still on the old build:

- Coming from a build older than `v2.0.0-alpha-113`, the first restart after updating runs your previous version one last time while the new layout takes over — restart once more.
- The launch check follows the channel picker under **Updates** in **Settings**, and it never installs a release you chose **Skip** on.
- If you were offline (or GitHub was slow) at launch, the game starts on your current version and tries again next time.
- A build that failed to start on your machine is rolled back and held back on purpose; it is retried when the next release comes out.
- Check `UserData/Quartz/Runtime/update.json` (UnityModManager: `Quartz/Runtime/update.json`) — `"Enabled": false` there switches the launch check off.

## The in-app updater never offers a new build

Start with the channel picker at the top of **Updates** in **Settings**. The updater only offers builds from the channel you picked and the stabler ones above it, so a **Stable** setting stays quiet for as long as only prereleases are being published.

Builds up to `v2.0.0-alpha-98` also had a bug here: picking **Alpha** could still install `v2.0.0-beta-1`, and once that was on disk nothing newer was ever offered. To get out, set the channel to **Beta** and update once — `v2.0.0-beta-2` carries the fix — then set it back to **Alpha**. Installing the newest build by hand from the releases page works just as well.

## The in-app updater reports a verification failure

Quartz checks a downloaded update's checksum before installing it, so a corrupted or interrupted download won't be applied. Just try updating again; if it keeps failing, download the release manually from the releases page below and install it the normal way.

## TUF doesn't load on one network

Press **Test Connection** under **Network** in **Settings**. If TUF reports an untrusted certificate while GitHub connects, something on that network — often a school or work firewall — is replacing the site's certificate. Quartz refuses such connections, because whatever sits in between could change the files you download. Use a different network, or ask whoever runs this one to exempt `tuforums.com` from inspection. See [Network](features/network.md) for what the other results mean.

## A download link is blocked

Use the latest build's page directly:

```text
https://github.com/PrismMods/Quartz/releases/tag/latest-stable
```

## A level refuses to load because it requires mods

A Dance of Fire and Ice blocks any level that lists required mods, whether or not you actually have them. With Quartz installed, a level like this loads as long as every mod it lists is present; the block only remains when one of them is genuinely missing, and the level's error still names what it needs.

## Getting a more detailed log

Quartz suppresses errors it can safely recover from, so they stay out of your log by default. To record them anyway, set `QUARTZ_DIAG=1` in the environment the game launches from, then reproduce the problem:

```text
QUARTZ_DIAG=1
```

!!! tip

    Turn it on only while chasing a problem. It makes the log noisier, and every line it adds is something Quartz already handled.

## Still stuck?

Ask in the [Discord](https://discord.gg/mAzAghu5Xq) or open an issue on [GitHub](https://github.com/PrismMods/Quartz/issues). A log captured with `QUARTZ_DIAG=1` set is the most useful thing you can attach.
