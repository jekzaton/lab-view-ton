"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import { api } from "@/lib/api";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { LoginHeroPanel } from "@/components/auth/LoginHeroPanel";
import { LoginCard } from "@/components/auth/LoginCard";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const err = params.get("error");
    if (err === "no_provider_id") {
      toast.error("บัญชี Health ID นี้ยังไม่ได้ลงทะเบียน Provider ID", {
        toastId: "login-err",
      });
    } else if (err === "unauthorized_provider") {
      toast.error("ไม่พบบัญชีผู้ใช้ในระบบ หรือถูกปิดใช้งาน กรุณาติดต่อ Admin", {
        toastId: "login-err",
      });
    } else if (err) {
      toast.error("เข้าสู่ระบบด้วย Provider ID ไม่สำเร็จ", {
        toastId: "login-err",
      });
    }
  }, [params]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/api/auth/login", { username, password });
      toast.success(`ยินดีต้อนรับ ${res.data?.user?.name ?? ""}`);
      router.push("/lab");
      router.refresh();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error ?? "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-dvh grid lg:grid-cols-12">
      <LoginHeroPanel />

      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10 relative">
        <div className="absolute top-6 right-6 z-10">
          <ThemeToggle />
        </div>

        <LoginCard
          username={username}
          password={password}
          loading={loading}
          onUsernameChange={setUsername}
          onPasswordChange={setPassword}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
