"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";

import type { PlatformData } from "@/features/operations/domain";
import { useText } from "./providers";

type Props = {
  data: PlatformData;
  cityId?: string;
  layer?: string;
  large?: boolean;
};

function safe(text: string) {
  return text.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c,
  );
}

export default function OperationsMap({ data, cityId = "", layer = "all", large = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const t = useText();

  useEffect(() => {
    if (!ref.current) return;
    const city = data.cities.find((c) => c.id === cityId);
    const map = L.map(ref.current, { zoomControl: false }).setView(
      [city?.latitude ?? 31.965, city?.longitude ?? 35.909],
      13,
    );
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);
    L.control.zoom({ position: "bottomleft" }).addTo(map);
    const tokens = getComputedStyle(document.documentElement);
    const zoneColor = tokens.getPropertyValue("--map-zone").trim();
    const routeColor = tokens.getPropertyValue("--map-route").trim();
    const zones = data.zones.filter((z) => !cityId || z.city_id === cityId);

    if (layer === "all" || layer === "zones") {
      for (const z of zones) {
        L.circle([z.latitude, z.longitude], {
          radius: z.radius_m,
          color: zoneColor,
          weight: 1.5,
          fillOpacity: 0.1,
        })
          .addTo(map)
          .bindPopup(`<b>${safe(z.name)}</b>${safe(z.code)} · ${z.radius_m} m`);
        const employees = data.employees.filter((e) => e.zone_id === z.id);
        L.marker([z.latitude, z.longitude], {
          icon: L.divIcon({
            className: "map-pin zone",
            html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="3"/><path d="M5 21v-3a7 7 0 0 1 14 0v3"/></svg>',
            iconSize: [28, 28],
            iconAnchor: [14, 14],
          }),
        })
          .addTo(map)
          .bindPopup(
            `<b>${safe(z.name)}</b>${safe(t("الموظفون المعيّنون", "Assigned employees"))}: ${employees.length}<br>${employees.map((e) => safe(e.full_name)).join("<br>")}<br>${safe(t("مركز منطقة العمل، وليس موقع الموظف", "Zone centre, not employee GPS"))}`,
          );
      }
    }

    if (layer === "all" || layer === "vehicles") {
      for (const v of data.vehicles.filter(
        (v) => (!cityId || v.city_id === cityId) && v.latitude !== null && v.longitude !== null,
      )) {
        if (v.latitude === null || v.longitude === null) continue;
        L.marker([v.latitude, v.longitude], {
          icon: L.divIcon({
            className: "map-pin",
            html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 5h13v12H2zM15 9h4l3 4v4h-7"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
            iconSize: [29, 29],
            iconAnchor: [14, 14],
          }),
        })
          .addTo(map)
          .bindPopup(
            `<b>${safe(v.plate_number)}</b>${safe(v.category)}<br>${safe(t("موقع تجريبي مسجل", "Recorded sample location"))}`,
          );
      }
    }

    if (layer === "all" || layer === "routes") {
      for (const r of data.routes.filter((r) => !cityId || zones.some((z) => z.id === r.zone_id))) {
        const raw = r.coordinates;
        if (Array.isArray(raw)) {
          const points: L.LatLngTuple[] = [];
          for (const p of raw) {
            if (Array.isArray(p) && typeof p[0] === "number" && typeof p[1] === "number") {
              points.push([p[0], p[1]]);
            }
          }
          if (points.length > 1) {
            L.polyline(points, { color: routeColor, weight: 3, dashArray: "7 5" })
              .addTo(map)
              .bindPopup(safe(r.name));
          }
        }
      }
    }

    const resize = new ResizeObserver(() => map.invalidateSize());
    resize.observe(ref.current);

    return () => {
      resize.disconnect();
      map.remove();
    };
  }, [data, cityId, layer, t]);

  return (
    <div
      ref={ref}
      aria-label={t("خريطة مناطق العمل والمركبات", "Work zones and vehicle map")}
      className={large ? "operations-map large h-full" : "operations-map h-full"}
    />
  );
}
