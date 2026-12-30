# Drive Face Finder

Aplikasi web gratis untuk menemukan foto dirimu sendiri di dalam folder Google Drive publik, tanpa harus membuka ribuan foto acara satu per satu.

**Website:** [https://drive-face-finder.vercel.app/](https://drive-face-finder.vercel.app/)

---

## Untuk Apa Aplikasi Ini?

Saat panitia atau fotografer membagikan satu link folder Google Drive berisi ratusan hingga ribuan foto dokumentasi, mencari foto yang memuat wajah kita sendiri biasanya memakan waktu lama. Drive Face Finder membantu menyaring foto-foto tersebut secara otomatis.

- **Cocok untuk album acara besar:** Wisuda, lomba lari atau maraton, konser, seminar, pernikahan, dan acara kantor.
- **Membaca folder beserta subfolder:** Tempel link folder utama dan seluruh subfolder di dalamnya ikut terbaca otomatis (hingga 100 folder per pencarian).
- **Mengenali beberapa sudut wajah:** Bisa ambil foto dari kamera langsung atau unggah dari galeri (hingga 3 foto dari depan dan agak miring).
- **Pengaturan pencarian fleksibel:** Tersedia mode **Cepat & Hemat** (ringan untuk HP), mode **Paling Teliti** (untuk foto jarak jauh atau keramaian), serta pengaturan tingkat kemiripan secara langsung.
- **Nyaman digunakan siapa saja:** Tersedia **Mode Gelap** (bawaan) dan **Mode Terang**, serta pilihan bahasa **Indonesia & English** (`ID` / `EN`) yang otomatis menyesuaikan bahasa perangkat pengguna.

---

## Privasi & Keamanan Foto

Seluruh proses pendeteksian dan pencocokan wajah berjalan langsung di browser pada perangkatmu sendiri.

- Foto selfie tidak pernah dikirim atau disimpan ke server mana pun.
- Tidak perlu akun atau login untuk memakai aplikasi ini.
- Data sementara hanya disimpan lokal di browser untuk mempercepat pencarian ulang di folder yang sama, dan dapat dihapus kapan saja melalui tombol **Hapus Data Tersimpan**.

---

## Cara Pakai

1. **Buka aplikasi** di [https://drive-face-finder.vercel.app/](https://drive-face-finder.vercel.app/).
2. **Tempel link folder Google Drive** pada Langkah 1 (pastikan akses folder disetel *"Siapa saja yang memiliki link"*), lalu klik **Ambil Daftar Foto**.
3. **Tambahkan foto wajahmu** di Langkah 2 lewat kamera atau galeri, lalu klik **Mulai Cari Foto**. Klik foto hasil yang muncul untuk melihat penanda wajah atau mengunduh versi aslinya.

**Catatan Folder & Format:**
- Hanya mendukung link **folder** publik (*"Siapa saja yang memiliki link"*). Link satu file tunggal atau folder privat tidak dapat dibaca.
- Mendukung format gambar `JPG`, `JPEG`, `PNG`, `WEBP`, `HEIC`, dan `AVIF` (maksimal `15 MB` per foto); file video atau dokumen dilewati otomatis.

---

## Panduan Pengembangan (Developer)

Bagian ini ditujukan bagi yang ingin menjalankan aplikasi di lokal, memodifikasi antarmuka, atau mengembangkannya lebih lanjut.

### Ringkasan Sistem
- **Web App:** Next.js App Router (TypeScript) & Tailwind CSS v4. Panduan sistem visual dan warna tercatat di [DESIGN.md](./DESIGN.md).
- **Mesin Pencocokan Wajah:** ONNX Runtime Web berjalan di Web Worker (`src/workers/faceWorker.ts`) dengan fallback ke main thread, menggunakan model `scrfd_2.5g_bnkps.onnx` dan `w600k_mbf.onnx` di `public/models/`.
- **Image Proxy (Opsional):** Menggunakan Cloudflare Worker di `cloudflare-worker/` agar pembacaan gambar saat pemindaian tidak membebani server Next.js, dengan fallback ke `src/app/api/drive/image/route.ts`.

### Menjalankan di Lokal

1. Pastikan **Node.js 18+** dan **Google Drive API Key** (dari Google Cloud Console) sudah siap.
2. Clone repositori dan install dependensi (script `postinstall` otomatis menyalin file WASM ke `public/wasm/`):
   ```bash
   git clone https://github.com/OkaWiyana/drive-foto-finder.git
   cd drive-foto-finder
   npm install
   ```
3. Salin konfigurasi contoh lalu isi `GOOGLE_DRIVE_API_KEY`:
   ```bash
   cp env.example .env.local
   ```
   ```env
   GOOGLE_DRIVE_API_KEY=your_api_key
   NEXT_PUBLIC_GOOGLE_VERIFICATION=
   MAINTENANCE_MODE=false
   NEXT_PUBLIC_IMAGE_PROXY_URL=
   NEXT_PUBLIC_SAWERIA_URL=
   NEXT_PUBLIC_FEEDBACK_FORM_URL=
   ```
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser.

### Build Produksi & Deploy Image Proxy

- Cek TypeScript & build produksi:
  ```bash
  npx tsc --noEmit
  npm run build
  ```
- Jika memakai proxy gambar Cloudflare Worker untuk domain produksi baru, tambahkan domain ke `ALLOWED_ORIGINS` di `cloudflare-worker/wrangler.toml`, lalu deploy:
  ```bash
  cd cloudflare-worker
  npx wrangler login
  npx wrangler deploy
  ```
  Setelah itu masukkan URL Worker ke variabel `NEXT_PUBLIC_IMAGE_PROXY_URL` di pengaturan environment Vercel dan lakukan redeploy.

---

## Pembuat & Catatan Lisensi

- Dibuat oleh **Oka Wiyana** ([GitHub @OkaWiyana](https://github.com/OkaWiyana)).
- Bobot model wajah pretrained (`scrfd_2.5g_bnkps.onnx` dan `w600k_mbf.onnx`) mengikuti ketentuan lisensi ekosistem InsightFace (penggunaan riset atau non-komersial). Arsitektur inferensi di `src/lib/faceCore.ts` dapat diganti dengan model lain jika proyek digunakan secara komersial penuh.
