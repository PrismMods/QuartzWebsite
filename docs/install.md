# Install

A loader is a program that starts mods together with the game. If you don't have one yet, use [NeoUMM on Windows](#neoumm-on-windows), or [Celestine Client on macOS and Linux](#celestine-client-on-macos-and-linux). Both download Quartz for you. To install by hand, use a file from this table.

| Edition | MelonLoader | Celestine, NeoUMM or UnityModManager |
|---------|-------------|-----------------|
| Full Quartz | [`Quartz.zip`](https://github.com/PrismMods/Quartz/releases/download/latest-stable/Quartz.zip) | [`QuartzUmm.zip`](https://github.com/PrismMods/Quartz/releases/download/latest-stable/QuartzUmm.zip) |
| Key Viewer only | [`QuartzKeyViewer.zip`](https://github.com/PrismMods/Quartz/releases/download/latest-stable/QuartzKeyViewer.zip) | [`QuartzKeyViewerUmm.zip`](https://github.com/PrismMods/Quartz/releases/download/latest-stable/QuartzKeyViewerUmm.zip) |

[Download the latest build :material-download:](https://github.com/PrismMods/Quartz/releases/tag/latest-stable){ .md-button .md-button--primary }

`latest-stable` is the newest final release. Newer test builds are [alpha](https://github.com/PrismMods/Quartz/releases/tag/latest-alpha) and [beta](https://github.com/PrismMods/Quartz/releases/tag/latest-beta); see [update channels](#choose-an-update-channel).

One download works on ADOFAI 3.x and 2.9.8. On 2.9.8, a few features that the game cannot support switch themselves off.

## Find Your Game Folder

Mods go inside the game folder, the folder Steam installed A Dance of Fire and Ice in. To open it on any system:

1. Open Steam and go to your **Library**.
2. Right-click **A Dance of Fire and Ice** in the list.
3. Choose **Manage → Browse local files**. The window that opens is the game folder.

| System | Usual place |
|--------|-------------|
| Windows | `C:\Program Files (x86)\Steam\steamapps\common\A Dance of Fire and Ice` |
| macOS | `~/Library/Application Support/Steam/steamapps/common/A Dance of Fire and Ice` |
| Linux | `~/.local/share/Steam/steamapps/common/A Dance of Fire and Ice` |

## NeoUMM on Windows

[NeoUMM](https://neoumm.modlist.org) is an app that sets up the game and installs mods. It replaces the modlist.org app, so steps in older guides that use that app no longer work.

1. Close the game. Download [NeoUMM](https://github.com/modlist-org/NeoUMM/releases/latest/download/NeoUMM-Setup-windows-x64.exe) and run it.
2. If a blue window says **Windows protected your PC**, press **More info**, then **Run anyway**. It appears because the file is not signed.
3. Open NeoUMM. Next to A Dance of Fire and Ice, press **Use this**.
4. It shows what it will change. If you had MelonLoader or UnityModManager, NeoUMM replaces them and moves your mods over. Tick **I've read the changes above and agree** and press **Move to NeoUMM**.
5. Press **Go to my mods**, then open **Explore** at the top. Type `Quartz` in the search box and press ++enter++.
6. Press **Install** next to Quartz.
7. Start the game from Steam and press ++alt+k++.

To undo the move, use **History and revert** in NeoUMM's **Settings**.

!!! warning "Do not unpack Quartz.zip for NeoUMM"
    NeoUMM only loads mods that have their own folder, such as `Mods/Quartz/`. Install Quartz from **Explore**, or pick `QuartzUmm.zip` with **Install from file** on the **Mods** screen.

??? note "NeoUMM on macOS and Linux"
    Celestine Client is easier there, because it sets the Steam launch option for you. If you want NeoUMM, download it from its [releases page](https://github.com/modlist-org/NeoUMM/releases/latest): `NeoUMM-macos-arm64.dmg` for a Mac with an Apple chip, `NeoUMM-macos-x64.dmg` for an Intel Mac, or `NeoUMM-linux-x64.AppImage` for Linux. The steps are the same, plus one: NeoUMM shows a Steam launch option. Copy it, right-click the game in Steam, open **Properties → General** and paste it into **Launch Options**.

## MelonLoader on Windows

Use this if you want MelonLoader. [NeoUMM](#neoumm-on-windows) is easier.

1. Close the game and [open your game folder](#find-your-game-folder). Keep that window open.
2. Download the [MelonLoader installer](https://github.com/LavaGang/MelonLoader.Installer/releases/latest/download/MelonLoader.Installer.exe) and run it.
3. Click **A Dance of Fire and Ice** in its list, or **Add Game Manually** if it is not there. Leave the newest version selected (0.7.3 or later) and press **Install**.
4. Look at the game folder again. It now has a `MelonLoader` folder and a file named `version.dll`.
5. Download [`Quartz.zip`](https://github.com/PrismMods/Quartz/releases/download/latest-stable/Quartz.zip). Open your Downloads folder and double-click it. You see two folders, `Mods` and `UserData`.
6. Drag both folders into the game folder. If Windows asks, choose **Replace the files in the destination**.
7. Start the game from Steam and press ++alt+k++. Full Quartz opens the [Reorganize](features/reorganize.md) hub, where **Settings** opens the menu. The standalone edition opens directly to Key Viewer.

!!! tip "File names look shorter"
    Windows hides the end of file names, so `version.dll` can show as just `version`. It is the same file.

!!! warning "One folder too deep"
    **Extract All** puts everything inside a new folder named `Quartz`. Move `Mods` and `UserData` out of it. When it is correct, the `Mods` folder in your game folder has `Quartz.Bootstrap.dll` directly inside.

## Celestine Client on macOS and Linux

Celestine Client installs a mod loader, sets the Steam launch options and installs Quartz.

1. Close the game.
2. Follow the [install guide of Celestine Client](https://prismmods.github.io/celestine/docs/install/), and open it.
3. On **Home**, press **Set up mods**. If the button is not there, a mod loader is already installed; continue with step 5.
4. Press **Install** next to the mod loader marked **Recommended**, and then press **Install** followed by its name. Steam can close for a moment and open again.
5. Press **Mods**, and then **Browse**.
6. Type `Quartz` in the search box, and press **Install…** next to Quartz.
7. In the card that opens, press **Install**.
8. Press **Home**, and then **Play**.
9. In the game, press ++option+k++ on a Mac, or ++alt+k++ on Linux.

### Add the Zip by Hand on macOS or Linux

Use this if MelonLoader is already installed. Quit the game, download `Quartz.zip` to your Downloads folder, open Terminal and run the command for your system. It adds Quartz and keeps your other mods.

macOS:

```sh
ditto -x -k ~/Downloads/Quartz.zip "$HOME/Library/Application Support/Steam/steamapps/common/A Dance of Fire and Ice"
```

macOS, if Safari already unpacked the zip:

```sh
ditto ~/Downloads/Quartz "$HOME/Library/Application Support/Steam/steamapps/common/A Dance of Fire and Ice"
```

Linux:

```sh
unzip -o ~/Downloads/Quartz.zip -d "$HOME/.local/share/Steam/steamapps/common/A Dance of Fire and Ice"
```

!!! warning "macOS"
    Do not drag `Mods` and `UserData` into the game folder in Finder. **Replace** swaps the whole folder, so your other mods and settings are lost.

## UnityModManager

1. Set up UnityModManager for A Dance of Fire and Ice.
2. Download `QuartzUmm.zip`, or `QuartzKeyViewerUmm.zip` for the standalone Key Viewer.
3. In the UMM installer, use **Install mod** and pick the zip. Alternatively, move its `Quartz` or `QuartzKeyViewer` folder into the `Mods` folder of your [game folder](#find-your-game-folder).
4. Start the game and press the [menu key](index.md#the-menu). Settings are in the Quartz menu, not in the UMM panel.

## Data Folders

| Loader | Quartz | Standalone Key Viewer |
|--------|--------|-----------------------|
| MelonLoader | `UserData/Quartz/` | `UserData/QuartzKeyViewer/` |
| Celestine, NeoUMM, UnityModManager | `Quartz/UserData/` in the mods folder | `QuartzKeyViewer/UserData/` in the mods folder |

The two editions do not share settings.

## Standalone Key Viewer

The standalone edition has only the [Key Viewer](features/key-viewer.md), on one page, and updates from its own package.

!!! warning "Install one edition"
    If both are installed, only full Quartz runs. To use the standalone edition, remove full Quartz and restart the game.

## Update Quartz

Quartz updates itself. At game start it downloads a new release on your channel and loads it at once. A build that fails to start is rolled back and skipped. Settings are kept.

A build older than `v2.0.0-alpha-113` needs one update by hand, then two game restarts.

To update by hand, install the newest package in the same way as the first time.

To stop the check at launch, set `"Enabled": false` in `Runtime/update.json` in the [data folder](#data-folders).

### Choose an Update Channel

Open **Settings** and, under **Updates**, pick a channel above **Check for Updates**. Then press **Check for Updates**.

| Channel | Versions |
|---------|--------|
| **Alpha** | Newest builds first. |
| **Beta** | Fewer test builds. |
| **Stable** | Final releases only. |

### Restart After an Update

Hold **Restart Game** in **Settings** or on the notification. Quartz saves your settings and restarts the game. If it cannot, close the game and start it again.

Quartz verifies each download against its checksum before it installs it.

!!! warning "Good to know"
    Mods and mod loaders can crash the game or make it unstable. After the game updates, uninstall your mod loader, then install it again once your mods support the new version.

    Quartz is not made by or affiliated with 7th Beat Games. **Major AI use:** AI tools wrote much of its code and documentation. People direct, review and test the work.
