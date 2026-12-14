"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Globe,
  Moon,
  Sun,
  MessageSquarePlus,
  UserCircle2,
  LayoutDashboard,
  Newspaper,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Brand } from "@/components/platform-next/shell";
import { usePlatform, useText } from "@/components/platform-next/providers";
import { ComplaintModal } from "@/components/complaints-next/complaint-modal";

export function NewsPortalLayout({ children }: { children: ReactNode }) {
  const { user, language, setLanguage, dark, setDark } = usePlatform();
  const t = useText();
  const [complaintOpen, setComplaintOpen] = useState(false);

  return (
    <div
      className="min-h-screen flex flex-col bg-background text-foreground"
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-6">
            <Link href="/news" className="flex items-center">
              <Brand />
            </Link>
            <nav className="hidden md:flex items-center gap-1">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/news" className="gap-1.5">
                  <Newspaper size={15} />
                  {t("المدونة والأخبار", "News & Updates")}
                </Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/" className="gap-1.5">
                  <LayoutDashboard size={15} />
                  {t("لوحة العمليات", "Operations")}
                </Link>
              </Button>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Button size="sm" onClick={() => setComplaintOpen(true)} className="gap-1.5 shadow-sm">
              <MessageSquarePlus size={15} />
              <span>{t("رفع شكوى أو اقتراح", "Submit Complaint")}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              title={t("تغيير اللغة", "Change language")}
              onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
            >
              <Globe size={15} />
              <span className="hidden sm:inline">{language === "ar" ? "EN" : "عربي"}</span>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              title={t("تغيير المظهر", "Change theme")}
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </Button>

            {user ? (
              <Button variant="outline" size="sm" asChild className="gap-1.5">
                <Link href="/account">
                  <UserCircle2 size={15} />
                  <span className="hidden sm:inline">{t("حسابي", "Account")}</span>
                </Link>
              </Button>
            ) : (
              <Button variant="outline" size="sm" asChild>
                <Link href="/portal">{t("دخول", "Sign in")}</Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">{children}</main>

      <footer className="border-t bg-card py-5 px-4 text-xs text-muted-foreground">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>
            © 2026 {t("رؤية عمان. جميع الحقوق محفوظة.", "RU’YA AMMAN. All rights reserved.")}
          </span>
          <span>
            {t("بوابة أخبار ومشاركات المواطنين", "Public News & Citizen Engagement Portal")}
          </span>
        </div>
      </footer>

      <ComplaintModal open={complaintOpen} onOpenChange={setComplaintOpen} />
    </div>
  );
}
