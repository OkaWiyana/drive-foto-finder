import { NextRequest, NextResponse } from "next/server";
import { extractFolderId, DriveFile } from "@/lib/drive";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const rawFolderInput = searchParams.get("folderId");
    const pageToken = searchParams.get("pageToken");

    if (!rawFolderInput) {
      return NextResponse.json(
        {
          success: false,
          errorCode: "MISSING_FOLDER_ID",
          error: "Parameter folderId wajib disertakan.",
        },
        { status: 400 },
      );
    }

    const folderId = extractFolderId(rawFolderInput);
    if (!folderId || !/^[a-zA-Z0-9_-]{10,}$/.test(folderId)) {
      return NextResponse.json(
        {
          success: false,
          errorCode: "INVALID_FOLDER_FORMAT",
          error:
            "Format link atau ID Google Drive tidak valid. Pastikan format link seperti: https://drive.google.com/drive/folders/...",
        },
        { status: 400 },
      );
    }

    const apiKey = process.env.GOOGLE_DRIVE_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          errorCode: "MISSING_API_KEY",
          error:
            "GOOGLE_DRIVE_API_KEY belum dikonfigurasi di server (.env.local).",
        },
        { status: 500 },
      );
    }

    const queryParams = new URLSearchParams({
      q: `'${folderId}' in parents and trashed = false`,
      fields: "nextPageToken, files(id, name, mimeType)",
      pageSize: "1000",
      key: apiKey,
    });

    if (pageToken) {
      queryParams.set("pageToken", pageToken);
    }

    const driveRes = await fetch(
      `https://www.googleapis.com/drive/v3/files?${queryParams.toString()}`,
      {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(10000),
        next: { revalidate: 300 },
      },
    );

    if (!driveRes.ok) {
      if (driveRes.status === 404) {
        return NextResponse.json(
          {
            success: false,
            errorCode: "FOLDER_NOT_FOUND",
            error:
              "Folder tidak ditemukan. Pastikan folder disetel ke 'Siapa saja yang memiliki link dapat melihat' (Publik).",
          },
          { status: 404 },
        );
      }

      if (driveRes.status === 403) {
        return NextResponse.json(
          {
            success: false,
            errorCode: "ACCESS_DENIED",
            error:
              "Akses ditolak oleh Google. Pastikan folder berstatus publik dan kuota Google Drive API aktif.",
          },
          { status: 403 },
        );
      }

      return NextResponse.json(
        {
          success: false,
          errorCode: "DRIVE_READ_FAILED",
          error:
            "Gagal membaca folder Google Drive. Silakan periksa kembali tautan Anda.",
        },
        { status: driveRes.status },
      );
    }

    const data = await driveRes.json();
    const items: Array<{ id: string; name: string; mimeType?: string }> =
      data.files || [];

    const files: DriveFile[] = [];
    const subfolders: Array<{ id: string; name: string }> = [];

    for (const item of items) {
      if (!item?.id) continue;

      if (item.mimeType === "application/vnd.google-apps.folder") {
        subfolders.push({ id: item.id, name: item.name });
      } else {
        const isImage =
          (item.mimeType && item.mimeType.startsWith("image/")) ||
          /\.(jpe?g|png|webp|heic|avif)$/i.test(item.name || "");

        if (isImage) {
          files.push({
            id: item.id,
            name: item.name,
          });
        }
      }
    }

    return NextResponse.json(
      {
        success: true,
        folderId,
        total: files.length,
        files,
        subfolders,
        nextPageToken: data.nextPageToken || null,
      },
      {
        headers: {
          "Cache-Control":
            "public, s-maxage=300, stale-while-revalidate=600",
        },
      },
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Terjadi kesalahan internal.";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
