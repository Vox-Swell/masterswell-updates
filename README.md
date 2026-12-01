# MasterSwell Updates Channel (`Vox-Swell/masterswell-updates`)

Public signed release manifest channel for **SwellAudio MasterSwell**.

- `latest.json`: Schema v2 manifest pointing to the macOS Universal `.pkg` and Windows x64 `Setup.exe` GitHub release assets with exact byte sizes and SHA-256 checksums.
- `latest.json.sig`: Base64 RSASSA-PKCS1-v1_5 SHA-256 signature generated offline via `scripts/sign-manifest.mjs` using SwellAudio's MasterSwell offline update key.

## Publishing a Release (Owner Only)
1. Build macOS universal installer (`MasterSwell/packaging/macos/build-pkg.sh`) and Windows x64 installer (`GitHub Actions > Windows build`).
2. Upload both installers to a GitHub Release tag `v<version>` in `Vox-Swell/masterswell-updates`.
3. Update `latest.json` with exact `size` and `sha256` from `SHA256SUMS.txt`.
4. Sign offline: `node scripts/sign-manifest.mjs --key <offline-private-key.pem> --manifest latest.json`.
5. Commit and push `latest.json` + `latest.json.sig`.
