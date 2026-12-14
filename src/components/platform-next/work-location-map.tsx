"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";

type Props = {
  latitude: number;
  longitude: number;
  radiusM: number;
  fallback?: { latitude: number; longitude: number } | undefined;
  onChange: (latitude: number, longitude: number) => void;
};

function pinIcon() {
  return L.divIcon({
    className: "map-pin zone",
    html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

export default function WorkLocationMap({
  latitude,
  longitude,
  radiusM,
  fallback,
  onChange,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const onChangeRef = useRef(onChange);

  onChangeRef.current = onChange;

  useEffect(() => {
    if (!containerRef.current) return;

    const startLat = Number.isFinite(latitude) ? latitude : (fallback?.latitude ?? 31.9539);
    const startLng = Number.isFinite(longitude) ? longitude : (fallback?.longitude ?? 35.9106);

    const map = L.map(containerRef.current, { zoomControl: true }).setView(
      [startLat, startLng],
      14,
    );
    mapRef.current = map;

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    const marker = L.marker([startLat, startLng], {
      draggable: true,
      icon: pinIcon(),
    }).addTo(map);

    const circle = L.circle([startLat, startLng], {
      radius: Math.max(20, radiusM),
      color: "#0f766e",
      weight: 2,
      fillOpacity: 0.15,
    }).addTo(map);

    markerRef.current = marker;
    circleRef.current = circle;

    function emit(lat: number, lng: number) {
      marker.setLatLng([lat, lng]);
      circle.setLatLng([lat, lng]);
      onChangeRef.current(lat, lng);
    }

    map.on("click", (event: L.LeafletMouseEvent) => emit(event.latlng.lat, event.latlng.lng));
    marker.on("dragend", () => {
      const point = marker.getLatLng();
      circle.setLatLng(point);
      onChangeRef.current(point.lat, point.lng);
    });

    const resize = new ResizeObserver(() => map.invalidateSize());
    resize.observe(containerRef.current);
    const timer = window.setTimeout(() => map.invalidateSize(), 180);

    return () => {
      window.clearTimeout(timer);
      resize.disconnect();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      circleRef.current = null;
    };
    // The map is created once; later prop changes are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    circleRef.current?.setRadius(Math.max(20, radiusM));
  }, [radiusM]);

  useEffect(() => {
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
    const marker = markerRef.current;
    const circle = circleRef.current;
    if (!marker || !circle) return;
    marker.setLatLng([latitude, longitude]);
    circle.setLatLng([latitude, longitude]);
    mapRef.current?.panTo([latitude, longitude]);
  }, [latitude, longitude]);

  return <div ref={containerRef} style={{ height: "100%", width: "100%" }} />;
}
