import { createFileRoute,notFound } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { sectionSchema } from '@/features/operations/domain';
import { demoOptions } from '@/features/operations/queries';
import { pageHead } from '@/features/operations/meta';
import { ModulePage } from '@/components/platform/module-page';
import { titles } from '@/components/platform/shell';
export const Route=createFileRoute('/$module')({beforeLoad:({params})=>{if(!sectionSchema.safeParse(params.module).success)throw notFound();},loader:({context})=>context.queryClient.ensureQueryData(demoOptions),head:({params})=>{const section=sectionSchema.safeParse(params.module);return pageHead(section.success?titles[section.data][0]:'Unavailable','RU’YA AMMAN smart city workforce, cleaning zones and waste operations.');},component:Module});
function Module(){const {module}=Route.useParams();const {data}=useSuspenseQuery(demoOptions);return <ModulePage data={data} section={sectionSchema.parse(module)}/>}
