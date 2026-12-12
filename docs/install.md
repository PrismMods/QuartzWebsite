# Install

Quartz ships a full package and a standalone Key Viewer package for each loader. A loader is a program that starts mods together with the game. If you don't have one yet, use [NeoUMM on Windows](#neoumm-on-windows) or [Celestine Client on macOS](#melonloader-on-macos) and [Linux](#melonloader-on-linux). Both download Quartz for you, so you don't need a file from this table.

| Edition | MelonLoader | UnityModManager or NeoUMM |
|---------|-------------|-----------------|
| Full Quartz | [`Quartz.zip`](https://github.com/PrismMods/Quartz/releases/download/latest-stable/Quartz.zip) | [`QuartzUmm.zip`](https://github.com/PrismMods/Quartz/releases/download/latest-stable/QuartzUmm.zip) |
| Key Viewer only | [`QuartzKeyViewer.zip`](https://github.com/PrismMods/Quartz/releases/download/latest-stable/QuartzKeyViewer.zip) | [`QuartzKeyViewerUmm.zip`](https://github.com/PrismMods/Quartz/releases/download/latest-stable/QuartzKeyViewerUmm.zip) |

[Download the latest build :material-download:](https://github.com/PrismMods/Quartz/releases/tag/latest-stable){ .md-button .md-button--primary }

!!! note
    These links follow `latest-stable`, which always points at the newest final release, so they never go stale. Want new features sooner? Grab the newest [alpha](https://github.com/PrismMods/Quartz/releases/tag/latest-alpha) or [beta](https://github.com/PrismMods/Quartz/releases/tag/latest-beta) build instead, or switch channels in-game — see [Choosing which builds you get](#choosing-which-builds-you-get).

## Find your game folder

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

[NeoUMM](https://neoumm.modlist.org) is an app that sets up the game and installs mods from modlist.org. It replaces the modlist.org app.

1. Close the game. Download [NeoUMM](https://github.com/modlist-org/NeoUMM/releases/latest/download/NeoUMM-Setup-windows-x64.exe) and run it.
2. If a blue window says **Windows protected your PC**, press **More info**, then **Run anyway**. It shows up because the file isn't signed.
3. Open NeoUMM. Next to A Dance of Fire and Ice, press **Use this**.
4. It shows what it will change. If you had MelonLoader or UnityModManager, it replaces them and moves your mods over. Tick **I've read the changes above and agree** and press **Move to NeoUMM**.
5. Press **Go to my mods**, then open **Explore** at the top. Type `Quartz` in the search box and press ++enter++.
6. Press **Install** next to Quartz.
7. Start the game from Steam and press ++alt+k++.

To undo the move, use **History and revert** in NeoUMM's **Settings**.

!!! warning "Don't unpack Quartz.zip for NeoUMM"
    NeoUMM only loads mods that have their own folder, such as `Mods/Quartz/`. Install Quartz from **Explore**, or pick `QuartzUmm.zip` with **Install from file** on the **Mods** screen.

??? note "NeoUMM on macOS and Linux"
    Celestine Client is easier there, because it sets the Steam launch option for you. If you want NeoUMM, download it from its [releases page](https://github.com/modlist-org/NeoUMM/releases/latest): `NeoUMM-macos-arm64.dmg` for a Mac with an Apple chip, `NeoUMM-macos-x64.dmg` for an Intel Mac, or `NeoUMM-linux-x64.AppImage` for Linux. The steps are the same, plus one: NeoUMM shows a Steam launch option. Copy it, right-click the game in Steam, open **Properties → General** and paste it into **Launch Options**.

## MelonLoader on Windows

Use this if you want MelonLoader. [NeoUMM](#neoumm-on-windows) is easier.

1. Close the game and [open your game folder](#find-your-game-folder). Keep that window open.
2. Download the [MelonLoader installer](https://github.com/LavaGang/MelonLoader.Installer/releases/latest/download/MelonLoader.Installer.exe) and run it.
3. Click **A Dance of Fire and Ice** in its list, or **Add Game Manually** if it isn't there. Leave the newest version selected (0.7.3 or later) and press **Install**.
4. Look at the game folder again. It now has a `MelonLoader` folder and a file named `version.dll`.
5. Download [`Quartz.zip`](https://github.com/PrismMods/Quartz/releases/download/latest-stable/Quartz.zip). Open your Downloads folder and double-click it. You see two folders, `Mods` and `UserData`.
6. Drag both folders into the game folder. If Windows asks, choose **Replace the files in the destination**.
7. Start the game from Steam and press ++alt+k++. Full Quartz opens the [Reorganize](features/reorganize.md) hub, where **Settings** opens the menu. The standalone edition opens directly to Key Viewer.

!!! tip "File names look shorter"
    Windows hides the end of file names, so `version.dll` can show as just `version`. It is the same file.

!!! warning "One folder too deep"
    **Extract All** puts everything inside a new folder named `Quartz`. Move `Mods` and `UserData` out of it. When it's right, the `Mods` folder in your game folder has `Quartz.Bootstrap.dll` directly inside.

## MelonLoader on macOS

[Celestine Client](https://github.com/sbrothers7/CelestineClient/releases/latest) installs MelonLoader, sets the Steam launch options and installs Quartz. It needs macOS 13 or later and the game in Steam's default library folder.

1. Quit the game. Download `Installer-macos.zip` from [Celestine Client](https://github.com/sbrothers7/CelestineClient/releases/latest) and open it. You get an app named `adofai_mod_installer`.
2. Open the app. macOS blocks it the first time, because Apple hasn't notarized it. Press **Done**, not **Move to Trash**.
3. Open **System Settings → Privacy & Security**, scroll down, press **Open Anyway** and confirm.
4. Press **MelonLoader**. Steam closes for a moment and opens again.
5. When the installation is complete, press **Browse Mods**, find Quartz and press **Install**.
6. Start the game from Steam, not from Finder or the Dock, and press ++option+k++.

## MelonLoader on Linux

You need a 64-bit x86 PC and the Linux version of the game, not Proton.

1. In Steam, right-click the game and open **Properties → Compatibility**. If forcing a compatibility tool is on, turn it off and let Steam download the Linux version.
2. Download `Installer-linux.tar.gz` from [Celestine Client](https://github.com/sbrothers7/CelestineClient/releases/latest), unpack it and run `adofai-mod-installer/adofai_mod_installer`. It needs GTK 3, which most desktops have.
3. Press **MelonLoader**. Steam closes for a moment and opens again.
4. When the installation is complete, press **Browse Mods**, find Quartz and press **Install**.
5. Start the game from Steam and press ++alt+k++.

### Add the zip by hand on macOS or Linux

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
    Don't drag `Mods` and `UserData` into the game folder in Finder. Pressing **Replace** there swaps the whole folder, so your other mods and settings are gone.

!!! note "The modlist.org app"
    Older guides use the modlist.org app. [NeoUMM](#neoumm-on-windows) replaced it, so its **Install Mod From File** and **Copy Native Launch Options** steps no longer work.

## UnityModManager

1. Make sure UnityModManager is set up for A Dance of Fire and Ice.
2. Download `QuartzUmm.zip` for full Quartz or `QuartzKeyViewerUmm.zip` for the standalone Key Viewer, or pick a build from the [releases page](https://github.com/PrismMods/Quartz/releases).
3. In the UMM installer, use **Install mod** and pick the zip — or put its `Quartz` or `QuartzKeyViewer` folder into the `Mods` folder in your [game folder](#find-your-game-folder).
4. Open the in-game menu with the mod's keybind. Full Quartz settings live there, not in the UMM panel; the standalone edition opens directly to Key Viewer.

!!! note "Where your data lives"
    MelonLoader keeps full Quartz data in `UserData/Quartz/` and standalone data in `UserData/QuartzKeyViewer/`. NeoUMM and UnityModManager keep them in `Quartz/UserData/` and `QuartzKeyViewer/UserData/` inside its mods directory. The two editions do not share settings or updater files. Coming from an older full Quartz build, your existing UMM data moves into `Quartz/UserData/` by itself on the next launch; there is nothing to do by hand.

!!! warning "macOS"
    Extracting a folder over another folder with the same name **replaces** the whole folder instead of merging. Move the files inside it by hand.

## Standalone Key Viewer

The standalone edition contains the Key Viewer and the overlay support it needs, opens to one focused page, and updates from its own package. It does not include the rest of Quartz or the Key Limiter. See [Key Viewer](features/key-viewer.md) for its controls.

!!! warning "Do not load both editions"
    Full Quartz already includes Key Viewer. If full Quartz and `QuartzKeyViewer` are both installed, full Quartz runs and the standalone edition stays off to prevent a duplicate menu. To use the standalone edition, remove or move aside the full Quartz mod and restart the game. To keep full Quartz, remove `QuartzKeyViewer` instead and restart.

## Updating

Since `v2.0.0-alpha-113`, Quartz updates itself. When the game starts, it checks for a new release on your channel, downloads it, and loads it in the same launch — there is nothing to click and nothing to reinstall. A new build only becomes your current one after it starts cleanly; one that fails to start is rolled back automatically and skipped until the next release. Your settings, profiles, and feature switches are untouched, and shipped files like translations refresh on their own.

The launch-time check follows the same channel and skipped-version choices as the in-app updater (see below). To turn it off entirely, set `"Enabled": false` in `UserData/Quartz/Runtime/update.json` (UnityModManager: `Quartz/Runtime/update.json` in the mods directory).

!!! note "Coming from a build older than v2.0.0-alpha-113"
    Update once by hand — from inside the game as usual, or by extracting the new zip over your install. The first restart runs your previous version one last time while the new layout takes over; from the second restart onward updates are automatic. The install layout changed with this build: `Mods/` now carries a small `Quartz.Bootstrap.dll` and the mod itself lives in versioned folders under `UserData/Quartz/Runtime/` — the old `Mods/Quartz.dll` is removed automatically.

You can still update by hand: download the newest package for the same edition and loader, then install it the same way you did the first time. If the game keeps loading the old version, restart Steam and confirm only one copy of that package is installed.

Every feature ships inside the package, so an update brings all of them up to date at once and there is nothing else to download. The features you had switched on stay on — see [Features tab](features/features-tab.md). The standalone edition keeps its fixed Key Viewer feature set and follows the standalone updater package instead.

### Choosing which builds you get

Quartz publishes on three channels, and the picker at the top of **Updates** in **Settings** — just above **Check for Updates** — decides which one you follow. **Alpha** is where new builds land first; **Beta** is quieter; **Stable** is final releases only. Each step up accepts fewer builds.

The updater then stays in the channel you chose. On **Alpha** you are offered the newest alpha rather than a beta of the same version, and a final release still replaces the prereleases it was built from. Changing the setting takes effect on the next check, so press **Check for Updates** to see what the new channel has for you.

### Restarting to apply it

An installed update only takes effect the next time the game starts. Once one finishes installing, a **Restart Game** button appears both on the notification in the corner and in **Settings**; it asks once — the button changes to **Restart now?** — and then closes the game and brings it straight back. Quartz saves your settings first, and returns through Steam if that is how you launched the game.

If it can't work out how to relaunch, it says so and leaves the game running, so you can close and reopen it yourself. Nothing is lost either way — the update is already on disk and applies on the next launch.

!!! note
    Quartz's in-app updater checks a downloaded update against its published checksum before installing, so a corrupted or interrupted download can't be applied, and an update published without a checksum is refused. The install itself is staged and rolls back on failure, so an update that goes wrong partway leaves your current version untouched. If it reports a verification failure, just try the update again.

!!! warning "Good to know"
    Mods and mod loaders can crash the game or make it unstable. After the game updates, uninstall your mod loader, then install it again once your mods support the new version.

    Quartz isn't made by or affiliated with 7th Beat Games. **Major AI use:** AI tools wrote much of its code and documentation. People direct, review and test the work.
