import { sections, type Section } from "./domain";

export const sectionTitles: Record<Section, { ar: string; en: string }> = {
  dashboard: { ar: "لوحة التحكم", en: "Dashboard" },
  employees: { ar: "إدارة الموظفين", en: "Employee management" },
  cities: { ar: "المدن والمناطق", en: "Cities & districts" },
  zones: { ar: "مناطق العمل", en: "Work zones" },
  fleet: { ar: "إدارة المركبات", en: "Fleet management" },
  facilities: { ar: "المكبات والمرافق", en: "Landfills & facilities" },
  routes: { ar: "مسارات العمل", en: "Assigned routes" },
  operations: { ar: "مركز العمليات", en: "Operations centre" },
  attendance: { ar: "الحضور والانصراف", en: "Attendance" },
  reports: { ar: "التقارير والإحصائيات", en: "Reports & analytics" },
  notifications: { ar: "التنبيهات والإشعارات", en: "Notifications" },
  settings: { ar: "إعدادات النظام", en: "System settings" },
};

const sectionSet = new Set<string>(sections);

export function isSection(value: string): value is Section {
  return sectionSet.has(value);
}
