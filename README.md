# CiaDesk

<p align="center">
  <img src="flutter/assets/branding/ciadesk-logo.png" alt="CiaDesk logo" width="180">
</p>

<p align="center"><strong>Remote desktop, with your own infrastructure.</strong></p>

**CiaDesk** is a Windows-first remote desktop client based on [RustDesk](https://github.com/rustdesk/rustdesk).

Connect to your own devices and provide remote support only with the device owner's permission.

- **Product:** CiaDesk
- **Maintainer:** [@Ciahshi](https://t.me/Ciahshi)
- **Initial target:** Windows 10 and Windows 11 (x64)
- **Upstream project:** [RustDesk](https://github.com/rustdesk/rustdesk)
- **License:** AGPL-3.0 (see [LICENCE](LICENCE))

## Project status

CiaDesk is in active fork-integration work. The remote desktop engine and Flutter application are inherited from RustDesk and are being adapted incrementally. The current draft includes initial project identity and Windows executable metadata; the distinct UI, installer identity, server defaults, and update infrastructure are not yet complete.

See [the architecture and implementation plan](docs/ciadesk-architecture.md) and [Windows build guide](docs/ciadesk-build-windows.md).

## Planned milestones

1. Apply CiaDesk identity to the Windows application icon and product surfaces.
2. Build and smoke-test the Windows x64 client.
3. Add transparent, validated rendezvous/relay server settings.
4. Implement a distinct CiaDesk Windows interface while preserving upstream functionality.
5. Publish reproducible builds, source, notices, and checksums.

## Build

Follow the repository's [Windows build guide](docs/ciadesk-build-windows.md) and the exact dependency versions pinned by CI.

The Flutter package name remains `flutter_hbb` for now because it is referenced throughout the Dart source and generated bridge code. Renaming it is a separate migration, not a safe branding-only edit.

## Attribution and license

CiaDesk is a modified derivative of RustDesk. RustDesk is licensed under AGPL-3.0. This project retains the upstream license and notices; changes and distributed builds must comply with AGPL-3.0, including applicable source-code availability requirements.

CiaDesk is an independent community project and is not affiliated with or endorsed by the RustDesk developers.
