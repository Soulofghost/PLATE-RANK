# PlateRank Android Build & Release Guide (Capacitor 7)

This guide covers opening PlateRank in **Android Studio**, enabling **native Google Sign-In**, and building the **Debug APK**, **Signed Release APK**, and **Signed Google Play AAB**.

## Architecture

- **Package ID:** `app.platerank.nutrition`
- **Version:** `1.0.0` (`versionCode = 1`)
- **Min / Compile / Target SDK:** `26` (Android 8.0+) / `35` / `35`
- **Tooling:** Capacitor `7`, Gradle `8.11.1`, Android Gradle Plugin `8.7.2`, **JDK 21**
- **Frontend:** Bundled Vite `dist/` served locally over `https://localhost` inside Android (no remote preview URL dependency).
- **Backend API:** Hosted Express API at `https://platerank-442993684029.asia-southeast1.run.app` (override with `VITE_API_BASE_URL` if needed).
- **Secrets:** `GEMINI_API_KEY`, `DATABASE_URL`, and signing keystores are **never** bundled into the APK or committed to git.

## 1. Local Setup Commands

```bash
npm install
npm run lint
npm run build
npx cap sync android
node scripts/configure-android.mjs
npx cap open android
```

Or use the shorthand script:

```bash
npm run cap:sync
npm run cap:open
```

> If `android/` is ever missing files after cloning, run `rm -rf android && npx cap add android && node scripts/configure-android.mjs && npx cap sync android`.

## 2. Enable Native Google Sign-In (Firebase Console)

Native Android sign-in uses **AndroidX Credential Manager** via `@capacitor-firebase/authentication@7`:

1. Open **Firebase Console → Project Settings → Your apps → Add Android app**.
2. Register package name **`app.platerank.nutrition`**.
3. Add the **SHA-1 fingerprint** of your debug keystore (and your release/Play App Signing keystores):
   ```bash
   # Debug SHA-1 (macOS/Linux)
   keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android

   # Release SHA-1
   keytool -list -v -keystore android/upload-keystore.jks -alias platerank
   ```
4. Download **`google-services.json`** and place it at `android/app/google-services.json` (gitignored).
5. Ensure **Google** is enabled under **Firebase Authentication → Sign-in method**.

## 3. Configure Release Signing (Never Commit Secrets)

### Option A: Local Android Studio (`android/keystore.properties`)

1. Generate an upload keystore (keep a secure offline backup):
   ```bash
   keytool -genkeypair -v -keystore android/upload-keystore.jks \
     -keyalg RSA -keysize 2048 -validity 10000 -alias platerank
   ```
2. Copy `android/keystore.properties.example` to `android/keystore.properties` (gitignored) and fill in your values.

### Option B: GitHub Actions Secrets

Add these under **GitHub → Settings → Secrets and variables → Actions**:

| Secret | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Base64 of your `.jks` file (`base64 -w 0 upload-keystore.jks`) |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Key alias (e.g. `platerank`) |
| `ANDROID_KEY_PASSWORD` | Key password |
| `GOOGLE_SERVICES_JSON_BASE64` | *(Optional)* Base64 of `google-services.json` for native Google Sign-In |

Optional repository variable: `VITE_API_BASE_URL` (defaults to `https://platerank-442993684029.asia-southeast1.run.app`).

## 4. Build Commands & Output Paths

Run from inside `android/` (or use **Build → Generate Signed Bundle / APK** in Android Studio):

```bash
# Debug APK (no signing secrets required)
./gradlew assembleDebug
# Output: android/app/build/outputs/apk/debug/app-debug.apk

# Signed Release APK (requires keystore.properties or env vars)
./gradlew assembleRelease
# Output: android/app/build/outputs/apk/release/app-release.apk

# Signed Play Store AAB (requires keystore.properties or env vars)
./gradlew bundleRelease
# Output: android/app/build/outputs/bundle/release/app-release.aab
```

## 5. GitHub Actions Release Workflow

Trigger **Actions → Build & Publish GitHub Release (APK + AAB + ZIP) → Run workflow**:

- Always builds and uploads **`platerank-<version>-debug.apk`** and **`platerank-<version>.zip`**.
- Automatically builds and uploads signed **`platerank-<version>.apk`** and **`platerank-<version>.aab`** when all 4 signing secrets are configured.
- Publishes **`SHA256SUMS.txt`** alongside the release assets.
