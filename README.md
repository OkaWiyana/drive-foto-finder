# Drive Face Finder

[![Live Demo](https://img.shields.io/badge/Demo-Live%20Website-success?style=for-the-badge&logo=vercel)](https://drive-face-finder.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16.4%20(Turbopack)-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![ONNX Runtime Web](https://img.shields.io/badge/AI-ONNX%20Runtime%20Web-306687?style=for-the-badge)](https://onnxruntime.ai/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20Proxy-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)

Aplikasi web ringan tanpa database (*Zero-Database*, *Client-Side AI*) untuk mencari foto dirimu di dalam folder **Google Drive publik** (seperti dokumentasi wisuda, lomba lari, seminar, konser, atau acara kantor) menggunakan pencocokan wajah langsung di peramban pengguna.

Seluruh deteksi dan pencocokan wajah dijalankan **100% di sisi browser (Web Worker + ONNX WebAssembly SIMD)** sehingga foto wajah pengguna tidak pernah dikirim atau disimpan di server mana pun.

**Website Live:** [https://drive-face-finder.vercel.app/](https://drive-face-finder.vercel.app/)

---

## Fitur Utama

- **Pembacaan Folder & Sub-Folder Otomatis**: Tempel link folder Google Drive yang aksesnya disetel *"Siapa saja yang memiliki link"*. Sistem membaca folder utama beserta sub-folder secara bertahap (hingga 100 folder dan 100 halaman / sekitar 100.000 item) lengkap dengan tombol hentikan.
- **Engine Pengenalan Wajah Modern (SCRFD-2.5G + ArcFace 512-d)**:
  - Menggunakan **SCRFD (`scrfd_2.5g_bnkps.onnx`)** untuk mendeteksi wajah kecil, wajah miring, maupun foto ramai.
  - Melakukan **5-point affine alignment (`112x112`)** sebelum ekstraksi fitur menggunakan **ArcFace MobileFaceNet (`w600k_mbf.onnx`)** bervektor 512-dimensi (*Cosine Distance*), ditambah *Horizontal-Flip TTA* pada foto target.
  - Berjalan di **Web Worker** (`OffscreenCanvas` + transfer `ImageBitmap`, dengan fallback otomatis ke *main thread*) agar layar HP dan desktop tetap halus selama pemindaian berlangsung.
- **Mode Kecepatan & Ketelitian Adaptif**:
  - **Cepat & Hemat** (otomatis di perangkat mobile): memindai foto pada `800px` / `640x640` agar hemat kuota dan baterai.
  - **Paling Teliti** (otomatis di desktop): memindai pada `1024px` / `800x800` dengan *rescue pass* `1024x1024` untuk wajah kecil di keramaian.
- **Multi-Angle Face Enrollment**: Ambil selfie lewat kamera (`1280px`) atau unggah hingga 3 sudut wajah (depan dan miring) agar pose samping tetap mudah dikenali.
- **Pengaturan Tingkat Kemiripan Real-Time**:
  - Preset ramah pengguna: **Ketat** (`0.54`), **Seimbang / Rekomendasi** (`0.64`), dan **Lebih Longgar** (`0.72`), serta slider halus (`0.46` - `0.78`) yang langsung memfilter ulang hasil tanpa scan ulang.
- **Arsitektur Gambar Hybrid (Hemat Bandwidth Server)**:
  - Kartu hasil (`800px`) dan modal preview (`1600px`) dimuat langsung dari CDN Google dengan fallback bertingkat.
  - Gambar untuk pemindaian wajah dialihkan melalui **Cloudflare Worker** (`caches.default` 30 hari + pembatasan `Origin`) atau fallback ke `/api/drive/image`.
- **Caching Lokal Cerdas (IndexedDB)**:
  - Menyimpan hasil ekstraksi wajah di browser per mode pencarian (`drive_face_v7_`) lewat `idb-keyval`, dilengkapi fitur hapus data tersimpan.
- **Progress Real-Time, Estimasi Waktu & Preview Bounding Box**:
  - Menampilkan kecepatan pemindaian, estimasi sisa waktu, pratinjau resolusi tinggi lengkap dengan penanda wajah, tautan *Buka di Drive*, dan tombol unduh foto asli.
- **Mode Gelap (Default) & Mode Terang**:
  - Tampilan bawaan memakai tema gelap netral yang nyaman di mata dengan tombol toggle **Terang / Gelap** di header (`localStorage`) dan panduan sistem visual terdokumentasi di [DESIGN.md](./DESIGN.md).
- **Dukungan Bahasa Indonesia & Inggris (ID / EN)**:
  - Mendeteksi bahasa browser pengguna secara otomatis saat pertama dibuka (ID untuk bahasa Indonesia, EN untuk bahasa lainnya) dengan tombol switch **ID / EN** di header (`localStorage`).
- **Mode Pemeliharaan & Dukungan Opsional**: Mendukung `MAINTENANCE_MODE` terpusat lewat `src/proxy.ts` (`/maintenance`) serta tautan masukan dan Saweria opsional melalui environment variables.

---

## Batasan & Ketentuan Folder

- **Akses Folder:** Wajib menggunakan link **folder** dengan izin *"Siapa saja yang memiliki link"* (*Anyone with the link*, Pelihat). Folder berstatus *Dibatasi* (privat), link satu file tunggal, dan *shortcut* Drive tidak dapat dipindai.
- **Format & Ukuran Gambar:** Mendukung file `JPG`, `JPEG`, `PNG`, `WEBP`, `HEIC`, dan `AVIF` dengan batas ukuran maksimal `15 MB` per foto saat diproses proxy (video dan dokumen lain otomatis dilewati; file asli tetap dapat diunduh langsung dari Drive).

---

## Tech Stack & Arsitektur

| Komponen | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Framework** | [Next.js 16](https://nextjs.org/) (Turbopack, App Router) + TypeScript | Web app, API route, & metadata SEO |
| **Styling & UI** | [Tailwind CSS v4](https://tailwindcss.com/) + [Lucide React](https://lucide.dev/) | Dark/Light mode & desain sesuai `DESIGN.md` |
| **AI Runtime** | [`onnxruntime-web`](https://onnxruntime.ai/) (WASM SIMD + Web Worker) | Inferensi di thread latar belakang (`OffscreenCanvas`) |
| **Model AI** | `scrfd_2.5g_bnkps.onnx` & `w600k_mbf.onnx` | Disajikan dari `/public/models` dengan cache `immutable` |
| **Local Cache** | [`idb-keyval`](https://github.com/jakearchibald/idb-keyval) | Cache vektor wajah per `fileId` dan mode scan |
| **Image Proxy** | [Cloudflare Workers](https://workers.cloudflare.com/) (opsional) / Next.js Route Handler | CORS image proxy dengan Edge Cache 30 hari |
| **External API** | Google Drive API v3 | Membaca daftar file & sub-folder publik per halaman |
| **Deployment** | [Vercel](https://vercel.com/) + [Cloudflare Workers](https://workers.cloudflare.com/) | Web app, Analytics, Speed Insights & Edge proxy |

### Struktur Direktori

```text
cloudflare-worker/
├── src/
│   └── index.js                     # Cloudflare Worker CORS image proxy + Edge Cache
└── wrangler.toml                    # Konfigurasi Wrangler & ALLOWED_ORIGINS

public/
├── models/
│   ├── scrfd_2.5g_bnkps.onnx        # Detektor wajah + 5 landmark keypoints
│   └── w600k_mbf.onnx               # Ekstraktor fitur wajah ArcFace 512-d
└── wasm/
    ├── ort-wasm-simd-threaded.mjs   # Loader WASM ONNX Runtime Web
    └── ort-wasm-simd-threaded.wasm  # Runtime WebAssembly SIMD

scripts/
└── copy-wasm.mjs                    # Menyalin aset WASM saat postinstall

src/
├── proxy.ts                         # Request proxy untuk MAINTENANCE_MODE
├── workers/
│   └── faceWorker.ts                # Dedicated Web Worker untuk inferensi ONNX
├── app/
│   ├── api/drive/
│   │   ├── files/route.ts           # Fetch metadata Google Drive per halaman
│   │   └── image/route.ts           # Fallback CORS image proxy Next.js
│   ├── maintenance/page.tsx         # Halaman mode pemeliharaan (HTTP 503)
│   ├── globals.css                  # Konfigurasi Tailwind v4 & token warna tema
│   ├── layout.tsx                   # Root layout, theme boot script, Analytics & SEO
│   ├── page.tsx                     # Halaman utama & pagination BFS
│   ├── robots.ts                    # Dynamic robots.txt
│   └── sitemap.ts                   # Dynamic sitemap.xml
├── components/
│   ├── BrandLogo.tsx                # Logo geometris adaptif Dark / Light Mode
│   ├── CameraCapture.tsx            # Kamera selfie & upload foto wajah multi-sudut
│   ├── DriveInput.tsx               # Input link folder, status muat & lapor kendala
│   ├── FaqAndGuideSection.tsx       # Panduan, privasi, FAQ & JSON-LD schema
│   ├── Footer.tsx                   # Footer, kredit pengembang & tautan masukan
│   ├── Header.tsx                   # Navbar, status sistem, LanguageToggle & ThemeToggle
│   ├── LanguageToggle.tsx           # Tombol switch bahasa Indonesia / English
│   ├── MaintenanceRetryButton.tsx   # Tombol muat ulang pada halaman pemeliharaan
│   ├── MaintenanceView.tsx          # Konten halaman pemeliharaan bilingual
│   ├── PhotoCard.tsx                # Kartu foto hasil (direct CDN + fallback)
│   ├── PhotoPreviewModal.tsx        # Modal preview, penanda wajah & unduh foto asli
│   ├── ScanControlPanel.tsx         # Checklist persiapan, pengaturan & tombol cari
│   ├── ScanningProgress.tsx         # Progress bar, kecepatan & estimasi sisa waktu
│   └── ThemeToggle.tsx              # Tombol switch Dark / Light Mode
├── hooks/
│   ├── useFaceApi.ts                # Hook kesiapan & abstraksi mesin pengenalan wajah
│   └── usePhotoScanner.ts           # Prefetch paralel, abort fetch & pencocokan wajah
└── lib/
    ├── cache.ts                     # IndexedDB cache helper per mode pencarian
    ├── drive.ts                     # Drive ID parser, image URL helper & skor kecocokan
    ├── faceCore.ts                  # Logika SCRFD, affine alignment, ArcFace & cosine distance
    ├── faceEngine.ts                # Orkestrator Web Worker & fallback main thread
    ├── i18n.tsx                     # Dictionary bilingual ID/EN & deteksi bahasa browser
    └── links.ts                     # Pembaca URL masukan & dukungan dari env
```

---

## Alur Penggunaan

1. **Buka Aplikasi**: Kunjungi [https://drive-face-finder.vercel.app/](https://drive-face-finder.vercel.app/).
2. **Masukkan Link Google Drive**: Tempel link folder Google Drive yang aksesnya disetel *"Siapa saja yang memiliki link"*, lalu klik **Ambil Daftar Foto**.
3. **Tambahkan Foto Wajahmu**: Ambil selfie langsung lewat kamera atau unggah foto wajah dari galeri. Tambahkan lebih dari satu sudut untuk hasil lebih akurat.
4. **Mulai Cari Foto**: Klik tombol **Mulai Cari Foto**. Pencocokan berjalan langsung di perangkatmu.
5. **Lihat & Unduh**: Klik foto hasil untuk melihat pratinjau beserta penanda wajah, membuka di Google Drive, atau mengunduh versi aslinya.

---

## Panduan Menjalankan di Lokal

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
Script `postinstall` otomatis menyalin aset WASM `onnxruntime-web` ke `public/wasm/`.
```bash
npm install
```

### 4. Konfigurasi Environment Variables
Salin file `env.example` menjadi `.env.local`:
```bash
cp env.example .env.local
```

Sesuaikan variabel berikut pada `.env.local`:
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

Buka [http://localhost:3000](http://localhost:3000) di browser.

---

## Deploy Image Proxy ke Cloudflare Worker (Opsional)

Untuk memindahkan beban transfer gambar saat pemindaian keluar dari Vercel Serverless Function:

1. Pastikan sudah memiliki akun Cloudflare.
2. Sesuaikan `ALLOWED_ORIGINS` di `cloudflare-worker/wrangler.toml` jika menggunakan domain sendiri.
3. Login dan deploy Worker dari folder `cloudflare-worker`:
```bash
cd cloudflare-worker
npx wrangler login
npx wrangler deploy
```
4. Salin URL Worker yang dihasilkan ke variabel `NEXT_PUBLIC_IMAGE_PROXY_URL` di **Vercel -> Settings -> Environment Variables**, lalu lakukan **Redeploy**.

---

## Build untuk Produksi

```bash
npm run build
npm run start
```

---

## Pembuat (Author)

Dibuat dan dikembangkan oleh:
- **Oka Wiyana** - [@OkaWiyana](https://github.com/OkaWiyana)

---

## Lisensi & Privasi

- **Privasi:** Aplikasi ini berjalan tanpa database (*Zero-Database*). Tidak ada foto wajah atau hasil pencarian yang dikirim maupun disimpan ke server aplikasi; vektor sementara hanya disimpan di cache lokal browser pengguna dan dapat dihapus kapan saja.
- **Catatan Lisensi Model AI:** Bobot pretrained `scrfd_2.5g_bnkps.onnx` dan `w600k_mbf.onnx` mengikuti ketentuan lisensi ekosistem InsightFace (penggunaan riset/non-komersial). Jika proyek dipindahkan ke layanan komersial penuh, arsitektur di `src/lib/faceCore.ts` dapat diganti dengan model berlisensi komersial permisif.
