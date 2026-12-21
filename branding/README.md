# CiaDesk branding baseline

- Product name: CiaDesk
- Maintainer handle: @Ciahshi
- Primary platform: Windows x64
- Primary accent: blue
- UI direction: modern, restrained, dark-first, with a clear device ID and one prominent Connect action.
- Product identity must be distinct; do not copy RustDesk, AnyDesk, or TeamViewer logos or proprietary assets.

## Implementation notes

This first pass changes Windows executable naming/metadata and public project documentation. The Flutter package identifier and Rust FFI/library names intentionally remain upstream-compatible until a dedicated, tested rename migration is prepared.

The actual Flutter screens, icons, translations, installer identity, service identifiers, update endpoints, and network defaults still need separate implementation and verification. Do not claim those are rebranded until the relevant source and built artifacts are tested.
