# CiaDesk Cloudflare control plane

This Worker is the lightweight HTTPS control plane. It does **not** carry remote-screen, audio, input, or file-transfer traffic.

## Endpoints

- `GET /` or `GET /healthz`: health and deployment status.
- `GET /v1/servers`: public CiaDesk rendezvous/relay configuration.

The response deliberately reports `mode: not_configured` until all three public values are set. Do not ship a client that silently falls back to an unknown server.

## Free-first deployment

1. Create a Cloudflare Worker named `ciadesk-control-plane`.
2. From this directory run `npx wrangler deploy`.
3. Keep the Worker on the free Workers plan; it handles only small HTTPS JSON responses.
4. Configure `CIADESK_ID_SERVER`, `CIADESK_RELAY_SERVER`, and `CIADESK_PUBLIC_KEY` as Worker variables only after the Wispbyte test succeeds.
5. Set `CIADESK_WISPBYTE_STATUS` to `verified` only after external TCP and UDP reachability tests pass.

No secrets, private keys, passwords, or peer credentials belong in Worker variables or this repository. The public server key is intentionally exposed to clients.

## Wispbyte gate (not yet passed)

Before deploying `hbbs`/`hbbr`, confirm that the free plan allows:
- long-running custom Rust binaries or a compatible container;
- public inbound TCP **and** UDP;
- at least TCP 21115, TCP 21116, TCP 21117, and UDP 21116, or documented custom-port equivalents;
- persistent storage for the server key pair;
- no sleeping/restart policy that breaks availability.

If any requirement fails, do not tunnel remote desktop traffic through a Worker as a workaround. Keep the control plane deployed and leave the CiaDesk server mode unconfigured until a genuinely free compatible host is found.

## Performance policy

- Keep remote screen/audio/input/file traffic peer-to-peer whenever RustDesk can establish a direct connection.
- Use `hbbr` only as the fallback relay.
- The Worker is not a media proxy and cannot make a distant relay faster.
- Never claim production uptime or low latency based solely on a free hosting tier.
