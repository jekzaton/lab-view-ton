import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE = "labview_session";
const BASE_PATH = "/lab-view-yth";

// หน้าที่เข้าได้เฉพาะตอนยังไม่ Login (ถ้า Login อยู่แล้วจะเด้งไป /lab)
const AUTH_PAGES = ["/login"];

// API ที่เข้าได้โดยไม่ต้อง Login
const PUBLIC_API_PATHS = [
  "/api/auth/login",
  "/api/auth/logout",
  "/api/auth/provider-id",
  "/api/settings/public",
];

function stripBasePath(pathname: string): string {
  if (pathname === BASE_PATH) return "/";
  if (pathname.startsWith(`${BASE_PATH}/`)) {
    return pathname.slice(BASE_PATH.length);
  }
  return pathname;
}

function buildUrl(req: NextRequest, targetPath: string): URL {
  const url = req.nextUrl.clone();
  // Next.js proxy/middleware จัดการ basePath ให้เมื่อ clone จาก nextUrl อยู่แล้ว
  // แต่เช็กเพื่อความชัวร์กรณีมีหรือไม่มี basePath ใน runtime
  url.pathname = targetPath.startsWith("/") ? targetPath : `/${targetPath}`;
  url.search = "";
  return url;
}

function isStaticAsset(pathname: string): boolean {
  return (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/images/") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.startsWith("/icon.png") ||
    /\.(png|jpg|jpeg|svg|gif|webp|ico|css|js|woff2?)$/i.test(pathname)
  );
}

async function verifyToken(token: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) return null;
  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
    );
    return payload;
  } catch {
    return null;
  }
}

export async function proxy(req: NextRequest) {
  const rawPath = req.nextUrl.pathname;
  const pathname = stripBasePath(rawPath);

  // 1. ปล่อยผ่านไฟล์ Static และ Public API
  if (
    isStaticAsset(pathname) ||
    PUBLIC_API_PATHS.some((p) => pathname.startsWith(p))
  ) {
    return NextResponse.next();
  }

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const payload = token ? await verifyToken(token) : null;
  const isAuthenticated = Boolean(payload);

  // 2. กรณีอยู่หน้า /login (Auth Page)
  if (AUTH_PAGES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    if (isAuthenticated) {
      // Login อยู่แล้ว -> ห้ามกลับมาหน้า /login ส่งไป /lab ทันที
      return NextResponse.redirect(buildUrl(req, "/lab"));
    }

    // ถ้ามี cookie ค้างอยู่แต่ไม่ถูกต้อง/หมดอายุ -> ลบทิ้งแล้วให้อยู่หน้า /login
    if (token && !payload) {
      const res = NextResponse.next();
      res.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
      return res;
    }

    return NextResponse.next();
  }

  // 3. หน้าข้างในและ API อื่น ๆ: ถ้าไม่ได้ Login -> บล็อกทันที
  if (!isAuthenticated) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const res = NextResponse.redirect(buildUrl(req, "/login"));
    if (token) {
      res.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
    }
    return res;
  }

  // 4. ป้องกัน Non-Admin เข้าหน้าหรือ API ของ /admin
  if (
    (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) &&
    payload?.role !== "admin"
  ) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.redirect(buildUrl(req, "/lab"));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
