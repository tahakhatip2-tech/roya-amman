"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Plus, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { JobTitle, PlatformData } from "@/features/operations/domain";
import { registerEmployeeWithAccount } from "@/features/operations/actions";
import { useText } from "./providers";
import { JobTitleDialog } from "./job-title-dialog";
import { WorkLocationPicker, type WorkLocation } from "./work-location-picker";

type CreatedCredentials = { phone: string; password: string };

export function RegisterEmployeeDialog({
  data,
  onClose,
  onSaved,
}: {
  data: PlatformData;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const t = useText();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<CreatedCredentials | null>(null);
  const [city, setCity] = useState(data.cities[0]?.id ?? "");
  const [mode, setMode] = useState<"new" | "existing">("new");
  const [zoneId, setZoneId] = useState("");
  const [titleOptions, setTitleOptions] = useState<JobTitle[]>(data.jobTitles);
  const [jobTitleId, setJobTitleId] = useState(data.jobTitles.find((item) => item.is_active)?.id ?? "");
  const [showTitles, setShowTitles] = useState(false);
  const [location, setLocation] = useState<WorkLocation>({
    latitude: data.cities[0]?.latitude ?? 31.9539,
    longitude: data.cities[0]?.longitude ?? 35.9106,
    radiusM: 500,
  });

  const cityZones = data.zones.filter((zone) => !city || zone.city_id === city);

  function changeCity(next: string) {
    setCity(next);
    setZoneId("");
    const target = data.cities.find((item) => item.id === next);
    if (target) {
      setLocation((prev) => ({
        ...prev,
        latitude: target.latitude,
        longitude: target.longitude,
      }));
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirm") ?? "");

    if (password !== confirm) {
      setError(t("كلمتا المرور غير متطابقتين", "Passwords do not match"));
      setBusy(false);
      return;
    }
    if (mode === "existing" && !zoneId) {
      setError(t("يرجى اختيار منطقة عمل", "Please choose a work zone"));
      setBusy(false);
      return;
    }

    try {
      await registerEmployeeWithAccount({
        name,
        code: String(form.get("code") ?? ""),
        phone: String(form.get("phone") ?? ""),
        password,
        job_title: "",
        job_title_id: jobTitleId,
        city_id: city,
        zone_id: mode === "existing" ? zoneId : "",
        new_zone:
          mode === "new"
            ? {
                name: String(form.get("zone_name") ?? "").trim() || `${name} - منطقة عمل`,
                code: String(form.get("zone_code") ?? ""),
                latitude: location.latitude,
                longitude: location.longitude,
                radius_m: location.radiusM,
              }
            : null,
      });

      setCreated({ phone: String(form.get("phone") ?? ""), password });
      toast.success(t("تم إنشاء الموظف وحساب الدخول", "Employee and login account created"));
      await onSaved();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t("تعذّر الحفظ", "Save failed"));
    } finally {
      setBusy(false);
    }
  }

  async function copyCredentials() {
    if (!created) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const text = [
      t("بوابة الموظفين", "Employee portal"),
      `${t("رقم الهاتف", "Phone")}: ${created.phone}`,
      `${t("كلمة المرور", "Password")}: ${created.password}`,
      `${t("الرابط", "Link")}: ${origin}/staff/login`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t("تم نسخ بيانات الدخول", "Login details copied"));
    } catch {
      toast.error(t("تعذّر النسخ", "Could not copy"));
    }
  }

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent dir={t("rtl", "ltr")} className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogTitle>
          {created
            ? t("تم إنشاء حساب الموظف", "Employee account created")
            : t("تسجيل موظف جديد", "Register a new employee")}
        </DialogTitle>
        <DialogDescription>
          {created
            ? t(
                "سلّم بيانات الدخول التالية للموظف ليتمكن من الدخول إلى بوابة الموظفين.",
                "Hand these login details to the employee so they can access the staff portal.",
              )
            : t(
                "أنشئ بيانات الموظف وحدّد منطقة عمله على الخريطة، وسيُنشأ له حساب دخول تلقائياً.",
                "Create the employee, set their work zone on the map, and a login account is created automatically.",
              )}
        </DialogDescription>

        {created ? (
          <div className="flex flex-col gap-4">
            <div className="space-y-2 rounded-md border bg-muted/40 p-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{t("رقم الهاتف", "Phone")}</span>
                <b dir="ltr">{created.phone}</b>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{t("كلمة المرور", "Password")}</span>
                <b dir="ltr">{created.password}</b>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{t("رابط الدخول", "Login link")}</span>
                <b dir="ltr">/staff/login</b>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {t(
                "لن تُعرض كلمة المرور مرة أخرى. يُنصح بتغييرها بعد أول دخول.",
                "The password will not be shown again. Consider changing it after the first sign-in.",
              )}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={copyCredentials}>
                <Copy />
                {t("نسخ بيانات الدخول", "Copy login details")}
              </Button>
              <Button type="button" variant="outline" onClick={onClose}>
                {t("تم", "Done")}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-5">
            <div className="field-grid">
              <label className="field full">
                {t("الاسم الكامل", "Full name")}
                <input name="name" required minLength={2} maxLength={120} />
              </label>
              <label className="field">
                {t("الرقم الوظيفي", "Employee ID")}
                <input
                  name="code"
                  maxLength={40}
                  placeholder={t("تلقائي إن تُرك فارغاً", "Auto if blank")}
                />
              </label>
              <label className="field">
                {t("المسمى الوظيفي", "Job title")}
                <div className="flex gap-2">
                  <select
                    name="job_title_id"
                    className="flex-1"
                    value={jobTitleId}
                    onChange={(event) => setJobTitleId(event.target.value)}
                    required
                  >
                    <option value="">{t("اختر المسمى", "Select a title")}</option>
                    {titleOptions
                      .filter((item) => item.is_active || item.id === jobTitleId)
                      .map((item) => (
                        <option value={item.id} key={item.id}>
                          {item.name}
                        </option>
                      ))}
                  </select>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    title={t("إضافة مسمى وظيفي", "Add a job title")}
                    aria-label={t("إضافة مسمى وظيفي", "Add a job title")}
                    onClick={() => setShowTitles(true)}
                  >
                    <Plus size={14} />
                  </Button>
                </div>
              </label>
              <label className="field">
                {t("رقم الهاتف", "Phone number")}
                <input
                  name="phone"
                  type="tel"
                  dir="ltr"
                  autoComplete="tel"
                  required
                  placeholder="07xxxxxxxx"
                />
              </label>
              <label className="field">
                {t("كلمة المرور", "Password")}
                <input
                  name="password"
                  type="password"
                  dir="ltr"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </label>
              <label className="field">
                {t("تأكيد كلمة المرور", "Confirm password")}
                <input
                  name="confirm"
                  type="password"
                  dir="ltr"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </label>
              <label className="field">
                {t("المدينة", "City")}
                <select
                  name="city_id"
                  value={city}
                  onChange={(event) => changeCity(event.target.value)}
                >
                  <option value="">{t("غير معيّنة", "Unassigned")}</option>
                  {data.cities.map((item) => (
                    <option value={item.id} key={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                {t("طريقة تحديد منطقة العمل", "Work zone method")}
                <select
                  name="zone_mode"
                  value={mode}
                  onChange={(event) => setMode(event.target.value as "new" | "existing")}
                >
                  <option value="new">{t("تحديد على الخريطة", "Pick on the map")}</option>
                  <option value="existing">
                    {t("اختيار منطقة موجودة", "Use an existing zone")}
                  </option>
                </select>
              </label>
            </div>

            {mode === "existing" ? (
              <label className="field">
                {t("منطقة العمل", "Work zone")}
                <select value={zoneId} onChange={(event) => setZoneId(event.target.value)} required>
                  <option value="">{t("اختر المنطقة", "Select a zone")}</option>
                  {cityZones.map((zone) => (
                    <option value={zone.id} key={zone.id}>
                      {zone.name} · {zone.code}
                    </option>
                  ))}
                </select>
                {!cityZones.length && (
                  <span className="text-xs text-muted-foreground mt-1">
                    {t(
                      "لا توجد مناطق في هذه المدينة. استخدم التحديد على الخريطة.",
                      "No zones in this city. Use the map picker instead.",
                    )}
                  </span>
                )}
              </label>
            ) : (
              <div className="flex flex-col gap-4 rounded-md border p-3">
                <div className="field-grid">
                  <label className="field">
                    {t("اسم منطقة العمل", "Work zone name")}
                    <input
                      name="zone_name"
                      maxLength={120}
                      placeholder={t("تلقائي", "Automatic")}
                    />
                  </label>
                  <label className="field">
                    {t("رمز المنطقة", "Zone code")}
                    <input name="zone_code" maxLength={40} placeholder={t("تلقائي", "Automatic")} />
                  </label>
                </div>
                <WorkLocationPicker
                  value={location}
                  onChange={setLocation}
                  fallback={data.cities.find((item) => item.id === city)}
                />
              </div>
            )}

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={busy}>
                <Save />
                {busy
                  ? t("جارٍ الإنشاء…", "Creating…")
                  : t("إنشاء الموظف وحساب الدخول", "Create employee & account")}
              </Button>
              <Button type="button" variant="outline" onClick={onClose}>
                {t("إلغاء", "Cancel")}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
      </Dialog>
      {showTitles && (
        <JobTitleDialog
          titles={titleOptions}
          onClose={() => setShowTitles(false)}
          onCreated={(created) => {
            setTitleOptions((prev) => [...prev, created]);
            setJobTitleId(created.id);
          }}
          onChanged={() => void onSaved()}
        />
      )}
    </>
  );
}
