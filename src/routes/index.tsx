import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from '@tanstack/react-query';
import { demoOptions } from '@/features/operations/queries';
import { pageHead } from '@/features/operations/meta';
import { ModulePage } from '@/components/platform/module-page';
export const Route = createFileRoute("/")({
  head:()=>pageHead('لوحة العمليات', 'RU’YA AMMAN — Smart city cleaning, workforce, fleet and waste operations.'),
  loader:({context})=>context.queryClient.ensureQueryData(demoOptions),
  component: Index,
});
function Index() {
  const {data}=useSuspenseQuery(demoOptions);
  return <ModulePage data={data} section="dashboard"/>;
}
