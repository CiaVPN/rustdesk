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

## 4. Server configuration

Use the standard RustDesk server components:

- `hbbs`: rendezvous, ID registration, and connection coordination.
- `hbbr`: relay when a direct peer-to-peer path cannot be established.

Configuration should expose, validate, and persist:

1. ID/rendezvous server host.
2. Relay server host.
3. Server public key.
4. Optional API host only when the selected deployment requires it.

Validation rules:

- Require a valid host or IP and reject malformed values.
- Treat the public key as security-critical; never silently discard or auto-replace it.
- Explain whether a session is direct or relayed.
- Never embed private server keys or credentials in the client repository.
- A free hosting tier is suitable only for evaluation after checking UDP/TCP support, ports, bandwidth, sleep policy, and terms. Do not promise production reliability from a free tier.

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
| 3 | Server settings | ID, relay, and key configurable and validated |
| 4 | CiaDesk UI | Distinct Windows home/connect/settings experience |
| 5 | Installer and updates | Upgrade/uninstall tested; signed release process documented |
| 6 | Public release | Source, notices, checksums, and release notes published |

## 9. Upstream maintenance

- Track upstream RustDesk changes on a dedicated upstream remote.
- Keep CiaDesk changes in focused commits and feature branches.
- Rebase or merge upstream deliberately; resolve conflicts in generated FFI and Flutter dependencies carefully.
- Record each upstream base commit in release notes.
- Keep a small patch surface where possible so security fixes can be integrated quickly.

## 10. Decisions intentionally deferred

The following must not be guessed or hard-coded before testing: production server hostname/key, update endpoint, installer publisher identity, code-signing certificate, service migration, and a stable release date.
