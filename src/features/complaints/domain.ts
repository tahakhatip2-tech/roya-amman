import { z } from 'zod';

export const complaintTypes = ['complaint', 'suggestion'] as const;
export type ComplaintType = (typeof complaintTypes)[number];

export const complaintCategories = [
  'نظافة عامة',
  'تراكم نفايات',
  'صيانة حاويات',
  'طرق ومرافق',
  'اقتراح تطويري',
  'أخرى',
] as const;

export const complaintStatuses = [
  'pending',
  'in_review',
  'resolved',
  'rejected',
] as const;
export type ComplaintStatus = (typeof complaintStatuses)[number];

export const MAX_COMPLAINT_PHOTOS = 4;
export const MAX_PHOTO_BYTES = 5_000_000; // 5MB

export const complaintSchema = z.object({
  type: z.enum(complaintTypes),
  category: z.string().trim().min(2).max(60),
  title: z.string().trim().min(4, 'يرجى كتابة عنوان واضح (٤ أحرف على الأقل)').max(120),
  description: z.string().trim().min(10, 'يرجى كتابة تفاصيل كافية (١٠ أحرف على الأقل)').max(2000),
  photos: z
    .array(z.string().max(7_000_000).startsWith('data:image/'))
    .max(MAX_COMPLAINT_PHOTOS, 'الحد الأقصى ٤ صور')
    .default([]),
  latitude: z.number().min(-90).max(90).nullable().default(null),
  longitude: z.number().min(-180).max(180).nullable().default(null),
  accuracy_m: z.number().min(0).max(10_000).nullable().default(null),
});

export type ComplaintInput = z.input<typeof complaintSchema>;

export type CitizenComplaint = {
  id: string;
  created_at: string;
  user_id: string;
  type: ComplaintType;
  category: string;
  title: string;
  description: string;
  photos: string[];
  latitude: number | null;
  longitude: number | null;
  accuracy_m: number | null;
  status: ComplaintStatus;
  admin_note: string | null;
  resolved_at: string | null;
};
