"use client";

import { useRouter } from "next/navigation";
import { Check, Download } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { PlatformData, Section } from "@/features/operations/domain";
import { resolveAlert } from "@/features/operations/actions";
import { Shell, SampleBanner, PageHeading } from "./shell";
import { MapPanel } from "./map-panel";
import { Dashboard, Analytics, Alerts, exportCsv } from "./dashboard";
import { RecordsPage } from "./records";
import { Attendance } from "./attendance";
import { SettingsPage } from "./settings";
import { AccountAssignment } from "./accounts";
import { useText } from "./providers";

export function ModulePage({ data, section }: { data: PlatformData; section: Section }) {
  const t = useText();
  const router = useRouter();

  async function resolve(id: string) {
    try {
      await resolveAlert(id);
      router.refresh();
      toast.success(t("تمت معالجة التنبيه", "Alert resolved"));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not resolve");
    }
  }

  let body;
  if (section === "dashboard") body = <Dashboard data={data} />;
  else if (["employees", "cities", "zones", "fleet", "facilities", "routes"].includes(section)) {
    body = (
      <RecordsPage
        data={data}
        entity={section as "employees" | "cities" | "zones" | "fleet" | "facilities" | "routes"}
      />
    );
  } else if (section === "operations") {
    body = (
      <>
        <PageHeading section="operations" />
        <MapPanel data={data} large />
      </>
    );
  } else if (section === "attendance") body = <Attendance />;
  else if (section === "reports") {
    body = (
      <>
        <PageHeading section="reports">
          <Button
            variant="outline"
            onClick={() =>
              exportCsv(
                data.waste.map((w) => ({
                  date: w.collected_at,
                  tonnes: w.quantity_tonnes,
                  city: data.cities.find((c) => c.id === w.city_id)?.name ?? "",
                })),
                "waste-report.csv",
              )
            }
            disabled={!data.waste.length}
          >
            <Download />
            {t("تصدير CSV", "Export CSV")}
          </Button>
        </PageHeading>
        <Analytics data={data} />
        <section className="panel">
          <div className="panel-heading">
            <h2>{t("كميات النفايات حسب المدينة", "Waste by city")}</h2>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t("المدينة", "City")}</th>
                  <th>{t("الكمية خلال ٧ أيام (طن)", "Quantity, last 7 days (tonnes)")}</th>
                </tr>
              </thead>
              <tbody>
                {data.cities.map((c) => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td>
                      {data.waste
                        .filter((w) => w.city_id === c.id)
                        .reduce((sum, w) => sum + Number(w.quantity_tonnes), 0)
                        .toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </>
    );
  } else if (section === "notifications") {
    body = (
      <>
        <PageHeading section="notifications" />
        <Alerts data={data} expanded />
        {!data.demo &&
          data.alerts
            .filter((a) => !a.resolved)
            .map((a) => (
              <div className="settings-row" key={a.id}>
                <span>{a.title}</span>
                <Button variant="outline" onClick={() => resolve(a.id)}>
                  <Check />
                  {t("تمت المعالجة", "Resolve")}
                </Button>
              </div>
            ))}
      </>
    );
  } else {
    body = (
      <>
        <PageHeading section="settings" />
        <SettingsPage />
        {!data.demo && <AccountAssignment data={data} />}
      </>
    );
  }

  return (
    <Shell data={data} section={section}>
      <SampleBanner demo={data.demo} />
      {body}
    </Shell>
  );
}
