"use client";

import { Leaf } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getBrowserSupabase } from "@/lib/supabase/browser";

type Mode = "login" | "signup" | "forgot";
type Language = "ar" | "en";

function safeNextPath(next: string | null): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return null;
  }
  if (next.startsWith("/worker") || next.startsWith("/staff") || next.startsWith("/auth")) {
    return null;
  }
  return next;
}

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

export function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [language, setLanguage] = useState<Language>("ar");
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const t = (ar: string, en: string) => (language === "ar" ? ar : en);

  async function destination() {
    const supabase = getBrowserSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();

    const requested = safeNextPath(searchParams.get("next"));

    if (data?.role === "employee") {
      router.replace("/worker");
    } else if (data?.role) {
      router.replace(requested ?? "/manage?section=employees");
    } else {
      router.replace("/news");
    }
    router.refresh();
  }

  useEffect(() => {
    const callbackError = searchParams.get("error");
    if (callbackError) {
      setError(callbackError);
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    void getBrowserSupabase()
      .auth.getUser()
      .then(({ data }) => {
        if (active && data.user) {
          void destination();
        }
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      z.email().parse(email);
      const supabase = getBrowserSupabase();
      const origin = window.location.origin;
      const callbackNext = encodeURIComponent(safeNextPath(searchParams.get("next")) ?? "/account");

      if (mode === "forgot") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${origin}/auth/callback?next=/reset-password`,
        });
        if (resetError) throw resetError;
        setNotice(
          t(
            "تحقق من بريدك الإلكتروني لإعادة تعيين كلمة المرور.",
            "Check your email for a password reset link.",
          ),
        );
      } else if (mode === "signup") {
        z.string().min(8).parse(password);
        const { data, error: signupError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${origin}/auth/callback?next=${callbackNext}`,
            data: { display_name: name },
          },
        });
        if (signupError) throw signupError;

        if (!data.session) {
          setNotice(
            t(
              "تحقق من بريدك الإلكتروني لتأكيد حسابك قبل تسجيل الدخول.",
              "Check your email to confirm your account before signing in.",
            ),
          );
        } else {
          await destination();
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        await destination();
      }
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "";

      setError(
        caught instanceof z.ZodError
          ? t(
              "يرجى إدخال بريد صحيح وكلمة مرور من ٨ أحرف على الأقل.",
              "Enter a valid email and a password of at least 8 characters.",
            )
          : message.includes("weak and easy to guess")
            ? t(
                "كلمة المرور ضعيفة أو شائعة جداً. استخدم كلمة مرور أقوى تحتوي على أحرف كبيرة وصغيرة وأرقام ورموز (مثل: Roya@2026!).",
                message,
              )
            : message || t("تعذر تسجيل الدخول", "Sign in failed"),
      );
    } finally {
      setBusy(false);
    }
  }

  async function social(provider: "google") {
    setError("");
    const { error: oauthError } = await getBrowserSupabase().auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
          safeNextPath(searchParams.get("next")) ?? "/account",
        )}`,
      },
    });
    if (oauthError) setError(oauthError.message);
  }

  return (
    <main className="auth-page" dir={language === "ar" ? "rtl" : "ltr"}>
      <div className="auth-form">
        <Brand t={t} />
        <h1>
          {mode === "signup"
            ? t("إنشاء حساب", "Create account")
            : mode === "forgot"
              ? t("استعادة كلمة المرور", "Reset password")
              : t("مرحباً بعودتك", "Welcome back")}
        </h1>
        <p>
          {t(
            "البوابة العامة للمواطنين وإدارة الشركات",
            "Public portal for citizens and company management",
          )}
        </p>

        <form onSubmit={submit} className="flex flex-col gap-4">
          {mode === "signup" && (
            <label className="field">
              {t("الاسم المعروض", "Display name")}
              <Input required value={name} onChange={(event) => setName(event.target.value)} />
            </label>
          )}
          <label className="field">
            {t("البريد الإلكتروني", "Email")}
            <Input
              type="email"
              autoComplete="email"
              dir="ltr"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          {mode !== "forgot" && (
            <label className="field">
              {t("كلمة المرور", "Password")}
              <Input
                type="password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                dir="ltr"
                required
                minLength={mode === "signup" ? 8 : 1}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
          )}
          {error && (
            <div role="alert" className="form-error">
              {error}
            </div>
          )}
          {notice && (
            <div role="status" className="text-success text-sm leading-7">
              {notice}
            </div>
          )}
          <Button type="submit" disabled={busy}>
            {busy
              ? t("يرجى الانتظار…", "Please wait…")
              : mode === "signup"
                ? t("إنشاء الحساب", "Create account")
                : mode === "forgot"
                  ? t("إرسال رابط الاستعادة", "Send reset link")
                  : t("تسجيل الدخول", "Sign in")}
          </Button>
        </form>

        {mode === "login" && (
          <Button
            variant="link"
            onClick={() => {
              setMode("forgot");
              setError("");
            }}
          >
            {t("نسيت كلمة المرور؟", "Forgot password?")}
          </Button>
        )}

        {mode !== "forgot" && (
          <>
            <div className="auth-divider">{t("أو المتابعة باستخدام", "Or continue with")}</div>
            <Button variant="outline" className="google-button" onClick={() => social("google")}>
              <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.4-4.96 6.73-4.96z"
                />
              </svg>
              {t("المتابعة باستخدام Google", "Continue with Google")}
            </Button>
          </>
        )}

        <Button
          variant="link"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setError("");
            setNotice("");
          }}
        >
          {mode === "login"
            ? t("ليس لديك حساب؟ إنشاء حساب", "No account? Create one")
            : t("العودة لتسجيل الدخول", "Back to sign in")}
        </Button>
        <Button variant="ghost" asChild>
          <Link href="/staff/login">
            {t("أنت موظف؟ الدخول إلى بوابة الموظفين", "Employee? Go to the staff portal")}
          </Link>
        </Button>
        <Button variant="ghost" asChild>
          <Link href="/">{t("استعراض البيئة التجريبية", "View sample environment")}</Link>
        </Button>
        <Button variant="ghost" onClick={() => setLanguage(language === "ar" ? "en" : "ar")}>
          {language === "ar" ? "English" : "عربي"}
        </Button>
      </div>
    </main>
  );
}
