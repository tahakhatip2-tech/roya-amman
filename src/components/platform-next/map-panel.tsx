"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Map, Truck, Users, Route as RouteIcon, Maximize2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { PlatformData } from "@/features/operations/domain";
import { useText } from "./providers";
import { PlatformLink } from "./shell";

const OperationsMap = dynamic(() => import("./map"), { ssr: false });

export function MapPanel({ data, large = false }: { data: PlatformData; large?: boolean }) {
  const t = useText();
  const [city, setCity] = useState("");
  const [layer, setLayer] = useState("all");

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>
            {t("خريطة العمليات", "Operations map")}
            <span className={`badge ${data.demo ? "badge-info" : "badge-success"}`}>
              <span className="dot" />
              {data.demo
                ? t("مواقع تجريبية", "Sample locations")
                : t("مناطق مسجلة", "Registered zones")}
            </span>
          </h2>
        </div>
        {!large && (
          <PlatformLink section="operations" privateMode={!data.demo}>
            <Maximize2 size={14} />
            {t("عرض موسّع", "Expand")}
          </PlatformLink>
        )}
      </div>
      <div className="map-toolbar">
        <div className="map-tabs">
          {[
            ["all", t("الكل", "All"), Map],
            ["zones", t("مناطق العمل", "Work zones"), Users],
            ["vehicles", t("المركبات", "Vehicles"), Truck],
            ["routes", t("المسارات", "Routes"), RouteIcon],
          ].map(([id, label, Icon]) => {
            const C = Icon as typeof Map;
            return (
              <Button
                key={String(id)}
                variant={layer === id ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setLayer(String(id))}
              >
                <C size={12} />
                {String(label)}
              </Button>
            );
          })}
        </div>
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          aria-label={t("المدينة على الخريطة", "Map city")}
        >
          <option value="">{t("جميع المدن", "All cities")}</option>
          {data.cities.map((c) => (
            <option value={c.id} key={c.id}>
              {t(c.name, c.name_en || c.name)}
            </option>
          ))}
        </select>
      </div>
      <div className={`map-stage ${large ? "large" : ""}`}>
        <OperationsMap data={data} cityId={city} layer={layer} large={large} />
      </div>
      <div className="map-legend">
        <span>
          <span className="dot text-success" />
          {t("مناطق العمل", "Work zones")}
        </span>
        <span>
          <span className="dot text-info" />
          {t("المركبات", "Vehicles")}
        </span>
        <span>
          <RouteIcon size={11} className="text-info" />
          {t("المسارات المعيّنة", "Assigned routes")}
        </span>
        <span className="ms-auto">
          {t("مراكز المناطق لا تمثل موقع الموظف", "Zone centres are not employee locations")}
        </span>
      </div>
    </section>
  );
}
