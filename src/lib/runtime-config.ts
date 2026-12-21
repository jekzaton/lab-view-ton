// src/lib/runtime-config.ts
import type { NextRequest } from "next/server";
import { withBasePath } from "@/lib/api";

export function getProviderRedirectUri(req: NextRequest): string {
  if (process.env.PROVIDER_REDIRECT_URI) {
    return process.env.PROVIDER_REDIRECT_URI;
  }
  const proto =
    req.headers.get("x-forwarded-proto") ??
    req.nextUrl.protocol.replace(":", "");
  const host =
    req.headers.get("x-forwarded-host") ??
    req.headers.get("host") ??
    req.nextUrl.host;
  return `${proto}://${host}${withBasePath("/api/auth/provider-id/callback")}`;
}

export function isCookieSecure(req?: NextRequest): boolean {
  const mode = process.env.COOKIE_SECURE;
  if (mode === "true") return true;
  if (mode === "false") return false;
  // โหมด "auto": เปิด secure เฉพาะเมื่อเป็น https จริง
  if (!req) return false;
  const proto =
    req.headers.get("x-forwarded-proto") ??
    req.nextUrl.protocol.replace(":", "");
  return proto === "https";
}
