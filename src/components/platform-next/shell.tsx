"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Radio,
  Map,
  Users,
  ClipboardCheck,
  MapPinned,
  Route as RouteIcon,
  Truck,
  Building2,
  Recycle,
  BarChart3,
  Bell,
  Settings,
  Leaf,
  ChevronLeft,
  ChevronRight,
  Search,
  Globe,
  Sun,
  Moon,
  Menu,
  LogOut,
  ArrowUpLeft,
  ShieldCheck,
  Check,
  Newspaper,
  UserCircle2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import type { PlatformData, Section } from "@/features/operations/domain";
import { sectionTitles } from "@/features/operations/sections";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { usePlatform, useText } from "./providers";

export const titles = Object.fromEntries(
  Object.entries(sectionTitles).map(([key, value]) => [key, [value.ar, value.en]]),
) as Record<Section, [string, string]>;

export function Brand() {
  const t = useText();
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

export function PlatformLink({
  section,
  privateMode = false,
  children,
  className,
}: {
  section: Section;
  privateMode?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const href =
    privateMode && section === "attendance"
      ? "/worker"
      : privateMode
        ? `/manage?section=${section}`
        : section === "dashboard"
          ? "/"
          : `/${section}`;

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export function Shell({
  children,
  data,
  section = "dashboard",
}: {
  children: ReactNode;
  data?: PlatformData;
  section?: Section;
}) {
  const { user, language, setLanguage, dark, setDark } = usePlatform();
  const t = useText();
  const [menu, setMenu] = useState(false);
  const router = useRouter();

  const groups = [
    {
      title: t("نظرة عامة", "OVERVIEW"),
      items: [
        ["dashboard", LayoutDashboard],
        ["operations", Radio],
      ],
    },
    {
      title: t("القوى العاملة", "WORKFORCE"),
      items: [
        ["employees", Users],
        ["attendance", ClipboardCheck],
        ["zones", MapPinned],
        ["routes", RouteIcon],
      ],
    },
    {
      title: t("العمليات وإدارة الموارد", "OPERATIONS & RESOURCES"),
      items: [
        ["fleet", Truck],
        ["cities", Building2],
        ["facilities", Recycle],
      ],
    },
    {
      title: t("الإدارة والنظام", "MANAGEMENT"),
      items: [
        ["reports", BarChart3],
        ["notifications", Bell],
        ["settings", Settings],
      ],
    },
  ] as const;

  async function signOut() {
    await getBrowserSupabase().auth.signOut();
    router.push("/auth");
    router.refresh();
  }

  const privateMode = !!data && !data.demo;

  return (
    <div className={`platform ${menu ? "menu-open" : ""}`} dir={language === "ar" ? "rtl" : "ltr"}>
      <div className="mobile-backdrop" onClick={() => setMenu(false)} />
      <aside className="sidebar">
        <Brand />
        <div className="sidebar-scroll">
          {groups.map((group) => (
            <div key={group.title}>
              <div className="nav-group">{group.title}</div>
              {group.items.map(([key, Icon]) => (
                <PlatformLink
                  key={key}
                  section={key}
                  privateMode={privateMode}
                  className={`nav-item ${section === key ? "active" : ""}`}
                >
                  <Icon />
                  <span>{t(...titles[key])}</span>
                  {key === "notifications" && !!data?.summary.alerts && (
                    <span className="nav-count">{data.summary.alerts}</span>
                  )}
                </PlatformLink>
              ))}
            </div>
          ))}
          <div className="nav-group">{t("البوابة العامة", "PUBLIC PORTAL")}</div>
          <Link href="/news" className="nav-item">
            <Newspaper />
            <span>{t("مدونة رؤية عمان", "RU’YA AMMAN News")}</span>
          </Link>
          <Link href="/staff/login" className="nav-item">
            <ClipboardCheck />
            <span>{t("بوابة الموظفين", "Employee portal")}</span>
          </Link>
          {user && (
            <Link href="/account" className="nav-item">
              <UserCircle2 />
              <span>{t("حسابي وشكاواي", "My Account")}</span>
            </Link>
          )}
        </div>
        <div className="sidebar-foot">
          <div className="avatar">
            <ShieldCheck size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs">
              {user ? t("حسابي", "My account") : t("بيئة العرض التجريبية", "Sample environment")}
            </div>
            <div className="text-[10px] text-sidebar-muted mt-1 truncate">
              {user?.email ?? t("منصة إدارة المدن الذكية", "Smart city management")}
            </div>
          </div>
          {user ? (
            <Button
              variant="ghost"
              size="icon"
              title={t("تسجيل الخروج", "Sign out")}
              onClick={signOut}
            >
              <LogOut />
            </Button>
          ) : (
            <Link href="/portal" title={t("تسجيل الدخول", "Sign in")}>
              <ArrowUpLeft size={17} />
            </Link>
          )}
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu"
              aria-label={t("فتح القائمة", "Open menu")}
              onClick={() => setMenu(!menu)}
            >
              <Menu />
            </Button>
            <span className="bread-home">{t("الرئيسية", "Home")}</span>
            {language === "ar" ? (
              <ChevronLeft size={13} className="bread-chevron" />
            ) : (
              <ChevronRight size={13} className="bread-chevron" />
            )}
            <span className="text-foreground">{t(...titles[section])}</span>
          </div>
          <div className="top-actions">
            <Button
              variant="ghost"
              size="icon"
              title={t("البحث عن موظف", "Find an employee")}
              asChild
            >
              <PlatformLink section="employees" privateMode={privateMode}>
                <Search size={17} />
              </PlatformLink>
            </Button>
            <span className="top-divider" />
            <Button
              variant="ghost"
              size="sm"
              title={t("تغيير اللغة", "Change language")}
              onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
            >
              <Globe size={15} />
              {language === "ar" ? "EN" : "عربي"}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title={t("تغيير المظهر", "Change theme")}
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun /> : <Moon />}
            </Button>
            <Button variant="ghost" size="icon" title={t("التنبيهات", "Notifications")} asChild>
              <PlatformLink section="notifications" privateMode={privateMode}>
                <Bell />
              </PlatformLink>
            </Button>
            <span className="top-divider" />
            {user ? (
              <Button variant="outline" size="sm" asChild>
                <Link href="/manage?section=employees">{t("مساحة شركتي", "My company")}</Link>
              </Button>
            ) : (
              <Button variant="outline" size="sm" asChild>
                <Link href="/portal">{t("تسجيل الدخول", "Sign in")}</Link>
              </Button>
            )}
          </div>
        </header>
        <main className="content">
          {children}
          <footer className="footer">
            <span>
              © 2026 {t("رؤية عمان. جميع الحقوق محفوظة.", "RU’YA AMMAN. All rights reserved.")}
            </span>
            <span>
              {t("منصة إدارة عمليات المدن الذكية", "Smart city operations platform")} · v1.0
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export function SampleBanner({ demo }: { demo: boolean }) {
  const t = useText();

  if (!demo) {
    return (
      <div className="sample-banner">
        <span className="flex items-center gap-2">
          <Check size={14} className="text-success" />
          <strong>{t("مساحة شركتك", "Your company workspace")}</strong>
        </span>
        <span>{t("سجلات فعلية محفوظة وآمنة", "Secure, persisted company records")}</span>
      </div>
    );
  }

  return (
    <div className="sample-banner">
      <span className="flex items-center gap-2">
        <span className="badge badge-info">
          <span className="dot" />
          {t("بيئة تجريبية", "Sample environment")}
        </span>
        <span className="sample-detail">
          {t(
            "السجلات والمواقع المعروضة بيانات تجريبية وليست عمليات حية.",
            "Displayed records and locations are sample data, not live operations.",
          )}
        </span>
      </span>
      <Link href="/manage?section=employees" className="text-primary whitespace-nowrap">
        {t("الانتقال إلى مساحة شركتي", "Open my company")} ←
      </Link>
    </div>
  );
}

export function PageHeading({
  section,
  children,
  subtitle,
}: {
  section: Section;
  children?: ReactNode;
  subtitle?: string;
}) {
  const t = useText();
  return (
    <div className="page-heading">
      <div>
        <h1>{t(...titles[section])}</h1>
        <p>
          {subtitle ??
            t(
              "إدارة ومتابعة عمليات النظافة وإدارة النفايات في مكان واحد",
              "Manage cleaning and waste operations in one place",
            )}
        </p>
      </div>
      <div className="heading-actions">{children}</div>
    </div>
  );
}
