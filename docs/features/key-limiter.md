# Key Limiter

Only the keys that you allow count as hits during a level. Mouse buttons always count, and menus and the editor are not affected. Open **Gameplay → Key Limiter**.

| Setting | Purpose |
|---------|--------------|
| **Add / Remove Key** | Press a key to add it to or remove it from **Allowed Keys**. |
| **Clear All** | Empties the list. |
| **Profile** | Switches between key sets. **Add Profile**, **Remove Profile** and **Profile Name** manage them. |

While [**Sync Keys to Key Limiter**](key-viewer.md#key-limiter-sync) is on, the Key Viewer manages the list and you cannot edit it.

## Chart Key Limiter

**Enable Chart Key Limiter** lets levels use a Key Limiter event, added in the level editor. From a chosen tile, the event limits how many different keys you can use and sets what an extra press does: nothing, end the run or run tagged events. Reopen the level after you change this switch.

## Keyboard Chatter Blocker

A separate feature, on **Gameplay → Keyboard Chatter Blocker**, that ignores a second press of the same key that follows too soon, as from a worn switch. It works with or without Key Limiter.

**Threshold (ms)** ranges from 0 to 100 ms (default 35). A press closer than this to the previous one is ignored. Raise it only if you still see doubled hits.
