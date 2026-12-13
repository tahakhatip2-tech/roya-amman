import { queryOptions } from '@tanstack/react-query';
import { getDemoData, getCompanyData, getAttendanceData } from './operations.functions';
export const demoOptions=queryOptions({queryKey:['operations','demo'],queryFn:()=>getDemoData(),staleTime:60000});
export const companyOptions=queryOptions({queryKey:['operations','company'],queryFn:()=>getCompanyData(),staleTime:10000});
export const attendanceOptions=queryOptions({queryKey:['attendance'],queryFn:()=>getAttendanceData(),staleTime:10000});
