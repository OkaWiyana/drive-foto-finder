export interface DriveFile {
  id: string;
  name: string;
  thumbnailLink?: string;
  webContentLink?: string;
  webViewLink?: string;
  size?: string;
}

export function extractFolderId(input: string): string | null {
  if (!input) return null;
  // Clean whitespace, quotes, and newlines
  let trimmed = input
    .trim()
    .replace(/^["']|["']$/g, "")
    .trim();

  // If already a plain ID (alphanumeric, dashes, underscores, length >= 10, no slashes or dots)
  if (
    /^[a-zA-Z0-9_-]{10,}$/.test(trimmed) &&
    !trimmed.includes("/") &&
    !trimmed.includes(".")
  ) {
    return trimmed;
  }

  // Match /folders/{id}
  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/i);
  if (folderMatch?.[1]) {
    return folderMatch[1];
  }

  // Match id={id} or folderId={id}
  const idMatch = trimmed.match(/[?&](?:id|folderId)=([a-zA-Z0-9_-]+)/i);
  if (idMatch?.[1]) {
    return idMatch[1];
  }

  // Match /d/{id}
  const dMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/i);
  if (dMatch?.[1]) {
    return dMatch[1];
  }

  return null;
}

export function getOptimizedThumbnail(
  thumbnailUrl?: string,
  size = 1024,
): string | undefined {
  if (!thumbnailUrl) return undefined;
  // Replace =s220 or =s... with requested high-res size (=s1024) for sharp face recognition
  if (/=s\d+/.test(thumbnailUrl)) {
    return thumbnailUrl.replace(/=s\d+/, `=s${size}`);
  }
  // Replace sz=w... with requested high-res size
  if (/[?&]sz=w\d+/.test(thumbnailUrl)) {
    return thumbnailUrl.replace(/[?&]sz=w\d+/, `sz=w${size}`);
  }
  // If no size suffix, append it
  return `${thumbnailUrl}=s${size}`;
}

export function getProxyImageUrl(fileId: string, size = 640): string {
  const baseUrl = (process.env.NEXT_PUBLIC_IMAGE_PROXY_URL || "")
    .trim()
    .replace(/\/+$/, "");
  const query = `fileId=${encodeURIComponent(fileId)}&sz=${size}`;
  return baseUrl ? `${baseUrl}/?${query}` : `/api/drive/image?${query}`;
}

export function getDirectDriveImageCandidates(
  fileId: string,
  size = 1024,
): string[] {
  return [
    `https://lh3.googleusercontent.com/d/${fileId}=s${size}`,
    `https://drive.google.com/thumbnail?id=${fileId}&sz=w${size}`,
    getProxyImageUrl(fileId, size),
  ];
}

export function distanceToConfidence(distance: number): number {
  if (distance <= 0.15) return 99;

  // High confidence ArcFace match zone (0.15 - 0.45): 99% down to 86%
  if (distance <= 0.45) {
    const ratio = (distance - 0.15) / (0.45 - 0.15);
    const score = Math.round(99 - ratio * 13);
    return Math.max(86, Math.min(99, score));
  }

  // Solid match zone including angled/candid shots (0.45 - 0.64): 86% down to 70%
  if (distance <= 0.64) {
    const ratio = (distance - 0.45) / (0.64 - 0.45);
    const score = Math.round(86 - ratio * 16);
    return Math.max(70, Math.min(86, score));
  }

  // Borderline / distant / sunglasses zone (0.64 - 0.72): 70% down to 52%
  if (distance <= 0.72) {
    const ratio = (distance - 0.64) / (0.72 - 0.64);
    const score = Math.round(70 - ratio * 18);
    return Math.max(52, Math.min(70, score));
  }

  // Non-match zone (0.72 - 0.92): 51% down to 14%
  if (distance <= 0.92) {
    const ratio = (distance - 0.72) / (0.92 - 0.72);
    const score = Math.round(51 - ratio * 37);
    return Math.max(14, Math.min(51, score));
  }

  // Unrelated / complete stranger (distance > 0.92)
  const score = Math.round(14 - (distance - 0.92) * 20);
  return Math.max(1, Math.min(14, score));
}
