"use client";

import { useState } from "react";
import { LocateFixed, MapPin, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useText } from "@/components/platform-next/providers";

export type GpsCoords = {
  latitude: number;
  longitude: number;
  accuracy_m: number;
};

export function GpsLocationPicker({
  value,
  onChange,
  disabled = false,
}: {
  value: GpsCoords | null;
  onChange: (coords: GpsCoords | null) => void;
  disabled?: boolean;
}) {
  const t = useText();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function locate() {
    setError("");
    if (!navigator.geolocation) {
      setError(
        t("المتصفح لا يدعم تحديد الموقع الجغرافي", "Geolocation is not supported by this browser"),
      );
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy_m: Math.round(pos.coords.accuracy),
        });
        setBusy(false);
      },
      (err) => {
        setError(
          err.code === err.PERMISSION_DENIED
            ? t(
                "يرجى السماح بالوصول إلى الموقع من إعدادات المتصفح",
                "Please allow location access in browser settings",
              )
            : err.message,
        );
        setBusy(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-foreground">
          {t("الموقع الجغرافي (GPS)", "Location (GPS)")}
        </span>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            disabled={disabled}
            className="text-[11px] text-muted-foreground hover:text-destructive inline-flex items-center gap-1"
          >
            <X size={12} />
            {t("إزالة الموقع", "Clear")}
          </button>
        )}
      </div>

      {!value ? (
        <Button
          type="button"
          variant="outline"
          onClick={locate}
          disabled={disabled || busy}
          className="w-full justify-center gap-2"
        >
          <LocateFixed size={15} />
          {busy
            ? t("جارٍ تحديد الموقع…", "Detecting location…")
            : t("تحديد موقعي الحالي عبر GPS", "Detect my current GPS location")}
        </Button>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-md border bg-muted/40 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 text-success font-medium">
            <MapPin size={15} />
            <span>{t("تم التقاط الموقع بنجاح", "Location captured")}</span>
          </div>
          <span className="text-muted-foreground font-mono text-[11px]" dir="ltr">
            {value.latitude.toFixed(5)}, {value.longitude.toFixed(5)} (±{value.accuracy_m}m)
          </span>
        </div>
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
