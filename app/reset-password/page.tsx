import type { Metadata } from "next";

import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "كلمة مرور جديدة | رؤية عمان",
  description: "Securely reset your RU’YA AMMAN account password.",
};

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
