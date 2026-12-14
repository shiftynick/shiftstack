# Store APIs, Signing & Release Gotchas

Reference details from real iOS and Android releases on our setup. Keep all
actual key IDs, issuer IDs, team IDs, `.p8` keys, `.jks` keystores, passwords,
review credentials, and account emails **outside** repositories (`chmod 600` in
`~/.config/<app>/` or gitignored `local.properties`).

## 1. Xcode Cloud & App Store Connect API

- **Zero-dependency JWT signing (Node 22+):** sign an `ES256` JWT with
  `crypto.sign('sha256', Buffer.from(\`${head}.${body}\`), { key, dsaEncoding: 'ieee-p1363' })`,
  header `{ alg: 'ES256', kid: ASC_KEY_ID, typ: 'JWT' }`, payload
  `{ iss: ASC_ISSUER_ID, iat, exp: iat + 600, aud: 'appstoreconnect-v1' }`.
- **Archive audience must be `APP_STORE_ELIGIBLE` from day one:**
  `buildDistributionAudience: "INTERNAL_ONLY"` creates archives that can
  **never** be attached to an App Store version (`"pre-release build could not
  be added"`), and this cannot be changed after the build. Always configure the
  workflow's Archive action with `APP_STORE_ELIGIBLE`.
- **Initial workflow creation vs API edits:** create the Xcode Cloud workflow
  once in Xcode (*Integrate → Create Workflow*). Every subsequent edit (start
  conditions, `TEST` + `ARCHIVE` actions, `clean: false`, audience) can be done
  via `PATCH /v1/ciWorkflows/{id}`.
- **Triggering & inspecting runs:**
  - Find product (`GET /v1/ciProducts?include=primaryRepositories&limit=50`),
    workflow (`GET /v1/ciProducts/{id}/workflows`), and branch ref
    (`GET /v1/scmRepositories/{repoId}/gitReferences?limit=200`).
  - Start run: `POST /v1/ciBuildRuns` linking `workflow` and
    `sourceBranchOrTag`.
  - Check status & issues: `GET /v1/ciBuildRuns/{runId}`,
    `GET /v1/ciBuildRuns/{runId}/actions`,
    `GET /v1/ciBuildActions/{actionId}/issues?limit=20`.
  - Download raw cloud logs without opening the web UI:
    `GET /v1/ciBuildActions/{actionId}/artifacts`.
- **TestFlight promotion quirks (important):**
  - Xcode Cloud builds often do not reach the internal TestFlight group on
    their own (and turning off *"access to all builds"* prevents broken test
    runs from reaching testers).
  - Wait for `GET /v1/ciBuildRuns/{runId}/builds` to report
    `processingState === 'VALID'` (10–30 min; abort on `FAILED` / `INVALID`).
  - Immediately after a build turns `VALID`, App Store Connect can still return
    transient `404` (`"no resource of type 'builds'"`) from either side of the
    relationship for several minutes. Retry once per minute (up to ~30 min),
    trying **both** endpoints:
    1. `POST /v1/betaGroups/{groupId}/relationships/builds`
       (`{ data: [{ type: 'builds', id: buildId }] }`)
    2. Fallback: `POST /v1/builds/{buildId}/relationships/betaGroups`
       (`{ data: [{ type: 'betaGroups', id: groupId }] }`)
  - Two other ASC API quirks: `GET /v1/builds/{id}/betaGroups` is disallowed,
    and `GET /v1/betaGroups/{id}/builds` rejects `sort`.
- **App Store submission via API (only after explicit owner approval):**
  1. `POST /v1/appStoreVersions` (without attaching a build yet; set `versionString`,
     `releaseType` such as `MANUAL` or `AFTER_APPROVAL`, and What's New text via
     version localization).
  2. `PATCH /v1/appStoreVersions/{versionId}/relationships/build` to attach the
     `VALID` `APP_STORE_ELIGIBLE` build.
  3. `POST /v1/reviewSubmissions` and `POST /v1/reviewSubmissionItems` linking
     the version.
  4. `PATCH /v1/reviewSubmissions/{submissionId}` with `{ submitted: true }`.
  *(Review contact and demo account generally carry over from the previous
  version; App Privacy answers have no public API and must be edited in the
  console.)*
- **Product page assets (check before submitting):** the version page's
  Product Page Information has two tabs, *Header and Search Results* and
  *App Previews and Screenshots*. Header and Search Results are separate
  creative assets that set the product page header and the search-result
  card. App Store Connect does not block submission without them, so check
  that both are added alongside the screenshots.
  - API (seen 2026-12-14): `GET /v1/appStoreVersionLocalizations/{id}` has a
    `placements` relationship returning `appAssetLibraryPlacements`
    (`mediaType`, `placementType` such as `APP_SCREENSHOT`, `placementGroup`
    such as `IPHONE_DYNAMIC_ISLAND_LARGE_PROFILE`, `state`), and `apps` has an
    `assetLibrary` relationship. Screenshots and the new assets appear to go
    through an app-level asset library with per-locale placements;
    `appScreenshotSets` still works for screenshots.
  - Upload specs (sizes, safe areas, formats) are not documented here yet.
- **XcodeGen gotchas:**
  - XcodeGen silently ignores misplaced keys (for example, `postGenCommand` at
    the top level of `project.yml` is ignored — it belongs under `options:`).
  - In `ci_scripts/ci_post_clone.sh`, pin the XcodeGen release zip by SHA-256
    (Homebrew cannot pin old versions cleanly) and `cmp -s` the committed
    `Package.resolved` against the generated workspace copy so missing package
    pins fail fast.

## 2. Android & Device-Testing Gotchas

- **Play App Signing fingerprints (OAuth & App Links):** Google Play re-signs
  store installs with Google's App Signing key, not your upload key. Register
  **Play's App Signing SHA-1** in Google Cloud OAuth (or Google Sign-In breaks
  on Play installs even though debug/sideload works), and include **both** the
  upload key and Play App Signing SHA-256 fingerprints in the server's
  `/.well-known/assetlinks.json`. Always verify Google Sign-In once on a real
  Play internal-testing install.
- **Android Emulator prerequisites on this Linux box:** T3's device tool
  requires a globally active `mise` Java (`java@17` or `java@21`). Set
  `ANDROID_USER_HOME` if AVDs are stored outside `~/.android`.
- **Universal links in iOS Simulator:** `simctl openurl` with an `https://`
  link opens Safari rather than launching the app directly; tap Safari's top
  `OPEN` banner to hand off to the app.
- **OS upgrades & brittle tests:** major iOS/Android releases frequently expose
  timing races and expired fixed-date fixtures; avoid hardcoded dates that rot
  after 90 days.

## 3. Store Review Readiness Pitfalls (Both Stores)

- **Sign in with Apple (Apple 4.8):** if an iOS app offers third-party social
  sign-in (e.g. Google), it must also offer Sign in with Apple at equal visual
  prominence, support Hide My Email relay addresses, and revoke Apple refresh
  tokens server-side when an account is deleted. (Play has no equivalent rule.)
- **In-app account & guest data deletion:** Apple 5.1.1(v) requires in-app
  deletion — including anonymous/guest reader records — and forbids ending in
  *"contact support"*. Google Play also requires a public web account-deletion
  URL.
- **iOS privacy manifest (`PrivacyInfo.xcprivacy`):** must declare every
  required-reason API used by the app (e.g. `UserDefaults`, `systemUptime` /
  System boot time) and match App Store Connect's App Privacy answers. Guard
  this with a repo check so new API usage fails CI before upload.
- **Non-expiring demo review account & uptime:** provide a dedicated non-admin
  demo account (e.g. fixed code, no inbox required) in console review notes —
  never commit credentials to the repo — and keep backend services monitored
  while review is open.
- **Store console settings without APIs:** EU/UK DSA trader status declarations
  (required on both stores even for US-only launches), Play App Content forms
  (must be filled in order: privacy policy → ads → app access → target
  audience), App Store App Privacy, and managed/manual publishing flags.
