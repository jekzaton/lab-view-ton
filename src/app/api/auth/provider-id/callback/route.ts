import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import axios from "axios";
import { prisma } from "@/lib/prisma";
import { createSessionToken, cookieOptions, SESSION_COOKIE } from "@/lib/auth";
import { withBasePath } from "@/lib/api";
import { getClientIp, recordAuditLog } from "@/lib/audit";

const OAUTH_STATE_COOKIE = "provider_oauth_state";

function normalizeCid(value: string): string {
  return value.replace(/\D/g, "");
}

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value.trim()).digest("hex");
}

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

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

function clearOAuthState(res: NextResponse, secure: boolean) {
  res.cookies.set(OAUTH_STATE_COOKIE, "", {
    path: "/",
    maxAge: 0,
    httpOnly: true,
    sameSite: "lax",
    secure,
  });
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code")?.trim();
  const state = req.nextUrl.searchParams.get("state")?.trim();
  const savedState = req.cookies.get(OAUTH_STATE_COOKIE)?.value?.trim();
  const origin = getRequestOrigin(req);
  const isSecure = shouldUseSecureCookie(req);
  const ipAddress = getClientIp(req);

  const loginError = (errCode: string) => {
    const res = NextResponse.redirect(
      new URL(
        withBasePath(`/login?error=${encodeURIComponent(errCode)}`),
        origin,
      ),
    );
    clearOAuthState(res, isSecure);
    return res;
  };

  if (!code || !state || !savedState || !safeCompare(state, savedState)) {
    return loginError("invalid_state");
  }

  const healthUrl = (
    process.env.MOPH_HEALTH_ID_URL ?? "https://moph.id.th"
  ).replace(/\/+$/, "");
  const providerUrl = (
    process.env.MOPH_PROVIDER_ID_URL ?? "https://provider.id.th"
  ).replace(/\/+$/, "");
  const healthClientId = process.env.HEALTH_CLIENT_ID ?? "";
  const healthClientSecret = process.env.HEALTH_CLIENT_SECRET ?? "";
  const providerClientId = process.env.PROVIDER_CLIENT_ID ?? "";
  const providerSecretKey = process.env.PROVIDER_SECRET_KEY ?? "";

  if (
    !healthClientId ||
    !healthClientSecret ||
    !providerClientId ||
    !providerSecretKey
  ) {
    console.error(
      "[provider-id callback] Missing required OAuth environment variables",
    );
    return loginError("server_misconfigured");
  }

  // คำนวณ redirect_uri อัตโนมัติให้ตรงกับฝั่ง login/route.ts
  const redirectUri = `${origin}${withBasePath("/api/auth/provider-id/callback")}`;

  try {
    // 1. ขอ Health ID Access Token (application/x-www-form-urlencoded)
    const formData = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: healthClientId,
      client_secret: healthClientSecret,
    });

    const healthRes = await axios.post(
      `${healthUrl}/api/v1/token`,
      formData.toString(),
      {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        timeout: 15000,
      },
    );
    const healthAccessToken: string | undefined =
      healthRes.data?.data?.access_token;
    if (!healthAccessToken) return loginError("missing_health_token");

    // 2. ขอ Provider ID Access Token (JSON Body)
    const providerTokenRes = await axios.post(
      `${providerUrl}/api/v1/services/token`,
      {
        client_id: providerClientId,
        secret_key: providerSecretKey,
        token_by: "Health ID",
        token: healthAccessToken,
      },
      {
        headers: { "Content-Type": "application/json" },
        timeout: 15000,
        validateStatus: (s) => s < 500,
      },
    );
    if (providerTokenRes.status === 400) return loginError("no_provider_id");
    if (providerTokenRes.status !== 200) {
      return loginError("provider_token_failed");
    }

    const providerAccessToken: string | undefined =
      providerTokenRes.data?.data?.access_token;
    if (!providerAccessToken) return loginError("missing_provider_token");

    // 3. ดึง Profile จาก Provider ID (คืนค่า hash_cid แบบ SHA-256)
    const profileRes = await axios.get(
      `${providerUrl}/api/v1/services/profile`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${providerAccessToken}`,
          "client-id": providerClientId,
          "secret-key": providerSecretKey,
        },
        timeout: 15000,
      },
    );

    const profile = profileRes.data?.data;
    const hashCid: string | undefined = profile?.hash_cid
      ?.trim()
      ?.toLowerCase();
    const providerId: string | undefined = profile?.provider_id?.trim();
    if (!hashCid) return loginError("missing_cid");

    // 4. เทียบ hash_cid กับคอลัมน์ cid ในตาราง users (เฉพาะ active = 'Y')
    const activeUsers = await prisma.user.findMany({
      where: {
        active: "Y",
        cid: { not: null },
      },
      select: {
        id: true,
        code: true,
        pname: true,
        fname: true,
        lname: true,
        role: true,
        cid: true,
      },
    });

    const user = activeUsers.find((u) => {
      if (!u.cid) return false;
      const cleanCid = normalizeCid(u.cid);
      return cleanCid.length === 13 && safeCompare(sha256(cleanCid), hashCid);
    });

    if (!user) {
      await recordAuditLog({
        action: "LOGIN_FAILED",
        target: providerId ?? "unknown",
        detail:
          "พยายามเข้าสู่ระบบด้วย Provider ID แต่ไม่พบ cid ที่ตรงกันในระบบหรือถูกปิดใช้งาน",
        ipAddress,
      });
      return loginError("unauthorized_provider");
    }

    // 5. อัปเดตเวลาเข้าสู่ระบบล่าสุด
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const sessionUser = {
      id: user.id,
      code: user.code ?? "",
      name: `${user.pname}${user.fname} ${user.lname}`.trim(),
      role: user.role,
    };

    const token = await createSessionToken(sessionUser);

    await recordAuditLog({
      user: sessionUser,
      action: "LOGIN",
      target: user.code ?? user.cid ?? String(user.id),
      detail: "เข้าสู่ระบบด้วย Provider ID",
      ipAddress,
    });

    // Redirect ไปหน้า /lab หลังเข้าสู่ระบบสำเร็จ
    const res = NextResponse.redirect(new URL(withBasePath("/lab"), origin));
    clearOAuthState(res, isSecure);
    res.cookies.set(SESSION_COOKIE, token, cookieOptions(req));
    return res;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      console.error("[provider-id callback] Axios error:", {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message,
      });
    } else {
      console.error("[provider-id callback] Unexpected error:", err);
    }
    return loginError("provider_failed");
  }
}
