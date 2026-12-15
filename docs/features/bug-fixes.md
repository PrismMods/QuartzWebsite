# Bug Fixes

Switches for ADOFAI bugs that Quartz fixes. Both are on by default.

## Where to find it

**Tweaks → Bug Fixes** in the Quartz menu.

## Fixes

- **Fix Editor Song Pitch** — when a playtest in the level editor ends, for example when you die, the game resets the song pitch using whole-number math, so a 120% level drops to 100% and a 50% level to 0%. With this on, the level's real pitch stays.
- **Fix Windows Image Paths** — levels made on Windows sometimes write image paths with `\`, which macOS and Linux can't find, so decorations and backgrounds go missing. With this on, Quartz reads `\` as `/` when loading level images. It runs ahead of other mods that also hook image loading, and changes nothing on Windows.
