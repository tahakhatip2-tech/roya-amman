"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { assignAccount } from "@/features/operations/actions";
import type { PlatformData } from "@/features/operations/domain";
import { useText } from "./providers";

export function AccountAssignment({ data }: { data: PlatformData }) {
  const t = useText();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await assignAccount({
        email: String(fields.get("email")),
        employeeId: String(fields.get("employeeId")),
        role: String(fields.get("role")) as "owner" | "manager" | "employee",
      });
      setMessage(t("تم ربط الحساب وتحديث الصلاحيات", "Account linked and role updated"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Assignment failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel mt-5">
      <div className="panel-heading">
        <h2>{t("ربط حسابات الموظفين والصلاحيات", "Employee accounts & roles")}</h2>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-4 p-5">
        <div className="field-grid">
          <label className="field">
            {t("الموظف", "Employee")}
            <select name="employeeId" required>
              <option value="">{t("اختر الموظف", "Select employee")}</option>
              {data.employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.full_name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {t("البريد الإلكتروني للحساب", "Account email")}
            <Input type="email" name="email" required dir="ltr" />
          </label>
          <label className="field">
            {t("الدور", "Role")}
            <select name="role" defaultValue="employee">
              <option value="employee">{t("موظف ميداني", "Field employee")}</option>
              <option value="manager">
                {t("مدير عمليات الشركة", "Company operations manager")}
              </option>
              <option value="owner">{t("مالك الشركة", "Company owner")}</option>
            </select>
          </label>
        </div>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="text-success text-sm">
            {message}
          </p>
        )}
        <Button disabled={busy || !data.employees.length} type="submit" className="self-start">
          {busy
            ? t("جارٍ الربط…", "Linking…")
            : t("ربط الحساب وحفظ الصلاحيات", "Link account & save role")}
        </Button>
      </form>
    </section>
  );
}
