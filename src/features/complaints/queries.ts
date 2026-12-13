import { queryOptions } from '@tanstack/react-query';
import { getMyComplaints } from './complaints.functions';

export const myComplaintsOptions = queryOptions({
  queryKey: ['complaints', 'mine'],
  queryFn: () => getMyComplaints(),
  staleTime: 15_000,
});
