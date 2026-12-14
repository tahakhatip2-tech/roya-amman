"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Camera, CheckCircle2, RotateCcw, LocateFixed, ClipboardCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useText } from "./providers";
import { attendanceAllowed } from "@/features/operations/domain";
import { submitAttendance } from "@/features/operations/actions";
import type { AttendanceOverview } from "@/features/operations/data";

export function Attendance({ data }: { data?: AttendanceOverview }) {
  const t = useText();
  const router = useRouter();
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [gps, setGps] = useState<{ latitude: number; longitude: number; accuracy: number } | null>(
    null,
  );
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState("");
  const [camera, setCamera] = useState(false);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [type, setType] = useState<"check_in" | "check_out">("check_in");
  const valid =
    !!gps &&
    !!data?.zone &&
    attendanceAllowed(gps.latitude, gps.longitude, gps.accuracy, data.zone);

  useEffect(
    () => () => {
      stream.current?.getTracks().forEach((track) => track.stop());
    },
    [],
  );
  useEffect(() => {
    if (camera && video.current && stream.current) video.current.srcObject = stream.current;
  }, [camera]);

  function locate() {
    setError("");
    if (!navigator.geolocation) {
      setError(t("الجهاز لا يدعم تحديد الموقع", "Geolocation is not supported"));
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setGps({
          latitude: p.coords.latitude,
          longitude: p.coords.longitude,
          accuracy: p.coords.accuracy,
        });
        setBusy(false);
      },
      (e) => {
        setError(e.message);
        setBusy(false);
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    );
  }

  async function startCamera() {
    setError("");
    try {
      stream.current?.getTracks().forEach((track) => track.stop());
      stream.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      setPhoto("");
      setCamera(true);
    } catch {
      setError(t("يرجى السماح باستخدام الكاميرا", "Please allow camera access"));
    }
  }

  function capture() {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = Math.round((v.videoHeight / v.videoWidth) * 640);
    canvas.getContext("2d")?.drawImage(v, 0, 0, canvas.width, canvas.height);
    setPhoto(canvas.toDataURL("image/jpeg", 0.85));
    stream.current?.getTracks().forEach((track) => track.stop());
    setCamera(false);
  }

  async function submit() {
    if (!gps || !photo || !valid) return;
    setBusy(true);
    setError("");
    try {
      await submitAttendance({ ...gps, type, photo });
      setSuccess(true);
      setPhoto("");
      router.refresh();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : t("تعذر تسجيل الحضور", "Attendance could not be recorded"),
      );
    } finally {
      setBusy(false);
    }
  }

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Amman" });
  const checkedIn = data?.records.some(
    (r) => r.work_date === today && r.attendance_type === "check_in",
  );
  const checkedOut = data?.records.some(
    (r) => r.work_date === today && r.attendance_type === "check_out",
  );

  return (
    <div className="attendance-layout">
      <section className="panel">
        <div className="attendance-state">
          <div className="brand-symbol mx-auto mb-4">
            <ClipboardCheck />
          </div>
          <h1 className="text-xl font-semibold">{t("بوابة الموظف", "Employee portal")}</h1>
          <p className="text-muted-foreground text-xs mt-2">
            {data?.employee?.full_name ?? t("الحضور والانصراف الميداني", "Field attendance")}
          </p>
          {data?.employee && (
            <div className="badge badge-info mt-4">{data.employee.shift_name}</div>
          )}
        </div>
        <div className="attendance-controls">
          {!data ? (
            <>
              <p className="text-sm text-muted-foreground text-center">
                {t(
                  "سجّل الدخول بحساب الموظف لتسجيل الحضور.",
                  "Sign in with your assigned employee account.",
                )}
              </p>
              <Button asChild>
                <Link href="/auth">{t("تسجيل الدخول", "Sign in")}</Link>
              </Button>
            </>
          ) : !data.employee ? (
            <div className="empty-state">
              <MapPin />
              {t(
                "حسابك غير مرتبط بسجل موظف. يرجى مراجعة مسؤول الشركة.",
                "Your account is not linked to an employee. Contact your company manager.",
              )}
            </div>
          ) : !data.zone ? (
            <p className="form-error">
              {t(
                "لم يتم تعيين منطقة عمل. يرجى مراجعة المشرف.",
                "No assigned work zone. Contact your supervisor.",
              )}
            </p>
          ) : success ? (
            <div className="empty-state">
              <CheckCircle2 />
              {t(
                "تم تسجيل حضورك بنجاح. نتمنى لك يوماً مليئاً بالإنجاز.",
                "Attendance recorded successfully. Have a productive day.",
              )}
              <Button variant="outline" onClick={() => setSuccess(false)}>
                {t("العودة", "Back")}
              </Button>
            </div>
          ) : (
            <>
              <div className="flex gap-2">
                <Button
                  variant={type === "check_in" ? "default" : "outline"}
                  className="flex-1"
                  onClick={() => setType("check_in")}
                  disabled={checkedIn}
                >
                  {t("تسجيل الحضور", "Check in")}
                </Button>
                <Button
                  variant={type === "check_out" ? "default" : "outline"}
                  className="flex-1"
                  onClick={() => setType("check_out")}
                  disabled={!checkedIn || checkedOut}
                >
                  {t("تسجيل الانصراف", "Check out")}
                </Button>
              </div>
              <div className="settings-row px-0">
                <div>
                  <div className="text-sm">{data.zone.name}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {data.zone.radius_m} {t("متر · نطاق العمل", "metres · work zone")}
                  </div>
                </div>
                <span className={`badge ${valid ? "badge-success" : "badge-warning"}`}>
                  <MapPin size={12} />
                  {valid
                    ? t("داخل النطاق", "Inside zone")
                    : t("بانتظار التحقق", "Awaiting verification")}
                </span>
              </div>
              <Button variant="outline" onClick={locate} disabled={busy}>
                <LocateFixed />
                {t("التحقق من موقعي", "Verify my location")}
              </Button>
              {gps && (
                <p className={`text-xs ${valid ? "text-success" : "text-destructive"}`}>
                  {valid
                    ? t("تم التحقق من الموقع", "Location verified")
                    : t(
                        "أنت خارج نطاق العمل أو دقة الموقع غير كافية.",
                        "Outside your work zone or GPS accuracy is insufficient.",
                      )}{" "}
                  · {Math.round(gps.accuracy)} m
                </p>
              )}
              {valid && !camera && !photo && (
                <Button variant="outline" onClick={startCamera}>
                  <Camera />
                  {t("فتح الكاميرا", "Open camera")}
                </Button>
              )}
              {camera && (
                <>
                  <video ref={video} className="attendance-camera" autoPlay muted playsInline />
                  <Button onClick={capture}>
                    <Camera />
                    {t("التقاط الصورة", "Take photo")}
                  </Button>
                </>
              )}
              {photo && (
                <>
                  <img
                    className="attendance-camera"
                    src={photo}
                    alt={t("صورة التحقق من الحضور", "Attendance verification photo")}
                  />
                  <Button variant="outline" onClick={startCamera}>
                    <RotateCcw />
                    {t("إعادة التقاط الصورة", "Retake photo")}
                  </Button>
                </>
              )}
              <Button
                onClick={submit}
                disabled={
                  busy ||
                  !valid ||
                  !photo ||
                  (type === "check_in" ? checkedIn : !checkedIn || checkedOut)
                }
              >
                <CheckCircle2 />
                {busy ? t("جارٍ التسجيل…", "Submitting…") : t("تأكيد التسجيل", "Confirm attendance")}
              </Button>
            </>
          )}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </div>
      </section>
      {data?.records.length ? (
        <section className="panel mt-5">
          <div className="panel-heading">
            <h2>{t("سجل الحضور", "Attendance history")}</h2>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t("التاريخ", "Date")}</th>
                  <th>{t("نوع التسجيل", "Type")}</th>
                  <th>{t("الوقت", "Time")}</th>
                </tr>
              </thead>
              <tbody>
                {data.records.map((r) => (
                  <tr key={r.id}>
                    <td>{r.work_date}</td>
                    <td>
                      {r.attendance_type === "check_in"
                        ? t("حضور", "Check in")
                        : t("انصراف", "Check out")}
                    </td>
                    <td>
                      {new Date(r.created_at).toLocaleTimeString("en-GB", {
                        timeZone: "Asia/Amman",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
