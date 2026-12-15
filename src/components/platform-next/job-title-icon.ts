import {
  Brush,
  Building2,
  Car,
  ClipboardCheck,
  HardHat,
  ShieldCheck,
  Sparkles,
  UserRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  car: Car,
  hardhat: HardHat,
  clipboard: ClipboardCheck,
  building: Building2,
  shield: ShieldCheck,
  wrench: Wrench,
  user: UserRound,
  brush: Brush,
};

export const jobTitleIconOptions: { key: keyof typeof icons; ar: string; en: string }[] = [
  { key: "sparkles", ar: "نظافة", en: "Cleaning" },
  { key: "car", ar: "مركبة", en: "Vehicle" },
  { key: "hardhat", ar: "هندسة", en: "Engineering" },
  { key: "clipboard", ar: "إشراف", en: "Supervision" },
  { key: "building", ar: "إدارة", en: "Management" },
  { key: "shield", ar: "حماية وجودة", en: "Quality" },
  { key: "wrench", ar: "صيانة", en: "Maintenance" },
  { key: "user", ar: "موظف", en: "Employee" },
  { key: "brush", ar: "عمال ميدانية", en: "Field work" },
];

export function jobTitleIcon(key: string): LucideIcon {
  return icons[key] ?? Sparkles;
}

export function isHexColor(value: string) {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

export const defaultJobTitleColor = "#16a34a";
