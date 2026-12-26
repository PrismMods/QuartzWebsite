# Network

Sends Quartz's connections through an HTTP proxy and tests the connection. Open **Settings** and scroll to **Network**.

## Proxy

| Setting | Purpose |
|---------|--------------|
| **Use Proxy** | Applies the proxy to [TUF](tuf.md), updates, addon update checks and CSS images. No restart is necessary. |
| **Proxy Address** | `host:port`, for example `127.0.0.1:8080`. HTTP only; SOCKS is not supported. |
| **Username (optional)**, **Password (optional)** | Proxy login. |

While **Use Proxy** is on, an unreachable or invalid proxy makes connections fail. Quartz never connects directly. Browser links, the game, other mods and addons do not use this proxy.

!!! warning
    The password is stored as plain text in `Network.json` in the Quartz data folder. Profiles and exports do not include that file.

## Connection Test

**Test Connection** checks TUF and GitHub.

| Result | Solution |
|--------|------------|
| connected through the proxy, or without a proxy | Nothing. |
| blocked, the proxy address isn't valid | Correct **Proxy Address**. |
| the proxy rejected the username or password | Check the login. |
| untrusted certificate, the network may be intercepting it | See [Troubleshooting](../troubleshooting.md#blocked-tuf-connection). |
| timed out, couldn't connect | The proxy or server is unreachable. |
| unexpected response | The server answered with an error; note the status code. |
