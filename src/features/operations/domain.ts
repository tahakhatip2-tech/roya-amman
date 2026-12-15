import { z } from "zod";
import { distance, point } from "@turf/turf";
import type { Database } from "@/integrations/supabase/types";
export const DEMO_WORKSPACE = "00000000-0000-0000-0000-000000000001";
type Row<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
export type Employee = Row<"employees">;
export type Zone = Row<"cleaning_zones">;
export type JobTitle = Row<"job_titles">;
export type PlatformData = {
  workspaceId: string;
  workspaceName: string;
  demo: boolean;
  employees: Employee[];
  cities: Row<"cities">[];
  zones: Zone[];
  jobTitles: JobTitle[];
  vehicles: Row<"vehicles">[];
  routes: Row<"assigned_routes">[];
  facilities: Row<"landfill_facilities">[];
  waste: Row<"waste_collection_operations">[];
  alerts: Row<"notifications">[];
  summary: {
    employees: number;
    working: number;
    outside: number;
    absent: number;
    leave: number;
    vehicles: number;
    operating: number;
    maintenance: number;
    zones: number;
    waste: number;
    alerts: number;
  };
};
export const summarySchema = z.object({
  employees: z.number(),
  working: z.number(),
  outside: z.number(),
  absent: z.number(),
  leave: z.number(),
  vehicles: z.number(),
  operating: z.number(),
  maintenance: z.number(),
  zones: z.number(),
  waste: z.number(),
  alerts: z.number(),
});
export const sections = [
  "dashboard",
  "employees",
  "cities",
  "zones",
  "fleet",
  "facilities",
  "routes",
  "operations",
  "attendance",
  "reports",
  "notifications",
  "settings",
] as const;
export type Section = (typeof sections)[number];
export const sectionSchema = z.enum(sections);
export const recordSchema = z.object({
  entity: z.enum(["employees", "cities", "zones", "fleet", "facilities", "routes"]),
  id: z.uuid().optional(),
  name: z.string().trim().min(2).max(120),
  code: z.string().trim().max(40).default(""),
  city_id: z.string().default(""),
  zone_id: z.string().default(""),
  status: z.string().default(""),
  job_title: z.string().max(80).default(""),
  job_title_id: z.string().default(""),
  latitude: z.coerce.number().min(-90).max(90).default(31.9539),
  longitude: z.coerce.number().min(-180).max(180).default(35.9106),
  radius_m: z.coerce.number().int().positive().max(50000).default(500),
});
export type RecordInput = z.input<typeof recordSchema>;
export const jobTitleSchema = z.object({
  name: z.string().trim().min(2).max(80),
  code: z.string().trim().max(40).default(""),
});
export type JobTitleInput = z.input<typeof jobTitleSchema>;
export const employeeAccountSchema = z.object({
  name: z.string().trim().min(2).max(120),
  code: z.string().trim().max(40).default(""),
  phone: z.string().trim().min(6).max(32),
  password: z.string().min(8).max(72),
  job_title: z.string().trim().max(80).default(""),
  job_title_id: z.union([z.uuid(), z.literal("")]).default(""),
  city_id: z.string().default(""),
  zone_id: z.string().default(""),
  new_zone: z
    .object({
      name: z.string().trim().min(2).max(120),
      code: z.string().trim().max(40).default(""),
      latitude: z.coerce.number().min(-90).max(90),
      longitude: z.coerce.number().min(-180).max(180),
      radius_m: z.coerce.number().int().positive().max(50000),
    })
    .nullable()
    .default(null),
});
export type EmployeeAccountInput = z.input<typeof employeeAccountSchema>;
export function insideZone(
  lat: number,
  lng: number,
  zone: Pick<Zone, "latitude" | "longitude" | "radius_m">,
) {
  return (
    distance(point([lng, lat]), point([zone.longitude, zone.latitude]), { units: "meters" }) <=
    zone.radius_m
  );
}
export function attendanceAllowed(
  lat: number,
  lng: number,
  accuracy: number,
  zone: Pick<Zone, "latitude" | "longitude" | "radius_m">,
) {
  return accuracy >= 0 && accuracy <= 100 && insideZone(lat, lng, zone);
}
export const attendanceSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracy: z.number().min(0).max(100),
  type: z.enum(["check_in", "check_out"]),
  photo: z.string().max(7000000).startsWith("data:image/jpeg;base64,"),
});
export function netWeight(gross: number, tare: number) {
  if (!Number.isFinite(gross) || !Number.isFinite(tare) || gross < tare || tare < 0)
    throw new Error("Invalid weights");
  return gross - tare;
}
