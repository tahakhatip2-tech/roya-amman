"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { useText } from "./providers";

export function CreateWorkspaceForm() {
  const t = useText();
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error: err } = await getBrowserSupabase().rpc("create_workspace", {
      company_name: name,
    });
    if (err) setError(err.message);
    else router.refresh();
    setBusy(false);
  }

  return (
    <form onSubmit={create} className="auth-form mx-auto py-10">
      <h1>{t("إنشاء مساحة شركتك", "Create your company workspace")}</h1>
      <label className="field">
        {t("اسم الشركة", "Company name")}
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          minLength={2}
          maxLength={120}
          required
        />
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy}>
        {busy ? t("جارٍ الإنشاء…", "Creating…") : t("إنشاء مساحة الشركة", "Create workspace")}
      </Button>
    </form>
  );
}
