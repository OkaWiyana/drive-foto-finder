function sanitizePublicUrl(rawUrl?: string): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    // Ignore invalid URL strings from env
  }

  return null;
}

export const SAWERIA_URL = sanitizePublicUrl(
  process.env.NEXT_PUBLIC_SAWERIA_URL,
);

export const FEEDBACK_FORM_URL = sanitizePublicUrl(
  process.env.NEXT_PUBLIC_FEEDBACK_FORM_URL,
);
