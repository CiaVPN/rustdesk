# CiaDesk

**CiaDesk** is a Windows-first remote desktop client based on [RustDesk](https://github.com/rustdesk/rustdesk).

Connect to your own devices, provide remote support with the device owner's permission, and keep control of your connection infrastructure.

- **Product:** CiaDesk
- **Maintainer:** [@Ciahshi](https://t.me/Ciahshi)
- **Initial target:** Windows 10 and Windows 11 (x64)
- **Upstream project:** [RustDesk](https://github.com/rustdesk/rustdesk)
- **License:** AGPL-3.0 (see [LICENCE](LICENCE))

## Project status

CiaDesk is at the initial branding and integration stage. The remote desktop engine and Flutter application are inherited from RustDesk; this repository is being adapted incrementally. A branded README or executable metadata does not mean that a new UI, custom rendezvous server, or installer is already complete.

## Planned milestones

1. Apply CiaDesk product identity to the Windows desktop build.
2. Build and smoke-test the Windows x64 client.
3. Add a clearly documented CiaDesk rendezvous/relay configuration.
4. Design and implement a distinct CiaDesk interface while preserving upstream functionality.
5. Publish reproducible builds and source for each release.

## Build

Follow the upstream Windows build guide and its exact dependency requirements:

- [RustDesk Windows build instructions](https://rustdesk.com/docs/en/dev/build/windows/)
- [RustDesk upstream source](https://github.com/rustdesk/rustdesk)

The Flutter package name remains `flutter_hbb` for now because it is referenced throughout the Dart source and generated bridge code. Renaming it is a separate migration, not a safe branding-only edit.

## Attribution and license

CiaDesk is a modified derivative of RustDesk. RustDesk is licensed under AGPL-3.0. This project retains the upstream license and notices; changes and distributed builds must comply with AGPL-3.0, including the applicable source-code availability requirements.

CiaDesk is an independent community project and is not affiliated with or endorsed by the RustDesk developers.
