import { createServerFn } from '@tanstack/react-start';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Database } from '@/integrations/supabase/types';
import { DEMO_WORKSPACE, summarySchema, recordSchema, attendanceSchema, attendanceAllowed, type PlatformData } from './domain';
async function loadData(db:SupabaseClient<Database>,w:string,name:string,demo:boolean):Promise<PlatformData> {
 const [employees,cities,zones,jobTitles,vehicles,routes,facilities,waste,alerts,summary]=await Promise.all([
 db.from('employees').select('*').eq('workspace_id',w).order('employee_code').limit(200),
 db.from('cities').select('*').eq('workspace_id',w).order('name').limit(100),
 db.from('cleaning_zones').select('*').eq('workspace_id',w).order('name').limit(200),
 db.from('job_titles').select('*').order('name').limit(200),
 db.from('vehicles').select('*').eq('workspace_id',w).order('plate_number').limit(200),
 db.from('assigned_routes').select('*').eq('workspace_id',w).order('name').limit(100),
 db.from('landfill_facilities').select('*').eq('workspace_id',w).order('name').limit(100),
 db.from('waste_collection_operations').select('*').eq('workspace_id',w).gte('collected_at',new Date(Date.now()-7*86400000).toISOString()).order('collected_at').limit(200),
 db.from('notifications').select('*').eq('workspace_id',w).order('created_at',{ascending:false}).limit(50),
 db.rpc('operational_summary',{w}),
 ]);
 for(const result of [employees,cities,zones,jobTitles,vehicles,routes,facilities,waste,alerts,summary]) if(result.error) throw new Error(result.error.message);
 return {workspaceId:w,workspaceName:name,demo,employees:employees.data??[],cities:cities.data??[],zones:zones.data??[],jobTitles:jobTitles.data??[],vehicles:vehicles.data??[],routes:routes.data??[],facilities:facilities.data??[],waste:waste.data??[],alerts:alerts.data??[],summary:summarySchema.parse(summary.data)};
}
export const getDemoData=createServerFn({method:'GET'}).handler(async()=>{
 const url=process.env['SUPABASE_URL'];const key=process.env['SUPABASE_PUBLISHABLE_KEY'];if(!url||!key) throw new Error('Cloud configuration unavailable');
 const db=createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith('sb_')&&h.get('Authorization')===`Bearer ${key}`)h.delete('Authorization');h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
 return loadData(db,DEMO_WORKSPACE,'رؤية عمان',true);
});
async function managedWorkspace(db:SupabaseClient<Database>,userId:string){
 const {data,error}=await db.from('user_roles').select('workspace_id,role,workspaces(name)').eq('user_id',userId).limit(1).maybeSingle();
 if(error)throw new Error(error.message);if(!data)throw new Error('Create your company workspace first');if(!['owner','manager'].includes(data.role))throw new Error('Administration access is restricted');return data;
}
export const getCompanyData=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{const {data:exists,error}=await context.supabase.from('user_roles').select('id').eq('user_id',context.userId).limit(1).maybeSingle();if(error)throw new Error(error.message);if(!exists)return null;const role=await managedWorkspace(context.supabase,context.userId);return loadData(context.supabase,role.workspace_id,role.workspaces?.name??'',false);});
export const saveRecord=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(recordSchema).handler(async({data,context})=>{
 const role=await managedWorkspace(context.supabase,context.userId);const workspace_id=role.workspace_id;const db=context.supabase;
 const common={workspace_id,...(data.id?{id:data.id}:{})};let result;
 switch(data.entity){
 case 'employees': {
 if(!data.code)throw new Error('Employee ID is required');
 const status=z.enum(['working','off_duty','leave','absent','outside']).parse(data.status||'off_duty');
 result=await db.from('employees').upsert({...common,full_name:data.name,employee_code:data.code,job_title:data.job_title||'عامل نظافة',city_id:data.city_id||null,zone_id:data.zone_id||null,status}).select('id').single();break;
 }
 case 'cities':result=await db.from('cities').upsert({...common,name:data.name,name_en:data.code,latitude:data.latitude,longitude:data.longitude}).select('id').single();break;
 case 'zones':if(!data.code)throw new Error('Zone code is required');result=await db.from('cleaning_zones').upsert({...common,name:data.name,code:data.code,city_id:data.city_id||null,latitude:data.latitude,longitude:data.longitude,radius_m:data.radius_m}).select('id').single();break;
 case 'fleet':result=await db.from('vehicles').upsert({...common,plate_number:data.name,category:data.job_title||'ضاغطة نفايات',city_id:data.city_id||null,status:z.enum(['operating','ready','maintenance']).parse(data.status||'ready')}).select('id').single();break;
 case 'facilities':result=await db.from('landfill_facilities').upsert({...common,name:data.name,latitude:data.latitude,longitude:data.longitude}).select('id').single();break;
 case 'routes':result=await db.from('assigned_routes').upsert({...common,name:data.name,zone_id:data.zone_id||null}).select('id').single();break;
 }
 if(result.error)throw new Error(result.error.message);return result.data;
});
export const deleteRecord=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({entity:recordSchema.shape.entity,id:z.uuid()})).handler(async({data,context})=>{
 const role=await managedWorkspace(context.supabase,context.userId);const tables={employees:'employees',cities:'cities',zones:'cleaning_zones',fleet:'vehicles',facilities:'landfill_facilities',routes:'assigned_routes'} as const;
 const {error}=await context.supabase.from(tables[data.entity]).delete().eq('id',data.id).eq('workspace_id',role.workspace_id);if(error)throw new Error(error.message);return {success:true};
});
export const resolveAlert=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.uuid()).handler(async({data,context})=>{const role=await managedWorkspace(context.supabase,context.userId);const {error}=await context.supabase.from('notifications').update({resolved:true}).eq('id',data).eq('workspace_id',role.workspace_id);if(error)throw new Error(error.message);return {success:true};});
export const getAttendanceData=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data:employee,error}=await context.supabase.from('employees').select('*').eq('user_id',context.userId).limit(1).maybeSingle();if(error)throw new Error(error.message);if(!employee)return {employee:null,zone:null,records:[]};
 const [zone,records]=await Promise.all([employee.zone_id?context.supabase.from('cleaning_zones').select('*').eq('id',employee.zone_id).single():Promise.resolve({data:null,error:null}),context.supabase.from('attendance_records').select('*').eq('employee_id',employee.id).order('created_at',{ascending:false}).limit(31)]);if(zone.error||records.error)throw new Error('Attendance data unavailable');return {employee,zone:zone.data,records:records.data??[]};
});
export const submitAttendance=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(attendanceSchema).handler(async({data,context})=>{
 const {data:e}=await context.supabase.from('employees').select('*').eq('user_id',context.userId).limit(1).single();if(!e?.zone_id)throw new Error('An assigned work zone is required');
 const {data:zone}=await context.supabase.from('cleaning_zones').select('*').eq('id',e.zone_id).single();if(!zone||!attendanceAllowed(data.latitude,data.longitude,data.accuracy,zone))throw new Error('Outside your zone or insufficient GPS accuracy');
 const raw=atob(data.photo.slice('data:image/jpeg;base64,'.length));const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));if(bytes[0]!==255||bytes[1]!==216||bytes.length>5000000)throw new Error('Invalid camera photo');
 const path=`${context.userId}/${crypto.randomUUID()}.jpg`;const upload=await context.supabase.storage.from('attendance-photos').upload(path,bytes,{contentType:'image/jpeg'});if(upload.error)throw new Error(upload.error.message);
 const {data:record,error}=await context.supabase.from('attendance_records').insert({workspace_id:e.workspace_id,employee_id:e.id,user_id:context.userId,attendance_type:data.type,latitude:data.latitude,longitude:data.longitude,accuracy_m:data.accuracy,photo_path:path}).select('id,created_at').single();if(error)throw new Error(error.message);return record;
});
export const assignAccount=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({email:z.email(),employeeId:z.uuid(),role:z.enum(['owner','manager','employee'])})).handler(async({data,context})=>{
 const membership=await managedWorkspace(context.supabase,context.userId);if(membership.role!=='owner')throw new Error('Only company owners can assign account roles');
 const {data:employee}=await context.supabase.from('employees').select('id').eq('id',data.employeeId).eq('workspace_id',membership.workspace_id).single();if(!employee)throw new Error('Employee not found in your company');
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data:users,error}=await supabaseAdmin.auth.admin.listUsers({page:1,perPage:1000});if(error)throw new Error(error.message);const target=users.users.find(u=>u.email?.toLowerCase()===data.email.toLowerCase());if(!target)throw new Error('Account not found. Ask the employee to register and confirm their email first.');
 const {data:existing}=await supabaseAdmin.from('user_roles').select('workspace_id,role').eq('user_id',target.id);
 if(existing?.some(r=>r.workspace_id!==membership.workspace_id))throw new Error('This account already belongs to another company');
 if(target.id===context.userId&&data.role!=='owner')throw new Error('You cannot remove your own owner access');
 const {data:linked}=await supabaseAdmin.from('employees').select('id').eq('user_id',target.id).neq('id',data.employeeId).limit(1).maybeSingle();if(linked)throw new Error('This account is already linked to another employee');
 const {error:roleError}=await supabaseAdmin.from('user_roles').upsert({user_id:target.id,workspace_id:membership.workspace_id,role:data.role},{onConflict:'user_id,workspace_id'});if(roleError)throw new Error(roleError.message);
 const {error:employeeError}=await context.supabase.from('employees').update({user_id:target.id}).eq('id',employee.id).eq('workspace_id',membership.workspace_id);if(employeeError)throw new Error(employeeError.message);return {success:true};
});
