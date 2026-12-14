"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Leaf } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { phoneToLoginEmail } from "@/lib/auth/login-email";

type Language = "ar" | "en";

function Brand({ t }: { t: (ar: string, en: string) => string }) {
  return (
    <div className="brand">
      <div className="brand-symbol">
        <Leaf strokeWidth={1.7} />
      </div>
      <div>
        <div className="brand-name">{t("رؤية عمان", "RU’YA AMMAN")}</div>
        <div className="brand-en">{t("RU’YA AMMAN", "SMART CITY OPERATIONS")}</div>
      </div>
    </div>
  );
}

export function EmployeeAuthForm() {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>("ar");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const t = (ar: string, en: string) => (language === "ar" ? ar : en);

  useEffect(() => {
    let active = true;
    void (async () => {
      const supabase = getBrowserSupabase();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active || !user) return;
      const { data: roleRow } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .limit(1)
        .maybeSingle();
      if (active && roleRow?.role === "employee") {
        router.replace("/worker");
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const email = phoneToLoginEmail(phone);
      if (!email) {
        setError(t("يرجى إدخال رقم هاتف صحيح", "Enter a valid phone number"));
        return;
      }

      const supabase = getBrowserSupabase();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError || !data.user) {
        const message = signInError?.message ?? "";
        setError(
          /invalid login credentials/i.test(message) || !message
            ? t("رقم الهاتف أو كلمة المرور غير صحيحة", "Incorrect phone number or password")
            : message,
        );
        return;
      }

      const { data: roleRow } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id)
        .limit(1)
        .maybeSingle();

      if (roleRow?.role !== "employee") {
        await supabase.auth.signOut();
        setError(
          t(
            "هذا الحساب ليس حساب موظف. استخدم البوابة العامة.",
            "This is not an employee account. Please use the public portal.",
          ),
        );
        return;
      }

      router.replace("/worker");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t("تعذر تسجيل الدخول", "Sign in failed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page" dir={language === "ar" ? "rtl" : "ltr"}>
      <div className="auth-form">
        <Brand t={t} />
        <h1>{t("بوابة الموظفين", "Employee Portal")}</h1>
        <p>
          {t(
            "دخول الكوادر الميدانية لمتابعة الحضور ومنطقة العمل",
            "Field staff sign in for attendance and work-zone access",
          )}
        </p>

        <form onSubmit={submit} className="flex flex-col gap-4">
          <label className="field">
            {t("رقم الهاتف", "Phone number")}
            <Input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              placeholder="07xxxxxxxx"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              required
            />
          </label>
          <label className="field">
            {t("كلمة المرور", "Password")}
            <Input
              type="password"
              autoComplete="current-password"
              dir="ltr"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {error && (
            <div role="alert" className="form-error">
              {error}
            </div>
          )}
          <Button type="submit" disabled={busy}>
            {busy ? t("يرجى الانتظار…", "Please wait…") : t("تسجيل الدخول", "Sign in")}
          </Button>
        </form>

        <p className="text-xs text-muted-foreground text-center">
          {t(
            "بيانات الدخول (الهاتف وكلمة المرور) تُسلَّم لك من إدارة شركتك.",
            "Your login details (phone and password) are provided by your company administration.",
          )}
        </p>

        <Button variant="link" asChild>
          <Link href="/auth">
            {t("الدخول إلى البوابة العامة (المواطنون)", "Go to the public portal (citizens)")}
          </Link>
        </Button>
        <Button variant="ghost" asChild>
          <Link href="/portal">{t("العودة لاختيار البوابة", "Back to portal selection")}</Link>
        </Button>
        <Button variant="ghost" onClick={() => setLanguage(language === "ar" ? "en" : "ar")}>
          {language === "ar" ? "English" : "عربي"}
        </Button>
      </div>
    </main>
  );
}
