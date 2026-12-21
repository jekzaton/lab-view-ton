"use client";
import { Loader2 } from "lucide-react";
import { ProfileHeroCard } from "@/components/profile/ProfileHeroCard";
import { ProfileInfoCard } from "@/components/profile/ProfileInfoCard";
import { ChangePasswordCard } from "@/components/profile/ChangePasswordCard";
import { useProfile } from "@/components/profile/useProfile";

export function ProfileClient() {
  const vm = useProfile();

  if (vm.loading && !vm.profile) {
    return (
      <div className="glass-panel rounded-3xl py-24 text-center text-slate-500">
        <Loader2 className="h-7 w-7 animate-spin mx-auto mb-3 text-teal-500" />
        <p className="text-sm font-medium">กำลังโหลดข้อมูลโปรไฟล์...</p>
      </div>
    );
  }

  if (!vm.profile) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Unified Hero + Profile Card */}
      <ProfileHeroCard
        profile={vm.profile}
        loading={vm.loading}
        onRefresh={vm.loadProfile}
      />

      {/* Equal-Height 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col">
          <ProfileInfoCard
            profile={vm.profile}
            form={vm.infoForm}
            isDirty={vm.isInfoDirty}
            saving={vm.savingInfo}
            onChange={vm.updateInfoField}
            onReset={vm.resetInfoForm}
            onSubmit={vm.saveInfo}
          />
        </div>

        <div className="lg:col-span-5 flex flex-col">
          <ChangePasswordCard
            saving={vm.savingPassword}
            onSubmit={vm.changePassword}
          />
        </div>
      </div>
    </div>
  );
}
