"use client";

import type { JobDetails, JobField } from "@/features/operations/domain";
import { useText } from "./providers";

export function DynamicFields({
  fields,
  details = {},
  accent,
}: {
  fields: JobField[];
  details?: JobDetails;
  accent?: string;
}) {
  const t = useText();
  if (!fields.length) return null;

  return (
    <section
      className="job-dynamic"
      style={accent ? { borderColor: `${accent}59` } : undefined}
      aria-label={t("بيانات إضافية للمسمى", "Title details")}
    >
      <div className="job-dynamic-head">
        <span className="job-dynamic-dot" style={{ background: accent ?? "#16a34a" }} />
        {t("بيانات إضافية مطلوبة لهذا المسمى", "Extra details for this title")}
      </div>
      <div className="field-grid">
        {fields.map((field) => {
          const label = t(field.label_ar, field.label_en || field.label_ar);
          const name = `detail__${field.key}`;
          const stored = details[field.key];
          const defaultValue = typeof stored === "string" ? stored : "";
          const placeholder = t(field.placeholder_ar, field.placeholder_en || field.placeholder_ar);

          if (field.type === "checkbox") {
            return (
              <label className="field full job-check" key={field.key}>
                <input
                  type="checkbox"
                  name={name}
                  defaultChecked={stored === true}
                  required={field.required}
                />
                <span>{label}</span>
              </label>
            );
          }

          if (field.type === "select") {
            return (
              <label className="field" key={field.key}>
                {label}
                <select name={name} defaultValue={defaultValue} required={field.required}>
                  <option value="">{t("اختر…", "Select…")}</option>
                  {field.options.map((option) => (
                    <option value={option} key={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            );
          }

          if (field.type === "textarea") {
            return (
              <label className="field full" key={field.key}>
                {label}
                <textarea
                  name={name}
                  rows={3}
                  defaultValue={defaultValue}
                  placeholder={placeholder || undefined}
                  required={field.required}
                />
              </label>
            );
          }

          return (
            <label className="field" key={field.key}>
              {label}
              <input
                name={name}
                type={field.type}
                defaultValue={defaultValue}
                placeholder={placeholder || undefined}
                required={field.required}
                step={field.type === "number" ? "any" : undefined}
              />
            </label>
          );
        })}
      </div>
    </section>
  );
}
