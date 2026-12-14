"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { usePlatform, useText } from "./providers";

export function SettingsPage() {
  const t = useText();
  const { user, language, setLanguage, dark, setDark } = usePlatform();
  const [name, setName] = useState("");

  async function save() {
    if (!user) return;
    const { error } = await getBrowserSupabase()
      .from("profiles")
      .update({ display_name: name, language })
      .eq("id", user.id);
    if (error) toast.error(error.message);
    else toast.success(t("تم حفظ الملف الشخصي", "Profile saved"));
  }

  return (
    <section className="panel">
      <div className="settings-row">
        <span>{t("اللغة", "Language")}</span>
        <div className="flex gap-2">
          <Button
            variant={language === "ar" ? "default" : "outline"}
            onClick={() => setLanguage("ar")}
          >
            العربية
          </Button>
          <Button
            variant={language === "en" ? "default" : "outline"}
            onClick={() => setLanguage("en")}
          >
            English
          </Button>
        </div>
      </div>
      <div className="settings-row">
        <span>{t("المظهر", "Appearance")}</span>
        <Button variant="outline" onClick={() => setDark(!dark)}>
          {dark ? t("فاتح", "Light") : t("داكن", "Dark")}
        </Button>
      </div>
      {user ? (
        <>
          <div className="settings-row">
            <span>{t("البريد الإلكتروني", "Email")}</span>
            <span dir="ltr" className="text-muted-foreground text-xs">
              {user.email}
            </span>
          </div>
          <div className="settings-row">
            <label htmlFor="profile-name">{t("الاسم المعروض", "Display name")}</label>
            <Input
              id="profile-name"
              className="max-w-60"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Button onClick={save} disabled={name.trim().length < 2}>
              {t("حفظ الملف الشخصي", "Save profile")}
            </Button>
          </div>
          <div className="settings-row">
            <span>{t("بوابة الحضور", "Attendance portal")}</span>
            <Button variant="outline" asChild>
              <Link href="/worker">{t("فتح بوابة الموظف", "Open employee portal")}</Link>
            </Button>
          </div>
        </>
      ) : (
        <div className="workspace-notice">
          <Link href="/auth" className="text-primary">
            {t("تسجيل الدخول لإدارة حسابك", "Sign in to manage your account")}
          </Link>
        </div>
      )}
    </section>
  );
}
