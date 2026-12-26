# Troubleshooting

## Missing Quartz Menu

If Quartz does not appear in the game, [open your game folder](install.md#find-your-game-folder).

With NeoUMM, open the app and look at **Mods**. Quartz must be in the list and switched on, with no red **failed** mark. If NeoUMM says **Launch option needed**, copy the line that it shows into the game's launch options in Steam.

With Celestine Client, click **Mods**, and then **Installed**. Quartz must be in the list and switched on. Then click **Loader**: **Installation check** must say **No problems found.**

With MelonLoader, check these in order:

1. Open the `MelonLoader` folder and look at the date of `Latest.log`. It must be the last time you started the game. If it is older or missing, install MelonLoader again, on macOS and Linux with [Celestine Client](install.md#celestine-client-on-macos-and-linux).
2. Open the `Mods` folder. `Quartz.Bootstrap.dll` must be directly inside, and `UserData` must have a `Quartz` folder. If they are inside another `Quartz` or `Mods` folder, move them up.
3. Check the zip: `Quartz.zip` is for MelonLoader, and `QuartzUmm.zip` is for UnityModManager and NeoUMM.
4. Press ++alt+k++, or ++option+k++ on a Mac, unless you changed the key. Then press **Settings**.

## Find and Send the Log

The log is a text file that records what happened while the game ran. Each game start replaces it, so copy it before you start the game again.

1. [Open your game folder](install.md#find-your-game-folder).
2. Open the `MelonLoader` folder. The log is `Latest.log`. Windows can show it as `Latest`.
3. Drag that file into a message in the [Discord](https://discord.gg/mAzAghu5Xq) or a [GitHub issue](https://github.com/PrismMods/Quartz/issues). State your system and what went wrong. Send the file, not a screenshot.

With NeoUMM, the log is `Log.txt` in the `UnityModManager` folder of your game folder. UnityModManager keeps the same file in the game's `Managed` folder. If the game crashes or no loader starts, send `Player.log`. Copy its folder from this table:

| System | Folder |
|--------|--------|
| Windows | `%USERPROFILE%\AppData\LocalLow\7th Beat Games\A Dance of Fire and Ice` |
| macOS | `~/Library/Logs/7th Beat Games/A Dance of Fire and Ice` |
| Linux | `~/.config/unity3d/7th Beat Games/A Dance of Fire and Ice` |

To open the folder that you copied:

- **Windows:** press ++windows+e++, click the empty part of the address bar, paste and press ++enter++.
- **macOS:** click the desktop, press ++cmd+shift+g++, paste and press ++enter++.
- **Linux:** in the file manager, press ++ctrl+l++, paste and press ++enter++.

## Missing Feature Tab

A feature has no tab while it or its category is off. Switch it on in the [**Features** tab](features/features-tab.md). A feature that failed to load shows its error there in red; include it in your report.

## Inactive Quartz

Every page says **Quartz is inactive** while Quartz is turned off. Press **Turn On**, or the power button at the bottom of the sidebar.

## Lost Settings

If a setting resets after a restart, Quartz could not read its saved value. It drops the value and names it in the [log](#find-and-send-the-log). Include that line in your report.

## Missing Runtime Files

The log says "no usable runtime — reinstall Quartz". Quartz downloads the missing files at startup and then logs "the runtime was restored". If that fails, install the [latest release](install.md) by hand over your installation.

## Failed Updates

If Quartz did not update:

- Restart Steam and make sure that only one Quartz package is installed. Remove any leftover `Koren.dll`.
- Check the [update channel](install.md#choose-an-update-channel). **Stable** does not offer test builds.
- A release that you chose **Skip** on, or one that failed to start, is not installed again. Wait for the next release.
- Without a connection at launch, Quartz tries again next time.
- Check that `Runtime/update.json` does not say `"Enabled": false`.
- If an old build still does not update, install the newest release by hand.

## Update Verification Failures

If the in-app updater reports a verification failure, try the update again. If it still fails, download the release from the [releases page](https://github.com/PrismMods/Quartz/releases/tag/latest-stable) and install it by hand.

## Blocked TUF Connection

If TUF does not load on one network, press **Test Connection** under **Network** in **Settings**; see [the results](features/network.md#connection-test). An untrusted certificate for TUF while GitHub connects means that the network, often at a school or workplace, intercepts the connection. Quartz refuses it. Use another network, or ask its administrator to exempt `tuforums.com` from inspection.

## Blocked Download Links

If a download link is blocked, use this page directly:

```text
https://github.com/PrismMods/Quartz/releases/tag/latest-stable
```

## Levels with Required Mods

Some levels require mods and do not load without them. With Quartz installed, the level loads if every mod that it lists is present. Otherwise the error names the missing mod.

## Record a Detailed Log

To record errors that Quartz normally hides, set this environment variable for the game, reproduce the problem and send the log:

```text
QUARTZ_DIAG=1
```

Remove it afterwards.
