import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isSection, sectionTitles } from "@/features/operations/sections";
import { pageMetadata } from "@/lib/metadata";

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

export default async function ModulePage({ params }: { params: Promise<ModuleParams> }) {
  const { module } = await params;

  if (!isSection(module)) {
    notFound();
  }

  const titles = sectionTitles[module];

  return (
    <main className="auth-page">
      <div className="auth-form">
        <h1>{titles.ar}</h1>
        <p className="text-xs text-gray-500">{titles.en}</p>
        <p className="text-sm text-gray-600">
          Module route is wired. Data and full presentation arrive in the data and components
          phases.
        </p>
      </div>
    </main>
  );
}
