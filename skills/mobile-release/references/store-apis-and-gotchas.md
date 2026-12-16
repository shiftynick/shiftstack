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
- **Header and Search Results creative assets (optional; checked 2026-12-14):**
  - Shown only on iOS/iPadOS 27 and later. Without them, search results fall
    back to In-App Events, app previews or up to 3 screenshots.
  - Upload them in the app's **Asset Library** (Distribution → App Store →
    Growth & Marketing → Asset Library), then assign them on the version page
    under Product Page Information → *Header and Search Results* ("Use header
    asset in search results" for the universal image). Assignment is disabled
    while the version is Waiting for Review. "No header asset added" is not a
    submission blocker.
  - **Standalone-review trap (confirmed 2026-12-14):** an upload goes into its
    own standalone draft review submission, which locks the asset. Adding the
    version for review then fails with
    `STATE_ERROR.BLOCKED_BY_STANDALONE_REVIEW.PRODUCT_PAGE_HEADER_ASSET` (or
    `...APP_STORE_SEARCH_RESULTS_ASSET`), shown in the UI as "1 or more header
    assets are already included in another submission". That standalone draft
    can't be submitted alone either, because it needs an app version in
    review. What worked:
    1. While the version is editable, assign the asset on the version page.
    2. `GET /v1/apps/{id}/reviewSubmissions` shows a `READY_FOR_REVIEW` draft
       with no platform; `DELETE /v1/reviewSubmissionItems/{itemId}` for the
       asset's item.
    3. Create the normal reviewSubmission with the appStoreVersion item and
       submit it. The version's placements (`PRODUCT_PAGE_HEADER_ASSET`,
       `APP_STORE_SEARCH_RESULTS_ASSET`, in `DEFAULT_PROFILE`) go into review
       with it.
    If the version is already in review, adding creatives means
    `PATCH /v1/reviewSubmissions/{id}` with `{ canceled: true }` first, which
    loses its place in the queue; that is the owner's call.
  - **Later versions inherit placements (seen 2026-12-15):** a new
    appStoreVersion's localization `placements` already carry the previous
    version's screenshots, header and search assets (all `ACTIVE`), so they
    don't need re-assigning or a standalone submission.
  - **Reusing the leftover draft:** the empty standalone reviewSubmission left
    after the fix above (`READY_FOR_REVIEW`, no items) can carry the next
    version: `POST /v1/reviewSubmissionItems` with the new appStoreVersion,
    then `PATCH /v1/reviewSubmissions/{id}` with `{ submitted: true }`.
  - **Header:** 3840×1646 PNG (21:9); art safe area 1646×661 at x=1097,
    y=493.
  - **Search Results:** 3:2 JPEG or PNG, 1920×1280 to 3840×2560; at the
    largest size the art safe area is 2168×1030 at x=836, y=765.
  - **Universal (one asset for both):** 5244×2950 PNG (16:9); art safe area
    1402×962 at x=1921, y=660 ("Use header asset in search results").
  - **Video instead of an image:** same pixel size; MOV, M4V or MP4; 30 or
    60 fps; 5–30 s; loops and starts muted (the header can be unmuted, search
    results can't).
  - Keep key art and short localized text inside the safe area, and extend the
    background to the canvas edges, which are cropped by device and
    orientation. Preview each orientation. Apple publishes no maximum file
    size.
  - API: `GET /v1/appStoreVersionLocalizations/{id}` has a `placements`
    relationship returning `appAssetLibraryPlacements` (`mediaType`,
    `placementType` such as `APP_SCREENSHOT`, `placementGroup` such as
    `IPHONE_DYNAMIC_ISLAND_LARGE_PROFILE`, `state`), and `apps` has an
    `assetLibrary` relationship. The Asset Library also holds screenshots;
    `appScreenshotSets` still works for them.
  - Sources: Apple's [creative assets specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/creative-assets-specifications),
    [asset best practices](https://developer.apple.com/app-store/asset-best-practices/)
    and [manage creative assets](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-your-app-store-assets#manage-creative-assets).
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
- **Unsigned simulator builds and the keychain:** builds made with
  `CODE_SIGNING_ALLOWED=NO` may have no keychain access, so `SecItemAdd`
  fails silently. An app that keeps its server identity in the keychain then
  makes a new identity on every call, spreading test data across several live
  server accounts that "delete my data" won't all reach. Keep identity keys in
  a fallback store too (memory plus `UserDefaults`), and delete test accounts
  created on live servers after simulator checks.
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
