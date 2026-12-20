# Shadow Thief · Google Play Console

All Console, hosting and account actions below require the developer. Nothing has been submitted. Use [Play Console](https://play.google.com/console/) and confirm the [account checklist](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en). Console may require declarations before accepting a rollout.

1. Finish identity and phone verification. Confirm device verification and public developer details for ShadowForge Games. Registration was reported complete.
2. Choose All apps → Create app. Check com.shadowthief.game is available before committing to a first upload. Stop if it conflicts.
3. Enter **Shadow Thief** and select English as the default language. Use the longer subtitle in marketing only.
4. Choose Game. Set the store category to Action.
5. Select Free. Review legal agreements and export declarations yourself, then create the game.
6. Under App integrity or the first release flow, enroll in Play App Signing. For a new app let Google generate the app signing key. Compare the upload certificate with your local certificate after upload.
7. Open Testing → Closed testing, create a draft release, upload only the verified release AAB and add release-notes.txt. Check target SDK, version and device availability. A debug package is unsuitable.
8. Complete Main store listing with [store materials](../release/play-store/store-listing.md), descriptions and a monitored support email.
9. Upload app-icon.png, feature-graphic.png and reviewed gameplay screenshots for phones. Review previews and Console requirements for other supported screens.
10. Publish the corrected [privacy page](../release/play-store/privacy-policy.html) and enter its public HTTPS address in App content. Verify from a signed-out phone.
11. Complete [Data safety](DATA_SAFETY.md) using the final build and all active versions.
12. Use the [IARC guide](../release/play-store/content-rating-guide.md), complete the questionnaire and review ratings.
13. Select the actual target age groups. Consider 13–15, 16–17 and 18+ only if consistent with intended audience and local rules.
14. Declare no ads for this version. No advertising ID use identified.
15. Declare unrestricted app access. No login or external credentials are required. Levels unlock through normal play. Complete any other dashboard declarations truthfully.
16. Choose available countries and regions, including each tester’s country. Review local requirements.
17. Complete the closed track details. Resolve blocking errors and inspect pre-launch findings.
18. Add a private email list or Google Group, save the tester and feedback settings, roll out to closed testing and send the opt-in link once available.
19. Follow the [closed test plan](CLOSED_TESTING_GUIDE.md). Confirm eligible counts in Console and document feedback and fixes.
20. Apply for production access through Dashboard. Wait for approval and address any requests.
21. Promote the tested release to Production or choose the existing tested artifact from the library. For any binary changes increment versionCode, sign and test again. Review regions and release notes. Send changes for review only when ready for public release.
22. Check Publishing overview and release status. First publication can go live automatically on approval. If Console holds approved changes for manual publishing, publish them when ready. Verify the public listing and install, then monitor Android vitals, reviews and support.

[Create and configure](https://support.google.com/googleplay/android-developer/answer/9859152?hl=en) · [Prepare a release](https://support.google.com/googleplay/android-developer/answer/9859348?hl=en) · [Testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)
