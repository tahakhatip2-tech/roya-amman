import type { Metadata } from "next";

import { PortalChooser } from "@/components/auth/portal-chooser";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata(
  "اختيار البوابة",
  "Choose between the RU’YA AMMAN employee portal and the public citizen portal.",
);

export default function PortalPage() {
  return <PortalChooser />;
}
