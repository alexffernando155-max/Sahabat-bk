# Panduan Build APK & Konfigurasi Firebase — Sahabat BK (Android Native)

Proyek Android native ini ditulis dengan **Kotlin** dan **Jetpack Compose (Material 3)** serta terintegrasi dengan **Firebase Authentication**, **Cloud Firestore**, dan **Firebase Cloud Messaging (FCM)**.

## 1. Menyiapkan Kredensial Firebase Asli (Tanpa Kredensial Palsu)
1. Buka [Firebase Console](https://console.firebase.google.com/) dan pilih proyek **`gen-lang-client-0419898871`**.
2. Klik **Add app > Android** dengan package name: `com.sahabatbk.app`.
3. Unduh file `google-services.json` asli dan simpan ke `android-sahabat-bk/app/google-services.json`.
   - File `app/google-services.json.template` disediakan hanya sebagai referensi struktur.
4. Aktifkan **Authentication > Sign-in method > Email/Password** (dan Google Sign-In jika diinginkan).
5. Pastikan **Firestore Database** (`ai-studio-afec6dde-91c2-4c80-bdc0-1f1ff3415cc6`) sudah memakai aturan keamanan dari `firestore.rules` di root repositori ini.

## 2. Menguji Unit Test Kotlin
```bash
cd android-sahabat-bk
./gradlew testDebugUnitTest
```

## 3. Menghasilkan File APK Android
### Melalui Android Studio:
1. Buka folder `android-sahabat-bk/` di Android Studio (Ladybug / terbaru).
2. Tunggu proses **Gradle Sync** selesai.
3. Pilih menu **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
4. Android Studio akan menampilkan lokasi APK siap instal (`app-debug.apk`).

### Melalui Terminal / CLI:
```bash
cd android-sahabat-bk
./gradlew assembleDebug
```
File APK akan tersedia di:
`android-sahabat-bk/app/build/outputs/apk/debug/app-debug.apk`

Untuk build rilis teroptimasi (APK bertanda tangan):
```bash
./gradlew assembleRelease
```
