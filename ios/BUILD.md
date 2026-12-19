# Shadow Thief for iOS

This folder contains a Capacitor 7 Xcode project with the production game under App/App/public. The deployment target is iOS 14. The project uses Swift Package Manager. The first build needs network access to resolve the Capacitor Swift package. The icon and launch screen are Capacitor defaults.

## Run in Simulator

1. Install full Xcode and launch it to finish setup. Install an iOS Simulator runtime in Xcode settings.
2. Open App/App.xcodeproj in Xcode and wait for package resolution.
3. Select the App scheme and an iPhone simulator, then choose Product → Run. Rotate to landscape if necessary.
4. Test movement, simultaneous jump and attack, lantern dragging, background pause and saved progress after relaunch.

## Build from the repository

Use Node 20 and npm ci from the repository root. If xcode-select still points to CommandLineTools, set the developer directory for the current terminal session.

```sh
export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
npm run ios:build
```

This syncs Vite output and builds a Debug simulator app under ios/DerivedData/Build/Products/Debug-iphonesimulator/. Use npm run ios:sync after web changes and npm run ios:open to open Xcode. The standalone project ZIP already includes the synced files.

## Device and distribution

Choose the App target in Signing & Capabilities. Select your Apple development team and verify that the provisional identifier com.shadowthief.game belongs to you. If it changes, also update capacitor.config.json in the repository. Select a connected iPhone for a device run. To export a signed IPA, choose a generic iOS device destination, Product → Archive and the appropriate distribution method in Organizer. Simulator binaries cannot be installed on an iPhone.
