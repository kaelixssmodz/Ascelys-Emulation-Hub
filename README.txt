Ascelys Emulation Hub 0.2.1 — Early Access — The Emulation Core Update
Install Node.js LTS, then double-click Compiler.bat. The dist folder contains the Windows installer and portable executable. Internet access is required for compilation. Select each installed emulator's EXE; its embedded Windows icon is loaded automatically. Before configuration, a letter placeholder is displayed. EN/FR switches the interface language and saves your preference. Emulators are not bundled. Windows execution and packaging have not been tested here.

V1.2: Games / Jeux tab. Select a console, then Import games (multiple files supported). Files remain in their original location. Remove only removes the library entry. Configure the matching emulator first. PS3: select the game's EBOOT.BIN; Wii U: select RPX or WUA; Xbox 360: select ISO or XEX. Launch arguments may vary by emulator version. No ROMs, firmware or BIOS included. Windows runtime not tested.

1.3.0: Animated startup, local looped music, volume and mute controls, automatic audio pause while an emulator process runs, clickable Kaelixss credit. Music supplied by user; obtain redistribution permission before public release. Windows runtime and emulator compatibility require testing. The music loop uses a short crossfade; timing is not beat-synchronized.

0.1.0 Early Access: Big Picture (keyboard arrows, Enter, Escape; standard gamepad D-pad/stick, A, B). Artwork button accepts a SteamGridDB API key. Libretro thumbnails fallback uses exact filenames; no TitleDB integration yet. Covers are cached locally. No API key is bundled. Network and Windows runtime not tested. Music redistribution requires permission. Intro is mandatory.

0.1.1: Xbox button hints in Big Picture; LB/RB category navigation; external emulators via +, with custom extensions and launch arguments (one argument per line, {rom} replaced by file path). Removing a custom emulator removes its library entries, not files. Native file dialogs and text entry require keyboard/mouse. Windows/controller runtime not tested.

0.1.0 public candidate: BIOS library with manual category, SHA-256 fingerprint (not authenticity verification), manual copy to selected folder, custom MP3 import/reset. No proprietary BIOS bundled. Music: Buy Something! modified mix supplied by user; confirm redistribution license before publishing. TitleDB not integrated.

0.1.1: responsive Big Picture, original stereo beam, GameTDB ID lookup with SteamGridDB and Libretro fallback. Existing cached covers retained. GameTDB lookup requires a six-character ID in filename or supported raw disc header. Network and Windows runtime not tested.

PUBLIC 0.1.0: Discord Rich Presence via local Discord desktop IPC, application ID 1579275717395488942. Upload ascelys_logo to the application's Rich Presence Art Assets. Discord button toggles activity sharing (enabled by default). No bot, token or guild needed. Game titles are shared while the launched process runs; disable Discord to keep them private. This package restores the supplied music as default; redistribution permission has not been established. Do not publish the bundled track without permission. Intro duration is approximately 3.5 seconds. Discord connection, Windows build and emulator runtime not tested. No GitHub publication performed.

Dashboard update (0.1.0): Home, recent games, favorites, native recompilations with custom categories and local covers, independent library layouts and cover sizes, Ascelys / Windows 11 inspired light and dark / system themes. Theme and layout preferences are stored locally. Native executables must be supplied by the user. Windows 11 themes are CSS approximations, not native Mica/Acrylic. Resume launches the last game, not a save state. Music retained; verify redistribution rights before publishing.


Music (user-provided): Copyright Nintendo, 2011. Redistribution requires appropriate rights.

0.2.1 — GitHub auto-updater
Repository: https://github.com/kaelixssmodz/Ascelys-Emulation-Hub
- Windows Setup (NSIS): checks GitHub Releases after startup and every 30 minutes. Checks can also be started with the Update button next to the clock. New versions download in the background. The button shimmers yellow during download and when ready. Click Install update and confirm to restart. Running emulators/games must be closed first.
- Portable: detects new stable and prerelease versions automatically and opens the selected official release on click; download the new portable executable manually. No in-place installation for portable or automatic installation when quitting.
- Development (npm start): installation disabled. Test update logic using npm test.
- Builds use Electron Builder's GitHub provider with publishing disabled locally. No token is embedded. The installed updater validates the SHA-512 hash from the release metadata; code-sign release installers for publisher verification.
- Existing app ID and user-data path unchanged. Keep your local assets folder including icon.ico, icon.png, aura.webp and other UI artwork; the current main branch does not contain those files. Music is not supplied in this patch; only include music you have permission to redistribute.

Publishing subsequent versions:
1. Bump package.json and package-lock.json together with npm version 0.2.2 --no-git-tag-version (use your actual new version); update the footer version in index.html if desired.
2. Run Compiler.bat or npm install followed by npm run build on Windows. The dist folder should contain Ascelys-Setup-<version>-x64.exe, its .blockmap file, latest.yml and Ascelys-Portable-<version>-x64.exe.
3. On GitHub, create a Release with a matching tag (e.g. v0.2.2), targeting master. Upload the generated installer, latest.yml, .blockmap and optional portable EXE as release assets. Keep filenames unchanged, publish as a normal release or prerelease (not draft) and do not replace the files from the same version after publication.
4. Users must first install the 0.2.1 Setup (older 0.2.0 builds have no updater). Then publish a higher version for an end-to-end test.

0.2.1: Added emulator configuration panels and download links. Existing configuration keys only; run the emulator first, close it before editing, and select the config file if automatic discovery fails. Backups are stored next to the original. Fritchii configuration is informational only; its claimed compatibility is not verified. Windows runtime and emulator versions require testing. Do not redistribute bundled music without permission.

Updater accepts prereleases. Use a higher version for every update; numeric tags such as v0.2.2 may be marked prerelease on GitHub. For suffixed versions upload all generated channel YAML files.
