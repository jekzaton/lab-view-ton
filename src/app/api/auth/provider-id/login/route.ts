import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { withBasePath } from "@/lib/api";

const OAUTH_STATE_COOKIE = "provider_oauth_state";

function getRequestOrigin(req: NextRequest): string {
  const envOrigin = process.env.APP_ORIGIN?.replace(/\/+$/, "");
  if (envOrigin) return envOrigin;

  const forwardedHost = req.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const host = forwardedHost || req.headers.get("host")?.trim();
  const forwardedProto = req.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();

  if (host) {
    const proto =
      forwardedProto || req.nextUrl.protocol.replace(":", "") || "http";
    return `${proto}://${host}`;
  }

  return req.nextUrl.origin;
}

function shouldUseSecureCookie(req: NextRequest): boolean {
  const mode = process.env.COOKIE_SECURE?.toLowerCase();
  if (mode === "true") return true;
  if (mode === "false") return false;
  const proto =
    req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    req.nextUrl.protocol.replace(":", "");
  return proto === "https";
}

export async function GET(req: NextRequest) {
  const healthUrl = (
    process.env.MOPH_HEALTH_ID_URL ?? "https://moph.id.th"
  ).replace(/\/+$/, "");
  const healthClientId = process.env.HEALTH_CLIENT_ID ?? "";
  const origin = getRequestOrigin(req);

  if (!healthClientId) {
    return NextResponse.redirect(
      new URL(withBasePath("/login?error=server_misconfigured"), origin),
    );
  }

  const redirectUri = `${origin}${withBasePath("/api/auth/provider-id/callback")}`;
  const state = crypto.randomBytes(32).toString("hex");

  const authUrl = new URL(`${healthUrl}/oauth/redirect`);
  authUrl.searchParams.set("client_id", healthClientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("state", state);

  const res = NextResponse.redirect(authUrl.toString());
  res.cookies.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: shouldUseSecureCookie(req),
    sameSite: "lax",
    maxAge: 300,
    path: "/",
  });
  return res;
}
