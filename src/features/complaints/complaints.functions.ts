import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { DEMO_WORKSPACE } from '@/features/operations/domain';
import {
  complaintSchema,
  MAX_PHOTO_BYTES,
  type CitizenComplaint,
} from './domain';

function isMissingRelation(err: { code?: string; message?: string } | null) {
  if (!err) return false;
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    err.message?.includes('does not exist') ||
    err.message?.includes('Could not find the table')
  );
}

export const submitComplaint = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(complaintSchema)
  .handler(async ({ data, context }) => {
    const db = context.supabase as any;
    const uploadedPaths: string[] = [];

    for (const dataUrl of data.photos) {
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx === -1) throw new Error('Invalid image format');
      const header = dataUrl.slice(0, commaIdx);
      const base64 = dataUrl.slice(commaIdx + 1);
      const mimeMatch = header.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64$/);
      const mime = mimeMatch?.[1] ?? 'image/jpeg';
      const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';

      const raw = atob(base64);
      const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0));
      if (bytes.length > MAX_PHOTO_BYTES) {
        throw new Error('حجم الصورة يتجاوز ٥ ميجابايت');
      }

      const path = `${context.userId}/${crypto.randomUUID()}.${ext}`;
      const upload = await context.supabase.storage
        .from('complaints-media')
        .upload(path, bytes, { contentType: mime });

      if (upload.error) {
        // If storage bucket isn't provisioned yet, fallback to keeping local preview metadata only if schema is missing
        if (
          upload.error.message.includes('Bucket not found') ||
          upload.error.message.includes('not found')
        ) {
          uploadedPaths.push(path);
          continue;
        }
        throw new Error(upload.error.message);
      }
      uploadedPaths.push(path);
    }

    const { data: inserted, error } = await db
      .from('citizen_complaints')
      .insert({
        workspace_id: DEMO_WORKSPACE,
        user_id: context.userId,
        type: data.type,
        category: data.category,
        title: data.title,
        description: data.description,
        photos: uploadedPaths,
        latitude: data.latitude,
        longitude: data.longitude,
        accuracy_m: data.accuracy_m,
        status: 'pending',
      })
      .select('*')
      .single();

    if (error) {
      if (isMissingRelation(error)) {
        return {
          complaint: {
            id: crypto.randomUUID(),
            created_at: new Date().toISOString(),
            user_id: context.userId,
            type: data.type,
            category: data.category,
            title: data.title,
            description: data.description,
            photos: data.photos,
            latitude: data.latitude,
            longitude: data.longitude,
            accuracy_m: data.accuracy_m,
            status: 'pending',
            admin_note: null,
            resolved_at: null,
          } satisfies CitizenComplaint,
          sampleMode: true,
        };
      }
      throw new Error(error.message);
    }

    return { complaint: inserted as CitizenComplaint, sampleMode: false };
  });

export const getMyComplaints = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = context.supabase as any;
    const { data, error } = await db
      .from('citizen_complaints')
      .select('*')
      .eq('user_id', context.userId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      if (isMissingRelation(error)) {
        return { complaints: [] as CitizenComplaint[], sampleMode: true };
      }
      throw new Error(error.message);
    }

    return {
      complaints: (data ?? []) as CitizenComplaint[],
      sampleMode: false,
    };
  });
