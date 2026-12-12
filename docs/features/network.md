# Network

Sends every connection Quartz makes through an HTTP proxy, and tests whether the servers Quartz uses can be reached from A Dance of Fire and Ice.

## Where to find it

Open the **Settings** page in the in-game menu and scroll to **Network**, below **Updates**.

## Using a proxy

- **Use Proxy** — turns the proxy on. It covers [TUF](tuf.md) browsing and downloads, updates (including the check at launch), addon update checks, and CSS images. Changes apply right away, without a restart.
- **Proxy Address** — the proxy as `host:port`, for example `127.0.0.1:8080`. Only HTTP proxies work; SOCKS proxies are not supported.
- **Username (optional)** and **Password (optional)** — for proxies that need a login.

While **Use Proxy** is on, nothing Quartz does connects directly. If the proxy is unreachable or its address isn't valid, connections fail instead of going around it.

!!! warning "The password is stored as plain text"

    It is saved in `Network.json` in Quartz's data folder. That file is left out of [profiles](profiles.md) and exported profiles, so sharing a profile never shares your proxy login.

!!! note

    Links that open in your browser, the game's own connections, and connections made by other mods or by addons don't use this proxy.

## Testing the connection

**Test Connection** connects to TUF and GitHub with the settings above and shows a result for each:

| Result | What it means |
|--------|---------------|
| connected through the proxy / without a proxy | The server answered; the time it took is shown. |
| blocked, the proxy address isn't valid | Fix **Proxy Address**; nothing was sent. |
| the proxy rejected the username or password | Check the login. |
| untrusted certificate, the network may be intercepting it | See [Troubleshooting](../troubleshooting.md#tuf-doesnt-load-on-one-network). |
| timed out / couldn't connect | The proxy or the server could not be reached. |
| unexpected response | Something answered, but not the way the server should; the status code is shown. |
