import { createFileRoute,useRouter } from '@tanstack/react-router';
import { useSuspenseQuery,useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { sectionSchema } from '@/features/operations/domain';
import { companyOptions } from '@/features/operations/queries';
import { pageHead } from '@/features/operations/meta';
import { ModulePage } from '@/components/platform/module-page';
import { Shell,PageHeading } from '@/components/platform/shell';
import { useText } from '@/components/platform/context';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
export const Route=createFileRoute('/_authenticated/manage')({validateSearch:(search:Record<string,unknown>)=>({section:sectionSchema.catch('employees').parse(search['section'])}),head:()=>pageHead('إدارة الشركة','Private RU’YA AMMAN company operations and employee administration.'),loader:({context})=>context.queryClient.ensureQueryData(companyOptions),component:Manage});
function Manage(){const {data}=useSuspenseQuery(companyOptions);const {section}=Route.useSearch();const t=useText();const [name,setName]=useState('');const [error,setError]=useState('');const [busy,setBusy]=useState(false);const query=useQueryClient();const router=useRouter();async function create(e:React.FormEvent){e.preventDefault();setBusy(true);setError('');const {error:err}=await supabase.rpc('create_workspace',{company_name:name});if(err)setError(err.message);else{await query.invalidateQueries({queryKey:['operations','company']});await router.invalidate();}setBusy(false);}if(data)return <ModulePage data={data} section={section}/>;return <Shell><PageHeading section="settings"/><form onSubmit={create} className="auth-form mx-auto py-10"><h1>{t('إنشاء مساحة شركتك','Create your company workspace')}</h1><label className="field">{t('اسم الشركة','Company name')}<Input value={name} onChange={e=>setName(e.target.value)} minLength={2} maxLength={120} required/></label>{error&&<p className="form-error" role="alert">{error}</p>}<Button type="submit" disabled={busy}>{busy?t('جارٍ الإنشاء…','Creating…'):t('إنشاء مساحة الشركة','Create workspace')}</Button></form></Shell>}
