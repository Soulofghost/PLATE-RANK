import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const ANDROID_DIR = path.join(ROOT, 'android');
const APP_DIR = path.join(ANDROID_DIR, 'app');
const RES_DIR = path.join(APP_DIR, 'src', 'main', 'res');

if (!fs.existsSync(ANDROID_DIR) || !fs.existsSync(APP_DIR)) {
  throw new Error('android/ directory is missing. Run `npx cap add android` first.');
}

// 1. android/variables.gradle — Capacitor 7 + Android 8.0 (API 26) + SDK 35 + Credential Manager
const variablesGradle = `ext {
    minSdkVersion = 26
    compileSdkVersion = 35
    targetSdkVersion = 35
    androidxActivityVersion = '1.9.2'
    androidxAppCompatVersion = '1.7.0'
    androidxCoordinatorLayoutVersion = '1.2.0'
    androidxCoreVersion = '1.15.0'
    androidxFragmentVersion = '1.8.4'
    androidxCredentialsVersion = '1.3.0'
    coreSplashScreenVersion = '1.0.1'
    androidxWebkitVersion = '1.12.1'
    junitVersion = '4.13.2'
    androidxJunitVersion = '1.2.1'
    androidxEspressoCoreVersion = '3.6.1'
    cordovaAndroidVersion = '10.1.1'
}
`;
fs.writeFileSync(path.join(ANDROID_DIR, 'variables.gradle'), variablesGradle);

// 2. android/app/build.gradle — version 1.0.0 (code 1), env/keystore.properties release signing, optional Google Services
const appBuildGradle = `apply plugin: 'com.android.application'

def keystoreProperties = new Properties()
def keystorePropertiesFile = rootProject.file("keystore.properties")
if (keystorePropertiesFile.exists()) {
    keystorePropertiesFile.withInputStream { keystoreProperties.load(it) }
}

def releaseStoreFilePath = System.getenv("ANDROID_KEYSTORE_PATH") ?: keystoreProperties.getProperty("storeFile")
def releaseStorePassword = System.getenv("ANDROID_KEYSTORE_PASSWORD") ?: keystoreProperties.getProperty("storePassword")
def releaseKeyAlias = System.getenv("ANDROID_KEY_ALIAS") ?: keystoreProperties.getProperty("keyAlias")
def releaseKeyPassword = System.getenv("ANDROID_KEY_PASSWORD") ?: keystoreProperties.getProperty("keyPassword")
def releaseStoreFile = releaseStoreFilePath ? (new File(releaseStoreFilePath).isAbsolute() ? new File(releaseStoreFilePath) : rootProject.file(releaseStoreFilePath)) : null
def hasReleaseSigning = releaseStoreFile != null && releaseStoreFile.exists() && releaseStorePassword && releaseKeyAlias && releaseKeyPassword

android {
    namespace "app.platerank.nutrition"
    compileSdk rootProject.ext.compileSdkVersion
    defaultConfig {
        applicationId "app.platerank.nutrition"
        minSdkVersion rootProject.ext.minSdkVersion
        targetSdkVersion rootProject.ext.targetSdkVersion
        versionCode 1
        versionName "1.0.0"
        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"
        aaptOptions {
            ignoreAssetsPattern '!.svn:!.git:!.ds_store:!*.scc:.*:!CVS:!thumbs.db:!picasa.ini:!*~'
        }
    }
    signingConfigs {
        if (hasReleaseSigning) {
            release {
                storeFile releaseStoreFile
                storePassword releaseStorePassword
                keyAlias releaseKeyAlias
                keyPassword releaseKeyPassword
            }
        }
    }
    buildTypes {
        release {
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
            if (hasReleaseSigning) {
                signingConfig signingConfigs.release
            }
        }
    }
}

repositories {
    flatDir {
        dirs '../capacitor-cordova-android-plugins/src/main/libs', 'libs'
    }
}

dependencies {
    implementation fileTree(include: ['*.jar'], dir: 'libs')
    implementation "androidx.appcompat:appcompat:$androidxAppCompatVersion"
    implementation "androidx.coordinatorlayout:coordinatorlayout:$androidxCoordinatorLayoutVersion"
    implementation "androidx.core:core-splashscreen:$coreSplashScreenVersion"
    implementation "androidx.credentials:credentials:$androidxCredentialsVersion"
    implementation "androidx.credentials:credentials-play-services-auth:$androidxCredentialsVersion"
    implementation project(':capacitor-android')
    testImplementation "junit:junit:$junitVersion"
    androidTestImplementation "androidx.test.ext:junit:$androidxJunitVersion"
    androidTestImplementation "androidx.test.espresso:espresso-core:$androidxEspressoCoreVersion"
    implementation project(':capacitor-cordova-android-plugins')
}

apply from: 'capacitor.build.gradle'

try {
    def servicesJSON = file('google-services.json')
    if (servicesJSON.exists() && servicesJSON.text.trim()) {
        apply plugin: 'com.google.gms.google-services'
    }
} catch (Exception e) {
    logger.info("google-services.json not found, google-services plugin not applied.")
}
`;
fs.writeFileSync(path.join(APP_DIR, 'build.gradle'), appBuildGradle);

// 3. android/app/src/main/AndroidManifest.xml — HTTPS-only, CAMERA + INTERNET, adjustResize for mobile keyboard
const manifestXml = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:usesCleartextTraffic="false"
        android:theme="@style/AppTheme">

        <activity
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode|navigation"
            android:name=".MainActivity"
            android:label="@string/title_activity_main"
            android:theme="@style/AppTheme.NoActionBarLaunch"
            android:launchMode="singleTask"
            android:windowSoftInputMode="adjustResize"
            android:exported="true">

            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>

        </activity>

        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="\${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths" />
        </provider>
    </application>

    <!-- Permissions -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-feature android:name="android.hardware.camera" android:required="false" />
</manifest>
`;
fs.writeFileSync(path.join(APP_DIR, 'src', 'main', 'AndroidManifest.xml'), manifestXml);

// 4. android/app/src/main/res/values/styles.xml & ic_launcher_background.xml — dark #0B0D0F launch surface
const stylesXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>

    <style name="AppTheme" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="colorPrimary">#0B0D0F</item>
        <item name="colorPrimaryDark">#0B0D0F</item>
        <item name="colorAccent">#A3E635</item>
        <item name="android:windowBackground">#0B0D0F</item>
        <item name="android:statusBarColor">#0B0D0F</item>
        <item name="android:navigationBarColor">#0B0D0F</item>
        <item name="android:windowLightStatusBar">false</item>
    </style>

    <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
        <item name="android:background">@null</item>
        <item name="android:windowBackground">#0B0D0F</item>
        <item name="android:statusBarColor">#0B0D0F</item>
        <item name="android:navigationBarColor">#0B0D0F</item>
        <item name="android:windowLightStatusBar">false</item>
    </style>

    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="windowSplashScreenBackground">#0B0D0F</item>
        <item name="android:windowBackground">#0B0D0F</item>
        <item name="android:statusBarColor">#0B0D0F</item>
        <item name="android:navigationBarColor">#0B0D0F</item>
        <item name="android:background">@drawable/splash</item>
    </style>
</resources>
`;
fs.writeFileSync(path.join(RES_DIR, 'values', 'styles.xml'), stylesXml);

const bgXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#010205</color>
</resources>
`;
fs.writeFileSync(path.join(RES_DIR, 'values', 'ic_launcher_background.xml'), bgXml);

// 5. Generate crisp launcher icons & dark #0B0D0F splash screens using the existing PlateRank green fork logo
const iconFull = path.join(ROOT, 'public', 'icons', 'pwa-512x512.png');
const iconMaskable = path.join(ROOT, 'public', 'icons', 'pwa-maskable-512x512.png');
const hasConvert = (() => {
  try {
    execFileSync('convert', ['-version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
})();

if (hasConvert && fs.existsSync(iconFull) && fs.existsSync(iconMaskable)) {
  const mipmaps = [
    ['mdpi', 48, 108],
    ['hdpi', 72, 162],
    ['xhdpi', 96, 216],
    ['xxhdpi', 144, 324],
    ['xxxhdpi', 192, 432],
  ];
  for (const [density, iconPx, fgPx] of mipmaps) {
    const dir = path.join(RES_DIR, `mipmap-${density}`);
    fs.mkdirSync(dir, { recursive: true });
    execFileSync('convert', [iconFull, '-resize', `${iconPx}x${iconPx}`, '-strip', path.join(dir, 'ic_launcher.png')]);
    execFileSync('convert', [iconMaskable, '-resize', `${iconPx}x${iconPx}`, '-strip', path.join(dir, 'ic_launcher_round.png')]);
    execFileSync('convert', [iconMaskable, '-resize', `${fgPx}x${fgPx}`, '-strip', path.join(dir, 'ic_launcher_foreground.png')]);
  }

  // Generate dark #0B0D0F splash screens with centered PlateRank logo
  const splashTargets = [
    ['drawable', 480, 480, 180],
    ['drawable-port-mdpi', 320, 480, 140],
    ['drawable-port-hdpi', 480, 800, 200],
    ['drawable-port-xhdpi', 720, 1280, 280],
    ['drawable-port-xxhdpi', 960, 1600, 360],
    ['drawable-port-xxxhdpi', 1280, 1920, 440],
    ['drawable-land-mdpi', 480, 320, 130],
    ['drawable-land-hdpi', 800, 480, 190],
    ['drawable-land-xhdpi', 1280, 720, 260],
    ['drawable-land-xxhdpi', 1600, 960, 320],
    ['drawable-land-xxxhdpi', 1920, 1280, 400],
  ];
  for (const [folder, w, h, logoPx] of splashTargets) {
    const dir = path.join(RES_DIR, folder);
    fs.mkdirSync(dir, { recursive: true });
    execFileSync('convert', [
      '-size',
      `${w}x${h}`,
      'xc:#010205',
      '(',
      iconFull,
      '-resize',
      `${logoPx}x${logoPx}`,
      ')',
      '-gravity',
      'center',
      '-composite',
      '-strip',
      path.join(dir, 'splash.png'),
    ]);
  }
  console.log('Generated PlateRank adaptive launcher icons and dark splash screens.');
} else {
  console.log('Skipped icon/splash rasterization (ImageMagick convert or source icons unavailable).');
}

console.log('Configured Capacitor 7 Android project (API 26–35, v1.0.0/1, CAMERA, release signing hooks).');
