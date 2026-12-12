# 📸 Drive Face Finder

[![Live Demo](https://img.shields.io/badge/Demo-Live%20Website-success?style=for-the-badge&logo=vercel)](https://drive-face-finder.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16.4%20(Turbopack)-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20Proxy-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![face-api](https://img.shields.io/badge/AI-Face--API.js-orange?style=for-the-badge)](https://github.com/vladmandic/face-api)

Aplikasi web ultra-ringan tanpa database (*Zero-Database*, *Client-Side AI*) untuk mencari foto diri Anda di dalam folder **Google Drive publik** (seperti dokumentasi wisuda, acara lari/marathon, seminar, konser, atau gathering) secara otomatis menggunakan teknologi **Pengenalan Wajah (Face Recognition AI)**.

Seluruh pemrosesan AI dijalankan **100% di sisi browser pengguna (Client-Side)** menggunakan WebGL/WebAssembly demi menjaga privasi dan keamanan foto pengguna.

🔗 **Website Live:** [https://drive-face-finder.vercel.app/](https://drive-face-finder.vercel.app/)

---

## ✨ Fitur Unggulan

- 🔗 **Pagination Bertahap & Sub-Folder Otomatis**: Cukup tempel tautan folder Google Drive yang disetel *"Siapa saja yang memiliki link"*. Sistem membaca folder utama dan sub-folder secara bertahap (hingga 100 folder dan 100 halaman / sekitar 100.000 item per pemindaian) dengan progres langsung dan tombol hentikan kapan saja.
- 🖼️ **Arsitektur Gambar Hybrid (Hemat Bandwidth Server)**:
  - Preview kartu foto (`800px`) dan modal detail (`1600px`) dimuat langsung dari CDN Google dengan fallback bertingkat.
  - Pengambilan gambar untuk deteksi wajah (`640px`) dialihkan ke **Cloudflare Worker** (`caches.default` 30 hari + pembatasan `Origin`) atau fallback ke `/api/drive/image`, sehingga kuota Origin Transfer Vercel tetap sangat ringan.
- 🤳 **Multi-Angle Face Enrollment**: Ambil atau unggah beberapa foto wajah sekaligus dari berbagai sudut (depan, miring, tersenyum) untuk memaksimalkan akurasi pengenalan.
- 🎚️ **Pengaturan Toleransi Kemiripan Real-Time**:
  - Slider threshold (`0.36` - `0.50`) untuk menyesuaikan sensitivitas kemiripan.
  - Preset cepat: **Sangat Ketat (0.38)**, **Standar Akurat (0.42)**, dan **Fleksibel (0.46)**.
  - Galeri langsung memperbarui hasil foto yang cocok secara instan saat slider digeser tanpa perlu memindai ulang.
- 🔒 **100% Menjaga Privasi (Client-Side AI)**:
  - Ekstraksi vektor wajah (128-float descriptors) dan perbandingan Euclidean distance diproses lokal di peramban pengguna via `@vladmandic/face-api` (SSD MobileNet v1 + TinyFaceDetector booster + 68-Point Landmark + Face Recognition).
  - Foto selfie maupun data biometrik Anda tidak pernah dikirim, disimpan, atau diunggah ke server mana pun.
- ⚡ **Caching Cerdas (IndexedDB)**:
  - Cache vektor wajah disimpan lokal di browser (`idb-keyval`). Pemindaian berulang pada folder yang sama akan berjalan jauh lebih cepat.
  - Tersedia opsi *Bersihkan Cache* sewaktu-waktu.
- 📊 **Streaming Progress Bar Real-Time**: Status pemindaian, jumlah foto terproses, dan foto yang cocok muncul satu per satu secara langsung.
- 🖼️ **Modal Preview & Direct Download**: Pratinjau foto resolusi tinggi lengkap dengan bounding box wajah, tautan *Buka di Drive*, dan tombol unduh foto asli langsung dari Google Drive.
- 🛠️ **Mode Pemeliharaan & Dukungan Opsional**: Mendukung `MAINTENANCE_MODE` terpusat lewat `src/proxy.ts` (halaman `/maintenance`) serta tautan masukan/dukungan opsional yang diatur melalui environment variables.
- 📱 **Desain Responsif & SEO-Friendly**: Dilengkapi metadata OpenGraph, Schema JSON-LD (`WebApplication` & `FAQPage`), `sitemap.xml`, `robots.txt`, serta Vercel Analytics dan Speed Insights.

---

## 📌 Batasan & Ketentuan Folder

- **Akses Folder:** Wajib menggunakan link **folder** dengan izin *"Siapa saja yang memiliki link"* (*Anyone with the link*, Pelihat). Folder berstatus *Dibatasi* (privat), link satu file tunggal, dan *shortcut* Drive tidak dapat dipindai.
- **Format & Ukuran Gambar:** Mendukung file gambar `JPG`, `JPEG`, `PNG`, `WEBP`, `HEIC`, dan `AVIF` dengan batas ukuran maksimal `15 MB` per foto saat diproses proxy (video dan dokumen lain otomatis dilewati; file asli tetap dapat diunduh langsung dari Drive).

---

## 🛠️ Tech Stack & Arsitektur

| Komponen | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Framework** | [Next.js 16](https://nextjs.org/) (Turbopack, App Router) + TypeScript | Web app & metadata API |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) + [Lucide React](https://lucide.dev/) | Desain antarmuka responsif |
| **AI Engine** | [`@vladmandic/face-api`](https://github.com/vladmandic/face-api) | Deteksi & ekstraksi vektor 128-float via WebGL/WASM |
| **Model AI** | SSD MobileNet v1, TinyFaceDetector, 68-Point Landmark, Face Recognition | Model dimuat dari `/public/models` |
| **Local Cache** | [`idb-keyval`](https://github.com/jakearchibald/idb-keyval) | IndexedDB wrapper untuk cache vektor per `fileId` |
| **Image Proxy** | [Cloudflare Workers](https://workers.cloudflare.com/) (opsional) / Next.js Route Handler | CORS image proxy dengan Edge Cache 30 hari |
| **External API** | Google Drive API v3 | Membaca daftar file & sub-folder publik per halaman |
| **Deployment** | [Vercel](https://vercel.com/) + [Cloudflare Workers](https://workers.cloudflare.com/) | Web app, Analytics, Speed Insights & Edge proxy |

### 📂 Struktur Direktori

```text
cloudflare-worker/
├── src/
│   └── index.js                     # Cloudflare Worker CORS image proxy + Edge Cache
└── wrangler.toml                    # Konfigurasi Wrangler & ALLOWED_ORIGINS

src/
├── proxy.ts                         # Request proxy untuk MAINTENANCE_MODE
├── app/
│   ├── api/
│   │   └── drive/
│   │       ├── files/route.ts       # Endpoint fetch metadata Google Drive per halaman
│   │       └── image/route.ts       # Fallback image proxy Next.js (CORS + CDN cache)
│   ├── maintenance/
│   │   └── page.tsx                 # Halaman mode pemeliharaan (HTTP 503)
│   ├── layout.tsx                   # Root layout, SEO metadata, Analytics & SpeedInsights
│   ├── page.tsx                     # Main view orchestrator & pagination BFS
│   ├── robots.ts                    # Dynamic robots.txt
│   └── sitemap.ts                   # Dynamic sitemap.xml
├── components/
│   ├── CameraCapture.tsx            # Komponen selfie webcam / upload foto wajah
│   ├── DriveInput.tsx               # Input link folder, progres muat & lapor kendala
│   ├── FaqAndGuideSection.tsx       # Panduan, Privasi, FAQ & JSON-LD schema
│   ├── Footer.tsx                   # Footer, kredit pengembang & tautan masukan/dukungan
│   ├── Header.tsx                   # Navbar & status kesiapan AI model
│   ├── MaintenanceRetryButton.tsx   # Tombol muat ulang pada halaman pemeliharaan
│   ├── PhotoCard.tsx                # Kartu tampilan hasil foto (direct CDN + fallback)
│   ├── PhotoPreviewModal.tsx        # Modal zoom, bounding box & unduh foto asli
│   ├── ScanControlPanel.tsx         # Checklist status, slider toleransi & tombol scan
│   └── ScanningProgress.tsx         # Progress bar pemindaian real-time
├── hooks/
│   ├── useFaceApi.ts                # Inisialisasi & abstraksi Face-API.js
│   └── usePhotoScanner.ts           # Concurrency pool & logika pemindaian foto
└── lib/
    ├── cache.ts                     # IndexedDB cache helper
    ├── drive.ts                     # Drive ID parser, image URL helper & skor confidence
    └── links.ts                     # Pembaca URL masukan & dukungan dari env
```

---

## 🚀 Alur Penggunaan (User Flow)

1. **Buka Aplikasi**: Kunjungi [https://drive-face-finder.vercel.app/](https://drive-face-finder.vercel.app/).
2. **Masukkan Link Google Drive**: Tempel link folder Google Drive yang aksesnya disetel *"Siapa saja yang memiliki link"*, lalu klik **Ambil Daftar Foto**.
3. **Pilih/Ambil Wajah Anda**: Ambil selfie langsung lewat kamera atau unggah foto wajah dari galeri. Tambahkan lebih dari satu foto (berbeda sudut) untuk akurasi lebih baik.
4. **Mulai Pemindaian**: Tekan tombol **Mulai Pindai Foto**. AI akan mencocokkan vektor wajah secara lokal di browser.
5. **Temukan & Unduh**: Foto yang cocok langsung muncul di galeri. Klik foto untuk melihat pratinjau beserta kotak wajah, membuka di Google Drive, atau mengunduh versi aslinya.

---

## 💻 Panduan Menjalankan di Lokal (Local Development)

### 1. Prasyarat
- [Node.js](https://nodejs.org/) (versi 18.x atau lebih baru)
- npm / pnpm / yarn
- Google Drive API Key (dapat diperoleh gratis melalui [Google Cloud Console](https://console.cloud.google.com/))

### 2. Clone Repository
```bash
git clone https://github.com/OkaWiyana/drive-foto-finder.git
cd drive-foto-finder
```

### 3. Install Dependensi
```bash
npm install
```

### 4. Konfigurasi Environment Variables
Salin file `env.example` menjadi `.env.local`:
```bash
cp env.example .env.local
```

Buka file `.env.local` dan sesuaikan variabel yang dibutuhkan:
```env
# Wajib: API Key Google Drive v3 untuk membaca daftar file folder publik
GOOGLE_DRIVE_API_KEY=AIzaSy...your_actual_api_key_here

# Opsional: Token verifikasi Google Search Console
NEXT_PUBLIC_GOOGLE_VERIFICATION=

# Opsional: Setel true untuk mengaktifkan halaman pemeliharaan (/maintenance)
MAINTENANCE_MODE=false

# Opsional (Direkomendasikan di produksi): URL Cloudflare Worker image proxy
# Jika kosong, pemindaian otomatis memakai fallback /api/drive/image
NEXT_PUBLIC_IMAGE_PROXY_URL=

# Opsional: Tautan halaman donasi & form masukan (disembunyikan otomatis jika kosong)
NEXT_PUBLIC_SAWERIA_URL=
NEXT_PUBLIC_FEEDBACK_FORM_URL=
```

### 5. Jalankan Development Server
```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) pada peramban Anda.

---

## ☁️ Deploy Image Proxy ke Cloudflare Worker (Opsional)

Untuk memindahkan beban transfer gambar saat pemindaian keluar dari Vercel Serverless Function:

1. Pastikan sudah memiliki akun Cloudflare (Free Tier mendukung hingga 100.000 request/hari).
2. Sesuaikan `ALLOWED_ORIGINS` di `cloudflare-worker/wrangler.toml` jika menggunakan domain sendiri.
3. Login dan deploy Worker dari folder `cloudflare-worker`:
```bash
cd cloudflare-worker
npx wrangler login
npx wrangler deploy
```
4. Salin URL Worker yang dihasilkan (misalnya `https://drive-face-finder-image-proxy.<subdomain>.workers.dev`) ke variabel `NEXT_PUBLIC_IMAGE_PROXY_URL` di **Vercel → Settings → Environment Variables**, lalu lakukan **Redeploy**.

---

## 📦 Build untuk Produksi

```bash
npm run build
npm run start
```

---

## 👤 Pembuat (Author)

Dibuat dan dikembangkan oleh:
- **Oka Wiyana** - [@OkaWiyana](https://github.com/OkaWiyana)

---

## 📄 Lisensi & Privasi

Aplikasi ini bersifat *Zero-Database*. Tidak ada data identitas wajah, foto personal, atau rekaman kamera yang disimpan di server mana pun. Seluruh operasi biometrik berjalan pada memori sementara dan cache lokal (IndexedDB) peramban Anda.
