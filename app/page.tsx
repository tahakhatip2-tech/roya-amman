import type { Metadata } from "next";

import { ModulePage } from "@/components/platform-next/module-page";
import { getPublicOperationsData } from "@/features/operations/data";
import { pageMetadata } from "@/lib/metadata";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata(
  "لوحة العمليات",
  "RU’YA AMMAN — Smart city cleaning, workforce, fleet and waste operations.",
);

export default async function HomePage() {
  const data = await getPublicOperationsData();
  return <ModulePage data={data} section="dashboard" />;
}
