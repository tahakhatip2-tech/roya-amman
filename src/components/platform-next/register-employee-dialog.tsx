"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Plus, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { JobTitle, PlatformData } from "@/features/operations/domain";
import { jobFieldsSchema } from "@/features/operations/domain";
import { registerEmployeeWithAccount } from "@/features/operations/actions";
import { collectJobDetails } from "@/features/operations/detail-form";
import { DynamicFields } from "./dynamic-fields";
import { jobTitleIcon } from "./job-title-icon";
import { JobTitleSlider } from "./job-title-slider";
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
  const selectedTitle = titleOptions.find((item) => item.id === jobTitleId);
  const parsedFields = jobFieldsSchema.safeParse(selectedTitle?.form_fields ?? []);
  const detailFields = parsedFields.success ? parsedFields.data : [];
  const accent = selectedTitle?.color || "#16a34a";
  const SelectedIcon = jobTitleIcon(selectedTitle?.icon ?? "sparkles");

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
        details: collectJobDetails(form),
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
      <DialogContent
        dir={t("rtl", "ltr")}
        className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"
        style={{ borderColor: `${accent}66` }}
      >
        <DialogTitle className="flex items-center gap-2">
          {!created && (
            <span className="title-color-chip" style={{ background: accent }}>
              <SelectedIcon size={14} />
            </span>
          )}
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

        {!created && (
          <div className="job-title-picker">
            <div className="job-title-picker-head">
              <span>{t("اختر المسمى الوظيفي", "Choose a job title")}</span>
              <Button type="button" variant="outline" size="sm" onClick={() => setShowTitles(true)}>
                <Plus size={14} />
                {t("مسمى جديد", "New title")}
              </Button>
            </div>
            <JobTitleSlider titles={titleOptions} value={jobTitleId} onChange={setJobTitleId} />
            {selectedTitle && (
              <div className="job-title-selected" style={{ borderColor: `${accent}59` }}>
                <span className="title-color-chip" style={{ background: accent }}>
                  <SelectedIcon size={14} />
                </span>
                <div>
                  <b>{selectedTitle.name}</b>
                  <p>
                    {detailFields.length
                      ? t(
                          `سيتم عرض ${detailFields.length} حقول خاصة بهذا المسمى في النموذج`,
                          `${detailFields.length} title-specific fields will be shown`,
                        )
                      : t(
                          "لا توجد حقول إضافية لهذا المسمى، يمكنك إضافتها من تخصيص المسمى",
                          "No extra fields for this title yet; add them from title customization",
                        )}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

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

            <DynamicFields key={jobTitleId} fields={detailFields} accent={accent} />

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
