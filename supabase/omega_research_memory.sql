create table public.omega_research_memory (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.research_projects(id),
 parent_id uuid,
 created_by uuid not null default auth.uid() references public.profiles(id),
 title text not null check(char_length(title) between 3 and 240),
 problem text not null check(char_length(problem) between 1 and 50000),
 record_type text not null check(record_type in ('problem','hypothesis','experiment','failure','review','manuscript','continuation')),
 payload jsonb not null default '{}'::jsonb check(jsonb_typeof(payload)='object'),
 created_at timestamptz not null default now(),
 unique(project_id,id),
 foreign key(project_id,parent_id) references public.omega_research_memory(project_id,id),
 check(parent_id is distinct from id)
);
alter table public.omega_research_memory enable row level security;
revoke all on public.omega_research_memory from public, anon, authenticated;
grant select,insert on public.omega_research_memory to authenticated;
create policy omega_memory_read on public.omega_research_memory for select to authenticated using (private.has_project_role(project_id,array['director'::public.lab_role,'researcher'::public.lab_role,'reviewer'::public.lab_role,'student'::public.lab_role]));
create policy omega_memory_append on public.omega_research_memory for insert to authenticated with check (created_by=(select auth.uid()) and private.has_project_role(project_id,array['director'::public.lab_role,'researcher'::public.lab_role]));
create index omega_memory_project_date on public.omega_research_memory(project_id,created_at desc);
create index omega_memory_parent on public.omega_research_memory(project_id,parent_id);
create index omega_memory_author on public.omega_research_memory(created_by);