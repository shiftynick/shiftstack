---
name: mobile-release
description: >-
  Use when building, testing, signing, uploading, publishing, or deploying iOS
  or Android apps to TestFlight, App Store Connect, or Google Play on our
  Linux + remote Intel Mac + Xcode Cloud setup ("ship mobile", "release iOS",
  "upload to TestFlight", "build Android AAB", "publish to Play Store",
  "Xcode Cloud build").
---

# Mobile Release (iOS & Android)

> **Setup-specific notice:** This skill documents **our specific workstation
> and store pipeline** — a Linux desktop (Omarchy/Wayland with `mise` and the
> Android SDK), a remote Intel Mac over Tailscale SSH (capped at macOS 15 /
> Xcode 26, used only for local iOS unit tests and simulators), **Xcode Cloud**
> for all iOS release/TestFlight builds, the **App Store Connect REST API**
> (signed locally with a small Node JWT script), and **Google Play Console**
> via manual upload or a `browser-use` (`gpt-6.2-sol`) subagent. It may not
> generalize to Apple Silicon Mac workstations, Fastlane/EAS/GitHub Actions
> macOS runners, or Play Developer API setups.

Read [references/store-apis-and-gotchas.md](references/store-apis-and-gotchas.md)
before touching Xcode Cloud workflows, App Store Connect API calls, Android
signing/App Links, or store-review submissions.

## 1. Where each job runs

| Stage | Where it runs | Notes |
|---|---|---|
| Server, web & shared checks | Linux workstation | Always deploy additive, backwards-compatible API changes **before** mobile builds |
| Android unit tests, debug APK & signed release AAB | Linux workstation | Gradle + `mise` JDK 17/21 + local Android SDK (`~/Android/Sdk`) |
| Android emulator UI checks | Linux workstation | Drive only via T3 `device_list` / `device_open` / `device_screenshot` |
| iOS unit tests & simulator UI checks | Remote Intel Mac (Tailscale SSH) | Unsigned (`CODE_SIGNING_ALLOWED=NO`); drive UI only via T3 `device_*` |
| iOS TestFlight & App Store archives | **Xcode Cloud** | Never upload release builds from the Intel Mac (stops at Xcode 26; Apple requires Xcode 27 from Apr 2027; SSH keychain is locked) |
| App Store Connect operations | Linux workstation (Node JWT script) | Starts/tracks Xcode Cloud runs, promotes to TestFlight, submits App Store versions |
| Google Play Console uploads | Owner (or `browser-use` subagent for internal testing) | No Play Developer API configured |

## 2. Hard release rules & approval gates

- **Human approval required:** agents may run checks, push `main`, trigger
  Xcode Cloud builds, promote passing builds to internal TestFlight, and build
  signed Android AABs. **Never** submit an app for public App Store or Play
  review, promote to closed/production tracks, accept store agreements, or make
  legal/pricing declarations without explicit owner approval.
- **Browser-agent confirmation boundary:** a `browser-use` (`gpt-6.2-sol`)
  agent uploading to Play Console never types passwords/2FA or accepts
  agreements, and acts only on the **owner's own words**: typed in its thread,
  or in a thread the brief names, where it reads them itself (`browser-use`,
  section 3). An orchestrator cannot approve on the owner's behalf. If a newer
  bundle supersedes one awaiting approval, update the agent to the new file and
  re-request confirmation.
- **Release order:** run tests and visual checks (light + dark mode) → commit
  and push `main` → deploy server (if changed) → trigger Xcode Cloud iOS build
  and build Android AAB → distribute to internal TestFlight / Play internal
  testing → ask owner before public store submission.
- **No polling loops:** run long builds and Xcode Cloud waits as background
  commands and act on completion notices — never `sleep`-poll in a loop.

## 3. iOS workflow (XcodeGen → Remote Mac Tests → Xcode Cloud → App Store Connect)

1. **Keep XcodeGen in sync:** `project.yml` is the source of truth. If the repo
   commits `.xcodeproj`, regenerate it after adding/removing Swift files; if
   not committed, `ci_scripts/ci_post_clone.sh` installs checksum-pinned
   XcodeGen and checks `Package.resolved` (Xcode Cloud cannot resolve SwiftPM
   packages on its own).
2. **Pre-flight unit tests on the remote Mac (optional fast feedback):** sync
   `ios/` over SSH and run unsigned simulator tests (`CODE_SIGNING_ALLOWED=NO`,
   `-parallel-testing-enabled NO`). Because the Mac SSH server can drop exit
   codes, print and check an explicit exit marker in remote scripts.
3. **Push to `main` first:** Xcode Cloud always builds what GitHub has, never
   your local working tree.
4. **Trigger and wait via the App Store Connect API script** (loads
   `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_PATH` from a `chmod 600` env file
   outside the repo, e.g. `~/.config/<app>/ios-upload.env` — never print or
   commit secrets):
   - Start a manual `ciBuildRun` on `main` (workflows never auto-build on
     push), wait until `executionProgress === 'COMPLETE'`.
   - **Gate on `completionStatus === 'SUCCEEDED'`:** Xcode Cloud can still
     upload an archive even when its `TEST` action fails. Never promote a red
     run to testers.
   - Wait for the uploaded build's `processingState === 'VALID'` (typically
     10–30 min), then explicitly add it to the internal TestFlight group (see
     [references/store-apis-and-gotchas.md](references/store-apis-and-gotchas.md)
     for the transient-404 both-sides retry pattern).
5. **Versioning & compliance:** `CFBundleShortVersionString` lives in
   `project.yml`. Build numbers come exclusively from **Xcode Cloud's own
   counter** (set above any prior Mac upload); never upload from a Mac once on
   Xcode Cloud or the lower build number will be rejected. Keep
   `ITSAppUsesNonExemptEncryption: false` in `Info.plist` so builds do not
   stall on export compliance.
6. **Optional product page creatives:** apps can also have **Header** and
   **Search Results** creative assets, shown only on iOS/iPadOS 27 and later.
   They are optional, but ask the owner **before the first submission**:
   upload and assign them while the version is still editable. Adding them
   after submitting means cancelling the version's review and losing its place
   in the queue. Specs, the standalone-review trap and API notes are in
   [references/store-apis-and-gotchas.md](references/store-apis-and-gotchas.md).

## 4. Android workflow (Gradle → Signed AAB → Play Console)

1. **Test and count cleanly:** run `./gradlew testDebugUnitTest assembleDebug`.
   Verify test counts from XML files under `app/build/test-results/` rather
   than trusting Gradle console summaries.
2. **Signing credentials (never commit or print):** release builds resolve
   upload-keystore credentials from environment variables, gitignored
   `local.properties` / `keystore.properties`, or a `chmod 600` properties file
   in `~/.config/<app>/`. Without credentials, Gradle silently produces an
   unsigned bundle. Play App Signing re-signs on Google's side.
3. **Version codes:** bump `versionCode` strictly higher on **every** upload —
   even a burned upload that was never released cannot be reused. Using minutes
   since a fixed epoch (with an env override) avoids manual bookkeeping.
4. **Build and verify the bundle:** run `./gradlew :app:bundleRelease` (or
   `./gradlew bundleRelease`), confirm the actual `versionCode` in
   `app/build/intermediates/merged_manifest/release/`, compute its `sha256sum`,
   and save a copy to the repo's dated release audit folder if it uses one.
5. **Upload to Play Console:** hand the signed `.aab` path + `sha256` to the
   owner, or — when asked to stage internal testing — delegate via the
   `browser-use` skill (`gpt-6.2-sol` + `cua_repl`) to upload to the **Internal
   testing** track. If the owner hasn't approved this upload yet (section 2),
   it waits for their typed confirmation. Ignore Play's missing native debug
   symbols warning for pure Kotlin/Compose apps.

## 5. Device checks, resource safety & worktree hygiene

- **UI verification on real simulators/emulators:** always use T3 Code's
  `device_list`, `device_open`, and `device_screenshot` tools (and the returned
  `agent-device` command) — never raw `simctl` or `adb` for UI driving. Inspect
  new or changed screens in **both light and dark mode**. For iPhone-only apps,
  also spot-check an iPad simulator before App Store submission (Apple
  reviewers often test on iPad). Use only devices allowed for the current
  project; never touch other projects' simulators or physical phones.
- **Linux workstation OOM guard:** serialize heavy Gradle / Node / test jobs
  behind a `flock` lock file and run under `systemd-run --user --scope -p
  MemoryMax=...` with explicit Node heap limits and low test concurrency
  (`--test-concurrency=1`) so builds don't OOM-kill the desktop session.
- **Git worktrees & parallel agents:** worktrees start from `HEAD` and lose
  gitignored signing/config files (`local.properties`, `keystore.properties`,
  `google-services.json`) and uncommitted shared fixtures — copy them in
  explicitly and check before deleting a worktree. Local dev servers started by
  agents must record and kill only their own PID (never `pkill -f`).
