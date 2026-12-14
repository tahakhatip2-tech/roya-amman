"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import type { AttendanceOverview } from "@/features/operations/data";
import { Attendance } from "./attendance";
import { useText } from "./providers";
import { Brand } from "./shell";

export function WorkerScreen({ data }: { data: AttendanceOverview }) {
  const t = useText();
  const router = useRouter();

  async function signOut() {
    await getBrowserSupabase().auth.signOut();
    router.push("/auth");
    router.refresh();
  }

  return (
    <main className="content attendance-layout">
      <div className="flex justify-between items-center mb-5">
        <Brand />
        <Button variant="outline" size="sm" onClick={signOut}>
          {t("تسجيل الخروج", "Sign out")}
        </Button>
      </div>
      <Attendance data={data} />
    </main>
  );
}
