"use client";

import { useState } from "react";
import { Archive, ArchiveRestore, Plus, Tag } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { JobTitle } from "@/features/operations/domain";
import { createJobTitle, setJobTitleActive } from "@/features/operations/actions";
import { useText } from "./providers";

export function JobTitleDialog({
  titles,
  onClose,
  onCreated,
  onChanged,
}: {
  titles: JobTitle[];
  onClose: () => void;
  onCreated?: (title: JobTitle) => void;
  onChanged?: () => void;
}) {
  const t = useText();
  const [items, setItems] = useState<JobTitle[]>(titles);
  const [busy, setBusy] = useState(false);
  const [toggling, setToggling] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const code = String(form.get("code") ?? "").trim();

    try {
      const created = await createJobTitle({ name, code });
      setItems((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      onCreated?.(created);
      onChanged?.();
      toast.success(t("تمت إضافة المسمى الوظيفي", "Job title added"));
      formElement.reset();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t("تعذّر الحفظ", "Save failed"));
    } finally {
      setBusy(false);
    }
  }

  async function toggle(title: JobTitle) {
    setToggling(title.id);
    setError("");
    try {
      await setJobTitleActive({ id: title.id, is_active: !title.is_active });
      setItems((prev) =>
        prev.map((item) => (item.id === title.id ? { ...item, is_active: !item.is_active } : item)),
      );
      onChanged?.();
      toast.success(
        title.is_active
          ? t("تمت أرشفة المسمى", "Job title archived")
          : t("تمت استعادة المسمى", "Job title restored"),
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t("تعذّر الحفظ", "Save failed"));
    } finally {
      setToggling(null);
    }
  }

  const activeCount = items.filter((item) => item.is_active).length;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent dir={t("rtl", "ltr")} className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogTitle>{t("المسميات الوظيفية", "Job titles")}</DialogTitle>
        <DialogDescription>
          {t(
            "أضف مسميات جديدة لتظهر مباشرة في نماذج الموظفين والفلاتر. الأرشفة تخفي المسمى من القوائم الجديدة وتحفظ سجلات الموظفين المرتبطين به.",
            "Add titles to use in employee forms and filters. Archiving hides a title from new selections while preserving linked employees.",
          )}
        </DialogDescription>

        <form onSubmit={submit} className="flex flex-col gap-4">
          <div className="field-grid">
            <label className="field">
              {t("اسم المسمى الوظيفي", "Job title name")}
              <input name="name" required minLength={2} maxLength={80} />
            </label>
            <label className="field">
              {t("الرمز (اختياري)", "Code (optional)")}
              <input name="code" maxLength={40} dir="ltr" />
            </label>
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy}>
              <Plus />
              {busy ? t("جارٍ الإضافة…", "Adding…") : t("إضافة مسمى", "Add title")}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              {t("إغلاق", "Close")}
            </Button>
          </div>
        </form>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {t(
                `${items.length} مسمى · ${activeCount} نشط`,
                `${items.length} titles · ${activeCount} active`,
              )}
            </span>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t("المسمى", "Title")}</th>
                  <th>{t("الرمز", "Code")}</th>
                  <th>{t("الحالة", "Status")}</th>
                  <th>{t("الإجراء", "Action")}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((title) => (
                  <tr key={title.id}>
                    <td>{title.name}</td>
                    <td>{title.code || "—"}</td>
                    <td>
                      <span className={`badge ${title.is_active ? "badge-success" : "badge-info"}`}>
                        <span className="dot" />
                        {title.is_active ? t("نشط", "Active") : t("مؤرشف", "Archived")}
                      </span>
                    </td>
                    <td>
                      <Button
                        variant="ghost"
                        size="icon"
                        title={
                          title.is_active
                            ? t("أرشفة المسمى", "Archive title")
                            : t("استعادة المسمى", "Restore title")
                        }
                        disabled={toggling === title.id}
                        onClick={() => void toggle(title)}
                      >
                        {title.is_active ? <Archive size={14} /> : <ArchiveRestore size={14} />}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!items.length && (
              <div className="empty-state">
                <Tag />
                {t("لا توجد مسميات بعد", "No titles yet")}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
