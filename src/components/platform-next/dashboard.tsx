"use client";

import type { ReactNode } from "react";
import {
  Users,
  Truck,
  Recycle,
  MapPinned,
  CalendarDays,
  Download,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Wrench,
} from "lucide-react";
import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { Button } from "@/components/ui/button";
import type { PlatformData } from "@/features/operations/domain";
import { usePlatform, useText } from "./providers";
import { PageHeading, PlatformLink } from "./shell";
import { MapPanel } from "./map-panel";
import { EmployeeTable } from "./records";

export function exportCsv(rows: Record<string, unknown>[], filename: string) {
  if (!rows.length) return;
  const keys = Object.keys(rows[0] ?? {});
  const cell = (v: unknown) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  const text =
    "\uFEFF" +
    [
      keys.map(cell).join(","),
      ...rows.map((row) => keys.map((key) => cell(row[key])).join(",")),
    ].join("\r\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function Alerts({ data, expanded = false }: { data: PlatformData; expanded?: boolean }) {
  const t = useText();
  const { language } = usePlatform();
  const alerts = data.alerts.filter((a) => !a.resolved);

  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>
          {t("التنبيهات التشغيلية", "Operational alerts")}
          <span className="badge badge-danger">{data.summary.alerts}</span>
        </h2>
        <BellIndicator />
      </div>
      <div className="alert-list">
        {alerts.slice(0, expanded ? 50 : 3).map((a) => (
          <div className="alert-row" key={a.id}>
            <div
              className={`alert-icon ${a.priority === "critical" ? "badge-danger" : a.priority === "warning" ? "badge-warning" : "badge-success"}`}
            >
              {a.priority === "critical" ? (
                <AlertTriangle />
              ) : a.priority === "warning" ? (
                <Wrench />
              ) : (
                <CheckCircle2 />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="alert-title">
                {language === "ar"
                  ? a.title
                  : ({
                      critical: "Employee outside assigned zone",
                      warning: "Vehicle maintenance due",
                      info: "Waste collection completed",
                    }[a.priority] ?? a.title)}
              </div>
              <div className="alert-description">{a.description}</div>
              <div className="alert-time">
                <Clock3 size={10} />
                {new Date(a.created_at).toLocaleTimeString(language === "ar" ? "ar-JO" : "en-GB", {
                  hour: "2-digit",
                  minute: "2-digit",
                  timeZone: "Asia/Amman",
                })}
                <span className="ms-auto">{t("عرض التفاصيل", "View details")}</span>
              </div>
            </div>
          </div>
        ))}
        {!alerts.length && (
          <div className="empty-state">
            <CheckCircle2 />
            {t("لا توجد تنبيهات معلقة", "No pending alerts")}
          </div>
        )}
      </div>
      {!expanded && (
        <PlatformLink section="notifications" privateMode={!data.demo} className="panel-bottom">
          {t("عرض جميع التنبيهات", "View all alerts")} ←
        </PlatformLink>
      )}
    </section>
  );
}

function BellIndicator() {
  return <span className="dot text-destructive" aria-hidden="true" />;
}

export function Analytics({ data }: { data: PlatformData }) {
  const t = useText();
  const { language } = usePlatform();
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(Date.now() - (6 - i) * 86400000);
    const key = date.toLocaleDateString("en-CA", { timeZone: "Asia/Amman" });
    return {
      name: date.toLocaleDateString(language === "ar" ? "ar-JO" : "en-GB", {
        weekday: "short",
        timeZone: "Asia/Amman",
      }),
      quantity: data.waste
        .filter(
          (w) =>
            new Date(w.collected_at).toLocaleDateString("en-CA", { timeZone: "Asia/Amman" }) ===
            key,
        )
        .reduce((s, w) => s + Number(w.quantity_tonnes), 0),
    };
  });
  const s = data.summary;
  const statuses = [
    { name: t("على رأس العمل", "Working"), value: s.working, color: "var(--success)" },
    { name: t("غائب", "Absent"), value: s.absent, color: "var(--destructive)" },
    { name: t("إجازة", "On leave"), value: s.leave, color: "var(--info)" },
    { name: t("خارج النطاق", "Outside zone"), value: s.outside, color: "var(--warning)" },
    {
      name: t("خارج الوردية", "Off duty"),
      value: Math.max(0, s.employees - s.working - s.absent - s.leave - s.outside),
      color: "var(--border)",
    },
  ];

  return (
    <div className="chart-grid">
      <section className="panel">
        <div className="panel-heading">
          <h2>{t("إحصائيات جمع النفايات", "Waste collection statistics")}</h2>
          <span className="badge badge-info">{t("آخر ٧ أيام", "Last 7 days")}</span>
        </div>
        <div className="chart-summary">
          <strong>{days.reduce((a, d) => a + d.quantity, 0).toFixed(1)}</strong>
          <span>{t("طن تم جمعها هذا الأسبوع", "tonnes collected this week")}</span>
          <span className="ms-auto flex items-center gap-1">
            <span className="dot text-success" />
            {t("النفايات المجمّعة", "Collected waste")}
          </span>
        </div>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={days} margin={{ top: 8, right: 20, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="wasteFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--success)" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="var(--success)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                width={36}
              />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="quantity"
                name={t("الكمية (طن)", "Quantity (tonnes)")}
                stroke="var(--success)"
                strokeWidth={2.5}
                fill="url(#wasteFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="panel">
        <div className="panel-heading">
          <h2>{t("حالة القوى العاملة", "Workforce overview")}</h2>
          <span className="text-[10px] text-muted-foreground">{t("اليوم", "Today")}</span>
        </div>
        <div className="donut-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statuses.filter((x) => x.value > 0)}
                dataKey="value"
                innerRadius={58}
                outerRadius={70}
                paddingAngle={3}
                stroke="none"
              >
                {statuses
                  .filter((x) => x.value > 0)
                  .map((x) => (
                    <Cell key={x.name} fill={x.color} />
                  ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="donut-center">
            <strong>{s.employees ? Math.round((s.working / s.employees) * 100) : 0}%</strong>
            <span>{t("على رأس العمل", "Currently working")}</span>
          </div>
        </div>
        <div className="status-legend">
          {statuses.slice(0, 4).map((x) => (
            <div key={x.name}>
              <span
                className={`dot ${x.color === "var(--success)" ? "text-success" : x.color === "var(--destructive)" ? "text-destructive" : x.color === "var(--warning)" ? "text-warning" : "text-info"}`}
              />
              {x.name}
              <b>{x.value}</b>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function Dashboard({ data }: { data: PlatformData }) {
  const t = useText();
  const { language } = usePlatform();
  const s = data.summary;

  return (
    <>
      <PageHeading
        section="dashboard"
        subtitle={t(
          "صورة شاملة لعملياتك، وقرارات أدق لمدن أنظف.",
          "A clear view of your operations. Better decisions for cleaner cities.",
        )}
      >
        <div className="date-box">
          <CalendarDays size={14} />
          {new Date().toLocaleDateString(language === "ar" ? "ar-JO" : "en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "Asia/Amman",
          })}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            exportCsv(
              data.waste.map((w) => ({
                date: w.collected_at,
                tonnes: w.quantity_tonnes,
                status: w.status,
              })),
              "waste-operations.csv",
            )
          }
          disabled={!data.waste.length}
        >
          <Download />
          <span className="export-label">{t("تصدير التقرير", "Export report")}</span>
        </Button>
      </PageHeading>
      <div className="kpi-grid">
        <Kpi label={t("إجمالي الموظفين", "Total employees")} value={s.employees} Icon={Users}>
          <span>
            <b className="text-success">{s.working}</b>
            {t("على رأس العمل", "working")}
          </span>
          <span>
            <b className="text-destructive">{s.absent}</b>
            {t("غائب", "absent")}
          </span>
          <span>
            <b className="text-warning">{s.outside}</b>
            {t("خارج النطاق", "outside")}
          </span>
        </Kpi>
        <Kpi
          label={t("أسطول المركبات", "Vehicle fleet")}
          value={s.vehicles}
          Icon={Truck}
          tone="green"
        >
          <span>
            <b className="text-success">{s.operating}</b>
            {t("قيد التشغيل", "operating")}
          </span>
          <span>
            <b className="text-warning">{s.maintenance}</b>
            {t("في الصيانة", "maintenance")}
          </span>
        </Kpi>
        <Kpi
          label={t("النفايات المجمّعة اليوم", "Waste collected today")}
          value={s.waste.toFixed(1)}
          Icon={Recycle}
          tone="green"
          unit={t("طن", "tonnes")}
        >
          <span className="text-success">
            {t("إجمالي سجلات الجمع اليومية", "Daily recorded collection total")}
          </span>
        </Kpi>
        <Kpi label={t("مناطق العمل", "Work zones")} value={s.zones} Icon={MapPinned} tone="amber">
          <span>
            <b>{data.cities.length}</b>
            {t("مدن تشغيلية", "operating cities")}
          </span>
          <span>
            <b className="text-success">{data.routes.length}</b>
            {t("مسارات", "routes")}
          </span>
        </Kpi>
      </div>
      <div className="dashboard-map-grid">
        <MapPanel data={data} />
        <Alerts data={data} />
      </div>
      <Analytics data={data} />
      <section className="panel">
        <div className="panel-heading">
          <h2>{t("متابعة الموظفين", "Employee overview")}</h2>
          <PlatformLink section="employees" privateMode={!data.demo}>
            {t("عرض جميع الموظفين", "View all employees")}
            <ArrowLeft size={13} />
          </PlatformLink>
        </div>
        <EmployeeTable data={data} compact />
      </section>
    </>
  );
}

function Kpi({
  label,
  value,
  Icon,
  tone = "",
  unit = "",
  children,
}: {
  label: string;
  value: string | number;
  Icon: typeof Users;
  tone?: string;
  unit?: string;
  children: ReactNode;
}) {
  return (
    <div className="kpi">
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        <div className={`kpi-icon ${tone}`}>
          <Icon size={20} strokeWidth={1.7} />
        </div>
      </div>
      <div className="kpi-value">
        {value}
        {unit && <span>{unit}</span>}
      </div>
      <div className="kpi-footer">{children}</div>
    </div>
  );
}
