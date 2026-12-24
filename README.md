<img align="left" src="./assets/ps-side-left.svg" alt="PlayStation Symbols Left" width="36" />
<img align="right" src="./assets/ps-side-right.svg" alt="PlayStation Symbols Right" width="36" />

<div align="center">

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0194F3,50:0052CC,100:0A192F&height=230&section=header&text=TRIO%20PlayStation&fontSize=56&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Platform%20Rental%20Konsol%20Modern%20%7C%20PS3%20%E2%80%A2%20PS4%20%E2%80%A2%20PS5%20%E2%80%A2%20Xbox&descAlignY=62&descSize=16" alt="TRIO PlayStation Header" width="84%" />
</p>

<p align="center">
  <a href="https://git.io/typing-svg">
    <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=19&duration=3000&pause=1000&color=0194F3&center=true&vCenter=true&width=760&lines=Aplikasi+Rental+PlayStation+%26+Xbox+Berbasis+React+Native+%2B+Expo;Supabase+Auth%2C+Route+Guard+%26+Real-Time+CRUD+Bookings;Native+Device+Access+(GPS%2C+Kalender%2C+Kamera%2C+Galeri%2C+Dokumen);Push+Notification+(FCM+V1+%26+APNs)+%2B+Deep+Linking+3+Lifecycle" alt="Typing SVG" width="80%" />
  </a>
</p>

<br />

![React Native](https://img.shields.io/badge/React_Native-0.88.1-61DAFB?style=for-the-badge&logo=react&logoColor=0F172A)
![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?style=for-the-badge&logo=expo&logoColor=FFFFFF)
![Expo Router](https://img.shields.io/badge/Expo_Router-File--Based-0194F3?style=for-the-badge&logo=expo&logoColor=FFFFFF)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=FFFFFF)
![Supabase](https://img.shields.io/badge/Supabase-Auth_%26_PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=0F172A)
![Firebase FCM V1](https://img.shields.io/badge/Firebase-FCM_V1-FFCA28?style=for-the-badge&logo=firebase&logoColor=0F172A)
![Apple APNs](https://img.shields.io/badge/Apple-APNs-0F172A?style=for-the-badge&logo=apple&logoColor=FFFFFF)
![Platform](https://img.shields.io/badge/Platform-iOS_%26_Android-0052CC?style=for-the-badge&logo=smartphone&logoColor=FFFFFF)

<br />

**From Classic Legends to Next-Gen Power — Sewa Konsol Impianmu dalam Satu Genggaman.**

<br clear="both" />

<p align="center">
  <img src="./assets/ps-animation.svg" alt="TRIO PlayStation DualSense Animation" width="760" />
</p>

</div>

---

## Daftar Isi

1. [Latar Belakang](#latar-belakang)
2. [Tim Pengembang](#tim-pengembang)
3. [Katalog Konsol Tersedia](#katalog-konsol-tersedia)
4. [Perjalanan Pengembangan Modul 1 sampai 6](#perjalanan-pengembangan-modul-1-sampai-6)
5. [Alur Logika dan Arsitektur Aplikasi](#alur-logika-dan-arsitektur-aplikasi)
6. [Struktur Folder Proyek](#struktur-folder-proyek)
7. [Tech Stack dan Dependensi](#tech-stack-dan-dependensi)
8. [Panduan Instalasi dan Konfigurasi](#panduan-instalasi-dan-konfigurasi)
9. [Panduan Uji Coba Push Notification dan Deep Linking](#panduan-uji-coba-push-notification-dan-deep-linking)

<p align="center">
  <img src="./assets/ps-divider.svg" alt="PlayStation Animated Divider" width="100%" />
</p>

## Latar Belakang

### Masalah Nyata di Bisnis Rental Konsol Konvensional

Di kawasan kampus dan pemukiman mahasiswa seperti **Malang**, minat bermain konsol PlayStation, Nintendo, maupun Xbox sangat tinggi—baik untuk *mabar* di kos, acara komunitas, maupun hiburan akhir pekan. Namun, operasional rental konsol konvensional umumnya masih menghadapi empat kendala utama:

1. **Pemesanan Manual & Harga Kurang Transparan:** Penyewa harus bertanya satu per satu lewat chat untuk mengecek daftar unit, tarif harian, dan ketersediaan stok. Perhitungan total biaya untuk sewa beberapa hari juga rawan salah hitung.
2. **Titik Antar-Jemput Tidak Presisi:** Layanan pengiriman konsol ke kos atau rumah pelanggan sering meleset karena hanya mengandalkan alamat teks manual tanpa koordinat GPS aktual.
3. **Verifikasi Jaminan Tersebar & Tidak Terstruktur:** Pengiriman foto identitas (KTP/KTM) dan dokumen persyaratan sewa masih tercecer di riwayat obrolan sehingga sulit diaudit oleh pengelola.
4. **Penyewa Sering Lupa Jadwal Pengembalian:** Tanpa integrasi kalender perangkat dan sistem notifikasi otomatis, penyewa kerap melewatkan batas waktu pengembalian unit yang berujung pada keterlambatan atau denda.

### Solusi yang Dihadirkan TRIO PlayStation

**TRIO PlayStation** dibangun sebagai aplikasi mobile terpadu berbasis **React Native + Expo Router + TypeScript + Supabase** yang mendigitalkan seluruh siklus penyewaan konsol lintas generasi—mulai dari **PlayStation (PS3, PS4, PS5)**, **Nintendo (Switch hingga Switch 2)**, hingga **Xbox (Series S/X & ROG Xbox Ally)**. Aplikasi ini menghadirkan:

- **Katalog Real-Time & Filter Cepat** lengkap dengan pencarian instan, logo ekosistem resmi, dan detail spesifikasi tiap unit.
- **Autentikasi Aman & Cloud Database** dengan sesi terenkripsi (`expo-secure-store`), *Route Guard* otomatis, dan manajemen pesanan Supabase PostgreSQL + *Row Level Security (RLS)*.
- **Smart Date Range Picker** bergaya *check-in/check-out* dengan kalkulasi durasi hari dan total biaya harian secara otomatis.
- **Integrasi Native Device Access** penuh untuk GPS lokasi antar (`expo-location`), pengingat kalender HP (`expo-calendar`), foto profil permanen (`expo-image-picker` + Supabase Storage), kamera verifikasi (`expo-camera`), dan dokumen persyaratan (`expo-document-picker`).
- **Push Notification Lintas Platform (FCM HTTP v1 & APNs) + Deep Linking 3 Siklus Hidup** agar pelanggan menerima konfirmasi instan, pengingat pengembalian terjadwal, hingga promo harian yang langsung mengarahkan ke halaman terkait saat diketuk.

---

## Tim Pengembang

Proyek ini dikembangkan secara kolaboratif untuk mata kuliah **Praktikum Pemrograman Mobile — Program Studi Informatika, Universitas Muhammadiyah Malang (UMM)**.

| Julukan & GitHub | Nama Lengkap | NIM | Fokus Kontribusi |
| :--- | :--- | :--- | :--- |
| **King Althof** ([`@thvvsn`](https://github.com/thvvsn)) | Achmad Althof Avisena | `202410370110306` | Arsitektur Expo Router, UI/UX Clean Blue, Supabase Auth & Storage, Native Device Access, Push Notification & Deep Linking |
| **tuan muda bagti** ([`@Bagti330`](https://github.com/Bagti330)) | Bagti Putra Pratama | `202410370110330` | Pengembangan Katalog Paket, State Management (`RentalContext`), Integrasi REST API Game & Pengujian Fitur |
| **Ayam Adam** ([`@damghnys`](https://github.com/damghnys)) | Adam Al Ghonniy Soetejoe | `202410370110329` | Integrasi Supabase Cloud Bookings, Dashboard Admin, Validasi Form Booking & Dokumentasi Repositori |

---

## Katalog Konsol Tersedia

Aplikasi menyediakan **14 unit konsol** dari tiga ekosistem besar dengan tarif harian fleksibel (dikelola terpusat di `src/constants/rental.ts`):

| Ekosistem | Daftar Unit Tersedia | Rentang Tarif Harian |
| :--- | :--- | :--- |
| **PlayStation** | PS3 Slim, PS3 Super Slim, PS4 Slim, PS4 Pro, PS5 Slim, PS5 Pro | Rp 45.000 – Rp 200.000 / hari |
| **Nintendo** | Nintendo Switch Lite, Nintendo Switch Gen 2, Nintendo Switch OLED, Nintendo Switch 2 | Rp 55.000 – Rp 140.000 / hari |
| **Xbox** | Xbox Series S, Xbox Series X, ROG Xbox Ally, ROG Xbox Ally X | Rp 90.000 – Rp 170.000 / hari |

<p align="center">
  <img src="./assets/ps-divider.svg" alt="PlayStation Animated Divider" width="100%" />
</p>

## Perjalanan Pengembangan Modul 1 sampai 6

Aplikasi **TRIO PlayStation** dikembangkan secara bertahap mengikuti kurikulum **Modul 1 hingga Modul 6 Praktikum Pemrograman Mobile UMM**:

| Tahap | Fokus Utama | Fitur Kunci di TRIO PlayStation |
| :--- | :--- | :--- |
| **Modul 1 & 2** | UI/UX, Layout & Multi-Screen Navigation | Tema Clean Blue & White (`#0194F3`), Bottom Tab Bar (`(tabs)`), Stack Navigation, Katalog Paket, Detail Paket (`paket/[id].tsx`), dan Halaman Tentang |
| **Modul 3 & 4** | REST API, Supabase Auth, Route Guard & Cloud CRUD | Login/Register 3-mode, penyimpanan token terenkripsi (`expo-secure-store`), `AuthContext`, Route Guard otomatis, CRUD `bookings` + RLS + Optimistic UI, Avatar Supabase Storage, dan Katalog Game REST API |
| **Modul 5** | Native Device Access & Interaksi Perangkat | GPS pengantaran (`expo-location`), pengingat kalender HP (`expo-calendar`), galeri foto profil (`expo-image-picker`), kamera verifikasi (`expo-camera`), pemilih dokumen (`expo-document-picker`), dan `DateRangeCalendarModal` |
| **Modul 6** | Push Notification (FCM V1 & APNs) & Deep Linking | Service `notificationService.ts`, layar Pusat Notifikasi (`notifikasi.tsx`), notifikasi instan/terjadwal/harian/batal by ID, serta listener 3 siklus hidup + Deep Linking global di `_layout.tsx` |

<details>
<summary><strong>Detail Modul 1 &amp; 2 — UI/UX Clean Blue &amp; Navigasi Multi-Layar</strong></summary>

- **Struktur Navigasi Expo Router:** Memisahkan grup rute `(auth)` dan `(app)`, dilengkapi **Bottom Tab Bar** 4 tab utama (*Beranda*, *Game*, *Pesanan*, *Akun Saya*) di `src/app/(app)/(tabs)/_layout.tsx` serta **Stack Navigator** di `src/app/(app)/_layout.tsx` untuk layar detail dan transaksi.
- **Beranda Modern & Responsif:** Header biru penuh menyatu dengan *Status Bar*, logo stik SVG gradasi ungu, strip info member (`Halo, [nama] | Area Malang | 09.00-24.00`), *Floating Quick Menu* 2x4, *Real-Time Search Bar*, section *Promo Untukmu*, dan grid katalog responsif (`useWindowDimensions`) dengan filter kategori berbasis `useMemo` (`Semua`, `PS3`, `PS4`, `PS5`, `Nintendo`, `Xbox`).
- **Detail Paket (`src/app/(app)/paket/[id].tsx`):** Header visual dinamis sesuai merek konsol, daftar fasilitas, spesifikasi teknis unik per unit, syarat sewa, dan *Sticky Bottom Action Bar* untuk langsung memesan.
- **Halaman Tentang (`src/app/(app)/tentang.tsx`):** Menampilkan profil layanan TRIO PlayStation, fasilitas ruang gaming, dan keunggulan operasional.

</details>

<details>
<summary><strong>Detail Modul 3 &amp; 4 — REST API, Supabase Auth, Storage &amp; Cloud CRUD</strong></summary>

- **Autentikasi 3-Mode (`src/app/(auth)/login.tsx`):** Layar *Welcome*, *Masuk*, dan *Daftar Akun* dilengkapi ilustrasi SVG abstrak (`AuthHeaderArt` & `AuthBottomWave`), reset password (`resetPasswordForEmail`), validasi input, indikator loading anti *double-submit*, dan penyimpanan metadata (`callsign`, `whatsapp`).
- **Session Persistence & Route Guard:** Token sesi disimpan terenkripsi menggunakan `ExpoSecureStoreAdapter` (`expo-secure-store` di iOS/Android, fallback `localStorage` di Web) pada `src/lib/supabase.ts`. `AuthContext` memulihkan sesi via `getSession()`, menyinkronkan secara *real-time* via `onAuthStateChange()`, dan `_layout.tsx` mengarahkan rute secara otomatis dengan `useSegments()` + `router.replace()`.
- **Cloud Bookings CRUD + RLS (`src/services/bookingService.ts` & `pesanan.tsx`):** Mendukung `INSERT`, `SELECT` terurut terbaru, `UPDATE` status (`aktif` ke `selesai`), dan `DELETE` dengan **Optimistic UI** beserta *rollback* otomatis jika server gagal, pull-to-refresh, dan tab filter status.
- **Foto Profil Permanen (`src/services/avatarService.ts`):** Mengonversi base64 murni JS ke `Uint8Array`, mengunggah ke Supabase Storage bucket `avatars` (`upsert: true`), lalu menyimpan URL publik ber-cache-buster ke `user_metadata.avatar_url` sehingga foto tetap tampil meski logout/login ulang.
- **Katalog Game REST API & Cek Stok Promise (`src/app/(app)/(tabs)/katalog.tsx`):** Mengambil daftar game populer dari API eksternal lengkap dengan pencarian *real-time*, *loading/error state*, serta fitur *Cek Ketersediaan Unit* berbasis `Promise` dengan modal pemilih konsol per ekosistem.

</details>

<details>
<summary><strong>Detail Modul 5 — Native Device Access &amp; Smart Date Range Picker</strong></summary>

- **GPS Lokasi Pengantaran (`expo-location`):** Terintegrasi di `src/components/BookingForm.tsx` untuk meminta izin *foreground location*, mengambil titik koordinat (`latitude`, `longitude`, dan akurasi meter), serta tombol hapus lokasi dengan *error handling* ramah.
- **Pengingat Kalender Perangkat (`expo-calendar/legacy`):** Terpusat di `src/services/calendarService.ts`, dapat dipicu dari Form Booking maupun kartu pesanan aktif di `pesanan.tsx` untuk menambahkan acara batas pengembalian unit langsung ke aplikasi kalender iOS/Android.
- **Galeri Foto Profil (`expo-image-picker`):** Berjalan di `src/app/(app)/(tabs)/akun.tsx` dengan *aspect ratio* `1:1` dan sinkronisasi ke avatar header Beranda.
- **Kamera Verifikasi Jaminan (`expo-camera`):** Layar mandiri `src/app/(app)/kamera.tsx` memakai `CameraView`, `useCameraPermissions`, tombol ganti kamera depan/belakang, potret `takePictureAsync`, dan pratinjau hasil foto.
- **Dokumen Persyaratan (`expo-document-picker`):** Layar mandiri `src/app/(app)/dokumen.tsx` untuk memilih berkas persyaratan sewa dan menampilkan metadata file (`name`, `size`, `mimeType`, `uri`).
- **Date Range Calendar Modal (`src/components/DateRangeCalendarModal.tsx`):** Pemilih rentang tanggal mulai dan kembali berbasis komponen native React Native yang langsung menghitung durasi hari serta total harga (`harga_harian * durasi_hari`).

</details>

<details>
<summary><strong>Detail Modul 6 — Push Notification (FCM V1 &amp; APNs) &amp; Deep Linking</strong></summary>

- **Konfigurasi FCM HTTP v1 & EAS:** Terhubung dengan `google-services.json`, `eas.json`, `expo.android.package` (`com.trioplaystation.app`), dan `expo.extra.eas.projectId`, dengan proteksi `.gitignore` untuk file kunci privat `*-firebase-adminsdk-*.json`.
- **Layanan Terpusat (`src/services/notificationService.ts`):**
  - Top-level `Notifications.setNotificationHandler` agar banner, daftar, suara, dan badge tetap muncul di *foreground*.
  - `registerForPushNotificationsAsync()` menjalankan 4 langkah wajib: validasi `Device.isDevice`, pembuatan Android Notification Channel (`default`, `AndroidImportance.MAX`, `#0194F3`), permintaan izin OS, dan pengambilan `ExponentPushToken`.
  - Mendukung notifikasi lokal instan (`trigger: null`), terjadwal interval detik (`TIME_INTERVAL`), promo harian pukul 10:00 (`DAILY`), pembatalan spesifik *by ID* (`cancelNotificationById`), pembatalan massal (`cancelAllNotifications`), dan mapping `bookingId -> notificationId`.
- **Pusat Notifikasi (`src/app/(app)/notifikasi.tsx`):** Berisi 3 kartu lengkap (Status & Registrasi Token Push + Salin Token via `expo-clipboard`, Uji Notifikasi Lokal/Terjadwal/Batal By ID, dan Log Notifikasi Foreground Terakhir untuk verifikasi payload JSON dari `expo.dev/notifications`).
- **Integrasi Transaksi Otomatis:** Setelah `createBooking()` sukses di `booking.tsx`, otomatis mengirim konfirmasi instan dan menjadwalkan pengingat 15 detik; di `pesanan.tsx`, pengguna dapat memasang/membatalkan pengingat per pesanan dan notifikasi otomatis dibatalkan *by ID* saat pesanan ditandai selesai atau dihapus.
- **Global 3-Lifecycle Listener & Deep Linking (`src/app/_layout.tsx`):** Menangani *Foreground*, *Background Tap*, dan *Cold-Start* lengkap dengan validasi rute (`resolveNotificationScreen`), deduplikasi (`handledNotificationIdRef`), antrean rute tertunda (`pendingNotificationRoute`), serta pembersihan listener `.remove()`.

</details>

---

## 🎮 Vibe Bermain di TRIO PlayStation — Next-Gen Gaming di Genggaman

<p align="center">
  <img src="./assets/kid-playing-gta.svg" alt="Animasi Bermain GTA V di PS5 dengan Stik DualSense - TRIO PlayStation" width="820" />
</p>

> **Sensasi Main *Grand Theft Auto V (Los Santos)* di Layar 4K HDR dengan Stik DualSense — Seru, Nyaman, dan Bebas Ribet!**

Ilustrasi animasi di atas menggambarkan pengalaman nyata yang ingin dihadirkan oleh **TRIO PlayStation** bagi setiap gamer dan mahasiswa:

- **Visual 4K HDR & Konsol Terawat (PS3, PS4, PS5 & Xbox):** Menikmati judul-judul legendaris seperti **GTA V**, **EA Sports FC**, hingga game eksklusif generasi terbaru dengan performa mulus tanpa *lag*, baik main di tempat (*Game Corner*) maupun sewa bawa pulang ke kos/rumah.
- **Stik DualSense Original & Responsif:** Setiap paket dilengkapi stik original bergetar presisi untuk kontrol berkendara dan aksi yang imersif — cukup pilih paket di aplikasi, tentukan tanggal sewa, dan unit siap meluncur.
- **Sewa Tanpa Khawatir Lupa Waktu:** Berkat integrasi **GPS Pengantaran** (`expo-location`), **Pengingat Kalender HP** (`expo-calendar`), serta **Push Notification & Deep Linking** (`FCM V1` & `APNs`), penyewa bisa fokus menuntaskan misi di *Los Santos* sementara aplikasi otomatis mengingatkan jadwal pengembalian unit.

<p align="center">
  <img src="./assets/ps-divider.svg" alt="PlayStation Animated Divider" width="100%" />
</p>

## Alur Logika dan Arsitektur Aplikasi

### Alur 1 — Autentikasi, Session Persistence & Route Guard

```mermaid
flowchart TD
    A["Buka Aplikasi TRIO PlayStation"] --> B["AuthProvider Mount (src/context/AuthContext.tsx)"]
    B --> C["Pulihkan Sesi: supabase.auth.getSession()"]
    C --> D["Baca Token Terenkripsi via ExpoSecureStoreAdapter"]
    D --> E{"isLoading === true?"}
    E -- "Ya" --> F["Tampilkan ActivityIndicator (Tahan Redirect)"]
    E -- "Tidak" --> G{"user !== null?"}
    G -- "Belum Login" --> H["Route Guard: router.replace('/(auth)/login')"]
    H --> I["Layar Auth 3-Mode (Welcome / Masuk / Daftar)"]
    I --> J["Supabase signInWithPassword / signUp"]
    J --> K["Simpan Token di expo-secure-store"]
    K --> L["Listener onAuthStateChange Perbarui user & session"]
    L --> M["Route Guard: router.replace('/(app)/(tabs)')"]
    G -- "Sudah Login" --> N{"Berada di segmen '(auth)'?"}
    N -- "Ya" --> M
    N -- "Tidak" --> O["Akses Penuh Halaman Utama (Tabs & Stack)"]
    O --> P["Logout: supabase.auth.signOut()"]
    P --> Q["Hapus Token dari SecureStore & Kembali ke Login"]
```

**Penjelasan Alur:**
1. Saat aplikasi diluncurkan, `AuthProvider` memanggil `supabase.auth.getSession()` yang terhubung ke `ExpoSecureStoreAdapter` (`expo-secure-store` di perangkat mobile, `localStorage` di Web) sekaligus memasang listener `onAuthStateChange()`.
2. Selama pemulihan sesi berjalan (`isLoading === true`), `RootLayoutNav` di `src/app/_layout.tsx` menampilkan `ActivityIndicator` agar tidak terjadi kilatan perpindahan layar (*flicker*).
3. Jika tidak ada sesi valid, *Route Guard* berbasis `useSegments()` otomatis mengarahkan ke `/(auth)/login`. Setelah login/daftar berhasil, token tersimpan terenkripsi dan pengguna otomatis masuk ke `/(app)/(tabs)`.

---

### Alur 2 — Pemesanan, Native Device Access & Pengingat

```mermaid
flowchart TD
    A["Pilih Konsol dari Katalog (14 Unit)"] --> B["Buka Form Pemesanan (src/app/(app)/booking.tsx)"]
    B --> C["Pilih Rentang Tanggal di DateRangeCalendarModal"]
    C --> D["Hitung Otomatis: totalHarga = hargaHarian x durasiHari"]
    D --> E{"Ambil Titik GPS Pengantaran?"}
    E -- "Ya" --> F["Cek Platform & Izin via Location.requestForegroundPermissionsAsync()"]
    F --> G{"Status === granted?"}
    G -- "Ya" --> H["Ambil Latitude, Longitude & Akurasi GPS"]
    G -- "Tidak / Error" --> I["Tampilkan Pesan Fallback Ramah (Tanpa Crash)"]
    E -- "Lewati" --> J["Submit Form Booking"]
    H --> J
    I --> J
    J --> K["INSERT ke Tabel 'bookings' Supabase (RLS per user_id)"]
    K --> L{"Simpan Supabase Sukses?"}
    L -- "Gagal" --> M["Tampilkan Status Error Asli & Tombol Coba Lagi"]
    L -- "Sukses" --> N["Kirim Notif Instan: sendBookingConfirmationNotification()"]
    N --> O["Jadwalkan Pengingat: scheduleReturnReminderNotification()"]
    O --> P["Simpan Mapping bookingId ke notificationId"]
    P --> Q["Halaman Pesanan Saya (src/app/(app)/(tabs)/pesanan.tsx)"]
    Q --> R["Opsi Tambah Acara ke Kalender HP (expo-calendar/legacy)"]
    Q --> S["Tandai Selesai / Batalkan Pesanan (Optimistic UI)"]
    S --> T["Otomatis Panggil cancelNotificationById(notificationId)"]
```

**Penjelasan Alur:**
1. Pelanggan memilih unit konsol dari katalog (atau langsung di dropdown `BookingForm.tsx`) lalu menentukan tanggal mulai dan tanggal kembali melalui `DateRangeCalendarModal` untuk menghitung durasi dan estimasi harga otomatis.
2. Sebelum submit, pelanggan dapat mengambil koordinat GPS pengantaran (`expo-location`) yang menerapkan pola aman *platform guard*, permintaan izin *runtime*, dan penanganan error tanpa membuat aplikasi crash.
3. Saat `createBooking()` berhasil menyimpan pesanan ke Supabase, aplikasi secara otomatis memicu notifikasi konfirmasi instan serta menjadwalkan pengingat pengembalian dan menyimpan `notificationId`-nya.
4. Di halaman **Pesanan Saya**, pengguna dapat menambahkan pengingat ke kalender bawaan HP (`expo-calendar/legacy`), memasang/membatalkan pengingat notifikasi lokal, atau menyelesaikan/membatalkan pesanan yang otomatis membatalkan jadwal notifikasi spesifiknya *by ID*.

---

### Alur 3 — Arsitektur 3-Way Handshake Remote Push Notification

```mermaid
sequenceDiagram
    autonumber
    participant App as Aplikasi TRIO PlayStation (HP Fisik)
    participant Expo as Expo Push Service (exp.host)
    participant OS as Jalur OS (APNs iOS / FCM HTTP v1 Android)
    participant Tool as Pengirim (expo.dev/notifications / Backend)

    Note over App,OS: Fase 1 — Registrasi Token Push
    App->>App: Cek Device.isDevice, Channel Android & Izin OS
    App->>OS: Minta Native Device Push Token (APNs / FCM)
    OS-->>App: Kembalikan Native Device Token
    App->>Expo: getExpoPushTokenAsync({ projectId }) + Native Token
    Expo-->>App: Kembalikan ExponentPushToken[...]
    App->>Tool: Salin / Kirim ExponentPushToken ke Pengirim

    Note over Tool,App: Fase 2 — Pengiriman Remote Push Notification
    Tool->>Expo: POST Payload (to, title, body, data.screen)
    alt Perangkat Tujuan adalah iOS
        Expo->>OS: Teruskan Push via Apple APNs
    else Perangkat Tujuan adalah Android
        Expo->>OS: Teruskan Push via Firebase FCM HTTP v1 (Service Account EAS)
    end
    OS-->>App: Antarkan Notifikasi ke HP Pengguna
    App->>App: Tampilkan Banner (setNotificationHandler) & Jalankan Deep Linking
```

**Penjelasan Alur:**
1. **Fase Registrasi:** Di perangkat fisik, `registerForPushNotificationsAsync()` memvalidasi perangkat, menyiapkan channel Android `"default"`, meminta izin notifikasi, lalu menukar token native perangkat (APNs untuk iOS atau FCM untuk Android) dengan **`ExponentPushToken[...]`** melalui server Expo memakai `projectId` EAS.
2. **Fase Pengiriman:** Pengirim (seperti `expo.dev/notifications` atau server backend) cukup mengirim satu format payload JSON ke Expo Push Service. Expo otomatis menentukan rute pengiriman ke **APNs** (iOS) atau **FCM HTTP v1** (Android menggunakan kredensial Service Account di EAS) hingga tampil di perangkat pengguna.

---

### Alur 4 — Deep Linking & 3 Siklus Hidup Aplikasi di `_layout.tsx`

```mermaid
flowchart TD
    A["Notifikasi Diterima / Diketuk Pengguna"] --> B{"Kondisi Siklus Hidup Aplikasi?"}

    B -- "1. Foreground (Aktif di Layar)" --> C["addNotificationReceivedListener()"]
    C --> D["Tampilkan Banner via setNotificationHandler & Catat di Log"]

    B -- "2. Background (Di Latar Belakang)" --> E["addNotificationResponseReceivedListener()"]
    E --> G["processNotificationResponse(response)"]

    B -- "3. Cold-Start (Aplikasi Mati Total)" --> F["getLastNotificationResponseAsync() saat Mount"]
    F --> G

    G --> H{"ID Sudah Pernah Diproses? (handledNotificationIdRef)"}
    H -- "Ya (Duplikat)" --> I["Abaikan agar Tidak Navigasi Ganda"]
    H -- "Belum" --> J["Tandai ID & Validasi data.screen di resolveNotificationScreen()"]
    J --> K{"Rute Valid?"}
    K -- "Cocok Daftar Rute / Regex Paket" --> L["targetRoute = data.screen"]
    K -- "Tidak Valid / Kosong" --> M["Fallback Aman: targetRoute = '/(app)/(tabs)'"]
    L --> N{"Auth Siap & User Sudah Login?"}
    M --> N
    N -- "Ya (!isLoading && hasUser && !inAuthGroup)" --> O["Eksekusi Langsung: router.push(targetRoute)"]
    N -- "Belum (Loading / Masih di Login)" --> P["Simpan di State pendingNotificationRoute"]
    P --> Q["Tunggu Route Guard Selesai & User Login"]
    Q --> R["useEffect Jalankan router.push(targetRoute) lalu Reset null"]

    S["Saat Komponen Unmount"] --> T["Cleanup Wajib: receivedSub.remove() & responseSub.remove()"]
```

**Penjelasan Alur:**
1. **Foreground:** Ditangkap oleh `addNotificationReceivedListener` untuk memantau notifikasi masuk saat aplikasi sedang dibuka (termasuk ditampilkan pada Kartu 3 Log Foreground di `notifikasi.tsx`).
2. **Background & Cold-Start:** Ketukan notifikasi dari latar belakang ditangkap `addNotificationResponseReceivedListener`, sedangkan pembukaan aplikasi dari kondisi tertutup total (*killed*) ditangkap `getLastNotificationResponseAsync()`.
3. **Aman terhadap Deduplikasi & Auth:** `handledNotificationIdRef` mencegah navigasi berulang, `resolveNotificationScreen()` memastikan payload `data.screen` selalu valid, dan `pendingNotificationRoute` menunda `router.push()` jika sesi login masih dimuat agar tidak bertabrakan dengan Route Guard.
4. **Anti Memory Leak:** Saat komponen dilepas, fungsi cleanup `useEffect` memanggil `receivedSub.remove()` dan `responseSub.remove()`.

<p align="center">
  <img src="./assets/ps-divider.svg" alt="PlayStation Animated Divider" width="100%" />
</p>

## Struktur Folder Proyek

Berikut peta direktori aktual proyek **TRIO PlayStation**:

```text
RentalPS/
├── app.json                                 # Konfigurasi Expo, plugin native, android.package, googleServicesFile & EAS projectId
├── eas.json                                 # Profil build EAS (development, preview, production)
├── google-services.json                     # Konfigurasi klien Firebase Android (FCM V1)
├── package.json                             # Daftar dependensi Expo SDK 58 & skrip perintah
├── tsconfig.json                            # Konfigurasi TypeScript
├── eslint.config.js                         # Konfigurasi ESLint Expo
├── .gitignore                               # Proteksi file rahasia (.env, *-firebase-adminsdk-*.json, node_modules, .expo)
├── README.md                                # Dokumentasi lengkap proyek
├── assets/
│   ├── expo.icon/                           # Aset ikon adaptif Expo
│   └── images/                              # Logo aplikasi, splash screen, favicon, dan ikon tab
└── src/
    ├── app/
    │   ├── _layout.tsx                      # Root Layout: SafeAreaProvider, AuthProvider, Route Guard & Deep Linking 3 Lifecycle
    │   ├── demo.tsx                         # Halaman demo eksperimen
    │   ├── (auth)/
    │   │   ├── _layout.tsx                  # Stack navigator grup autentikasi
    │   │   └── login.tsx                    # Layar Auth 3-Mode (Welcome, Masuk, Daftar Akun) + Reset Password
    │   └── (app)/
    │       ├── _layout.tsx                  # Stack navigator utama + RentalProvider (termasuk rute notifikasi, booking, kamera, dll.)
    │       ├── (tabs)/
    │       │   ├── _layout.tsx              # Bottom Tab Bar (Beranda, Game, Pesanan, Akun Saya)
    │       │   ├── index.tsx                # Beranda: Header, Quick Menu 2x4, Search Bar, Promo & Katalog
    │       │   ├── katalog.tsx              # Katalog Game REST API + Cek Ketersediaan Unit (Modal Picker & Promise)
    │       │   ├── pesanan.tsx              # Pesanan Saya: Cloud CRUD + Optimistic UI + Kalender HP + Toggle Pengingat Notif
    │       │   └── akun.tsx                 # Akun Saya: Foto Profil Permanen, Menu Layanan & Konfirmasi Logout
    │       ├── booking.tsx                  # Halaman Form Pemesanan + Insert Supabase + Auto Notifikasi Booking
    │       ├── paket/
    │       │   └── [id].tsx                 # Detail Paket Dinamis (Spesifikasi per Unit & Sticky Bottom Action Bar)
    │       ├── notifikasi.tsx               # Pusat Notifikasi (Token Push, Salin Token, Uji Lokal/By ID & Log Foreground)
    │       ├── kamera.tsx                   # Verifikasi Foto Jaminan (expo-camera)
    │       ├── dokumen.tsx                  # Lampiran Dokumen Persyaratan (expo-document-picker)
    │       ├── tentang.tsx                  # Profil & Fasilitas TRIO PlayStation
    │       ├── admin.tsx                    # Dashboard Admin Pengelola Pesanan
    │       └── push-demo.tsx                # Halaman uji cepat push notification
    ├── components/
    │   ├── AuthHeaderArt.tsx                # Ilustrasi SVG header & gelombang gradasi bawah layar Auth
    │   ├── BookingForm.tsx                  # Form Booking 4-kartu + GPS (expo-location) + Kalender HP + DateRangePicker
    │   ├── BookingResult.tsx                # Kartu ringkasan hasil booking
    │   ├── DateRangeCalendarModal.tsx       # Modal kalender rentang tanggal check-in / check-out
    │   ├── MyBookingsSection.tsx            # Komponen seksi daftar pesanan
    │   ├── Loading.tsx                      # Komponen indikator loading seragam
    │   └── ErrorMessage.tsx                 # Komponen pesan error dengan tombol coba lagi
    ├── constants/
    │   ├── rental.ts                        # Data 14 unit konsol (PS3, PS4, PS5, Nintendo, Xbox) & profil layanan
    │   └── theme.ts                         # Konstanta palet tema aplikasi
    ├── context/
    │   ├── AuthContext.tsx                  # State autentikasi global (user, session, role, isLoading, signOut)
    │   ├── RentalContext.tsx                # State paket rental terpilih lintas halaman
    │   └── DemoContex.tsx                   # Context pendukung demo
    ├── features/
    │   └── rental/
    │       └── BerandaRental.tsx            # Grid katalog paket responsif + filter horizontal berbasis useMemo
    ├── lib/
    │   └── supabase.ts                      # Singleton Supabase client + ExpoSecureStoreAdapter
    ├── services/
    │   ├── notificationService.ts           # Service terpusat Modul 6 (handler, token push, lokal/terjadwal, batal by ID)
    │   ├── bookingNotificationService.ts    # Helper penjadwalan & pembatalan notifikasi booking berbasis tanggal
    │   ├── bookingService.ts                # Operasi CRUD Supabase tabel bookings
    │   ├── avatarService.ts                 # Upload & hapus foto profil permanen ke Supabase Storage (bucket avatars)
    │   ├── calendarService.ts               # Integrasi event pengingat ke kalender perangkat (expo-calendar/legacy)
    │   ├── rentalApiService.ts              # Fetch Katalog Game API eksternal & simulasi Promise cek stok
    │   └── rentalAPIEksternal.ts            # Layanan utilitas API eksternal tambahan
    ├── styles/
    │   └── rental.ts                        # Style bersama fitur rental
    ├── types/
    │   ├── rental.ts                        # Interface PaketRental, TipeKonsol (PS3/PS4/PS5/Nintendo/Xbox), dll.
    │   ├── booking.ts                       # Interface Booking Supabase
    │   ├── game.ts                          # Interface PlayStationGame
    │   ├── api.ts                           # Tipe respons API
    │   └── apieksternal.ts                  # Tipe data API eksternal
    └── utils/
        ├── rentalDate.ts                    # Formatter & parser tanggal Bahasa Indonesia
        ├── delay.ts                         # Helper jeda asynchronous
        └── tokenManager.ts                  # Helper manajemen token SecureStore
```

> **Catatan Keamanan `.gitignore`:**
> File `.env` (berisi URL & Anon Key Supabase) serta file kunci privat Firebase Admin SDK (`*-firebase-adminsdk-*.json`) **selalu diabaikan oleh Git** melalui aturan di `.gitignore` sehingga tidak pernah ikut ter-commit atau bocor ke repositori publik.

---

## Tech Stack dan Dependensi

Seluruh versi di bawah mengacu langsung pada `package.json` proyek saat ini:

| Kategori | Library / Teknologi | Versi | Kegunaan di TRIO PlayStation |
| :--- | :--- | :--- | :--- |
| **Core Framework** | `expo` / `react-native` / `react` | `~58.1.1` / `0.88.1` / `19.3.0` | Fondasi aplikasi mobile cross-platform iOS, Android, dan Web |
| **Routing & Navigasi** | `expo-router` | `~58.0.32` | Navigasi berbasis file (Route Groups `(auth)` & `(app)`, Tabs, Stack, Dynamic Route `[id]`) |
| **Bahasa & Kualitas Kode** | `typescript` / `eslint` | `~6.0.3` / `^9.0.0` | Static type-checking ketat (`npx tsc --noEmit`) dan linting standar Expo |
| **Backend & Cloud** | `@supabase/supabase-js` | `^2.119.2` | Autentikasi user, database PostgreSQL (`bookings` + RLS), dan Storage (`avatars`) |
| **Keamanan Sesi** | `expo-secure-store` | `~58.0.3` | Penyimpanan token sesi autentikasi secara terenkripsi di Keychain iOS & Keystore Android |
| **Push Notification** | `expo-notifications`, `expo-device`, `expo-constants`, `expo-clipboard` | `~58.1.12` / `~58.0.5` / `~58.0.16` / `~58.0.4` | Notifikasi lokal/terjadwal, registrasi `ExponentPushToken` (FCM V1 & APNs), salin token, dan Deep Linking |
| **Native Device Access** | `expo-location`, `expo-calendar`, `expo-image-picker`, `expo-camera`, `expo-document-picker` | SDK `~58.0.x` | GPS titik antar, pengingat kalender HP, foto profil galeri, kamera verifikasi jaminan, dan lampiran dokumen |
| **Grafis, Ikon & UX** | `react-native-svg`, `@expo/vector-icons`, `expo-haptics`, `react-native-safe-area-context` | `15.16.0` / `^15.0.2` / `~58.0.8` / `~5.11.1` | Ilustrasi vektor SVG, ikon `Ionicons` & `MaterialCommunityIcons`, umpan balik getar, dan *safe area* layar modern |

<p align="center">
  <img src="./assets/ps-divider.svg" alt="PlayStation Animated Divider" width="100%" />
</p>

## Panduan Instalasi dan Konfigurasi

### 1. Prasyarat
- **Node.js** versi 18 atau lebih baru (disarankan LTS).
- **Akun Supabase** (dengan tabel `bookings` + RLS dan bucket Storage publik `avatars`).
- **Akun Expo / EAS** serta proyek **Firebase** (untuk Push Notification FCM HTTP v1 di Android).
- **Perangkat fisik Android atau iPhone** (wajib untuk menguji GPS, Kamera, Kalender, dan Push Notification).

### 2. Clone Repositori & Pasang Dependensi

```bash
git clone https://github.com/damghnys-dot/PrakMobile.git
cd PrakMobile
npm install
```

### 3. Konfigurasi Variabel Lingkungan (`.env`)

Buat file `.env` di root folder proyek (sejajar dengan `package.json`), lalu isi kredensial proyek Supabase Anda menggunakan format berikut:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key-here
```

*(Jangan pernah meng-commit file `.env` ke GitHub; pastikan tetap tercantum di `.gitignore`.)*

### 4. Konfigurasi Push Notification (FCM HTTP v1 Android & APNs iOS)

1. Unduh file **`google-services.json`** dari Firebase Console (dengan *Android package name* `com.trioplaystation.app`) dan simpan di root folder proyek.
2. Unduh file private key **Firebase Admin SDK** (`*-firebase-adminsdk-*.json`) dari *Firebase Console -> Project Settings -> Service accounts*, lalu letakkan secara lokal di root folder proyek (terlindungi oleh `.gitignore`).
3. Unggah kredensial FCM V1 ke server EAS melalui terminal:
   ```bash
   npx eas-cli credentials
   ```
   Pilih **Android -> production / development -> Google Service Account -> Manage your Google Service Account Key for Push Notifications (FCM V1)**, lalu arahkan ke file `*-firebase-adminsdk-*.json` lokal Anda.
4. Untuk **iOS**, jalur **APNs** otomatis dikelola melalui akun Apple Developer / Expo Push Service saat build perangkat fisik.

### 5. Menjalankan Aplikasi

```bash
# Jalankan Metro bundler sambil membersihkan cache
npx expo start -c

# Verifikasi TypeScript (pastikan 0 error)
npx tsc --noEmit
```

- **Pengujian Notifikasi Lokal & Fitur Umum:** Dapat dijalankan langsung di perangkat fisik melalui Development Build atau Expo Go (iOS/Android).
- **Pengujian Remote Push Notification Android (FCM V1):** Gunakan **Development Build / Preview APK** dari EAS Build (`npx eas-cli build --platform android --profile preview`) karena Expo Go Android SDK 53+ tidak lagi menyertakan remote push FCM.

---

## Panduan Uji Coba Push Notification dan Deep Linking

1. Buka aplikasi **TRIO PlayStation** di perangkat fisik dan masuk ke akun member Anda.
2. Ketuk ikon **lonceng** di pojok kanan atas Beranda (atau buka **Akun Saya -> Pusat Notifikasi**).
3. Tunggu hingga **`ExponentPushToken[...]`** tampil pada Kartu 1, lalu tekan tombol **Salin Token**.
4. Buka **[https://expo.dev/notifications](https://expo.dev/notifications)** di browser laptop, tempel token ke kolom **Recipient**, isi judul & pesan, lalu masukkan salah satu payload JSON di bawah ini pada kolom **Data (JSON)**:

| Tujuan Halaman | Payload `Data (JSON)` Siap Pakai | Hasil yang Diharapkan Saat Diketuk |
| :--- | :--- | :--- |
| **Detail Paket PS5 Pro** | `{"screen": "/(app)/paket/4"}` | Langsung membuka halaman detail spesifikasi & harga **PS5 Pro** |
| **Pesanan Saya** | `{"screen": "/(app)/(tabs)/pesanan"}` | Langsung membuka tab riwayat pesanan aktif & selesai |
| **Katalog Game** | `{"screen": "/(app)/(tabs)/katalog"}` | Langsung membuka tab daftar game & cek ketersediaan unit |
| **Pusat Notifikasi** | `{"screen": "/(app)/notifikasi"}` | Langsung membuka halaman Pusat Notifikasi & Log Foreground |

### Skenario Uji 3 Siklus Hidup

- **1. Foreground (Aplikasi Aktif di Layar):**
  Biarkan halaman **Pusat Notifikasi** tetap terbuka lalu klik **Send a Notification**. Banner notifikasi akan tetap muncul beserta suara (via `setNotificationHandler`), dan isi judul, pesan, serta JSON `data` langsung tampil pada **Kartu 3 (Log Notifikasi Foreground Terakhir)**.
- **2. Background (Aplikasi di Latar Belakang):**
  Tekan tombol *Home* di HP lalu kirim notifikasi dengan `{"screen": "/(app)/paket/4"}`. Ketuk notifikasi di *notification tray* -> aplikasi kembali terbuka dan `addNotificationResponseReceivedListener` langsung menavigasi ke halaman Detail PS5 Pro.
- **3. Cold-Start / Killed (Aplikasi Ditutup Paksa):**
  Tutup paksa aplikasi dari *Recent Apps*, lalu kirim notifikasi dengan `{"screen": "/(app)/(tabs)/pesanan"}`. Ketuk notifikasi -> aplikasi menyala dari nol, `AuthContext` memulihkan sesi dari `expo-secure-store`, lalu `getLastNotificationResponseAsync()` + `pendingNotificationRoute` otomatis mengarahkan ke tab **Pesanan Saya** tanpa bentrok dengan Route Guard.

---

<div align="center">

![TRIO PlayStation Footer](https://capsule-render.vercel.app/api?type=waving&color=0:0A192F,50:0052CC,100:0194F3&height=120&section=footer&text=TRIO%20PlayStation%20%E2%80%A2%20Informatika%20UMM&fontSize=17&fontColor=ffffff&animation=twinkling)

</div>
