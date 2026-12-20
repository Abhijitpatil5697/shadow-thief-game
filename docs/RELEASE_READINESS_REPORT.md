# Shadow Thief · first release audit

## Baseline before production changes · 20 December 2026

ShadowForge Games has an existing Capacitor 7.6.11 project wrapping React 18 and Phaser 3. Android application ID com.shadowthief.game, version 1.0 (1), min 23, compile and target 35, AGP 8.7.2, Gradle 8.11.1 and project-local JDK 21. Preserve this ID. Only the debug keystore was found in the workspace. No release signing configuration or signed production bundle was present.

The existing web build succeeded with a 1.67 MB JavaScript chunk warning. All 38 baseline Vitest tests passed, including simulated campaign clears. Combat, jumps, lanterns, five levels, boss, offline assets and local progress exist. Procedural art and synthesized audio remain provisional. Device performance, Android lifecycle and store delivery were unverified. No standalone React test suite existed.

Blocking issues included API 35, missing upload signing and store materials, no in-app privacy policy, generic legacy icons and splash assets. The manifest allowed backup and INTERNET. The app has no remote gameplay service. Review the merged manifest, production bundle, SDK behavior, WebView debugging, back navigation, safe insets and audio suspension. Google Services build integration was unused. Initial npm audit flagged four development dependency entries (Vitest, its mocker, tinypool and tar). Check fixes separately from runtime exposure.

Registration was reported complete, identity in progress and phone verification pending. Check device verification in Console. No account changes, Play uploads or tester enrollment are authorized by this release preparation.

## Candidate review · 1.0.0 (1)

The existing Capacitor architecture and game rules remain. The merged release manifest has com.shadowthief.game, minimum 23, target 36, backup disabled and no debug flag or Internet permission. Compile SDK is 36 with AGP 8.10.1. The build now requires Node 22.12+. npm install reported zero known vulnerabilities. See [security review](SECURITY_AUDIT.md).

| Evidence | Scope and result |
| --- | --- |
| Vitest | 44 passed across six files. Includes movement, grounded jump and aerial attacks, pose and light math, hit geometry, buffered attacks, immunity, duplicate hits, AI, scoring, death, restart, persistence and stage limits. |
| Chrome production preview | Desktop and touch offline reload, settings, input, pause, game over, restart, save and rotation passed on standalone run after a concurrent timeout. Simulated Android lifecycle events, reset and privacy navigation passed. |
| Game captures | Eight 1280 × 720 mobile-layout screenshots, including combat, multiple shadows, Eclipse King and first-stage victory. Later stages used unlocked local test data. Boss completion and a full fresh-save playthrough remain manual. |
| Android | Sync, Gradle clean, host unit tests in both variants, debug APK and instrumented APK assembly succeeded. Host Android test is a template arithmetic smoke check. Device instrumentation not run. Release lint has 0 errors and 13 warnings covering fixed landscape, legacy resources, drawable density/duplication and Gradle currency. |
| Packaging | Debug bundle validated with bundletool 1.18.2. Debug web assets matched dist and no native .so files were present. Release packaging correctly rejected absent credentials. After approval, the signed release passed bundletool, signature, upload certificate, release manifest, asset and native library checks. |

Vite warns about the main chunk. Gradle reports flat directory repositories and dependency compiler warnings. Review [performance](PERFORMANCE_REPORT.md) and [device checks](MOBILE_TESTING.md). Large displays can override requested orientation. Art is original procedural release artwork pending visual approval.

**Hold upload.** Back up the upload key, complete physical QA, publish the corrected privacy notice, review declarations and finish account verification. Closed testing and production access remain external. See [launch gates](RELEASE_CHECKLIST.md).

The touch combat suite passed twice after isolating the punch and kick combo in a fresh encounter. An earlier run timed out waiting for punch after other attacks.

## Verified release · 1.0.0 (1)

Gradle clean bundleRelease succeeded after signing approval. All 44 tests passed again. Local artifact android/app/build/outputs/bundle/release/app-release.aab archived as release/android/ShadowThief-1.0.0-1.aab outside build outputs. Both are Git-ignored.

- Size 6,881,631 bytes
- Bundle SHA-256 `e6ee1e3fd0205ff0160f1622ad93fe2006e85af52c9c8930768d4c4f130cd7b5`
- Upload certificate SHA-256 `B4:5A:34:BD:AB:F5:AC:B9:23:09:CC:03:1A:11:98:2C:BC:80:E0:55:C7:79:53:D4:9F:07:FE:43:23:13:E2:B5`

Compare the upload certificate in Play Console after upload. No submission made.
