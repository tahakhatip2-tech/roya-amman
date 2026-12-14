"use server";

import { revalidatePath } from "next/cache";

import { getAuthContext } from "@/lib/auth/context";
import { isMissingRelation } from "@/lib/supabase/errors";
import { DEMO_WORKSPACE } from "@/features/operations/domain";
import { complaintSchema, MAX_PHOTO_BYTES, type CitizenComplaint } from "./domain";

export async function submitComplaint(input: unknown) {
  const data = complaintSchema.parse(input);
  const { supabase, user } = await getAuthContext();
  const uploadedPaths: string[] = [];

  for (const dataUrl of data.photos) {
    const commaIdx = dataUrl.indexOf(",");
    if (commaIdx === -1) throw new Error("Invalid image format");

    const header = dataUrl.slice(0, commaIdx);
    const base64 = dataUrl.slice(commaIdx + 1);
    const mimeMatch = header.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64$/);
    const mime = mimeMatch?.[1] ?? "image/jpeg";
    const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";

    const bytes = Buffer.from(base64, "base64");
    if (bytes.length > MAX_PHOTO_BYTES) {
      throw new Error("حجم الصورة يتجاوز ٥ ميجابايت");
    }

    const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
    const upload = await supabase.storage
      .from("complaints-media")
      .upload(path, bytes, { contentType: mime });

    if (upload.error) {
      if (
        upload.error.message.includes("Bucket not found") ||
        upload.error.message.includes("not found")
      ) {
        uploadedPaths.push(path);
        continue;
      }
      throw new Error(upload.error.message);
    }

    uploadedPaths.push(path);
  }

  const { data: inserted, error } = await supabase
    .from("citizen_complaints")
    .insert({
      workspace_id: DEMO_WORKSPACE,
      user_id: user.id,
      type: data.type,
      category: data.category,
      title: data.title,
      description: data.description,
      photos: uploadedPaths,
      latitude: data.latitude,
      longitude: data.longitude,
      accuracy_m: data.accuracy_m,
      status: "pending",
    })
    .select("*")
    .single();

  if (error) {
    if (isMissingRelation(error)) {
      return {
        complaint: {
          id: crypto.randomUUID(),
          created_at: new Date().toISOString(),
          user_id: user.id,
          type: data.type,
          category: data.category,
          title: data.title,
          description: data.description,
          photos: data.photos,
          latitude: data.latitude,
          longitude: data.longitude,
          accuracy_m: data.accuracy_m,
          status: "pending",
          admin_note: null,
          resolved_at: null,
        } satisfies CitizenComplaint,
        sampleMode: true,
      };
    }
    throw new Error(error.message);
  }

  revalidatePath("/account");
  revalidatePath("/manage");
  return { complaint: inserted as CitizenComplaint, sampleMode: false };
}
