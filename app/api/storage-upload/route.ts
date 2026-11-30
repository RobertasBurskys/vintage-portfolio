import { NextRequest } from "next/server";

export const runtime = "nodejs";

const resumableHeaders = [
  "cache-control",
  "content-type",
  "location",
  "retry-after",
  "tus-checksum-algorithm",
  "tus-extension",
  "tus-max-size",
  "tus-resumable",
  "tus-version",
  "upload-length",
  "upload-offset",
];

export async function proxyStorageRequest(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const apiKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const authorization = request.headers.get("authorization");

  if (!supabaseUrl || !apiKey) {
    return Response.json({ error: "Supabase Storage is not configured." }, { status: 500 });
  }

  if (request.method !== "OPTIONS" && !authorization?.startsWith("Bearer ")) {
    return Response.json({ error: "Authentication is required." }, { status: 401 });
  }

  const projectUrl = new URL(supabaseUrl);
  const uploadPath = request.nextUrl.pathname.slice("/api/storage-upload".length);
  if (uploadPath && !/^\/[A-Za-z0-9_-]+$/.test(uploadPath)) {
    return Response.json({ error: "Invalid resumable upload URL." }, { status: 400 });
  }

  const upstreamUrl = new URL(
    `/storage/v1/upload/resumable${uploadPath}`,
    projectUrl.origin,
  );
  upstreamUrl.search = request.nextUrl.search;

  const headers = new Headers({ apikey: apiKey });
  for (const name of [
    "authorization",
    "cache-control",
    "content-type",
    "tus-resumable",
    "upload-length",
    "upload-metadata",
    "upload-offset",
    "x-upsert",
  ]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const body =
      request.method === "POST" || request.method === "PATCH"
        ? await request.arrayBuffer()
        : undefined;
    const upstream = await fetch(upstreamUrl, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
    });
    if (upstream.status >= 500) {
      console.error("Supabase resumable upload returned a server error.", {
        method: request.method,
        status: upstream.status,
        statusText: upstream.statusText,
      });
    }

    const responseHeaders = new Headers();
    for (const name of resumableHeaders) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }

    const location = upstream.headers.get("location");
    if (location) {
      const uploadUrl = new URL(location, upstreamUrl);
      const uploadIdPath = uploadUrl.pathname.slice(
        "/storage/v1/upload/resumable".length,
      );
      if (
        uploadUrl.origin !== upstreamUrl.origin ||
        !/^\/[A-Za-z0-9_-]+$/.test(uploadIdPath)
      ) {
        console.error("Supabase returned an unsupported resumable upload URL.", {
          hostname: uploadUrl.hostname,
          pathname: uploadUrl.pathname,
        });
        return Response.json({ error: "Supabase returned an invalid upload URL." }, { status: 502 });
      }

      responseHeaders.set(
        "location",
        `${request.nextUrl.origin}/api/storage-upload${uploadIdPath}${uploadUrl.search}`,
      );
    }

    return new Response(request.method === "HEAD" ? null : upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined;
    const causeCode =
      typeof cause === "object" &&
      cause !== null &&
      "code" in cause &&
      typeof cause.code === "string"
        ? cause.code
        : "UPSTREAM_FETCH_FAILED";

    console.error("Supabase resumable upload proxy failed.", {
      method: request.method,
      host: upstreamUrl.host,
      causeCode,
      error,
    });
    return Response.json(
      { error: "Supabase Storage could not be reached.", code: causeCode },
      { status: 502 },
    );
  }
}

export const OPTIONS = proxyStorageRequest;
export const POST = proxyStorageRequest;
export const PATCH = proxyStorageRequest;
export const HEAD = proxyStorageRequest;
export const DELETE = proxyStorageRequest;
