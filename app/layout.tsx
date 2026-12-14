import type { Metadata } from "next";
import type { ReactNode } from "react";

import { PlatformProvider } from "@/components/platform-next/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "رؤية عمان",
  description: "منصة رؤية عمان لإدارة عمليات النظافة والمدن الذكية",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;450;500;600;700&family=Manrope:wght@400;500;600;650;700&display=swap"
        />
      </head>
      <body>
        <PlatformProvider>{children}</PlatformProvider>
      </body>
    </html>
  );
}
