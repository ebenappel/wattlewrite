# AGENTS.md — WattleWrite (`ebenappel/wattlewrite`)

## No Local Builds (Quota Shield)
**All AI agents: never build locally.** Agent quotas are limited; GitHub Actions does the heavy lifting.
- NEVER run local Android APK builds, `aapt2`, `zipalign`, `apksigner`, `apt-get`, Mono (`mcs`), or headless Chromium/Playwright in agent sessions.
- Only run fast static checks (e.g. `node --check` on JS, YAML lint).
- Leave all APK/Windows compilation and verification to `.github/workflows/release-wattle.yml` (auto-runs on merge to `main`).
- Never touch or commit to `ebenappel/iris-data`.

## Overview
Serves two roles in the **Wattle Suite** (`1.1.0`):
1. **Hosted PWA (`index.html`, `manifest.json`, `sw.js`)**: WattleWrite `1.1.0` (`https://ebenappel.github.io/wattlewrite/`), an offline-capable, local-first Australian English writing and review editor (Hunspell `en_AU` spellcheck via `nspell`, grammar/clarity/passive/consistency/custom-style-pair checks, Insights, local draft library with version history & JSON backup, DOCX/HTML/MD/TXT/PDF export, DOCX import, snippets, outline, cleanup, focus mode, TTS, optional dictation).
2. **Shared Suite Platform Source Snapshot (`platform/`)**: Contains the shared writing overlay embedded into Iris, FileWorks, and CineVault (Shadow DOM, `window.IrisWrite`), the shared Android WebView hybrid shell (`platform/src/*.java`, `device.js`), and the Windows portable launcher & Authenticode-signed NSIS installer pipeline (`Launch.cs`, `package.nsi`, `platform/windows/*`).

### Related Repositories
- `ebenappel/wattlesuite`: Suite download hub (`wattlewrite/install/index.html` redirects there; authoritative 1.1.0 `SHA256SUMS.txt` lives there; shares `wattle.svg` and `Wattle-Windows-Signing-1.0.1.zip.sha256`).
- `ebenappel/iris`: Embeds WattleWrite (`Plan my day` in Iris; `Batch organiser` in FileWorks).
- `ebenappel/cinevault`: Embeds WattleWrite (`Movie night` shortlist & `.ics` export).

## Tech Stack & Layout
- **Web App / Frontend**: Vanilla ES modules JS (no framework, no TypeScript), Shadow DOM + HTML5 `<dialog>`, plain CSS.
  - `platform/package.json` dependencies: `esbuild` (`0.28.2`, Node `>=18`), `dictionary-en-au` (`3.0.0`), `fflate` (`0.8.4`), `nspell` (`2.1.5`).
  - Root compiled PWA artifacts: `index.html` (~1.57 MB self-contained single-file bundle), `manifest.json`, `sw.js` (`key = 'wattle-v1.1.0'`), `icon.png`, `icon512.png`, `wattle.svg`, third-party `*-licence.txt` files.
- **Shared Editor & Suite Extension Sources (`platform/`)**:
  - `editor.js`: Core editor, rule engine, Insights, Library, DOCX/export/import, Tools. Contains literal `// EXTENSIONS` splice marker.
  - `features.js`: "Improve" modal (summarise, simplify, custom style pairs, snippets, backups, dictation, outline, cleanup, target, report, share).
  - `apps.js`: Host-app extensions for Iris (`Plan my day`), FileWorks (`Batch organiser`), and CineVault (`Movie night`), plus ICS calendar export (`VCALENDAR 2.0`).
  - `layout.html`, `style.css`, `build/logo.webp`: Shadow DOM template, styles, and animated logo.
- **Android Hybrid Shell (`platform/`)**:
  - Pure Android Java (no Gradle/Kotlin/AndroidX), `au.iris.wattlewrite`, `minSdkVersion 26`, `targetSdkVersion 35`, `versionCode 10100`, `versionName 1.1.0`.
  - `AndroidManifest.xml`, `device.js` (WebView JS bridge with `__APP__` placeholder), `res/`, `src/{Main,Live,Pulse,Tile}.java`, `src/au/iris/wattlewrite/R.java`.
- **Windows Launcher & Signed Installer Tooling (`platform/`)**:
  - `Launch.cs` (C#, compiled with Mono `mcs -target:winexe`), `Shortcut.ps1`, `package.nsi` (NSIS 3.08+, requires `/DWATTLE_SIGN`).
  - `windows/{prepare.sh,Sign-Suite.ps1,Sign-File.ps1,Sign Windows installers.cmd,README.md}`: Authenticode signing workflow (`signtool.exe` + DigiCert RFC 3161 timestamping).
- **Docs & Install Redirect**: `README.md`, `Comparison.md`, `Release-review-1.1.0.md`, `install/index.html`, `install/Wattle-Windows-Signing-1.0.1.zip.sha256`, `install/SHA256SUMS.txt` *(stale 1.0.0 — see Gotchas)*.

## Commands
There is no root `package.json`, CI workflow (`.github/`), linter, formatter, or automated test suite. (`npm test` in `platform/package.json` is an unimplemented placeholder.)

```bash
# Install JS bundling dependencies (from platform/)
npm ci

# Preview compiled PWA locally (from repo root)
python3 -m http.server 8000

# Prepare Windows signing kit inputs (requires Mono mcs and external suite build paths)
bash platform/windows/prepare.sh

# Compile Windows portable C# launcher directly
mcs -target:winexe -win32icon:build/wattle.ico -out:WattleWrite.exe platform/Launch.cs
```

Windows signing kit commands (run on Windows inside an extracted signing kit with Windows SDK `signtool.exe` and NSIS 3.08+):
```powershell
# Verify input SHA-256 hashes without signing
.\Sign-Suite.ps1 -CheckInputs

# Build & Authenticode-sign all 4 installers
.\Sign-Suite.ps1 -Thumbprint YOUR_CERTIFICATE_THUMBPRINT

# Create portable desktop shortcut inside an extracted portable app folder
powershell.exe -NoProfile -File ".\Shortcut.ps1"
```

## Storage, Schemas & Environment Variables
- **`localStorage` prefix**: `wattle-v1:<app>:` (`WattleWrite`, `Iris`, `FileWorks`, `CineVault`) with keys `drafts`, `words`, `mode`, `clips`, `stylePairs`.
- **Backup JSON (`WW1`)**: `{ format: "WW1", drafts, words, pairs, clips }`, unencrypted, 8 MB import cap; imports as new UUID copies without overwriting existing drafts.
- **Limits**: Editor `300,000` chars (review chunks of `40,000` chars, ≤ 120 flags/chunk); file import `8 MB` (`10 MB` uncompressed DOCX XML); FileWorks batch ≤ `100` files / `12 MB`; Android bridge `16 MB` / ≤ `16` shared files.
- **Signing env vars**: `WATTLE_CERT_ID` (40-hex thumbprint), `WATTLE_SIGNTOOL` (path to `signtool.exe`), `OS=Windows_NT`; NSIS requires `/DWATTLE_SIGN /DAPP=... /DVER=... /DWEB=...` (optional `/DIRIS`).

## Critical Gotchas & Invariants
1. **`index.html` is a pre-built artifact; `platform/` is a source snapshot**:
   - Editing `platform/editor.js`, `features.js`, `apps.js`, `layout.html`, or `style.css` does **not** automatically rebuild `index.html`.
   - `platform/editor.js` relies on a build-time splice at `// EXTENSIONS` (combining `features.js` and `apps.js` into the same module scope) and imports `./site/wattle.svg` & `./site/icon.png` (which live at repo root, not `platform/site/`). The outer suite build script is not checked into this repo.
   - Likewise, `platform/windows/prepare.sh` expects external suite sibling paths (`site/`, `build/wattle.ico`, `/tmp/pub`, `/tmp/cv`, `../native/iris.ico`, `client/Iris.cs`, `/tmp/sdk/System.Speech.dll`).
2. **Host-app coupling**: Standalone vs embedded detection uses `<meta name="wattle-studio">` and `document.title` (`CineVault`, `FileWorks`, fallback `Iris`). `apps.js` interacts directly with host globals/DOM (Iris `S.tasks`/`save`/`renderTasks`, FileWorks `#toolsSel`/`files`/`openMany`/`CONVERSIONS`, CineVault `window.wattleCatalogue()`). Public API is `window.IrisWrite = { open, check, load, dictated }`.
3. **Android WebView bridge**: `device.js` monkey-patches `HTMLAnchorElement.prototype.click`, `window.print`, and `a[download]` clicks to push to `window.mobileQueue`, which `Main.java` polls on a timer (no `JavascriptInterface` exposed). Preserve Android security hardening (`allowBackup="false"`, `usesCleartextTraffic="false"`, `setAllowFileAccess(false)`, `setAllowContentAccess(false)`, `MIXED_CONTENT_NEVER_ALLOW`, `checkSignatures` before FileWorks handoff, `content://`-only ingestion).
4. **Sensitive-field exclusion**: Preserve `eligible()` in `platform/editor.js`, which refuses to attach the writing helper to inputs matching `/pass|token|private|key|secret|sync|credential|client.?id|authorization|api|topic/i`.
5. **Signing safety**: `package.nsi` intentionally errors out without `/DWATTLE_SIGN`. Never commit signing certificates, `.pfx` files, private keys, or credentials.
6. **Stale/versioned files to watch**:
   - `install/SHA256SUMS.txt` in this repo still contains stale `1.0.0` hashes — the current `1.1.0` hashes are maintained in `ebenappel/wattlesuite/install/SHA256SUMS.txt`.
   - `sw.js` hardcodes `key = 'wattle-v1.1.0'` (only registered on `https://ebenappel.github.io`) and does not purge old caches on `activate`; bump `key` on release.
   - `platform/package.json` version is still `"1.0.0"`.
7. **Locale & UX conventions**: Australian English copy, Shadow DOM style isolation (`:host{all:initial}`), and explicit confirmation dialogs before destructive, speech, or network actions (e.g., optional `ntfy.sh` live alerts).
