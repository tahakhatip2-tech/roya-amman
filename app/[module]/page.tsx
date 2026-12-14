import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ModulePage } from "@/components/platform-next/module-page";
import { getPublicOperationsData } from "@/features/operations/data";
import { isSection, sectionTitles } from "@/features/operations/sections";
import { pageMetadata } from "@/lib/metadata";

export const dynamic = "force-dynamic";

type ModuleParams = { module: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<ModuleParams>;
}): Promise<Metadata> {
  const { module } = await params;

  if (!isSection(module)) {
    notFound();
  }

  return pageMetadata(
    sectionTitles[module].ar,
    "RU’YA AMMAN smart city workforce, cleaning zones and waste operations.",
  );
}

export default async function ModuleRoute({ params }: { params: Promise<ModuleParams> }) {
  const { module } = await params;

  if (!isSection(module)) {
    notFound();
  }

  const data = await getPublicOperationsData();
  return <ModulePage data={data} section={module} />;
}
