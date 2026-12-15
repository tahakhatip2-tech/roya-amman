"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Users,
  MapPin,
  Save,
  BriefcaseBusiness,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { Employee, PlatformData, RecordInput } from "@/features/operations/domain";
import { jobFieldsSchema, readJobDetails } from "@/features/operations/domain";
import { deleteRecord, saveRecord } from "@/features/operations/actions";
import { collectJobDetails } from "@/features/operations/detail-form";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { useText } from "./providers";
import { PageHeading } from "./shell";
import { RegisterEmployeeDialog } from "./register-employee-dialog";
import { DynamicFields } from "./dynamic-fields";
import { jobTitleIcon } from "./job-title-icon";
import { JobTitleSlider } from "./job-title-slider";
import { JobTitleDialog } from "./job-title-dialog";

type Entity = "employees" | "cities" | "zones" | "fleet" | "facilities" | "routes";

export function Status({ status }: { status: string }) {
  const t = useText();
  const labels: Record<string, [string, string]> = {
    working: ["على رأس العمل", "Working"],
    outside: ["خارج النطاق", "Outside zone"],
    absent: ["غائب", "Absent"],
    leave: ["إجازة", "On leave"],
    off_duty: ["خارج الوردية", "Off duty"],
    operating: ["قيد التشغيل", "Operating"],
    ready: ["جاهزة", "Ready"],
    maintenance: ["في الصيانة", "Maintenance"],
    active: ["نشط", "Active"],
  };
  return (
    <span
      className={`badge ${["working", "operating", "active", "ready"].includes(status) ? "badge-success" : ["outside", "maintenance"].includes(status) ? "badge-warning" : status === "absent" ? "badge-danger" : "badge-info"}`}
    >
      <span className="dot" />
      {labels[status] ? t(...labels[status]) : status}
    </span>
  );
}

export function EmployeeTable({
  data,
  compact = false,
  onEdit,
  onDelete,
}: {
  data: PlatformData;
  compact?: boolean;
  onEdit?: (e: Employee) => void;
  onDelete?: (id: string) => void;
}) {
  const t = useText();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [city, setCity] = useState("");
  const [title, setTitle] = useState("");
  const [page, setPage] = useState(0);
  const [ascending, setAscending] = useState(true);
  const pageSize = compact ? 5 : 8;
  const rows = data.employees
    .filter(
      (e) =>
        (!status || e.status === status) &&
        (!city || e.city_id === city) &&
        (!title || e.job_title_id === title) &&
        `${e.full_name} ${e.employee_code} ${e.job_title}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    )
    .sort((a, b) => (ascending ? 1 : -1) * a.full_name.localeCompare(b.full_name));
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pages - 1);

  return (
    <>
      {!compact && (
        <div className="table-filters">
          <div className="table-search">
            <Search size={15} />
            <input
              aria-label={t("البحث عن موظف", "Search employees")}
              placeholder={t("ابحث بالاسم أو الرقم الوظيفي…", "Search name or employee ID…")}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
            />
          </div>
          <select
            className="filter-select"
            aria-label={t("حالة الموظف", "Employee status")}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(0);
            }}
          >
            <option value="">{t("جميع الحالات", "All statuses")}</option>
            {["working", "outside", "absent", "leave", "off_duty"].map((s) => (
              <option key={s} value={s}>
                {
                  {
                    working: t("على رأس العمل", "Working"),
                    outside: t("خارج النطاق", "Outside zone"),
                    absent: t("غائب", "Absent"),
                    leave: t("إجازة", "On leave"),
                    off_duty: t("خارج الوردية", "Off duty"),
                  }[s]
                }
              </option>
            ))}
          </select>
          <select
            className="filter-select"
            aria-label={t("تصفية الموظفين بالمدينة", "Filter employees by city")}
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPage(0);
            }}
          >
            <option value="">{t("جميع المدن", "All cities")}</option>
            {data.cities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            className="filter-select"
            aria-label={t("تصفية الموظفين بالمسمى الوظيفي", "Filter employees by job title")}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setPage(0);
            }}
          >
            <option value="">{t("جميع المسميات", "All job titles")}</option>
            {data.jobTitles
              .filter((item) => item.is_active)
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
          </select>
        </div>
      )}
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>
                <Button
                  variant="ghost"
                  size="sm"
                  className="px-0 h-auto text-[10px]"
                  onClick={() => setAscending(!ascending)}
                >
                  {t("الموظف", "Employee")}
                  <ArrowUpDown size={11} />
                </Button>
              </th>
              <th>{t("المسمى الوظيفي", "Job title")}</th>
              <th>{t("المدينة / المنطقة", "City / zone")}</th>
              <th>{t("الوردية", "Shift")}</th>
              <th>{t("الحالة", "Status")}</th>
              {onEdit && <th>{t("الإجراءات", "Actions")}</th>}
            </tr>
          </thead>
          <tbody>
            {rows.slice(current * pageSize, (current + 1) * pageSize).map((e) => (
              <tr key={e.id}>
                <td>
                  <div className="employee-cell">
                    <span className="avatar">
                      {e.full_name
                        .split(" ")
                        .slice(0, 2)
                        .map((s) => s[0])
                        .join("")}
                    </span>
                    <div>
                      {e.full_name}
                      <small>{e.phone ? `${e.employee_code} · ${e.phone}` : e.employee_code}</small>
                    </div>
                  </div>
                </td>
                <td>{e.job_title}</td>
                <td>
                  {data.cities.find((c) => c.id === e.city_id)?.name ?? "—"}
                  <div className="text-[9px] text-muted-foreground mt-1">
                    {data.zones.find((z) => z.id === e.zone_id)?.name ?? "—"}
                  </div>
                </td>
                <td>{e.shift_name}</td>
                <td>
                  <Status status={e.status} />
                </td>
                {onEdit && (
                  <td>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        title={t("تعديل الموظف والتعيين", "Edit employee and assignment")}
                        onClick={() => onEdit(e)}
                      >
                        <Pencil size={13} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        title={t("حذف الموظف", "Delete employee")}
                        onClick={() => onDelete?.(e.id)}
                      >
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <div className="empty-state">
            <Users />
            {t("لا يوجد موظفون مطابقون", "No matching employees")}
          </div>
        )}
      </div>
      <div className="table-footer">
        <span>
          {t(
            `عرض ${rows.length ? current * pageSize + 1 : 0}–${Math.min((current + 1) * pageSize, rows.length)} من ${rows.length} موظف`,
            `Showing ${rows.length ? current * pageSize + 1 : 0}–${Math.min((current + 1) * pageSize, rows.length)} of ${rows.length} employees`,
          )}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            aria-label={t("الصفحة السابقة", "Previous page")}
            disabled={current === 0}
            onClick={() => setPage(current - 1)}
          >
            <ChevronRight size={13} />
          </Button>
          <span>
            {current + 1} / {pages}
          </span>
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            aria-label={t("الصفحة التالية", "Next page")}
            disabled={current + 1 >= pages}
            onClick={() => setPage(current + 1)}
          >
            <ChevronLeft size={13} />
          </Button>
        </div>
      </div>
    </>
  );
}

type Item = {
  id: string;
  name: string;
  code: string;
  city_id: string;
  zone_id: string;
  job_title_id: string;
  status: string;
  job_title: string;
  latitude: number;
  longitude: number;
  radius_m: number;
};

export function RecordsPage({ data, entity }: { data: PlatformData; entity: Entity }) {
  const t = useText();
  const router = useRouter();
  const [editing, setEditing] = useState<RecordInput | null>(null);
  const [search, setSearch] = useState("");
  const [ascending, setAscending] = useState(true);
  const [page, setPage] = useState(0);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [registering, setRegistering] = useState(false);
  const [managingTitles, setManagingTitles] = useState(false);
  const [busy, setBusy] = useState(false);

  const base = {
    code: "",
    city_id: "",
    zone_id: "",
    job_title_id: "",
    status: "active",
    job_title: "",
    latitude: 31.9539,
    longitude: 35.9106,
    radius_m: 500,
  };

  useEffect(() => {
    if (data.demo || entity !== "employees") return;
    const params = new URLSearchParams(window.location.search);
    const register = params.get("register") === "employee";
    const titles = params.get("job-title") === "1";
    if (!register && !titles) return;
    if (register) setRegistering(true);
    if (titles) setManagingTitles(true);
    params.delete("register");
    params.delete("job-title");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
    );
  }, [data.demo, entity]);

  async function openWorkspace(target: string) {
    const supabase = getBrowserSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push(`/auth?next=${encodeURIComponent(target)}`);
      return;
    }
    const { data: roleRow } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();
    router.push(roleRow?.role === "employee" ? "/worker" : target);
  }

  async function startAdd() {
    if (data.demo) {
      await openWorkspace(
        `/manage?section=${entity}${entity === "employees" ? "&register=employee" : ""}`,
      );
      return;
    }
    if (entity === "employees") {
      setRegistering(true);
      return;
    }
    setEditing({
      entity,
      name: "",
      ...base,
      status: entity === "fleet" ? "ready" : "active",
    });
  }

  async function openTitles() {
    if (data.demo) {
      await openWorkspace("/manage?section=employees&job-title=1");
      return;
    }
    setManagingTitles(true);
  }

  let items: Item[] = [];
  switch (entity) {
    case "employees":
      break;
    case "cities":
      items = data.cities.map((c) => ({ ...base, ...c, city_id: "", code: c.name_en }));
      break;
    case "zones":
      items = data.zones.map((z) => ({ ...base, ...z, city_id: z.city_id ?? "" }));
      break;
    case "fleet":
      items = data.vehicles.map((v) => ({
        ...base,
        ...v,
        name: v.plate_number,
        city_id: v.city_id ?? "",
        job_title: v.category,
        latitude: v.latitude ?? 31.9539,
        longitude: v.longitude ?? 35.9106,
      }));
      break;
    case "facilities":
      items = data.facilities.map((f) => ({ ...base, ...f, code: f.facility_type }));
      break;
    case "routes":
      items = data.routes.map((r) => ({ ...base, ...r, zone_id: r.zone_id ?? "" }));
      break;
  }

  const filtered = items
    .filter((x) => `${x.name} ${x.code}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (ascending ? 1 : -1) * a.name.localeCompare(b.name));
  const pages = Math.max(1, Math.ceil(filtered.length / 8));
  const current = Math.min(page, pages - 1);

  async function refresh() {
    router.refresh();
  }

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    try {
      await deleteRecord({ entity, id: deleting });
      toast.success(t("تم حذف السجل", "Record deleted"));
      setDeleting(null);
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("تعذر الحذف", "Could not delete"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeading section={entity}>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void startAdd()}>
            <Plus />
            {entity === "employees"
              ? t("إضافة موظف", "Add employee")
              : t("إضافة سجل", "Add record")}
          </Button>
          {entity === "employees" && (
            <Button variant="outline" onClick={() => void openTitles()}>
              <BriefcaseBusiness />
              {t("إضافة مسمى وظيفي", "Add job title")}
            </Button>
          )}
        </div>
      </PageHeading>
      <section className="panel">
        {entity === "employees" ? (
          <EmployeeTable
            data={data}
            {...(!data.demo
              ? {
                  onEdit: (e: Employee) =>
                    setEditing({
                      entity,
                      id: e.id,
                      name: e.full_name,
                      code: e.employee_code,
                      city_id: e.city_id ?? "",
                      zone_id: e.zone_id ?? "",
                      job_title_id: e.job_title_id ?? "",
                      status: e.status,
                      job_title: e.job_title,
                      details: readJobDetails(e.details),
                    }),
                  onDelete: (id: string) => setDeleting(id),
                }
              : {})}
          />
        ) : (
          <>
            <div className="table-filters">
              <div className="table-search">
                <Search size={15} />
                <input
                  placeholder={t("بحث في السجلات…", "Search records…")}
                  aria-label={t("بحث السجلات", "Search records")}
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(0);
                  }}
                />
              </div>
              <span className="text-xs text-muted-foreground ms-auto">
                {filtered.length} {t("سجل", "records")}
              </span>
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="px-0 h-auto"
                        onClick={() => setAscending(!ascending)}
                      >
                        {t("الاسم", "Name")}
                        <ArrowUpDown />
                      </Button>
                    </th>
                    <th>{t("الرمز / النوع", "Code / type")}</th>
                    <th>{t("المدينة / المنطقة", "City / zone")}</th>
                    <th>{t("الحالة", "Status")}</th>
                    {!data.demo && <th>{t("الإجراءات", "Actions")}</th>}
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice(current * 8, (current + 1) * 8).map((item) => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.job_title || item.code || "—"}</td>
                      <td>
                        {data.cities.find((c) => c.id === item.city_id)?.name ??
                          data.zones.find((z) => z.id === item.zone_id)?.name ??
                          "—"}
                      </td>
                      <td>
                        <Status status={item.status} />
                      </td>
                      {!data.demo && (
                        <td>
                          <Button
                            variant="ghost"
                            size="icon"
                            title={t("تعديل السجل", "Edit record")}
                            onClick={() => setEditing({ entity, ...item })}
                          >
                            <Pencil />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title={t("حذف السجل", "Delete record")}
                            onClick={() => setDeleting(item.id)}
                          >
                            <Trash2 />
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
              {!filtered.length && (
                <div className="empty-state">
                  <MapPin />
                  {t("لا توجد سجلات بعد", "No records yet")}
                </div>
              )}
            </div>
            <div className="table-footer">
              <span>
                {filtered.length} {t("سجل", "records")}
              </span>
              <div className="flex gap-2 items-center">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={t("السابق", "Previous")}
                  disabled={!current}
                  onClick={() => setPage(current - 1)}
                >
                  <ChevronRight />
                </Button>
                {current + 1} / {pages}
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={t("التالي", "Next")}
                  disabled={current + 1 >= pages}
                  onClick={() => setPage(current + 1)}
                >
                  <ChevronLeft />
                </Button>
              </div>
            </div>
          </>
        )}
      </section>
      {editing && (
        <RecordDialog
          data={data}
          initial={editing}
          onClose={() => setEditing(null)}
          onSaved={refresh}
        />
      )}
      {registering && (
        <RegisterEmployeeDialog
          data={data}
          onClose={() => setRegistering(false)}
          onSaved={refresh}
        />
      )}
      {managingTitles && (
        <JobTitleDialog
          titles={data.jobTitles}
          onClose={() => setManagingTitles(false)}
          onChanged={() => void refresh()}
        />
      )}
      <Dialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <DialogContent dir={t("rtl", "ltr")}>
          <DialogTitle>{t("حذف السجل؟", "Delete this record?")}</DialogTitle>
          <DialogDescription>
            {t(
              "لا يمكن حذف السجلات المرتبطة بعمليات أخرى. سجلات التدقيق محفوظة.",
              "Records linked to other operations cannot be deleted. Audit history is preserved.",
            )}
          </DialogDescription>
          <div className="flex gap-2">
            <Button variant="destructive" onClick={remove} disabled={busy}>
              {t("تأكيد الحذف", "Confirm deletion")}
            </Button>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              {t("إلغاء", "Cancel")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function RecordDialog({
  data,
  initial,
  onClose,
  onSaved,
}: {
  data: PlatformData;
  initial: RecordInput;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const t = useText();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [city, setCity] = useState(initial.city_id ?? "");
  const [jobTitleId, setJobTitleId] = useState(initial.job_title_id ?? "");
  const entity = initial.entity;
  const selectedTitle = data.jobTitles.find((item) => item.id === jobTitleId);
  const parsedFields = jobFieldsSchema.safeParse(selectedTitle?.form_fields ?? []);
  const detailFields = parsedFields.success ? parsedFields.data : [];
  const accent = selectedTitle?.color || "#16a34a";
  const SelectedIcon = jobTitleIcon(selectedTitle?.icon ?? "sparkles");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const fields = Object.fromEntries(form);
    try {
      await saveRecord({
        ...initial,
        ...fields,
        entity,
        name: String(fields["name"] ?? ""),
        code: String(fields["code"] ?? initial.code ?? ""),
        city_id: String(fields["city_id"] ?? initial.city_id ?? ""),
        zone_id: String(fields["zone_id"] ?? initial.zone_id ?? ""),
        status: String(fields["status"] ?? initial.status ?? ""),
        job_title: String(fields["job_title"] ?? initial.job_title ?? ""),
        job_title_id: jobTitleId,
        details: collectJobDetails(form),
        latitude: Number(fields["latitude"] ?? initial.latitude ?? 31.9539),
        longitude: Number(fields["longitude"] ?? initial.longitude ?? 35.9106),
        radius_m: Number(fields["radius_m"] ?? initial.radius_m ?? 500),
      });
      await onSaved();
      toast.success(t("تم حفظ السجل بنجاح", "Record saved"));
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : t("تعذر الحفظ", "Save failed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        dir={t("rtl", "ltr")}
        style={entity === "employees" ? { borderColor: `${accent}66` } : undefined}
      >
        <DialogTitle className="flex items-center gap-2">
          {entity === "employees" && (
            <span className="title-color-chip" style={{ background: accent }}>
              <SelectedIcon size={14} />
            </span>
          )}
          {initial.id
            ? t("تعديل السجل والتعيين", "Edit record & assignment")
            : t("إضافة سجل جديد", "Add a new record")}
        </DialogTitle>
        <DialogDescription>{t("بيانات مساحة شركتك", "Your company records")}</DialogDescription>
        {entity === "employees" && (
          <div className="job-title-picker">
            <JobTitleSlider titles={data.jobTitles} value={jobTitleId} onChange={setJobTitleId} />
            {selectedTitle && (
              <div className="job-title-selected" style={{ borderColor: `${accent}59` }}>
                <span className="title-color-chip" style={{ background: accent }}>
                  <SelectedIcon size={14} />
                </span>
                <div>
                  <b>{selectedTitle.name}</b>
                  <p>
                    {detailFields.length
                      ? t(
                          `سيتم عرض ${detailFields.length} حقول خاصة بهذا المسمى`,
                          `${detailFields.length} title-specific fields`,
                        )
                      : t("لا توجد حقول إضافية لهذا المسمى", "No extra fields for this title")}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
        <form onSubmit={submit} className="flex flex-col gap-5">
          <div className="field-grid">
            <label className="field full">
              {entity === "fleet"
                ? t("رقم اللوحة", "Plate number")
                : t("الاسم الكامل / اسم السجل", "Full name / record name")}
              <input
                name="name"
                required
                minLength={2}
                maxLength={120}
                defaultValue={initial.name}
              />
            </label>
            {["employees", "zones", "cities"].includes(entity) && (
              <label className="field">
                {entity === "employees"
                  ? t("الرقم الوظيفي", "Employee ID")
                  : entity === "cities"
                    ? t("الاسم بالإنجليزية", "English name")
                    : t("رمز المنطقة", "Zone code")}
                <input name="code" required={entity !== "cities"} defaultValue={initial.code} />
              </label>
            )}
            {entity === "fleet" && (
              <label className="field">
                {t("نوع المركبة", "Vehicle category")}
                <input name="job_title" defaultValue={initial.job_title} />
              </label>
            )}
            {["employees", "fleet", "zones"].includes(entity) && (
              <label className="field">
                {t("المدينة", "City")}
                <select name="city_id" value={city} onChange={(e) => setCity(e.target.value)}>
                  <option value="">{t("غير معيّنة", "Unassigned")}</option>
                  {data.cities.map((c) => (
                    <option value={c.id} key={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {["employees", "routes"].includes(entity) && (
              <label className="field">
                {t("منطقة العمل المعيّنة", "Assigned work zone")}
                <select name="zone_id" defaultValue={initial.zone_id}>
                  <option value="">{t("غير معيّنة", "Unassigned")}</option>
                  {data.zones
                    .filter((z) => !city || z.city_id === city)
                    .map((z) => (
                      <option value={z.id} key={z.id}>
                        {z.name}
                      </option>
                    ))}
                </select>
              </label>
            )}
            {["employees", "fleet"].includes(entity) && (
              <label className="field">
                {t("الحالة", "Status")}
                <select name="status" defaultValue={initial.status}>
                  {(entity === "employees"
                    ? ["off_duty", "working", "outside", "absent", "leave"]
                    : ["ready", "operating", "maintenance"]
                  ).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {["zones", "cities", "facilities"].includes(entity) && (
              <>
                <label className="field">
                  {t("خط العرض", "Latitude")}
                  <input
                    type="number"
                    step="any"
                    name="latitude"
                    min={-90}
                    max={90}
                    required
                    defaultValue={Number(initial.latitude ?? 31.9539)}
                  />
                </label>
                <label className="field">
                  {t("خط الطول", "Longitude")}
                  <input
                    type="number"
                    step="any"
                    name="longitude"
                    min={-180}
                    max={180}
                    required
                    defaultValue={Number(initial.longitude ?? 35.9106)}
                  />
                </label>
              </>
            )}
            {entity === "zones" && (
              <label className="field">
                {t("نطاق منطقة العمل (متر)", "Work zone radius (metres)")}
                <input
                  type="number"
                  name="radius_m"
                  min={1}
                  max={50000}
                  required
                  defaultValue={Number(initial.radius_m ?? 500)}
                />
              </label>
            )}
          </div>
          {entity === "employees" && (
            <DynamicFields
              key={jobTitleId}
              fields={detailFields}
              details={jobTitleId === initial.job_title_id ? readJobDetails(initial.details) : {}}
              accent={accent}
            />
          )}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" disabled={busy}>
              <Save />
              {busy ? t("جارٍ الحفظ…", "Saving…") : t("حفظ السجل", "Save record")}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              {t("إلغاء", "Cancel")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
