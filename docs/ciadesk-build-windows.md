# Building CiaDesk for Windows

CiaDesk follows the upstream RustDesk Windows build toolchain. This guide is intentionally conservative: use the versions and dependency steps documented by the upstream build guide and the repository's CI rather than installing arbitrary latest versions.

## Supported target

- Windows 10/11 x64
- Flutter desktop shell + Rust engine
- Visual Studio C++ build tools and Windows SDK
- Rust toolchain, Flutter SDK, and vcpkg versions pinned by the repository CI

## Prepare the source

Run from Windows PowerShell or CMD:

```bat
git clone --recurse-submodules https://github.com/CiaVPN/rustdesk.git
cd rustdesk
git checkout ciadesk/branding-v0.1
git submodule update --init --recursive
```

For a new contributor, create a feature branch instead of committing directly to `master`.

## Toolchain

1. Install Visual Studio Build Tools with the Desktop development with C++ workload and a Windows 10/11 SDK.
2. Install the Flutter SDK version pinned in `.github/workflows/flutter-build.yml`.
3. Install the Rust toolchain version pinned by the same workflow.
4. Install the vcpkg revision and packages specified by the repository's CI and `vcpkg.json`.
5. Run Flutter and Rust dependency setup exactly as described in the [upstream Windows build guide](https://rustdesk.com/docs/en/dev/build/windows/).

Do not mix a newer Flutter SDK with the checked-in lockfile unless the lockfile and generated bridge are intentionally updated and tested.

## Generate the Windows icon

The Windows launcher icon is configured to use `flutter/assets/branding/ciadesk-logo.png`. From the `flutter` directory, regenerate the platform icon resources after changing the logo:

```bat
dart run flutter_launcher_icons
```

Review the generated `windows/runner/resources/app_icon.ico` before committing it. Do not regenerate Android, iOS, macOS, or Linux icons as part of this Windows-only milestone.

## Build

Use the repository's upstream Windows build procedure after all prerequisites are installed. The expected branded executable name is:

```text
CiaDesk.exe
```

The executable name alone is not proof that the installer, tray icon, service, update channel, or all UI surfaces are branded.

## Smoke-test checklist

- [ ] Application starts on a clean Windows account.
- [ ] Main window and taskbar show CiaDesk identity.
- [ ] Local device ID is displayed.
- [ ] Connection to an authorized test device succeeds.
- [ ] Direct and relay paths are both tested.
- [ ] Disconnect and reconnect work.
- [ ] File transfer and clipboard behave as expected.
- [ ] Restart preserves intended preferences.
- [ ] Upgrade and uninstall are tested.
- [ ] Logs do not expose passwords, tokens, or private keys.

## Current validation status

The repository's branding changes are in a draft pull request. A Windows release build and the smoke tests above have not yet been confirmed. Do not distribute the artifact as a stable release until those checks pass.
