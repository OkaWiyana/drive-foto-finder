const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const ALLOWED_SIZES = new Set([640, 800, 1024, 1600]);
const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB
const CACHE_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days at Cloudflare Edge

function getAllowedOrigins(env) {
  const raw =
    env.ALLOWED_ORIGINS ||
    "https://drive-face-finder.vercel.app,http://localhost:3000,http://127.0.0.1:3000";
  return raw
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

function getCorsHeaders(requestOrigin, allowedOrigins) {
  const allowOrigin =
    requestOrigin && allowedOrigins.includes(requestOrigin)
      ? requestOrigin
      : allowedOrigins[0] || "*";

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cross-Origin-Resource-Policy": "cross-origin",
    Vary: "Origin",
  };
}

function jsonError(message, status, corsHeaders) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders,
    },
  });
}

function extractFileIdFromUrl(urlStr) {
  try {
    const url = new URL(urlStr);
    const dMatch = url.pathname.match(/\/d\/([a-zA-Z0-9_-]+)/i);
    if (dMatch?.[1]) return dMatch[1];

    const idParam = url.searchParams.get("id");
    if (idParam && /^[a-zA-Z0-9_-]{10,}$/.test(idParam)) return idParam;
  } catch {
    // ignore malformed URL
  }
  return null;
}

function parseSize(rawSize) {
  const parsed = Number.parseInt(rawSize || "640", 10);
  return ALLOWED_SIZES.has(parsed) ? parsed : 640;
}

const worker = {
  async fetch(request, env, ctx) {
    const allowedOrigins = getAllowedOrigins(env);
    const requestOrigin = request.headers.get("Origin");
    const corsHeaders = getCorsHeaders(requestOrigin, allowedOrigins);

    if (request.method === "OPTIONS") {
      if (requestOrigin && !allowedOrigins.includes(requestOrigin)) {
        return new Response(null, { status: 403 });
      }
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== "GET") {
      return jsonError("Method not allowed.", 405, corsHeaders);
    }

    // Block cross-origin requests from unauthorized websites
    if (requestOrigin && !allowedOrigins.includes(requestOrigin)) {
      return jsonError("Origin tidak diizinkan.", 403, corsHeaders);
    }

    const reqUrl = new URL(request.url);
    const rawFileId = reqUrl.searchParams.get("fileId");
    const targetUrl = reqUrl.searchParams.get("url");

    if (!rawFileId && !targetUrl) {
      return new Response(
        JSON.stringify({
          ok: true,
          service: "drive-face-finder-image-proxy",
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            ...corsHeaders,
          },
        },
      );
    }

    if (rawFileId && !/^[a-zA-Z0-9_-]{10,}$/.test(rawFileId)) {
      return jsonError("Format fileId tidak valid.", 400, corsHeaders);
    }

    const fileId =
      rawFileId || (targetUrl ? extractFileIdFromUrl(targetUrl) : null);

    if (!fileId || !/^[a-zA-Z0-9_-]{10,}$/.test(fileId)) {
      return jsonError("Parameter fileId valid diperlukan.", 400, corsHeaders);
    }

    const size = parseSize(reqUrl.searchParams.get("sz"));

    // Normalized cache key so identical files hit Cloudflare Edge Cache
    const cache = caches.default;
    const cacheKey = new Request(
      `https://drive-image-cache.local/v1/${fileId}?sz=${size}`,
      { method: "GET" },
    );

    const cachedResponse = await cache.match(cacheKey);
    if (cachedResponse) {
      const headers = new Headers(cachedResponse.headers);
      for (const [k, v] of Object.entries(corsHeaders)) {
        headers.set(k, v);
      }
      headers.set("X-Proxy-Cache", "HIT");
      return new Response(cachedResponse.body, {
        status: cachedResponse.status,
        headers,
      });
    }

    const candidateUrls = [
      `https://lh3.googleusercontent.com/d/${fileId}=s${size}`,
      `https://drive.google.com/thumbnail?id=${fileId}&sz=w${size}`,
    ];

    let lastStatus = 502;
    let lastError = "Gagal memuat gambar dari Google Drive.";

    for (const fetchUrl of candidateUrls) {
      try {
        const upstreamRes = await fetch(fetchUrl, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            Accept:
              "image/avif,image/webp,image/apng,image/jpeg,image/png,*/*;q=0.8",
          },
          signal: AbortSignal.timeout(12000),
        });

        if (!upstreamRes.ok) {
          lastStatus = upstreamRes.status;
          lastError = `Google Drive mengembalikan status ${upstreamRes.status}`;
          continue;
        }

        const contentLengthStr = upstreamRes.headers.get("content-length");
        if (contentLengthStr) {
          const contentLength = Number.parseInt(contentLengthStr, 10);
          if (contentLength > MAX_IMAGE_BYTES) {
            return jsonError(
              "Ukuran file melebihi batas aman (15MB).",
              413,
              corsHeaders,
            );
          }
        }

        const rawContentType = (
          upstreamRes.headers.get("content-type") || "image/jpeg"
        )
          .split(";")[0]
          .trim()
          .toLowerCase();

        if (rawContentType.includes("html") || rawContentType.includes("svg")) {
          return jsonError(
            "Format file bukan gambar yang didukung.",
            415,
            corsHeaders,
          );
        }

        const safeContentType = ALLOWED_MIME_TYPES.has(rawContentType)
          ? rawContentType
          : "image/jpeg";

        const imageBuffer = await upstreamRes.arrayBuffer();
        if (imageBuffer.byteLength > MAX_IMAGE_BYTES) {
          return jsonError(
            "Ukuran file melebihi batas aman (15MB).",
            413,
            corsHeaders,
          );
        }

        const cacheHeaders = {
          "Content-Type": safeContentType,
          "X-Content-Type-Options": "nosniff",
          "Content-Disposition": "inline",
          "Cache-Control": `public, max-age=86400, s-maxage=${CACHE_TTL_SECONDS}, stale-while-revalidate=604800`,
        };

        const responseToCache = new Response(imageBuffer, {
          status: 200,
          headers: cacheHeaders,
        });

        ctx.waitUntil(cache.put(cacheKey, responseToCache.clone()));

        return new Response(imageBuffer, {
          status: 200,
          headers: {
            ...cacheHeaders,
            ...corsHeaders,
            "X-Proxy-Cache": "MISS",
          },
        });
      } catch (err) {
        lastError =
          err instanceof Error
            ? err.message
            : "Kesalahan koneksi saat mengambil gambar.";
      }
    }

    return jsonError(lastError, lastStatus, corsHeaders);
  },
};

export default worker;
