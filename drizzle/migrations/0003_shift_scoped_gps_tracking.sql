CREATE TABLE public.employee_locations (
 employee_id uuid PRIMARY KEY REFERENCES public.employees(id), workspace_id uuid NOT NULL REFERENCES public.workspaces(id), user_id uuid NOT NULL,
 latitude double precision NOT NULL CHECK(latitude BETWEEN -90 AND 90),longitude double precision NOT NULL CHECK(longitude BETWEEN -180 AND 180),accuracy_m double precision NOT NULL CHECK(accuracy_m BETWEEN 0 AND 100),
 inside_zone boolean NOT NULL,tracking_active boolean NOT NULL DEFAULT true,received_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.employee_locations TO authenticated; GRANT ALL ON public.employee_locations TO service_role;
ALTER TABLE public.employee_locations ENABLE ROW LEVEL SECURITY;
CREATE INDEX employee_locations_workspace_idx ON public.employee_locations(workspace_id,received_at DESC);
CREATE INDEX employee_locations_user_idx ON public.employee_locations(user_id);
CREATE POLICY location_read ON public.employee_locations FOR SELECT TO authenticated USING(user_id=(select auth.uid()) OR public.can_manage(workspace_id));
CREATE TABLE public.gps_location_history (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),employee_id uuid NOT NULL REFERENCES public.employees(id),workspace_id uuid NOT NULL REFERENCES public.workspaces(id),user_id uuid NOT NULL,
 latitude double precision NOT NULL CHECK(latitude BETWEEN -90 AND 90),longitude double precision NOT NULL CHECK(longitude BETWEEN -180 AND 180),accuracy_m double precision NOT NULL CHECK(accuracy_m BETWEEN 0 AND 100),inside_zone boolean NOT NULL,received_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.gps_location_history TO authenticated; GRANT ALL ON public.gps_location_history TO service_role; ALTER TABLE public.gps_location_history ENABLE ROW LEVEL SECURITY;
CREATE INDEX gps_history_employee_idx ON public.gps_location_history(employee_id,received_at DESC);CREATE INDEX gps_history_workspace_idx ON public.gps_location_history(workspace_id,received_at DESC);CREATE INDEX gps_history_user_idx ON public.gps_location_history(user_id,received_at DESC);
CREATE POLICY history_read ON public.gps_location_history FOR SELECT TO authenticated USING(user_id=(select auth.uid()) OR public.can_manage(workspace_id));
CREATE TABLE public.geofence_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),employee_id uuid NOT NULL REFERENCES public.employees(id),workspace_id uuid NOT NULL REFERENCES public.workspaces(id),user_id uuid NOT NULL,zone_id uuid NOT NULL REFERENCES public.cleaning_zones(id),event_type text NOT NULL CHECK(event_type IN ('exit','return')),latitude double precision NOT NULL,longitude double precision NOT NULL,received_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.geofence_events TO authenticated;GRANT ALL ON public.geofence_events TO service_role;ALTER TABLE public.geofence_events ENABLE ROW LEVEL SECURITY;
CREATE INDEX geofence_employee_idx ON public.geofence_events(employee_id,received_at DESC);CREATE INDEX geofence_workspace_idx ON public.geofence_events(workspace_id,received_at DESC);CREATE INDEX geofence_user_idx ON public.geofence_events(user_id,received_at DESC);CREATE INDEX geofence_zone_idx ON public.geofence_events(zone_id);
CREATE POLICY events_read ON public.geofence_events FOR SELECT TO authenticated USING(user_id=(select auth.uid()) OR public.can_manage(workspace_id));
CREATE FUNCTION public.record_employee_location(lat double precision,lng double precision,accuracy double precision) RETURNS public.employee_locations LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE e public.employees;z public.cleaning_zones;previous public.employee_locations;result public.employee_locations;within_zone boolean;d double precision;today date:=(now() AT TIME ZONE 'Asia/Amman')::date;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'يجب تسجيل الدخول'; END IF;
 SELECT * INTO e FROM public.employees WHERE user_id=auth.uid() ORDER BY created_at LIMIT 1 FOR UPDATE;
 IF e.id IS NULL THEN RAISE EXCEPTION 'حسابك غير مرتبط بموظف'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.attendance_records WHERE employee_id=e.id AND work_date=today AND attendance_type='check_in') OR EXISTS(SELECT 1 FROM public.attendance_records WHERE employee_id=e.id AND work_date=today AND attendance_type='check_out') THEN RAISE EXCEPTION 'التتبع متاح أثناء فترة الحضور فقط'; END IF;
 IF lat IS NULL OR lng IS NULL OR accuracy IS NULL OR NOT(lat BETWEEN -90 AND 90) OR NOT(lng BETWEEN -180 AND 180) OR NOT(accuracy BETWEEN 0 AND 100) THEN RAISE EXCEPTION 'الموقع غير صالح أو دقته غير كافية'; END IF;
 SELECT * INTO z FROM public.cleaning_zones WHERE id=e.zone_id AND workspace_id=e.workspace_id;
 IF z.id IS NULL THEN RAISE EXCEPTION 'لم يتم تعيين منطقة عمل'; END IF;
 SELECT * INTO previous FROM public.employee_locations WHERE employee_id=e.id;
 IF previous.received_at>now()-interval '10 seconds' AND previous.tracking_active THEN RAISE EXCEPTION 'يرجى الانتظار قبل إرسال موقع جديد'; END IF;
 d:=6371000*2*asin(sqrt(least(1.0,power(sin(radians(lat-z.latitude)/2),2)+cos(radians(z.latitude))*cos(radians(lat))*power(sin(radians(lng-z.longitude)/2),2))));within_zone:=d<=z.radius_m;
 INSERT INTO public.gps_location_history(employee_id,workspace_id,user_id,latitude,longitude,accuracy_m,inside_zone) VALUES(e.id,e.workspace_id,auth.uid(),lat,lng,accuracy,within_zone);
 INSERT INTO public.employee_locations(employee_id,workspace_id,user_id,latitude,longitude,accuracy_m,inside_zone) VALUES(e.id,e.workspace_id,auth.uid(),lat,lng,accuracy,within_zone)
 ON CONFLICT(employee_id) DO UPDATE SET latitude=EXCLUDED.latitude,longitude=EXCLUDED.longitude,accuracy_m=EXCLUDED.accuracy_m,inside_zone=EXCLUDED.inside_zone,tracking_active=true,user_id=EXCLUDED.user_id,received_at=now() RETURNING * INTO result;
 IF (previous.employee_id IS NULL AND NOT within_zone) OR (previous.employee_id IS NOT NULL AND previous.inside_zone IS DISTINCT FROM within_zone) THEN
 INSERT INTO public.geofence_events(employee_id,workspace_id,user_id,zone_id,event_type,latitude,longitude) VALUES(e.id,e.workspace_id,auth.uid(),z.id,CASE WHEN within_zone THEN 'return' ELSE 'exit' END,lat,lng);
 IF NOT within_zone THEN INSERT INTO public.notifications(workspace_id,title,description,priority) VALUES(e.workspace_id,'خروج موظف عن نطاق العمل',e.full_name||' · '||z.name||' · يحتاج مراجعة المشرف','critical');END IF;
 END IF;
 RETURN result;
END $$;
REVOKE EXECUTE ON FUNCTION public.record_employee_location(double precision,double precision,double precision) FROM public,anon; GRANT EXECUTE ON FUNCTION public.record_employee_location(double precision,double precision,double precision) TO authenticated;
CREATE FUNCTION public.stop_employee_tracking() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN IF auth.uid() IS NULL THEN RAISE EXCEPTION 'يجب تسجيل الدخول';END IF;UPDATE public.employee_locations SET tracking_active=false WHERE user_id=auth.uid() AND tracking_active;END $$;
REVOKE EXECUTE ON FUNCTION public.stop_employee_tracking() FROM public,anon;GRANT EXECUTE ON FUNCTION public.stop_employee_tracking() TO authenticated;
CREATE FUNCTION public.attendance_tracking_state() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN IF NEW.attendance_type='check_out' THEN UPDATE public.employee_locations SET tracking_active=false WHERE employee_id=NEW.employee_id; END IF;UPDATE public.employees SET status=CASE WHEN NEW.attendance_type='check_in' THEN 'working' ELSE 'off_duty' END WHERE id=NEW.employee_id;RETURN NEW;END $$;
CREATE TRIGGER attendance_operational_state AFTER INSERT ON public.attendance_records FOR EACH ROW EXECUTE FUNCTION public.attendance_tracking_state();
ALTER PUBLICATION supabase_realtime ADD TABLE public.employee_locations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;