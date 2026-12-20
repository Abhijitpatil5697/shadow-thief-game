# Android release build

Shadow Thief · com.shadowthief.game · 1.0.0 (1) · min 23 · compile and target 36. Review [target policy](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en) before each submission.

Use Node 22.12+, npm, JDK 21, Android SDK platform 36, build tools 35.0.0, Python 3 and bundletool 1.18.2. Set JAVA_HOME and ANDROID_HOME, add Java tools to PATH and set BUNDLETOOL to the absolute jar location if different from .android-tools/bundletool.jar. The original Mac has local exports in [Android setup](ANDROID.md). Configure [upload signing](ANDROID_SIGNING_GUIDE.md) before packaging.

From the repository root run each command only if the prior one succeeded.

```sh
npm ci
npm audit
npm run test
npm run build
npx cap sync android
cd android
./gradlew clean
./gradlew :app:testDebugUnitTest :app:testReleaseUnitTest :app:assembleDebugAndroidTest :app:lintRelease
./gradlew --no-daemon --no-configuration-cache bundleRelease
cd ..
python3 scripts/verify-bundle.py
```

In a second Terminal with `npm run preview -- --host 127.0.0.1` serving port 4173, test the production build using installed Chrome. Run `node tests/browser.mjs`, `node tests/combat-browser.mjs` and `node tests/android-browser.mjs` separately.

Expected output is android/app/build/outputs/bundle/release/app-release.aab. Archive its absolute path, bytes and SHA-256 from the verifier. It runs bundletool validation and manifest inspection, jarsigner verification, certificate comparison, asset comparisons and a native library check. Review any native libraries added in future for 16 KB page compatibility. Investigate unexpected size growth in Play's bundle explorer. Compare the certificate against Play before promotion. Never substitute a debug bundle. The verifier pins this release's identifiers and must be updated with each approved version bump.
