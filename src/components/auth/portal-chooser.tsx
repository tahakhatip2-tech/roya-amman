"use client";

import Link from "next/link";
import { useState } from "react";
import { Leaf, MessageSquarePlus, Users, ChevronLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

type Language = "ar" | "en";

function Brand({ t }: { t: (ar: string, en: string) => string }) {
  return (
    <div className="brand">
      <div className="brand-symbol">
        <Leaf strokeWidth={1.7} />
      </div>
      <div>
        <div className="brand-name">{t("رؤية عمان", "RU’YA AMMAN")}</div>
        <div className="brand-en">{t("RU’YA AMMAN", "SMART CITY OPERATIONS")}</div>
      </div>
    </div>
  );
}

export function PortalChooser() {
  const [language, setLanguage] = useState<Language>("ar");
  const t = (ar: string, en: string) => (language === "ar" ? ar : en);

  const portals = [
    {
      href: "/staff/login",
      Icon: Users,
      title: t("بوابة الموظفين", "Employee Portal"),
      description: t(
        "للكوادر الميدانية: تسجيل الحضور والانصراف والالتزام بمنطقة العمل.",
        "For field staff: attendance check-in and work-zone compliance.",
      ),
    },
    {
      href: "/auth",
      Icon: MessageSquarePlus,
      title: t("البوابة العامة", "Public Portal"),
      description: t(
        "للمواطنين وإدارة الشركات: الأخبار، رفع الشكاوى والاقتراحات، وإدارة الحساب.",
        "For citizens and company management: news, complaints, suggestions and account.",
      ),
    },
  ];

  return (
    <main className="auth-page" dir={language === "ar" ? "rtl" : "ltr"}>
      <div className="auth-form">
        <Brand t={t} />
        <h1>{t("اختر البوابة", "Choose a portal")}</h1>
        <p>
          {t(
            "حدّد نوع حسابك للمتابعة إلى صفحة الدخول المناسبة.",
            "Select your account type to continue to the right sign-in page.",
          )}
        </p>

        <div className="flex flex-col gap-3">
          {portals.map(({ href, Icon, title, description }) => (
            <Link
              key={href}
              href={href}
              className="panel flex items-center gap-4 p-4 hover:border-primary transition-colors"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">
                <Icon size={20} />
              </span>
              <span className="flex-1">
                <strong className="block text-sm">{title}</strong>
                <span className="block text-xs text-muted-foreground leading-6">{description}</span>
              </span>
              <ChevronLeft size={18} className="text-muted-foreground" />
            </Link>
          ))}
        </div>

        <Button variant="ghost" onClick={() => setLanguage(language === "ar" ? "en" : "ar")}>
          {language === "ar" ? "English" : "عربي"}
        </Button>
        <Button variant="link" asChild>
          <Link href="/news">{t("تصفح الأخبار والمبادرات", "Browse news & initiatives")}</Link>
        </Button>
      </div>
    </main>
  );
}
