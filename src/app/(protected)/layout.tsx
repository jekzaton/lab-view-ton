"use client";
import { AppShell } from "@/components/layout/AppShell";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell>
      <div className="w-full space-y-6 animate-in fade-in duration-200">
        {children}
      </div>
    </AppShell>
  );
}
