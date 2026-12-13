import { useState } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useSuspenseQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  UserCircle2,
  MapPin,
  Image as ImageIcon,
  MessageSquarePlus,
  LogOut,
  CheckCircle2,
  Clock3,
  AlertCircle,
  XCircle,
} from 'lucide-react';
import { pageHead } from '@/features/operations/meta';
import { myComplaintsOptions } from '@/features/complaints/queries';
import { NewsPortalLayout } from '@/components/news/NewsAppBar';
import { ComplaintModal } from '@/components/complaints/ComplaintModal';
import { usePlatform, useText } from '@/components/platform/context';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ComplaintStatus } from '@/features/complaints/domain';

export const Route = createFileRoute('/_authenticated/account')({
  head: () => pageHead('حسابي — رؤية عمان', 'Manage your profile and track your complaints and suggestions.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(myComplaintsOptions),
  component: AccountPage,
});

function StatusBadge({ status }: { status: ComplaintStatus }) {
  const t = useText();
  const map: Record<ComplaintStatus, { label: string; cls: string; Icon: typeof Clock3 }> = {
    pending: { label: t('قيد الانتظار', 'Pending'), cls: 'badge-warning', Icon: Clock3 },
    in_review: { label: t('قيد المراجعة', 'In review'), cls: 'badge-info', Icon: AlertCircle },
    resolved: { label: t('تمت المعالجة', 'Resolved'), cls: 'badge-success', Icon: CheckCircle2 },
    rejected: { label: t('مرفوضة', 'Rejected'), cls: 'badge-danger', Icon: XCircle },
  };
  const cfg = map[status] ?? map.pending;
  const Icon = cfg.Icon;
  return (
    <span className={`badge ${cfg.cls}`}>
      <Icon size={12} />
      {cfg.label}
    </span>
  );
}

function AccountPage() {
  const { user, language } = usePlatform();
  const t = useText();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(myComplaintsOptions);

  const initialName = (user?.user_metadata?.['display_name'] as string | undefined) ?? '';
  const [displayName, setDisplayName] = useState(initialName);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!displayName.trim()) return;
    setSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: { display_name: displayName.trim() },
      });
      if (error) throw error;
      toast.success(t('تم تحديث بيانات حسابك', 'Profile updated'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('تعذر التحديث', 'Update failed'));
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: '/news', replace: true });
  }

  return (
    <NewsPortalLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="avatar w-12 h-12 text-lg">
              <UserCircle2 size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold">{t('حسابي الشخصي', 'My Account')}</h1>
              <p className="text-xs text-muted-foreground" dir="ltr">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button size="sm" onClick={() => setModalOpen(true)} className="gap-1.5">
              <MessageSquarePlus size={15} />
              {t('شكوى أو اقتراح جديد', 'New complaint / suggestion')}
            </Button>
            <Button variant="outline" size="sm" onClick={signOut} className="gap-1.5">
              <LogOut size={15} />
              {t('تسجيل الخروج', 'Sign out')}
            </Button>
          </div>
        </div>

        <section className="panel p-6 space-y-4">
          <h2 className="text-base font-semibold">{t('البيانات الشخصية', 'Profile Information')}</h2>
          <form onSubmit={saveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <label className="field">
              <span>{t('الاسم المعروض', 'Display name')}</span>
              <Input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={t('أدخل اسمك', 'Enter your name')}
                minLength={2}
                maxLength={80}
                required
              />
            </label>
            <label className="field">
              <span>{t('البريد الإلكتروني', 'Email')}</span>
              <Input value={user?.email ?? ''} disabled dir="ltr" />
            </label>
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? t('جارٍ الحفظ…', 'Saving…') : t('حفظ التغييرات', 'Save changes')}
              </Button>
            </div>
          </form>
        </section>

        <section className="panel overflow-hidden">
          <div className="panel-heading">
            <h2>
              {t('شكاواي واقتراحاتي', 'My Complaints & Suggestions')} ({data.complaints.length})
            </h2>
          </div>

          {!data.complaints.length ? (
            <div className="empty-state">
              <MessageSquarePlus />
              <p>{t('لم تقم برفع أي شكوى أو اقتراح بعد.', 'You have not submitted any complaints or suggestions yet.')}</p>
              <Button variant="outline" size="sm" onClick={() => setModalOpen(true)}>
                {t('رفع أول طلب', 'Submit your first request')}
              </Button>
            </div>
          ) : (
            <div className="divide-y">
              {data.complaints.map((item) => (
                <div key={item.id} className="p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="badge badge-info">
                        {item.type === 'complaint' ? t('شكوى', 'Complaint') : t('اقتراح', 'Suggestion')}
                      </span>
                      <span className="text-xs text-muted-foreground">{item.category}</span>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>

                  <h3 className="text-sm font-semibold">{item.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.description}</p>

                  <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-muted-foreground">
                    <span>
                      {new Date(item.created_at).toLocaleDateString(
                        language === 'ar' ? 'ar-JO' : 'en-GB',
                        { dateStyle: 'medium', timeZone: 'Asia/Amman' }
                      )}
                    </span>
                    {item.photos?.length > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <ImageIcon size={12} />
                        {item.photos.length} {t('صور', 'photos')}
                      </span>
                    )}
                    {item.latitude !== null && item.longitude !== null && (
                      <span className="inline-flex items-center gap-1" dir="ltr">
                        <MapPin size={12} />
                        {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
                      </span>
                    )}
                  </div>

                  {item.admin_note && (
                    <div className="mt-2 rounded-md bg-muted/50 border p-3 text-xs">
                      <strong className="text-foreground">{t('رد الإدارة:', 'Admin response:')} </strong>
                      <span className="text-muted-foreground">{item.admin_note}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <ComplaintModal open={modalOpen} onOpenChange={setModalOpen} />
    </NewsPortalLayout>
  );
}
