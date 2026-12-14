-- 0006_employee_accounts.sql
--
-- Adds the employee login phone number. Passwords are never stored in the
-- database: they live in Supabase Auth only. The login identity is derived from
-- the phone number (see src/lib/auth/login-email.ts), so the phone must be
-- globally unique across all workspaces.

alter table public.employees
  add column if not exists phone text;

create unique index if not exists employees_phone_key
  on public.employees (phone)
  where phone is not null;
