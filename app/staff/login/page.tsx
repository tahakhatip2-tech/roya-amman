import type { Metadata } from "next";

import { EmployeeAuthForm } from "@/components/auth/EmployeeAuthForm";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata(
  "بوابة الموظفين",
  "Secure employee sign-in for attendance and work-zone access.",
);

export default function StaffLoginPage() {
  return <EmployeeAuthForm />;
}
