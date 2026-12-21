"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { api } from "@/lib/api";
import type {
  PasswordFormValues,
  ProfileInfoForm,
  ProfileUser,
} from "@/components/profile/types";

function getErrorMessage(err: unknown, fallback: string): string {
  return (
    (err as { response?: { data?: { error?: string } } })?.response?.data
      ?.error ?? fallback
  );
}

function toInfoForm(user: ProfileUser): ProfileInfoForm {
  return {
    pname: user.pname ?? "",
    fname: user.fname ?? "",
    lname: user.lname ?? "",
    licenseno: user.licenseno ?? "",
  };
}

export function useProfile() {
  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [infoForm, setInfoForm] = useState<ProfileInfoForm>({
    pname: "",
    fname: "",
    lname: "",
    licenseno: "",
  });
  const [savedSnapshot, setSavedSnapshot] = useState<ProfileInfoForm>({
    pname: "",
    fname: "",
    lname: "",
    licenseno: "",
  });
  const [loading, setLoading] = useState(true);
  const [savingInfo, setSavingInfo] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/profile");
      const data: ProfileUser | undefined = res.data?.data;
      if (data) {
        setProfile(data);
        const mapped = toInfoForm(data);
        setInfoForm(mapped);
        setSavedSnapshot(mapped);
      }
    } catch {
      toast.error("โหลดข้อมูลโปรไฟล์ไม่สำเร็จ", {
        toastId: "profile-load-error",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/profile")
      .then((res) => {
        if (cancelled) return;
        const data: ProfileUser | undefined = res.data?.data;
        if (data) {
          setProfile(data);
          const mapped = toInfoForm(data);
          setInfoForm(mapped);
          setSavedSnapshot(mapped);
        }
      })
      .catch(() => {
        if (!cancelled) {
          toast.error("โหลดข้อมูลโปรไฟล์ไม่สำเร็จ", {
            toastId: "profile-load-error",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const isInfoDirty = useMemo(
    () =>
      infoForm.pname !== savedSnapshot.pname ||
      infoForm.fname !== savedSnapshot.fname ||
      infoForm.lname !== savedSnapshot.lname ||
      infoForm.licenseno !== savedSnapshot.licenseno,
    [infoForm, savedSnapshot],
  );

  const updateInfoField = useCallback(
    <K extends keyof ProfileInfoForm>(key: K, value: ProfileInfoForm[K]) => {
      setInfoForm((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const resetInfoForm = useCallback(() => {
    setInfoForm(savedSnapshot);
  }, [savedSnapshot]);

  const saveInfo = useCallback(async () => {
    if (!infoForm.fname.trim() || !infoForm.lname.trim()) {
      toast.warning("กรุณากรอกชื่อและนามสกุลให้ครบถ้วน", {
        toastId: "profile-info-validation",
      });
      return;
    }

    setSavingInfo(true);
    try {
      const res = await api.patch("/api/profile", {
        mode: "info",
        ...infoForm,
      });
      const updated: ProfileUser | undefined = res.data?.data;
      if (updated) {
        setProfile(updated);
        const mapped = toInfoForm(updated);
        setInfoForm(mapped);
        setSavedSnapshot(mapped);
      }
      toast.success("บันทึกข้อมูลโปรไฟล์เรียบร้อย", {
        toastId: "profile-info-saved",
      });
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "บันทึกข้อมูลโปรไฟล์ไม่สำเร็จ"), {
        toastId: "profile-info-error",
      });
    } finally {
      setSavingInfo(false);
    }
  }, [infoForm]);

  const changePassword = useCallback(
    async (values: PasswordFormValues): Promise<boolean> => {
      if (values.newPassword.length < 6) {
        toast.warning("รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร", {
          toastId: "password-min-len",
        });
        return false;
      }
      if (values.newPassword !== values.confirmPassword) {
        toast.warning("รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน", {
          toastId: "password-mismatch",
        });
        return false;
      }

      setSavingPassword(true);
      try {
        await api.patch("/api/profile", {
          mode: "password",
          newPassword: values.newPassword,
          confirmPassword: values.confirmPassword,
        });
        toast.success("เปลี่ยนรหัสผ่านใหม่เรียบร้อย", {
          toastId: "password-changed",
        });
        return true;
      } catch (err: unknown) {
        toast.error(getErrorMessage(err, "เปลี่ยนรหัสผ่านไม่สำเร็จ"), {
          toastId: "password-change-error",
        });
        return false;
      } finally {
        setSavingPassword(false);
      }
    },
    [],
  );

  return {
    profile,
    infoForm,
    isInfoDirty,
    loading,
    savingInfo,
    savingPassword,
    updateInfoField,
    resetInfoForm,
    saveInfo,
    changePassword,
    loadProfile,
  };
}
