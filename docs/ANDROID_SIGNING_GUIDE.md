# Upload signing for ShadowForge Games

Check Play Console → App integrity for an existing upload certificate and check your backups first. Keep the registered upload key if one exists. A debug APK, app signing certificate and upload key serve different purposes. Never upload the keystore or secrets.

With Java 21 on PATH, for the **first key only**, run from the repository root in your own Terminal.

```sh
bash scripts/create-upload-key.sh
```

Type a strong unique password twice locally. The helper uses a private directory with mode 700, refuses an existing directory, and stores the password in a local mode 600 file. Alternatively choose `bash scripts/create-upload-key.sh --random` for a machine-generated password. Use FileVault and restrict access to your account. The password file is plaintext and must stay private.

The helper creates ~/.config/shadow-thief/shadow-thief-upload.jks, alias shadow-thief, RSA 3072, valid 10,958 days. The public certificate includes Abhijit Patil, Game Development, ShadowForge Games, Pune, Maharashtra, IN. Confirm these public details first.

For an existing key use the path variables in android/signing.env.example. Supply absolute paths to restricted single-line password files. Set ST_KEY_PASSWORD_FILE separately if needed. Do not pass passwords on the command line, in shell history or in Git. Avoid Gradle debug logs, build scans and configuration caching. Only build trusted code while the files are available.

Back up the JKS on two encrypted offline drives in separate locations. Store its password separately in a password manager. Record alias, package, validity and public SHA-256 certificate fingerprint. On a trusted offline machine restore a copy, inspect it with keytool -list -v using interactive password entry and compare the certificate to Play's upload fingerprint. Test signing before deleting any copy. If compromised or lost, request an upload key reset through Play App Signing. Never silently rotate keys.

[Android signing documentation](https://developer.android.com/studio/publish/app-signing)
