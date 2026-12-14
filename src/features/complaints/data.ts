import "server-only";

import type { Database } from "@/integrations/supabase/types";
import { getAuthContext } from "@/lib/auth/context";
import { isMissingRelation } from "@/lib/supabase/errors";
import type { CitizenComplaint, ComplaintStatus, ComplaintType } from "./domain";

type ComplaintRow = Database["public"]["Tables"]["citizen_complaints"]["Row"];

export type MyComplaintsResult = {
  complaints: CitizenComplaint[];
  sampleMode: boolean;
};

function toComplaint(row: ComplaintRow): CitizenComplaint {
  return {
    id: row.id,
    created_at: row.created_at,
    user_id: row.user_id,
    type: row.type as ComplaintType,
    category: row.category,
    title: row.title,
    description: row.description,
    photos: row.photos,
    latitude: row.latitude,
    longitude: row.longitude,
    accuracy_m: row.accuracy_m,
    status: row.status as ComplaintStatus,
    admin_note: row.admin_note,
    resolved_at: row.resolved_at,
  };
}

export async function getMyComplaints(): Promise<MyComplaintsResult> {
  const { supabase, user } = await getAuthContext();

  const { data, error } = await supabase
    .from("citizen_complaints")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    if (isMissingRelation(error)) {
      return { complaints: [], sampleMode: true };
    }
    throw new Error(error.message);
  }

  return {
    complaints: (data ?? []).map(toComplaint),
    sampleMode: false,
  };
}
