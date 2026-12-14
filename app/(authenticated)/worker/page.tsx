import { WorkerScreen } from "@/components/platform-next/worker-screen";
import { getAttendanceOverview } from "@/features/operations/data";

export const dynamic = "force-dynamic";

export default async function WorkerPage() {
  const data = await getAttendanceOverview();
  return <WorkerScreen data={data} />;
}
