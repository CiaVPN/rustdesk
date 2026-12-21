# CiaDesk architecture

**Status:** implementation plan for the Windows-first fork  
**Baseline:** RustDesk upstream, Flutter desktop UI, Rust networking/desktop engine  
**Target:** Windows 10/11 x64

## 1. Product boundaries

CiaDesk is a branded, independently maintained RustDesk derivative. The first release should preserve the upstream remote-desktop protocol and core capabilities while making the Windows product identity, connection setup, server configuration, update channel, and release process explicit.

The application must only be used to access devices the operator owns or is authorized to support. Do not add stealth, persistence intended to evade the device owner, hidden unattended access, credential harvesting, or security-control bypasses.

## 2. Runtime architecture

```text
CiaDesk.exe (Flutter desktop shell)
  ├─ Presentation: home, connect, recent devices, settings
  ├─ Product layer: branding, validation, preferences, diagnostics
  └─ flutter_rust_bridge
       └─ RustDesk Rust engine
            ├─ rendezvous / NAT traversal
            ├─ relay transport
            ├─ encrypted peer session
            ├─ screen capture + video decode
            ├─ input, clipboard, audio
            └─ file transfer / port forwarding
```

Keep the Rust engine and generated FFI names upstream-compatible until a complete rename can be generated and verified. The Windows executable name and visible product identity can change independently.

## 3. Windows application layers

### Presentation

- Keep the first-run path short: device ID, one Connect action, and a clear settings entry.
- Show connection state explicitly: connecting, direct, relayed, disconnected, and error.
- Make remote-control permissions visible before a session starts.
- Keep advanced features (file transfer, TCP tunnel, terminal) discoverable but separate from the primary connect flow.
- Use the CiaDesk logo and a consistent blue accent; do not copy other remote-access products' proprietary artwork.

### Product configuration

Centralize product-owned values rather than scattering literals through widgets:

- Product display name and support link.
- Default rendezvous and relay server values.
- Update feed/channel.
- Diagnostics and log export behavior.
- Feature flags for staged rollout.

Do not silently replace upstream defaults with an unverified public server. Ship with a documented server choice and allow the operator to inspect and change it.

### Engine boundary

Continue using the existing RustDesk engine for transport, peer identity, encryption, capture, input, and file transfer. Product-specific UI code should call the existing FFI boundary rather than reimplementing networking or cryptography in Dart.

## 4. Free-first hybrid server architecture

**Decision:** Cloudflare Workers Free is the control plane; Wispbyte is a candidate host for RustDesk OSS data-plane services, pending a mandatory networking test. No paid service is assumed.

```text
                         HTTPS / JSON
CiaDesk clients  ------------------------------> Cloudflare Worker
       |                                         /  healthz
       |                                         /  v1/servers
       |
       | RustDesk rendezvous (TCP + UDP)
       +---------------------------------------> Wispbyte hbbs
       |
       | Direct encrypted peer session (preferred)
       +<======================================> Remote peer
       |
       | Fallback only when direct P2P fails
       +---------------------------------------> Wispbyte hbbr
```

### Cloudflare Worker (control plane only)

The initial implementation lives in `server/cloudflare-worker/`.

- `GET /healthz`: service health and deployment status.
- `GET /v1/servers`: public ID host, relay host, and server public key.
- Return `mode: not_configured` until the host, relay, and public key have all been verified and supplied.
- Do not store private keys, passwords, peer credentials, or session data in the Worker.
- Do not proxy screen, audio, input, or file-transfer streams through the Worker.

### Wispbyte (conditional data plane)

Wispbyte must not be treated as a VPS until its free-plan capabilities are verified. Before deploying `hbbs` and `hbbr`, confirm that the plan permits long-running custom Rust binaries or compatible containers, persistent key storage, public inbound TCP and UDP, and the required ports. The minimum core set is TCP 21115, TCP 21116, TCP 21117, and UDP 21116; WebSocket ports are not needed for the native desktop client unless that feature is deliberately added.

If Wispbyte does not provide the required UDP/TCP exposure or persistent runtime, it cannot host a complete RustDesk OSS server. Do not attempt to fake UDP support by routing the media plane through a normal HTTP Worker. Keep the Worker in `not_configured` mode until a free compatible host is available.

### Latency and bandwidth policy

- Always prefer RustDesk direct peer-to-peer sessions when possible.
- Use `hbbr` only when direct connectivity fails.
- Keep the control-plane Worker geographically and logically separate from the high-bandwidth data path.
- A free relay is a best-effort fallback; it cannot guarantee low latency or sustained throughput.
- Expose direct-versus-relayed state in the client so users can understand performance.

### Free-tier availability and security gates

- Verify provider terms, public TCP/UDP port mapping, outbound bandwidth, CPU/RAM limits, sleep/restart policy, and persistent storage before production use.
- Generate the server key pair on the host and back it up securely; only the public key belongs in client configuration.
- Never commit private keys, tokens, passwords, or credentials.
- Do not advertise a server as production-ready until external network tests and a direct/relay connection test pass.

Implementation and deployment notes: [Cloudflare Worker README](../server/cloudflare-worker/README.md).

## 5. Local data and privacy

- Store preferences using the existing platform storage facilities.
- Do not store peer passwords in plaintext.
- Keep logs useful but redact passwords, tokens, and private key material.
- Make recent-device history clearable.
- Do not upload diagnostics automatically; make export or submission an explicit user action.
- Preserve upstream encryption and authentication behavior; do not weaken it for convenience.

## 6. Release identity

A Windows release is not fully branded until all applicable surfaces agree:

- Executable name and Windows version resource.
- Window title and taskbar identity.
- Installer name, publisher, product code, and uninstall display name.
- Tray icon and application icon.
- Service name/display name only after a deliberate migration plan.
- Update channel and release metadata.
- About dialog, support link, and license notices.

Avoid renaming Rust DLLs, service identifiers, registry paths, or data directories in the same change as visual branding. Those changes can break upgrades and existing installations; migrate them with compatibility and rollback tests.

## 7. Build and quality gates

Every Windows release candidate should pass:

1. Flutter dependency resolution with the pinned lockfile.
2. Dart formatting and static analysis for changed Dart files.
3. Rust formatting and relevant tests.
4. Windows x64 release build using the repository's pinned Flutter, Rust, Visual Studio, and vcpkg toolchain.
5. Clean-machine smoke test: install, launch, show ID, connect to an authorized test peer, disconnect, restart, uninstall.
6. Verify direct and relayed sessions against the configured server.
7. Verify upgrade from the previous CiaDesk release without losing user settings.
8. Verify the distributed source and notices satisfy AGPL-3.0 obligations.

Do not label a build stable until the Windows build and smoke tests have actually completed.

## 8. Implementation sequence

| Phase | Deliverable | Exit condition |
|---|---|---|
| 0 | Fork identity and baseline | Existing branding PR reviewed; upstream license retained |
| 1 | Windows icon and product surfaces | Logo appears in generated Windows app icon; executable metadata verified |
| 2 | Windows CI/build | Reproducible x64 artifact and successful smoke test |
| 3 | Free-first server control plane | Worker endpoints deployed and tested; Wispbyte port/runtime gate passed |
| 4 | Server settings | ID, relay, and key configurable and validated |
| 5 | CiaDesk UI | Distinct Windows home/connect/settings experience |
| 6 | Installer and updates | Upgrade/uninstall tested; signed release process documented |
| 7 | Public release | Source, notices, checksums, and release notes published |

## 9. Upstream maintenance

- Track upstream RustDesk changes on a dedicated upstream remote.
- Keep CiaDesk changes in focused commits and feature branches.
- Rebase or merge upstream deliberately; resolve conflicts in generated FFI and Flutter dependencies carefully.
- Record each upstream base commit in release notes.
- Keep a small patch surface where possible so security fixes can be integrated quickly.

## 10. Decisions intentionally deferred

The following must not be guessed or hard-coded before testing: production server hostname/key, update endpoint, installer publisher identity, code-signing certificate, service migration, and a stable release date.
