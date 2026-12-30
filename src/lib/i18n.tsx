"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

export type Locale = "id" | "en";

const STORAGE_KEY = "dff-lang";

export function detectBrowserLocale(): Locale {
  if (typeof navigator === "undefined") return "id";
  const candidate = (
    (navigator.languages && navigator.languages[0]) ||
    navigator.language ||
    "en"
  ).toLowerCase();
  if (candidate.startsWith("id") || candidate.startsWith("in")) {
    return "id";
  }
  return "en";
}

export function resolvePreferredLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "id" || stored === "en") return stored;
  } catch {
    // Ignore storage access failures
  }
  return detectBrowserLocale();
}

export type DriveErrorCode =
  | "MISSING_FOLDER_ID"
  | "INVALID_FOLDER_FORMAT"
  | "MISSING_API_KEY"
  | "FOLDER_NOT_FOUND"
  | "ACCESS_DENIED"
  | "DRIVE_READ_FAILED"
  | "CONNECTION_ERROR";

const idCopy = {
    metaTitle: "Drive Face Finder | Cari Foto Wajah di Google Drive",
    localeCode: "ID",
    header: {
      subtitle: "Temukan foto dirimu di folder Google Drive secara otomatis",
      preparingDesktop: "Menyiapkan Sistem...",
      preparingMobile: "Menyiapkan",
      readyDesktop: "Siap Digunakan",
      readyMobile: "Siap",
      failed: "Gagal",
      githubTitle: "Kunjungi profil GitHub pengembang: Oka Wiyana",
      logoAlt: "Logo Google Drive Face Finder",
    },
    langToggle: {
      switchToEn: "Ganti bahasa ke English",
      switchToId: "Ganti bahasa ke Bahasa Indonesia",
    },
    themeToggle: {
      toLight: "Ganti ke mode terang",
      toDark: "Ganti ke mode gelap",
      lightText: "Terang",
      darkText: "Gelap",
    },
    privacyBanner:
      "Semua proses pencocokan foto berlangsung langsung di perangkatmu. Foto wajahmu tidak pernah dikirim atau disimpan di mana pun.",
    driveInput: {
      title: "1. Link Folder Google Drive",
      subtitle:
        'Tempelkan link folder yang aksesnya disetel "Siapa saja yang memiliki link" (isi subfolder ikut terbaca otomatis).',
      ariaLabel: "Link folder Google Drive publik",
      emptyError:
        "Silakan tempelkan link folder Google Drive terlebih dahulu.",
      invalidError:
        "Format link tidak dikenali. Pastikan link folder Google Drive seperti: https://drive.google.com/drive/folders/...",
      loadingBtn: "Membuka Folder...",
      submitBtn: "Ambil Daftar Foto",
      stopBtn: "Hentikan",
      readingProgress: (count: string, folders: number) =>
        `Membaca folder... ${count} foto ditemukan (${folders} folder)`,
      openingInitial: "Sedang membuka daftar foto dari folder Google Drive...",
      folderDetectedPrefix: "Folder ditemukan (ID:",
      folderDetectedSuffix: '). Klik tombol "Ambil Daftar Foto" di atas.',
      reportIssue: "Laporkan kendala ini",
      readySummary: (count: string, folders: number) =>
        `${count} foto siap dicari di ${folders > 1 ? `${folders} folder` : "folder ini"}`,
      emptyFolder:
        "Folder berhasil dibuka, namun belum ada file foto di dalamnya.",
      errors: {
        MISSING_FOLDER_ID: "Parameter folderId wajib disertakan.",
        INVALID_FOLDER_FORMAT:
          "Format link tidak dikenali. Pastikan link folder Google Drive seperti: https://drive.google.com/drive/folders/...",
        MISSING_API_KEY: "Konfigurasi kunci Google Drive belum tersedia di server.",
        FOLDER_NOT_FOUND:
          "Folder tidak ditemukan. Pastikan akses disetel ke 'Siapa saja yang memiliki link'.",
        ACCESS_DENIED:
          "Akses ditolak oleh Google. Pastikan folder berstatus publik dan kuota Google Drive tersedia.",
        DRIVE_READ_FAILED:
          "Gagal membaca folder Google Drive. Periksa kembali link folder.",
        CONNECTION_ERROR: "Terjadi kesalahan koneksi.",
      } as Record<DriveErrorCode, string>,
    },
    cameraCapture: {
      title: "2. Foto Wajahmu",
      anglesSuffix: "Sudut",
      subtitleEmpty:
        "Ambil selfie atau unggah foto wajahmu yang terlihat jelas",
      subtitleReady: "Contoh wajahmu untuk mencocokkan foto dari berbagai pose",
      backBtn: "Kembali",
      uploadTab: "Upload",
      cameraTab: "Kamera",
      labelFront: "Wajah Depan",
      labelSide: "Wajah Samping / Miring",
      labelOther: "Pose Lain",
      removeFaceAria: "Hapus foto ini",
      firstSlotLabel: "1. Wajah Depan",
      addAngleTitle: "+ Tambah Sudut",
      addAngleSub: "(Samping / Miring)",
      tipLabel: "Tips Tambah Sudut:",
      tipBody:
        "Menambahkan foto tampak depan dan foto agak menoleh ke samping membantu sistem tetap mengenali fotomu saat pose miring.",
      addingBannerPrefix: "Menambahkan",
      addingBannerHint: "Pose agak miring / samping",
      previewAlt: "Pratinjau foto wajah",
      recognizingTitle: "Mengenali Wajah di Foto...",
      recognizingBody:
        "Sedang membaca ciri wajah di fotomu agar mudah dicocokkan. Tunggu sebentar...",
      processingBtn: "Memproses Foto Wajah...",
      retryCameraBtn: "Coba Buka Kamera Lagi",
      startingCamera: "Menyalakan kamera...",
      capturingSubtitle: "Membaca ciri wajahmu...",
      preparingCameraBtn: "Menyiapkan Kamera...",
      processingFaceBtn: "Memproses Wajah...",
      captureNowBtn: "Ambil Foto Sekarang",
      uploadChoose: "Pilih foto wajah dari perangkat",
      uploadHint: "Format JPG, PNG, atau WebP (usahakan wajah terlihat jelas)",
      statusDetecting: "Sedang memproses foto wajah...",
      defaultDetectError:
        "Wajah tidak terlihat jelas di foto ini. Coba pilih foto lain yang lebih terang.",
      defaultCameraError:
        "Tidak bisa membuka kamera. Periksa izin kamera di browser.",
    },
    controls: {
      setupLabel: "Persiapan:",
      driveReady: (count: string, folders: number) =>
        `${count} Foto Drive Siap${folders > 1 ? ` (${folders} Folder)` : ""}`,
      drivePending: "1. Masukkan link folder Drive",
      faceDetecting: "Memproses foto wajah...",
      faceReady: (count: number) => `${count} Foto Wajah Siap`,
      facePending: "2. Tambahkan foto wajahmu",
      systemReady: "Sistem Siap",
      systemPreparing: "Menyiapkan Sistem",
      modeFastPill: "Mode: Cepat & Hemat",
      modeHighPill: "Mode: Paling Teliti",
      settingsBtn: "Pengaturan Pencarian",
      clearCacheBtn: "Hapus Data Tersimpan",
      clearCacheTitle: "Hapus data pencarian yang tersimpan di browser ini",
      processingFacesBtn: "Memproses Foto Wajah...",
      scanningBtn: "Sedang Mencari...",
      startWithCount: (count: string) => `Mulai Cari (${count} Foto)`,
      startDefault: "Mulai Cari Foto",
      speedTitle: "Mode Kecepatan & Ketelitian:",
      speedSub: "Berjalan di latar belakang agar layar tetap lancar",
      modeFastTitle: "Cepat & Hemat (Cocok untuk HP)",
      modeFastDesc:
        "Lebih cepat selesai dan lebih hemat kuota maupun baterai.",
      modeHighTitle: "Paling Teliti (Foto Jauh / Ramai)",
      modeHighDesc:
        "Memeriksa foto lebih detail agar wajah kecil di keramaian tetap ditemukan.",
      similarityTitle: "Tingkat Kemiripan Wajah:",
      activeChoiceLabel: "Pilihan aktif:",
      toleranceStrict: "Ketat",
      toleranceBalanced: "Seimbang",
      toleranceRelaxed: "Longgar",
      presetStrict: "Ketat (Hanya Wajah Jelas)",
      presetBalanced: "Seimbang (Rekomendasi)",
      presetRelaxed: "Lebih Longgar (Foto Jauh / Miring)",
      sliderAria: "Atur tingkat kemiripan wajah",
      sliderMin: "Lebih Ketat",
      sliderMax: "Lebih Longgar",
      similarityHelpPre: "Pilih",
      similarityHelpMid1:
        "jika ada foto orang lain yang mirip ikut masuk. Pilih",
      similarityHelpEnd:
        "jika fotomu yang agak jauh, miring, atau sedang bergerak belum muncul.",
    },
    progress: {
      scanningTitle: "Sedang Mencari Fotomu...",
      finishedTitle: "Pencarian Selesai",
      stoppedTitle: "Pencarian Dihentikan",
      checkingSubtitle: (scanned: string, total: string, pct: number) =>
        `Memeriksa ${scanned} dari ${total} foto (${pct}%)`,
      stopBtn: "Hentikan Pencarian",
      barAria: "Kemajuan pencarian foto",
      checkedPill: (scanned: string, total: string) =>
        `${scanned} / ${total} Diperiksa`,
      matchedPill: (matched: number) => `${matched} Foto Cocok`,
      cachedPill: (cached: number) => `${cached} Dari Riwayat Tersimpan`,
      etaMinutesSecs: (m: number, s: number) => `Sekitar ${m} mnt ${s} dtk lagi`,
      etaMinutes: (m: number) => `Sekitar ${m} mnt lagi`,
      etaSeconds: (s: number) => `Sekitar ${s} dtk lagi`,
      speedSuffix: (pps: number) => ` (${pps} foto/dtk)`,
    },
    page: {
      resultsTitle: (count: number) => `Hasil Foto Ditemukan (${count})`,
      resultsScanningSub:
        "Foto yang cocok akan langsung muncul di sini satu per satu saat pencarian berjalan.",
      resultsFinishedSub: (count: number) =>
        `Pencarian selesai. Ditemukan ${count} foto yang cocok dengan wajahmu.`,
      resultsIdleSub: "Foto yang cocok dengan wajahmu akan tampil di sini.",
      emptyTitle: "Belum Ada Foto yang Ditampilkan",
      emptyBody:
        "Masukkan link folder Google Drive, tambahkan foto wajahmu, lalu klik Mulai Cari Foto.",
      postFoundTitle: "Berhasil menemukan fotomu?",
      postMissingTitle: "Fotomu belum muncul semua atau ada kendala?",
      postFoundBody:
        "Layanan ini gratis dan tidak menyimpan fotomu. Jika terbantu, kamu bisa kirim masukan atau ikut mendukung biaya operasional.",
      postMissingBody:
        "Coba buka Pengaturan Pencarian lalu pilih Lebih Longgar atau tambahkan foto wajah dari sudut lain. Jika masih terkendala, kirim masukan agar kami bisa memperbaikinya.",
      sendFeedback: "Kirim Masukan",
      supportSaweria: "Dukung via Saweria",
      warnSystemWait:
        "Pencari foto sedang disiapkan sebentar. Tunggu sampai status di pojok kanan atas berubah menjadi 'Siap Digunakan'.",
      warnNeedDrive:
        "Daftar foto Google Drive belum dibuka. Tempelkan link folder pada Langkah 1, lalu klik Ambil Daftar Foto.",
      warnNeedFace:
        "Foto wajahmu belum ditambahkan. Ambil selfie atau unggah foto wajah pada Langkah 2.",
      detectNoFace:
        "Wajah tidak terlihat jelas di foto ini. Coba foto lain dengan cahaya cukup terang.",
      detectFailed: "Gagal memproses foto wajah.",
      confirmClearCache:
        "Hapus seluruh data pencarian yang tersimpan di browser ini?",
      cacheClearedAlert: "Data pencarian tersimpan berhasil dibersihkan.",
    },
    photoCard: {
      previewAriaMatch: (name: string, score: number) =>
        `Lihat foto ${name} (${score}% cocok)`,
      matchBadge: (score: number) => `${score}% Cocok`,
      viewPhoto: "Lihat Foto",
      viewAria: (name: string) => `Lihat foto ${name}`,
      downloadAria: (name: string) => `Unduh ${name}`,
    },
    modal: {
      matchedTag: (score: number) => `${score}% Cocok`,
      boxesOnAria: "Penanda wajah: Aktif",
      boxesOffAria: "Penanda wajah: Nonaktif",
      boxesOnLabel: "Penanda Wajah: ON",
      boxesOffLabel: "Penanda Wajah: OFF",
      closeAria: "Tutup tampilan foto",
      youLabel: (conf: number) => `${conf}% Kamu`,
      scoreLabel: "Tingkat kecocokan:",
      facesSpotted: (count: number) => `• ${count} wajah terlihat di foto`,
      openDrive: "Buka di Drive",
      downloadOriginal: "Unduh Foto Asli",
    },
    guide: {
      mainTitle: "Temukan Foto Dirimu di Folder Google Drive",
      mainSub:
        "Kumpulkan kembali foto wisuda, lomba lari, konser, atau acara besar dari folder panitia tanpa harus membuka ribuan file satu per satu.",
      reqTitle: "Syarat Utama Link Folder",
      reqBody:
        'Pastikan akses folder Google Drive sudah disetel "Siapa saja yang memiliki link" agar foto dan seluruh subfolder dapat dibaca.',
      ctaBtn: "Coba Masukkan Link Drive",
      stepsTitle: "Cara Pakai dalam 3 Langkah",
      stepsSub: "Semua subfolder ikut terbaca",
      step1Title: "Tempel Link Folder Google Drive",
      step1Desc:
        "Salin link folder dari panitia atau fotografer, tempel ke kotak Langkah 1, lalu tekan tombol untuk memuat daftar foto.",
      step1ChipAction: "Ambil Daftar Foto",
      step2Title: "Siapkan Foto Wajahmu (Sampai 3 Sudut)",
      step2Desc:
        "Ambil selfie lewat kamera atau pilih foto dari galeri HP. Menambahkan foto tampak depan dan agak miring membantu foto samping ikut ditemukan.",
      step2ChipFront: "1. Wajah Depan",
      step2ChipSide: "+ Tambah Sudut (Samping / Miring)",
      step3Title: "Mulai Pencarian & Unduh Foto Asli",
      step3Desc:
        "Tekan Mulai Cari Foto. Foto yang cocok langsung muncul bertahap untuk dilihat penanda wajahnya atau diunduh ke perangkatmu.",
      step3ChipPreview: "Pratinjau & Penanda Wajah",
      step3ChipDownload: "Unduh Foto Asli",
      privacyTitle:
        "Kenapa Aman? Foto Wajahmu Tidak Pernah Dikirim atau Disimpan",
      privacySub:
        "Seluruh proses pencocokan berjalan langsung di perangkatmu sendiri.",
      privacyItem1Title: "Bekerja Langsung di Browser Perangkatmu",
      privacyItem1Desc:
        "HP atau laptopmu sendiri yang memeriksa foto dari Google Drive. Foto selfie tidak pernah diunggah ke tempat lain.",
      privacyItem2Title: "Tidak Ada Akun dan Tidak Ada Penyimpanan Foto",
      privacyItem2Desc:
        "Kami tidak meminta login dan tidak menyimpan fotomu. Begitu halaman ini ditutup, foto wajah yang kamu unggah langsung hilang.",
      faqTitle: "Pertanyaan yang Sering Ditanyakan",
      faqSub:
        "Penjelasan singkat seputar cara pakai, akses folder, dan hasil pencarian.",
      faqs: [
        {
          q: "Bagaimana cara mencari foto saya di folder Drive yang isinya ribuan foto?",
          a: "Tempelkan link folder Google Drive ke kotak Langkah 1, lalu klik Ambil Daftar Foto. Setelah itu ambil selfie lewat kamera atau unggah fotomu dari galeri di Langkah 2, lalu klik Mulai Cari Foto. Foto yang memuat wajahmu akan muncul secara bertahap di bawah.",
        },
        {
          q: "Apakah foto selfie saya aman dan disimpan?",
          a: "Aman, dan tidak disimpan. Semua pencocokan wajah dilakukan langsung oleh browser di HP atau laptopmu sendiri. Foto wajahmu tidak pernah dikirim, disimpan, atau dilihat oleh pihak lain.",
        },
        {
          q: "Apakah bisa dipakai untuk foto lomba lari, wisuda, atau pernikahan?",
          a: "Bisa. Layanan ini memang dibuat untuk dokumentasi acara besar seperti wisuda, fun run atau maraton, acara kantor, konser, dan pernikahan yang biasanya memiliki ratusan hingga ribuan foto dalam satu folder Google Drive.",
        },
        {
          q: "Apakah folder Google Drive harus bisa dibuka oleh siapa saja?",
          a: 'Ya. Pastikan yang ditempel adalah link folder (bukan link satu foto) dengan akses "Siapa saja yang memiliki link". Folder yang terkunci atau privat tidak bisa dibaca.',
        },
        {
          q: "Apakah isi subfolder ikut dicari dan format foto apa saja yang didukung?",
          a: "Ya, seluruh subfolder di dalamnya ikut dibaca otomatis (hingga 100 folder per pencarian). Format foto yang didukung meliputi JPG, JPEG, PNG, WEBP, HEIC, dan AVIF (maksimal 15 MB per foto), sedangkan file video atau dokumen otomatis dilewati.",
        },
        {
          q: "Bagaimana supaya hasil pencariannya lebih tepat dan lebih cepat?",
          a: "Gunakan foto wajah yang terang dan tambahkan sudut agak miring lewat tombol + Tambah Sudut. Jika fotomu dari jarak jauh belum muncul, buka Pengaturan Pencarian lalu pilih Lebih Longgar atau mode Paling Teliti. Saat mencari ulang di folder yang sama, hasil sebelumnya tersimpan sementara di browser sehingga jauh lebih cepat.",
        },
      ],
    },
    footer: {
      builtBy: "Dibuat oleh",
      feedback: "Kirim Masukan",
      saweria: "Dukung via Saweria",
      tagline: "Diproses di Perangkat • Tanpa Penyimpanan Foto",
    },
    maintenance: {
      heading: "Sedang Dalam Pemeliharaan",
      body: "Layanan sedang diperbarui sementara. Silakan coba muat ulang beberapa saat lagi.",
      retryBtn: "Coba Muat Ulang",
      retryingBtn: "Memuat Ulang...",
    },
};

export type Dictionary = typeof idCopy;

const enCopy: Dictionary = {
    metaTitle: "Drive Face Finder | Find Your Face Photos in Google Drive",
    localeCode: "EN",
    header: {
      subtitle: "Find photos of yourself in Google Drive folders automatically",
      preparingDesktop: "Preparing System...",
      preparingMobile: "Loading",
      readyDesktop: "Ready to Use",
      readyMobile: "Ready",
      failed: "Failed",
      githubTitle: "Visit developer GitHub profile: Oka Wiyana",
      logoAlt: "Google Drive Face Finder Logo",
    },
    langToggle: {
      switchToEn: "Switch language to English",
      switchToId: "Switch language to Bahasa Indonesia",
    },
    themeToggle: {
      toLight: "Switch to light mode",
      toDark: "Switch to dark mode",
      lightText: "Light",
      darkText: "Dark",
    },
    privacyBanner:
      "All photo matching runs directly on your device. Your face photos are never uploaded or stored anywhere.",
    driveInput: {
      title: "1. Google Drive Folder Link",
      subtitle:
        'Paste a folder link shared as "Anyone with the link" (all subfolders are scanned automatically).',
      ariaLabel: "Public Google Drive folder link",
      emptyError: "Please paste a Google Drive folder link first.",
      invalidError:
        "Link format not recognized. Make sure it looks like: https://drive.google.com/drive/folders/...",
      loadingBtn: "Opening Folder...",
      submitBtn: "Load Photo List",
      stopBtn: "Stop",
      readingProgress: (count: string, folders: number) =>
        `Reading folder... ${count} photos found (${folders} folders)`,
      openingInitial: "Opening photo list from Google Drive folder...",
      folderDetectedPrefix: "Folder detected (ID:",
      folderDetectedSuffix: '). Click "Load Photo List" above.',
      reportIssue: "Report this issue",
      readySummary: (count: string, folders: number) =>
        `${count} photos ready to search across ${folders > 1 ? `${folders} folders` : "this folder"}`,
      emptyFolder: "Folder opened, but no image files were found inside.",
      errors: {
        MISSING_FOLDER_ID: "Missing Google Drive folder ID.",
        INVALID_FOLDER_FORMAT:
          "Invalid Google Drive folder link or ID. Make sure it looks like: https://drive.google.com/drive/folders/...",
        MISSING_API_KEY:
          "Google Drive API key is not configured on the server.",
        FOLDER_NOT_FOUND:
          "Folder not found. Make sure folder access is set to 'Anyone with the link'.",
        ACCESS_DENIED:
          "Access denied by Google. Make sure the folder is public and Drive API quota is active.",
        DRIVE_READ_FAILED:
          "Failed to read Google Drive folder. Please check your link.",
        CONNECTION_ERROR: "Connection error while loading folder.",
      } as Record<DriveErrorCode, string>,
    },
    cameraCapture: {
      title: "2. Your Face Photo",
      anglesSuffix: "Angles",
      subtitleEmpty: "Take a selfie or upload a clear photo of your face",
      subtitleReady:
        "Reference face samples used to match photos across angles",
      backBtn: "Back",
      uploadTab: "Upload",
      cameraTab: "Camera",
      labelFront: "Front View",
      labelSide: "Side / Angled View",
      labelOther: "Another Angle",
      removeFaceAria: "Remove this photo",
      firstSlotLabel: "1. Front View",
      addAngleTitle: "+ Add Angle",
      addAngleSub: "(Side / Tilted)",
      tipLabel: "Multi-Angle Tip:",
      tipBody:
        "Adding both a front-facing photo and a slightly turned angle helps catch side-profile shots in event albums.",
      addingBannerPrefix: "Adding",
      addingBannerHint: "Slightly turned / side pose",
      previewAlt: "Face photo preview",
      recognizingTitle: "Scanning Face Features...",
      recognizingBody:
        "Reading facial details from your photo so matches are accurate. One moment...",
      processingBtn: "Processing Face Photo...",
      retryCameraBtn: "Try Camera Again",
      startingCamera: "Starting camera...",
      capturingSubtitle: "Reading your face features...",
      preparingCameraBtn: "Preparing Camera...",
      processingFaceBtn: "Processing Face...",
      captureNowBtn: "Take Photo Now",
      uploadChoose: "Choose a face photo from your device",
      uploadHint: "JPG, PNG, or WebP (make sure your face is clearly lit)",
      statusDetecting: "Processing face photo...",
      defaultDetectError:
        "Face not clearly visible in this photo. Please choose a brighter, sharper shot.",
      defaultCameraError:
        "Could not open camera. Please check camera permissions in your browser.",
    },
    controls: {
      setupLabel: "Checklist:",
      driveReady: (count: string, folders: number) =>
        `${count} Drive Photos Ready${folders > 1 ? ` (${folders} Folders)` : ""}`,
      drivePending: "1. Enter Drive folder link",
      faceDetecting: "Processing face photo...",
      faceReady: (count: number) =>
        `${count} Face ${count > 1 ? "Photos" : "Photo"} Ready`,
      facePending: "2. Add your face photo",
      systemReady: "System Ready",
      systemPreparing: "Preparing System",
      modeFastPill: "Mode: Fast & Light",
      modeHighPill: "Mode: High Accuracy",
      settingsBtn: "Search Settings",
      clearCacheBtn: "Clear Saved Data",
      clearCacheTitle: "Delete saved face index data stored in this browser",
      processingFacesBtn: "Processing Face Photo...",
      scanningBtn: "Searching Photos...",
      startWithCount: (count: string) => `Start Search (${count} Photos)`,
      startDefault: "Start Finding Photos",
      speedTitle: "Speed & Accuracy Mode:",
      speedSub: "Runs in the background so your browser stays responsive",
      modeFastTitle: "Fast & Light (Great for Phones)",
      modeFastDesc:
        "Finishes faster while using less mobile data and battery.",
      modeHighTitle: "High Accuracy (Crowd / Distance Shots)",
      modeHighDesc:
        "Inspects images at higher detail to find smaller faces in large crowds.",
      similarityTitle: "Face Match Strictness:",
      activeChoiceLabel: "Active preset:",
      toleranceStrict: "Strict",
      toleranceBalanced: "Balanced",
      toleranceRelaxed: "Relaxed",
      presetStrict: "Strict (Clear Faces Only)",
      presetBalanced: "Balanced (Recommended)",
      presetRelaxed: "Relaxed (Far / Side Poses)",
      sliderAria: "Adjust face match strictness",
      sliderMin: "Stricter",
      sliderMax: "More Relaxed",
      similarityHelpPre: "Choose",
      similarityHelpMid1:
        "if lookalikes are appearing in results. Choose",
      similarityHelpEnd:
        "if distant, angled, or motion shots of you are still missing.",
    },
    progress: {
      scanningTitle: "Searching Your Photos...",
      finishedTitle: "Search Complete",
      stoppedTitle: "Search Stopped",
      checkingSubtitle: (scanned: string, total: string, pct: number) =>
        `Checking ${scanned} of ${total} photos (${pct}%)`,
      stopBtn: "Stop Search",
      barAria: "Photo search progress",
      checkedPill: (scanned: string, total: string) =>
        `${scanned} / ${total} Checked`,
      matchedPill: (matched: number) =>
        `${matched} ${matched === 1 ? "Match" : "Matches"}`,
      cachedPill: (cached: number) => `${cached} From Browser Cache`,
      etaMinutesSecs: (m: number, s: number) => `About ${m}m ${s}s left`,
      etaMinutes: (m: number) => `About ${m}m left`,
      etaSeconds: (s: number) => `About ${s}s left`,
      speedSuffix: (pps: number) => ` (${pps} photos/s)`,
    },
    page: {
      resultsTitle: (count: number) => `Found Photos (${count})`,
      resultsScanningSub:
        "Matching photos will appear here one by one as the scan runs.",
      resultsFinishedSub: (count: number) =>
        `Search complete. Found ${count} photo${count === 1 ? "" : "s"} matching your face.`,
      resultsIdleSub: "Photos matching your face will appear here.",
      emptyTitle: "No Photos Shown Yet",
      emptyBody:
        "Paste a Google Drive folder link, add your face photo, and click Start Finding Photos.",
      postFoundTitle: "Found the photos you were looking for?",
      postMissingTitle: "Missing some photos or ran into an issue?",
      postFoundBody:
        "This tool is free and never stores your images. If it helped, feel free to share feedback or support server upkeep.",
      postMissingBody:
        "Try opening Search Settings and selecting Relaxed, or add another face angle. If it still struggles, send feedback so we can improve it.",
      sendFeedback: "Send Feedback",
      supportSaweria: "Support on Saweria",
      warnSystemWait:
        "The scanner is warming up. Please wait until the top-right status changes to Ready to Use.",
      warnNeedDrive:
        "No Drive photo list loaded yet. Paste a folder link in Step 1 and click Load Photo List.",
      warnNeedFace:
        "No face photo added yet. Take a selfie or upload a clear face photo in Step 2.",
      detectNoFace:
        "Face not clearly visible in this photo. Try another shot with good lighting.",
      detectFailed: "Failed to process face photo.",
      confirmClearCache:
        "Delete all locally cached scan data stored in this browser?",
      cacheClearedAlert: "Saved scan data cleared successfully.",
    },
    photoCard: {
      previewAriaMatch: (name: string, score: number) =>
        `Preview photo ${name} (${score}% match)`,
      matchBadge: (score: number) => `${score}% Match`,
      viewPhoto: "View Photo",
      viewAria: (name: string) => `View ${name}`,
      downloadAria: (name: string) => `Download ${name}`,
    },
    modal: {
      matchedTag: (score: number) => `${score}% Match`,
      boxesOnAria: "Face markers: On",
      boxesOffAria: "Face markers: Off",
      boxesOnLabel: "Face Markers: ON",
      boxesOffLabel: "Face Markers: OFF",
      closeAria: "Close photo preview",
      youLabel: (conf: number) => `${conf}% You`,
      scoreLabel: "Match score:",
      facesSpotted: (count: number) =>
        `• ${count} ${count === 1 ? "face" : "faces"} detected`,
      openDrive: "Open in Drive",
      downloadOriginal: "Download Original",
    },
    guide: {
      mainTitle: "Find Your Face Photos in Any Public Google Drive Folder",
      mainSub:
        "Collect your graduation, marathon, concert, or event photos from shared organizer albums without scrolling through thousands of files one by one.",
      reqTitle: "Folder Sharing Requirement",
      reqBody:
        'Make sure the Google Drive folder is shared as "Anyone with the link" so all photos and subfolders can be read.',
      ctaBtn: "Try Pasting a Drive Link",
      stepsTitle: "How It Works in 3 Steps",
      stepsSub: "Subfolders are scanned automatically",
      step1Title: "Paste Google Drive Folder Link",
      step1Desc:
        "Copy the event folder link from your organizer or photographer, paste it into Step 1, and load the photo list.",
      step1ChipAction: "Load Photo List",
      step2Title: "Add Your Face Photo (Up to 3 Angles)",
      step2Desc:
        "Take a camera selfie or upload from your phone gallery. Adding a front view and a slightly turned angle helps catch side shots.",
      step2ChipFront: "1. Front View",
      step2ChipSide: "+ Add Angle (Side / Tilted)",
      step3Title: "Start Search & Download Originals",
      step3Desc:
        "Click Start Finding Photos. Matching photos stream in live so you can inspect face markers or download original resolution files.",
      step3ChipPreview: "Preview & Face Markers",
      step3ChipDownload: "Download Original",
      privacyTitle: "Why Is It Safe? Your Face Photo Is Never Uploaded",
      privacySub:
        "All face matching happens locally on your own phone or computer.",
      privacyItem1Title: "Runs Directly in Your Browser",
      privacyItem1Desc:
        "Your own device checks the Drive photos locally. Your selfie never leaves your browser.",
      privacyItem2Title: "No Account and No Photo Storage",
      privacyItem2Desc:
        "No sign-in is required and we never save your photos. As soon as you close the tab, uploaded face photos are gone.",
      faqTitle: "Frequently Asked Questions",
      faqSub:
        "Quick answers about usage, folder permissions, and matching results.",
      faqs: [
        {
          q: "How do I find my photos in a Drive folder with thousands of pictures?",
          a: "Paste the Google Drive folder link into Step 1 and click Load Photo List. Next, take a selfie or upload a face photo in Step 2, then click Start Finding Photos. Matching shots will appear below automatically.",
        },
        {
          q: "Is my selfie private and safe?",
          a: "Yes. All face detection and matching happens directly inside your own browser. Your selfie is never sent to or stored on any server.",
        },
        {
          q: "Does this work for running races, graduations, or weddings?",
          a: "Yes. It is designed for shared event galleries such as graduations, marathons, corporate gatherings, concerts, and weddings that hold hundreds or thousands of photos in Google Drive.",
        },
        {
          q: "Does the Google Drive folder have to be public?",
          a: 'Yes. Paste a folder link (not a single file link) with access set to "Anyone with the link". Restricted private folders cannot be read.',
        },
        {
          q: "Are subfolders scanned too, and which image formats work?",
          a: "Yes, up to 100 subfolders are scanned automatically. Supported image formats include JPG, JPEG, PNG, WEBP, HEIC, and AVIF (up to 15 MB per file), while videos and documents are skipped.",
        },
        {
          q: "How can I get better matches and faster repeat scans?",
          a: "Use a brightly lit photo and add a slightly angled pose via + Add Angle. For distant crowd shots, open Search Settings and choose Relaxed or High Accuracy. Scanning the same folder again is much faster thanks to browser-side caching.",
        },
      ],
    },
    footer: {
      builtBy: "Built by",
      feedback: "Send Feedback",
      saweria: "Support on Saweria",
      tagline: "Processed on Device • Zero Photo Storage",
    },
    maintenance: {
      heading: "System Under Maintenance",
      body: "The service is temporarily being updated. Please check back in a moment.",
      retryBtn: "Try Again",
      retryingBtn: "Reloading...",
    },
};

const TRANSLATIONS: Record<Locale, Dictionary> = {
  id: idCopy,
  en: enCopy,
};

interface LanguageContextValue {
  locale: Locale;
  t: Dictionary;
  numberLocale: string;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "id",
  t: TRANSLATIONS.id,
  numberLocale: "id-ID",
  setLocale: () => {},
  toggleLocale: () => {},
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("id");

  useEffect(() => {
    const resolved = resolvePreferredLocale();
    setLocaleState(resolved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = TRANSLATIONS[locale].metaTitle;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next;
    document.title = TRANSLATIONS[next].metaTitle;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "id" ? "en" : "id");
  }, [locale, setLocale]);

  const value: LanguageContextValue = {
    locale,
    t: TRANSLATIONS[locale],
    numberLocale: locale === "id" ? "id-ID" : "en-US",
    setLocale,
    toggleLocale,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useI18n(): LanguageContextValue {
  return useContext(LanguageContext);
}
