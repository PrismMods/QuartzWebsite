# Keyboard Chatter Blocker

Ignores a second press of the same key that lands too soon after the first: the double input a worn or bouncy keyboard switch produces, which would otherwise count as an extra hit.

## Where to find it

Open the Quartz menu in-game and pick **Gameplay → Keyboard Chatter Blocker** from the sidebar. Turn on **Use this feature** at the top of the page, or switch it on from the [Features tab](features-tab.md).

## Settings

- **Threshold (ms)** — how close together two presses of the same key must be to count as chatter, from 0 to 100 milliseconds (default 35). A press closer than this to the previous one is dropped; anything slower counts as normal.

It works on its own: [Key Limiter](key-limiter.md) doesn't need to be on, and the two can be used together.

!!! tip
    Start from the default and raise the threshold only if you still see doubled hits. A value much higher than your fastest real repeat on the same key would start dropping presses you meant.
