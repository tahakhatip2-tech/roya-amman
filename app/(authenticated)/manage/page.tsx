import type { Metadata } from "next";

import { CreateWorkspaceForm } from "@/components/platform-next/create-workspace-form";
import { ModulePage } from "@/components/platform-next/module-page";
import { PageHeading, Shell } from "@/components/platform-next/shell";
import { getCompanyOperationsData } from "@/features/operations/data";
import { isSection } from "@/features/operations/sections";
import { pageMetadata } from "@/lib/metadata";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata(
  "إدارة الشركة",
  "Private RU’YA AMMAN company operations and employee administration.",
);

export default async function ManagePage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>;
}) {
  const { section: raw } = await searchParams;
  const section = raw && isSection(raw) ? raw : "employees";
  const data = await getCompanyOperationsData();

  if (!data) {
    return (
      <Shell>
        <PageHeading section="settings" />
        <CreateWorkspaceForm />
      </Shell>
    );
  }

  return <ModulePage data={data} section={section} />;
}
