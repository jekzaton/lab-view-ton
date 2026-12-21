import type { Metadata } from "next";
import { Inter, Noto_Sans_Thai } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./globals.css";
import { prisma } from "@/lib/prisma";
import { withBasePath } from "@/lib/api";
import { SettingsProvider } from "@/components/providers/SettingsProvider";

export const dynamic = "force-dynamic";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const notoThai = Noto_Sans_Thai({ subsets: ["thai"], variable: "--font-thai" });

const FALLBACK_TITLE = "LabView HIS";
const FALLBACK_HOSPITAL = "โรงพยาบาลยางตลาด";

async function getInitialSettings(): Promise<Record<string, string>> {
  try {
    const rows = await prisma.systemSetting.findMany({
      select: { key: true, value: true },
    });
    const map: Record<string, string> = {};
    for (const r of rows) {
      map[r.key] = r.value;
    }
    return map;
  } catch {
    return {};
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getInitialSettings();
  const appTitle = settings.app_title?.trim() || FALLBACK_TITLE;
  const hospitalName = settings.hospital_name?.trim() || FALLBACK_HOSPITAL;

  return {
    title: `${appTitle} — ${hospitalName}`,
    description: "Hospital Lab Viewer with Provider ID, Prisma@6 & Dual-DB",
    icons: {
      icon: withBasePath("/images/logo/lghos.png"),
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialSettings = await getInitialSettings();

  return (
    <html
      lang="th"
      suppressHydrationWarning
      className={`${inter.variable} ${notoThai.variable}`}
    >
      <body className="font-sans antialiased min-h-dvh">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <SettingsProvider initialSettings={initialSettings}>
            {children}
          </SettingsProvider>
          <ToastContainer
            position="top-right"
            autoClose={3500}
            newestOnTop
            closeOnClick
            pauseOnHover
            theme="colored"
            limit={3}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
