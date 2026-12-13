import { createFileRoute,useNavigate } from '@tanstack/react-router';
import { useSuspenseQuery,useQueryClient } from '@tanstack/react-query';
import { attendanceOptions } from '@/features/operations/queries';
import { pageHead } from '@/features/operations/meta';
import { Brand } from '@/components/platform/shell';
import { Attendance } from '@/components/platform/attendance';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useText } from '@/components/platform/context';
export const Route=createFileRoute('/_authenticated/worker')({head:()=>pageHead('بوابة الموظف','Secure employee attendance and assigned work-zone verification.'),loader:({context})=>context.queryClient.ensureQueryData(attendanceOptions),component:Worker});
function Worker(){const {data}=useSuspenseQuery(attendanceOptions);const query=useQueryClient();const navigate=useNavigate();const t=useText();async function signOut(){await query.cancelQueries();query.clear();await supabase.auth.signOut();await navigate({to:'/auth',replace:true});}return <main className="content attendance-layout"><div className="flex justify-between items-center mb-5"><Brand/><Button variant="outline" size="sm" onClick={signOut}>{t('تسجيل الخروج','Sign out')}</Button></div><Attendance data={data}/></main>}
