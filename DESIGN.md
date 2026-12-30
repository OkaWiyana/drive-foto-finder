# DESIGN.md: Google Drive Face Finder

Dokumen ini menjadi sumber kebenaran (*single source of truth*) arah visual, warna, tipografi, ikonografi, dan tata letak **Google Drive Face Finder** agar antarmuka terasa tenang, nyaman di mata, bebas rona coklat/neon/ungu, dan terhindar dari pola AI generik (*AI slop*).

## 1. Design Read & Dials

> Reading this as: Utilitas web pencarian foto untuk peserta acara (wisuda, lomba lari, konser, gathering) dengan estetika galeri foto gelap yang netral dan tenang (*Matte Neutral Studio*), `Dial: ENERGY 1 / RHYTHM 2 / MOTION 1`.

- **ENERGY 1 (Calm):** Aplikasi utilitas fokus tugas (*tempel link, siapkan wajah, temukan & unduh foto*). Tanpa warna neon, tanpa gradasi mencolok, tanpa ornamen pemasaran.
- **RHYTHM 2 (Consistent with purposeful breaks):** Area kerja utama dibagi jelas antara panel input 2-kolom, bar kontrol tunggal, galeri foto bersih, serta bagian panduan/FAQ yang memakai variasi strip langkah dan blok terpadu.
- **MOTION 1 (Functional feedback only):** Transisi warna hover dan fokus berlangsung cepat (`150ms`). Tidak ada animasi berdenyut/melayang tanpa henti kecuali indikator *loading* aktif saat sedang memproses data.

### Theme Default & Toggle (R-21, R-34)
- **Tema Default:** **Dark Mode** dengan latar hitam keabuan netral (*matte neutral charcoal* `#111113` dan kartu `#18181B`), nyaman untuk melihat galeri foto dalam waktu lama tanpa terasa kecoklatan maupun kebiruan.
- **Mode Terang (*Light Mode*):** Tersedia dan dapat diganti kapan saja lewat tombol toggle tema di `Header`, tersimpan di `localStorage` (`dff-theme`). Kedua mode diuji dan wajib memenuhi standar WCAG AA.

---

## 2. Prinsip Anti-Slop (Aturan Keras Proyek)

1. **Tanpa warna ungu, indigo, biru-violet, coklat keruh, atau neon:**
   - **Dilarang:** `indigo-*`, `violet-*`, `purple-*`, `fuchsia-*`, gradasi warna mencolok, hijau neon (`#34D399` + *glow*), serta abu-abu hangat bernuansa coklat/zaitun.
   - **Alasan:** Hitam keabuan netral membuat warna asli foto pengguna tampil akurat tanpa bias warna latar.
2. **Tanpa ikon "sihir/bintang AI":**
   - **Dilarang:** `Sparkles`, `Star`, `Wand`, `Zap` (petir), `Bot`, `Gem`, atau ikon bertema sihir/robot.
   - **Pengganti:** Gunakan ikon fungsional fotografi, folder, dan kontrol (`FolderSearch`, `Camera`, `Upload`, `ScanFace`, `SlidersHorizontal`, `Focus`, `Download`, `ExternalLink`, `ShieldCheck`, `Sun`, `Moon`).
3. **Tanpa *Eyebrow Badge* kapsul di atas H1, tanpa emoji dekoratif, & tanpa tanda pisah panjang (em dash):**
   - Tidak ada kapsul label di atas judul utama, tidak ada emoji hiasan di UI, dan gunakan koma, titik, atau titik dua alih-alih tanda pisah panjang.
4. **Bahasa Manusia untuk Pengguna Awam:**
   - Istilah teknis internal (`ONNX`, `WebAssembly`, `Web Worker`, `Cosine Distance`, `Threshold`, `IndexedDB`, `512-d`, `Google Drive API`) tidak ditampilkan di UI pengguna. Gunakan kalimat langsung yang mudah dimengerti semua orang.

---

## 3. Palet Warna (Netral Abu-Hitam + 1 Aksen Steel Blue Kalem)

Seluruh pasangan teks dan latar berikut sudah diuji memakai `contrast-check.py` dan memenuhi **WCAG AA** (`>= 4.5:1` teks normal, `>= 3.0:1` teks besar & batas UI).

### A. Dark Mode (Default, hitam keabuan netral & kalem)

| Token | Hex | Kegunaan | Alasan Satu Baris | Ratio Teruji |
| :--- | :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#111113` | Latar utama halaman (*Neutral Obsidian*) | Hitam matte sedikit keabuan yang tenang tanpa rona coklat maupun silau hitam pekat. | `17.16:1` (vs `#F4F4F5`) |
| `--bg-surface` | `#18181B` | Kartu kerja, header, & modal (*Neutral Charcoal*) | Memisahkan area kartu secara halus dengan warna abu gelap netral. | `16.12:1` (vs `#F4F4F5`) |
| `--bg-subtle` | `#222226` | Kolom input, chip pasif, hover permukaan | Memberi kedalaman taktil di dalam kartu tanpa shadow berat. | `6.56:1` (vs `#A6A6AE`) |
| `--border-hairline` | `#2D2D32` | Garis pemisah kartu & header | Membingkai area kerja rapi tanpa garis terang yang memecah fokus. | Struktural |
| `--border-control` | `#75757E` | Batas input, slider, dan tombol sekunder | Menjamin batas kontrol interaktif terlihat jelas (`>= 3:1`). | `3.88:1` (vs `#18181B`) |
| `--text-primary` | `#F4F4F5` | Judul, teks utama, nama file | Putih lembut yang tajam namun tetap nyaman dibaca di latar gelap. | `17.16:1` (vs `#111113`) |
| `--text-secondary` | `#A6A6AE` | Subjudul, petunjuk, label metrik | Abu netral kalem dengan keterbacaan tinggi. | `7.80:1` (vs `#111113`) |
| `--accent-primary` | `#306687` | Tombol aksi utama (*Mulai Cari Foto*, *Unduh Foto Asli*) | Biru baja (*steel blue*) kalem yang tegas tanpa nuansa ungu atau neon. | `5.95:1` (vs `#F8FAFC`) |
| `--accent-hover` | `#27536E` | State hover tombol aksi utama | Memberi respons klik jelas sambil menjaga rona tetap redup. | `7.87:1` (vs `#F8FAFC`) |
| `--accent-link` | `#7FB4D4` | Teks tautan & sorotan ringan | Biru baja lembut yang kontras di atas `#18181B`. | `7.91:1` (vs `#18181B`) |

### B. Light Mode (Opsional lewat tombol toggle di Header)

| Token | Hex | Kegunaan | Alasan Satu Baris | Ratio Teruji |
| :--- | :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F5F5F6` | Latar utama halaman (*Cool Neutral Grey-White*) | Latar terang netral lembut tanpa warna kekuningan/kecoklatan. | `16.89:1` (vs `#141416`) |
| `--bg-surface` | `#FFFFFF` | Kartu kerja & header | Permukaan bersih yang menonjolkan foto hasil pencarian. | `18.40:1` (vs `#141416`) |
| `--bg-subtle` | `#ECECEE` | Kolom input & latar chip pasif | Memisahkan area input dan area kosong dari kartu utama. | `6.55:1` (vs `#52525B`) |
| `--border-hairline` | `#DCDCE0` | Garis pemisah kartu & header | Pembatas tipis yang konsisten dengan tema netral. | Struktural |
| `--border-control` | `#71717A` | Batas kontrol interaktif | Memenuhi kontras batas non-teks di atas kanvas terang. | `4.44:1` (vs `#F5F5F6`) |
| `--text-primary` | `#141416` | Judul & teks utama | Hitam arang tajam dengan keterbacaan tinggi. | `18.40:1` (vs `#FFFFFF`) |
| `--text-secondary` | `#52525B` | Subjudul & label keterangan | Abu netral sedang yang jelas dan lembut. | `7.73:1` (vs `#FFFFFF`) |
| `--accent-primary` | `#2B5B7A` | Tombol aksi utama | Biru baja gelap yang serasi dengan mode gelap namun lebih pekat. | `6.97:1` (vs `#F8FAFC`) |
| `--accent-hover` | `#214861` | State hover tombol aksi utama | Umpan balik hover yang tegas. | `9.27:1` (vs `#F8FAFC`) |

### C. Warna Semantik & Overlay Foto

| Status | Dark Mode (Bg / Text / Border) | Light Mode (Bg / Text / Border) | Kegunaan |
| :--- | :--- | :--- | :--- |
| **Cocok / Siap** | `#1A2622` / `#93CCB5` (`8.59:1`) / `#2A3E36` | `#E7F3EE` / `#1E513E` (`8.02:1`) / `#B4D7C5` | Status sistem siap, checklist selesai, & skor cocok. |
| **Info / Privasi** | `#19232B` / `#9EC4DC` (`8.65:1`) / `#2A3B48` | `#EBF1F6` / `#21455E` (`8.88:1`) / `#C2D4E0` | Banner privasi dan mode pencarian. |
| **Peringatan / Tips** | `#282117` / `#E5BE8A` (`9.14:1`) / `#443825` | `#FBF3E6` / `#7A4812` (`6.90:1`) / `#E8CFA6` | Validasi & tips tambah sudut wajah. |
| **Error** | `#2B1A1B` / `#ECA8AA` (`8.49:1`) / `#4B2B2D` | `#FAEDED` / `#8F2425` (`7.52:1`) / `#E8BEBE` | Link bermasalah, izin kamera, atau wajah tak terbaca. |

- **Penanda wajah pada foto (`PhotoPreviewModal` & `PhotoCard`):** Kotak cocok memakai border solid `#72B59A` (`2px`, tanpa neon glow) dengan label `#306687` / `#F8FAFC` atau `#18181B` / `#F4F4F5`. Kotak non-match memakai border tipis `rgba(255,255,255,0.55)`.

---

## 4. Tipografi, Bentuk & Responsivitas

- **Tipografi:** Geist Sans untuk seluruh teks UI dan Geist Mono khusus nama file, ID folder, atau angka langkah (`01`–`03`).
- **Variasi Radius:** Input & tombol `10px` (`rounded-[10px]`), kartu `12px` (`rounded-xl`), modal `16px` (`rounded-2xl`), pil status `9999px` (`rounded-full`).
- **Target Sentuh & Aksesibilitas:** Minimal `44px` (`min-h-11`) untuk tombol utama dan kontrol mobile; indikator fokus keyboard `:focus-visible` memakai `#7FB4D4` (Dark) dan `#2B5B7A` (Light).
