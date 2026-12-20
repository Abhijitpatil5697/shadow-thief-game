# Android test APK

The Android project uses Capacitor 7, Java 21, Gradle 8.11.1, Android SDK platform 36 and build tools 35.0.0. The app requests landscape orientation, hides the system bars during play and bundles the Vite production assets. It needs no development server.

## Install for testing

Copy ShadowThief-1.0.apk to the phone, open it from Files and choose Install. If Android asks, allow installation from that particular source for this install. You can turn the permission off afterward. On a device with USB debugging already enabled, an alternative is `adb install -r ShadowThief-1.0.apk`.

The package ID is `com.shadowthief.game`. To update without losing local scores, keep the same signing key. Uninstalling can erase saved progress. The debug key is for testing and must stay private. Do not publish the debug APK.

## Rebuild

Install the required SDK packages and set JAVA_HOME and ANDROID_HOME. Run `npm ci` followed by `npm run android:apk`. The Gradle wrapper produces `android/app/build/outputs/apk/debug/app-debug.apk`. To reuse the project-local toolchain on the original build Mac, use the following environment before rebuilding.

```sh
export JAVA_HOME="$PWD/.android-tools/jdk/Contents/Home"
export ANDROID_HOME="$PWD/.android-tools/sdk"
export ANDROID_USER_HOME="$PWD/.android-tools/user"
export GRADLE_USER_HOME="$PWD/.android-tools/gradle"
export PATH="$JAVA_HOME/bin:$PATH"
```

Verify with `"$ANDROID_HOME/build-tools/35.0.0/apksigner" verify --verbose android/app/build/outputs/apk/debug/app-debug.apk`. Test offline startup, orientation, touch movement, jump and attack, background pause and progress after reopening.

For the isolated Node runtime on this Mac also use `export PATH="$PWD/.android-tools/node22/node_modules/.bin:$PATH"` from the project root. The earlier standalone APK predates release preparation. Use the Gradle output for current debug testing. See [production build](ANDROID_RELEASE_GUIDE.md).
