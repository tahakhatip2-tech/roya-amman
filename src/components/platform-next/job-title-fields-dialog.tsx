"use client";

import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  jobFieldsSchema,
  type JobField,
  type JobTitle,
} from "@/features/operations/domain";
import { updateJobTitle } from "@/features/operations/actions";
import {
  defaultJobTitleColor,
  isHexColor,
  jobTitleIcon,
  jobTitleIconOptions,
} from "./job-title-icon";
import { useText } from "./providers";

const typeOptions = [
  { value: "text", ar: "نص", en: "Text" },
  { value: "number", ar: "رقم", en: "Number" },
  { value: "date", ar: "تاريخ", en: "Date" },
  { value: "tel", ar: "هاتف", en: "Phone" },
  { value: "email", ar: "بريد إلكتروني", en: "Email" },
  { value: "textarea", ar: "نص طويل", en: "Long text" },
  { value: "select", ar: "قائمة اختيار", en: "Select" },
  { value: "checkbox", ar: "مربع تأكيد", en: "Checkbox" },
] as const;

function emptyField(): JobField {
  return {
    key: `f_${Math.random().toString(36).slice(2, 10)}`,
    label_ar: "",
    label_en: "",
    type: "text",
    required: false,
    options: [],
    placeholder_ar: "",
    placeholder_en: "",
  };
}

export function JobTitleFieldsDialog({
  title,
  onClose,
  onSaved,
}: {
  title: JobTitle;
  onClose: () => void;
  onSaved: (updated: JobTitle) => void;
}) {
  const t = useText();
  const parsed = jobFieldsSchema.safeParse(title.form_fields);
  const [fields, setFields] = useState<JobField[]>(parsed.success ? parsed.data : []);
  const [color, setColor] = useState(isHexColor(title.color) ? title.color : defaultJobTitleColor);
  const [icon, setIcon] = useState(title.icon || "sparkles");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const Icon = jobTitleIcon(icon);

  function patch(index: number, changes: Partial<JobField>) {
    setFields((prev) => prev.map((field, i) => (i === index ? { ...field, ...changes } : field)));
  }

  function remove(index: number) {
    setFields((prev) => prev.filter((_, i) => i !== index));
  }

  async function save() {
    if (fields.some((field) => field.type === "select" && !field.options.length)) {
      setError(t("حقول القائمة تحتاج خياراً واحداً على الأقل", "Select fields need at least one option"));
      return;
    }
    const checked = jobFieldsSchema.safeParse(fields);
    if (!checked.success) {
      setError(t("تأكد من تسمية كل حقل وخياراته", "Every field needs a name and its options"));
      return;
    }
    setBusy(true);
    setError("");
    try {
      const updated = await updateJobTitle({
        id: title.id,
        color,
        icon,
        form_fields: checked.data,
      });
      onSaved(updated);
      toast.success(t("تم حفظ حقول المسمى", "Title fields saved"));
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t("تعذّر الحفظ", "Save failed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent dir={t("rtl", "ltr")} className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogTitle>
          <span className="inline-flex items-center gap-2">
            <span className="title-color-chip" style={{ background: color }}>
              <Icon size={14} />
            </span>
            {t("تخصيص المسمى", "Customize title")} · {title.name}
          </span>
        </DialogTitle>
        <DialogDescription>
          {t(
            "اختر لون وأيقونة المسمى، وأضف الحقول التي تظهر في نموذج تسجيل الموظف لهذا المسمى فقط.",
            "Choose the title colour and icon, then add the fields shown only for this title in the employee form.",
          )}
        </DialogDescription>

        <div className="field-grid">
          <label className="field">
            {t("لون المسمى", "Title colour")}
            <input
              type="color"
              value={color}
              onChange={(event) => setColor(event.target.value)}
              className="title-color-input"
            />
          </label>
          <label className="field">
            {t("أيقونة المسمى", "Title icon")}
            <select value={icon} onChange={(event) => setIcon(event.target.value)}>
              {jobTitleIconOptions.map((option) => (
                <option value={option.key} key={option.key}>
                  {t(option.ar, option.en)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="job-field-editor">
          <div className="flex items-center justify-between text-sm">
            <b>{t("حقول المسمى", "Title fields")}</b>
            <span className="text-xs text-muted-foreground">
              {t(`${fields.length} حقل`, `${fields.length} fields`)}
            </span>
          </div>
          {fields.map((field, index) => (
            <div className="job-field-row" key={field.key}>
              <input
                value={field.label_ar}
                onChange={(event) => patch(index, { label_ar: event.target.value })}
                placeholder={t("اسم الحقل", "Field name")}
                maxLength={80}
                required
              />
              <select
                value={field.type}
                onChange={(event) =>
                  patch(index, { type: event.target.value as JobField["type"] })
                }
              >
                {typeOptions.map((option) => (
                  <option value={option.value} key={option.value}>
                    {t(option.ar, option.en)}
                  </option>
                ))}
              </select>
              <label className="job-field-required">
                <input
                  type="checkbox"
                  checked={field.required}
                  onChange={(event) => patch(index, { required: event.target.checked })}
                />
                {t("مطلوب", "Required")}
              </label>
              {field.type === "select" && (
                <input
                  value={field.options.join("، ")}
                  onChange={(event) =>
                    patch(index, {
                      options: event.target.value
                        .split(/[,،]/)
                        .map((option) => option.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder={t("الخيارات مفصولة بفاصلة", "Comma-separated options")}
                />
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => remove(index)}
                aria-label={t("حذف الحقل", "Remove field")}
              >
                <Trash2 size={14} />
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" onClick={() => setFields((prev) => [...prev, emptyField()])}>
            <Plus />
            {t("إضافة حقل", "Add field")}
          </Button>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => void save()} disabled={busy}>
            <Save />
            {busy ? t("جارٍ الحفظ…", "Saving…") : t("حفظ التخصيص", "Save customization")}
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            {t("إلغاء", "Cancel")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
