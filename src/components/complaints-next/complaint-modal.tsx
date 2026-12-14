"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MessageSquarePlus, Lightbulb, AlertCircle, Send, LogIn } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { usePlatform, useText } from "@/components/platform-next/providers";
import {
  complaintCategories,
  complaintSchema,
  type ComplaintType,
} from "@/features/complaints/domain";
import { submitComplaint } from "@/features/complaints/actions";
import { MultiPhotoPicker } from "./multi-photo-picker";
import { GpsLocationPicker, type GpsCoords } from "./gps-location-picker";

export function ComplaintModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useText();
  const { user, language } = usePlatform();
  const router = useRouter();

  const [type, setType] = useState<ComplaintType>("complaint");
  const [category, setCategory] = useState<string>(complaintCategories[0]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [gps, setGps] = useState<GpsCoords | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function resetForm() {
    setType("complaint");
    setCategory(complaintCategories[0]);
    setTitle("");
    setDescription("");
    setPhotos([]);
    setGps(null);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const parsed = complaintSchema.safeParse({
      type,
      category,
      title,
      description,
      photos,
      latitude: gps?.latitude ?? null,
      longitude: gps?.longitude ?? null,
      accuracy_m: gps?.accuracy_m ?? null,
    });

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ??
          t("يرجى التحقق من الحقول المطلوبة", "Please check required fields"),
      );
      return;
    }

    setBusy(true);
    try {
      await submitComplaint(parsed.data);
      toast.success(
        type === "complaint"
          ? t(
              "تم استلام شكواك بنجاح، شكراً لتعاونك",
              "Your complaint has been submitted successfully",
            )
          : t(
              "تم استلام اقتراحك بنجاح، نقدّر مساهمتك",
              "Your suggestion has been submitted successfully",
            ),
      );
      resetForm();
      onOpenChange(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("تعذر إرسال الطلب", "Submission failed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-lg max-h-[90vh] overflow-y-auto"
        dir={language === "ar" ? "rtl" : "ltr"}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <MessageSquarePlus className="text-primary" size={20} />
            {t("رفع شكوى أو اقتراح — رؤية عمان", "Submit a Complaint or Suggestion")}
          </DialogTitle>
          <DialogDescription>
            {t(
              "ساهم معنا في تحسين مستوى النظافة والخدمات في مدينتك عبر إرسال ملاحظتك مع الصور والموقع.",
              "Help us improve cleanliness and city services by sharing details, photos, and GPS location.",
            )}
          </DialogDescription>
        </DialogHeader>

        {!user ? (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-accent text-primary grid place-items-center">
              <LogIn size={22} />
            </div>
            <div className="space-y-1">
              <p className="font-medium text-sm">
                {t(
                  "يرجى تسجيل الدخول لرفع شكوى أو اقتراح",
                  "Please sign in to submit a complaint or suggestion",
                )}
              </p>
              <p className="text-xs text-muted-foreground">
                {t(
                  "يتيح لك التسجيل متابعة حالة طلباتك من صفحة حسابك الشخصي.",
                  "Signing in lets you track your submissions from your account page.",
                )}
              </p>
            </div>
            <Button asChild onClick={() => onOpenChange(false)}>
              <Link href="/auth">{t("تسجيل الدخول / إنشاء حساب", "Sign in / Create account")}</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pt-1">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType("complaint")}
                className={`flex items-center justify-center gap-2 rounded-md border p-2.5 text-xs font-medium transition-colors ${
                  type === "complaint"
                    ? "border-primary bg-accent text-primary"
                    : "bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                <AlertCircle size={15} />
                {t("شكوى / بلاغ", "Complaint")}
              </button>
              <button
                type="button"
                onClick={() => setType("suggestion")}
                className={`flex items-center justify-center gap-2 rounded-md border p-2.5 text-xs font-medium transition-colors ${
                  type === "suggestion"
                    ? "border-primary bg-accent text-primary"
                    : "bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                <Lightbulb size={15} />
                {t("اقتراح تطويري", "Suggestion")}
              </button>
            </div>

            <label className="field">
              <span>{t("التصنيف", "Category")}</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={busy}
              >
                {complaintCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>{t("العنوان", "Title")}</span>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t(
                  "مثال: تراكم نفايات قرب دوار المدينة",
                  "e.g. Waste accumulation near main square",
                )}
                minLength={4}
                maxLength={120}
                required
                disabled={busy}
              />
            </label>

            <label className="field">
              <span>{t("التفاصيل", "Details")}</span>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t(
                  "اشرح الموقع الدقيق والتفاصيل لمساعدة فرقنا الميدانية…",
                  "Describe the exact location and details…",
                )}
                rows={4}
                minLength={10}
                maxLength={2000}
                required
                disabled={busy}
              />
            </label>

            <MultiPhotoPicker photos={photos} onChange={setPhotos} disabled={busy} />
            <GpsLocationPicker value={gps} onChange={setGps} disabled={busy} />

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t">
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
                disabled={busy}
              >
                {t("إلغاء", "Cancel")}
              </Button>
              <Button type="submit" disabled={busy} className="gap-2">
                <Send size={14} />
                {busy ? t("جارٍ الإرسال…", "Submitting…") : t("إرسال الآن", "Submit")}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
