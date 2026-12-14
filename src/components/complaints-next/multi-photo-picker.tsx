"use client";

import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useText } from "@/components/platform-next/providers";
import { MAX_COMPLAINT_PHOTOS, MAX_PHOTO_BYTES } from "@/features/complaints/domain";

async function fileToResizedDataUrl(file: File): Promise<string> {
  if (file.size > MAX_PHOTO_BYTES * 2) {
    throw new Error("حجم الصورة كبير جداً");
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("تعذر قراءة الصورة"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("ملف غير صالح كصورة"));
      img.onload = () => {
        const maxDim = 1280;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable"));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function MultiPhotoPicker({
  photos,
  onChange,
  disabled = false,
}: {
  photos: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
}) {
  const t = useText();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  async function handleFiles(fileList: FileList | null) {
    if (!fileList?.length) return;
    setError("");
    const remaining = MAX_COMPLAINT_PHOTOS - photos.length;
    if (remaining <= 0) {
      setError(t("الحد الأقصى ٤ صور فقط", "Maximum 4 photos allowed"));
      return;
    }

    const selected = Array.from(fileList).slice(0, remaining);
    setProcessing(true);
    try {
      const converted = await Promise.all(selected.map(fileToResizedDataUrl));
      onChange([...photos, ...converted]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t("تعذر معالجة الصور", "Could not process images"),
      );
    } finally {
      setProcessing(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function removeAt(idx: number) {
    onChange(photos.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-foreground">
          {t("إرفاق صور (اختياري · حتى ٤ صور)", "Attach photos (optional · up to 4)")}
        </span>
        <span className="text-[11px] text-muted-foreground">
          {photos.length} / {MAX_COMPLAINT_PHOTOS}
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        disabled={disabled || processing || photos.length >= MAX_COMPLAINT_PHOTOS}
        onChange={(e) => void handleFiles(e.target.files)}
      />

      <div className="grid grid-cols-4 gap-2">
        {photos.map((src, i) => (
          <div
            key={i}
            className="relative aspect-square rounded-md border bg-muted overflow-hidden group"
          >
            <img
              src={src}
              alt={t(`صورة ${i + 1}`, `Photo ${i + 1}`)}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => removeAt(i)}
              disabled={disabled}
              aria-label={t("حذف الصورة", "Remove photo")}
              className="absolute top-1 end-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground grid place-items-center opacity-90 hover:opacity-100"
            >
              <X size={12} />
            </button>
          </div>
        ))}

        {photos.length < MAX_COMPLAINT_PHOTOS && (
          <Button
            type="button"
            variant="outline"
            disabled={disabled || processing}
            onClick={() => inputRef.current?.click()}
            className="aspect-square h-auto flex-col gap-1 border-dashed text-muted-foreground hover:text-foreground"
          >
            <ImagePlus size={18} />
            <span className="text-[10px]">
              {processing ? t("جارٍ الرفع…", "Loading…") : t("إضافة", "Add")}
            </span>
          </Button>
        )}
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
