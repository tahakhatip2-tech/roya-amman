"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getBrowserSupabase } from "@/lib/supabase/browser";

export function ResetPasswordForm() {
  const [ready, setReady] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    void getBrowserSupabase()
      .auth.getUser()
      .then(({ data }) => {
        if (active) setReady(Boolean(data.user));
      });
    return () => {
      active = false;
    };
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("كلمتا المرور غير متطابقتين");
      return;
    }

    if (password.length < 8) {
      setError("يجب أن تكون كلمة المرور ٨ أحرف على الأقل");
      return;
    }

    const { error: updateError } = await getBrowserSupabase().auth.updateUser({ password });
    if (updateError) {
      setError(updateError.message);
    } else {
      setSuccess(true);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-form" onSubmit={submit}>
        <h1>تعيين كلمة مرور جديدة</h1>
        {success ? (
          <>
            <p className="text-success text-sm leading-7">تم تحديث كلمة المرور</p>
            <Button variant="outline" asChild>
              <Link href="/auth">تسجيل الدخول</Link>
            </Button>
          </>
        ) : ready === null ? (
          <p>جارٍ التحقق…</p>
        ) : ready ? (
          <>
            <label className="field">
              كلمة المرور الجديدة
              <Input
                required
                minLength={8}
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            <label className="field">
              تأكيد كلمة المرور
              <Input
                required
                type="password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
              />
            </label>
            <Button type="submit">حفظ كلمة المرور</Button>
          </>
        ) : (
          <>
            <p>افتح رابط الاستعادة الموجود في بريدك الإلكتروني.</p>
            <Button variant="outline" asChild>
              <Link href="/auth">تسجيل الدخول</Link>
            </Button>
          </>
        )}
        {error && <p className="form-error">{error}</p>}
      </form>
    </main>
  );
}
