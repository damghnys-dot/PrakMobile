# TRIO PlayStation — Multi-Console Rental Hub

> **From Classic Legends to Next-Gen Power — Sewa Konsol Impianmu dalam Satu Genggaman.**

Selamat datang di repositori resmi **TRIO PlayStation**!  
Berawal dari layanan rental PlayStation, aplikasi ini kini berevolusi menjadi **platform penyewaan konsol game lintas generasi dan lintas ekosistem**—mulai dari **PlayStation (PS3, PS4, PS5)**, **Nintendo (Switch hingga Switch 2)**, sampai **Xbox (Series S/X & ROG Xbox Ally)**.

Proyek ini dikembangkan untuk mata kuliah **Praktikum Pemrograman Mobile** secara kolaboratif oleh:

- **King Althof** (`@thvvsn`)
- **tuan muda bagti** (`@Bagti330`)
- **Ayam Adam** (`@damghnys`)

---

## Tentang Aplikasi

Dibangun menggunakan **React Native (Expo)**, **TypeScript**, dan **Supabase**, aplikasi **TRIO PlayStation** dirancang untuk memberikan pengalaman sewa konsol yang cepat, transparan, dan modern bagi para gamer di area Malang dan sekitarnya. Pelanggan tidak lagi terikat paket kaku—cukup pilih konsol favorit, tentukan sendiri rentang tanggal sewa di kalender, dan pantau status pesanan secara *real-time*.

---

## Katalog Konsol Tersedia (14 Unit)

| Ekosistem | Pilihan Unit |
| :--- | :--- |
| **PlayStation** | PS3 Slim, PS3 Super Slim, PS4 Slim, PS4 Pro, PS5 Slim, PS5 Pro |
| **Nintendo** | Nintendo Switch Lite, Switch Gen 2, Switch OLED, Nintendo Switch 2 |
| **Xbox** | Xbox Series S, Xbox Series X, ROG Xbox Ally, ROG Xbox Ally X |

---

## Fitur Utama

- **Katalog Lintas Konsol & Pencarian Real-Time**  
  Jelajahi 14 unit konsol lengkap dengan filter kategori cepat (*Semua, PS3, PS4, PS5, Nintendo, Xbox*), pencarian instan, serta halaman detail spesifikasi tiap unit.
- **Booking Harian Fleksibel & Smart Calendar**  
  Pilih tanggal mulai dan tanggal kembali secara bebas melalui kalender interaktif dengan kalkulasi durasi dan total biaya otomatis.
- **Autentikasi Modern & Penyimpanan Token Terenkripsi**  
  Dilengkapi layar *Welcome, Masuk, dan Daftar Akun* berbasis **Supabase Auth**, perlindungan rute (*Route Guard*), serta penyimpanan sesi aman menggunakan `expo-secure-store`.
- **Manajemen Pesanan Cloud (Supabase + RLS)**  
  Riwayat booking tersimpan di database PostgreSQL dengan keamanan *Row Level Security (RLS)* per akun dan pembaruan status cepat (*Optimistic UI*).
- **Profil Member Permanen**  
  Unggah dan simpan foto profil langsung ke **Supabase Storage** sehingga tetap tersinkronisasi meskipun pengguna keluar (*logout*) atau berganti perangkat.
- **Integrasi Fitur Perangkat (Expo Device Access)**  
  Mendukung deteksi titik antar-jemput via GPS (`expo-location`), pengingat batas kembali otomatis ke kalender HP (`expo-calendar`), verifikasi foto KTP/jaminan (`expo-camera`), unggah berkas persyaratan (`expo-document-picker`), dan pemilihan foto galeri (`expo-image-picker`).
- **Katalog Game Populer**  
  Menampilkan daftar judul game populer yang siap dimainkan melalui integrasi REST API.

---

## Teknologi yang Digunakan

- **Framework:** React Native & Expo (`expo-router`)
- **Bahasa:** TypeScript
- **Backend & Cloud:** Supabase (Auth, PostgreSQL Database + RLS, Storage)
- **Grafis & Ikon:** `react-native-svg`, `@expo/vector-icons` (`Ionicons` & `MaterialCommunityIcons`)
- **Keamanan & Perangkat:** `expo-secure-store`, `expo-location`, `expo-calendar`, `expo-image-picker`, `expo-camera`, `expo-document-picker`
