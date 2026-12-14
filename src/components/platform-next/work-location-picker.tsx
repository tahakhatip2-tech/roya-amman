"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { LocateFixed } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useText } from "./providers";

const WorkLocationMap = dynamic(() => import("./work-location-map"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center text-xs text-muted-foreground">…</div>
  ),
});

export type WorkLocation = {
  latitude: number;
  longitude: number;
  radiusM: number;
};

export function WorkLocationPicker({
  value,
  onChange,
  fallback,
}: {
  value: WorkLocation;
  onChange: (value: WorkLocation) => void;
  fallback?: { latitude: number; longitude: number } | undefined;
}) {
  const t = useText();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function locate() {
    setError("");
    if (!navigator.geolocation) {
      setError(t("المتصفح لا يدعم تحديد الموقع الجغرافي", "Geolocation is not supported"));
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        onChange({
          ...value,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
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
      <div className="h-[250px] w-full overflow-hidden rounded-md border">
        <WorkLocationMap
          latitude={value.latitude}
          longitude={value.longitude}
          radiusM={value.radiusM}
          fallback={fallback}
          onChange={(latitude, longitude) => onChange({ ...value, latitude, longitude })}
        />
      </div>
      <div className="field-grid">
        <label className="field">
          {t("نطاق منطقة العمل (متر)", "Work zone radius (metres)")}
          <input
            type="number"
            min={20}
            max={50000}
            value={value.radiusM}
            onChange={(event) => onChange({ ...value, radiusM: Number(event.target.value) || 20 })}
          />
        </label>
        <div className="flex items-end">
          <Button
            type="button"
            variant="outline"
            onClick={locate}
            disabled={busy}
            className="w-full justify-center gap-2"
          >
            <LocateFixed size={15} />
            {busy
              ? t("جارٍ تحديد الموقع…", "Detecting location…")
              : t("استخدم موقعي الحالي", "Use my current location")}
          </Button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        {t(
          "انقر على الخريطة أو اسحب الدبوس لتحديد مركز منطقة العمل ونطاقها.",
          "Click the map or drag the pin to set the work-zone centre and radius.",
        )}
      </p>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
