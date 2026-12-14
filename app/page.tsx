import type { Metadata } from "next";

import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata(
  "لوحة العمليات",
  "RU’YA AMMAN — Smart city cleaning, workforce, fleet and waste operations.",
);

export default function HomePage() {
  return (
    <main className="auth-page">
      <div className="auth-form">
        <h1>رؤية عمان</h1>
        <p className="text-sm text-gray-600">
          Next.js migration scaffold is running. The TanStack Start app remains preserved at the{" "}
          <code>tanstack-baseline</code> tag.
        </p>
        <a className="text-sm text-emerald-700 underline" href="/news">
          مدونة رؤية عمان
        </a>
        <a className="text-sm text-emerald-700 underline" href="/dashboard">
          لوحة التحكم
        </a>
      </div>
    </main>
  );
}
