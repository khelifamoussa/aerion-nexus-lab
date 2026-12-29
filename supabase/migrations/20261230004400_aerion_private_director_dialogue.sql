-- Private director conversation. No client can impersonate a research role.
create table public.aerion_dialogue (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.research_projects(id),
 owner_id uuid not null default auth.uid() references public.profiles(id),
 agent text not null check (agent in ('ATLAS','ORION','VECTRA','HERMES')),
 kind text not null default 'question' check (kind in ('question','answer','notebook')),
 body text not null check (char_length(trim(body)) between 1 and 30000),
 context jsonb not null default '{}'::jsonb check (jsonb_typeof(context)='object' and octet_length(context::text) <= 65536),
 parent_id uuid, run_key text, created_at timestamptz not null default now(),
 unique (project_id,owner_id,agent,id),
 foreign key (project_id,owner_id,agent,parent_id) references public.aerion_dialogue(project_id,owner_id,agent,id),
 check ((kind='answer') = (parent_id is not null)),
 check ((kind='question')=(run_key is null))
);
create index aerion_dialogue_inbox on public.aerion_dialogue(owner_id,project_id,created_at desc,id);
create index aerion_dialogue_project on public.aerion_dialogue(project_id,owner_id,agent,parent_id);
create unique index aerion_answer_once on public.aerion_dialogue(parent_id) where kind='answer';
create unique index aerion_unique_run on public.aerion_dialogue(project_id,owner_id,agent,run_key) where run_key is not null;
alter table public.aerion_dialogue enable row level security;
revoke all on public.aerion_dialogue from public,anon,authenticated;
grant select on public.aerion_dialogue to authenticated;
grant insert(project_id,agent,body,context) on public.aerion_dialogue to authenticated;
create policy aerion_own_history on public.aerion_dialogue for select to authenticated using
 (owner_id=(select auth.uid()) and private.has_project_role(project_id,array['director'::public.lab_role]));
create policy aerion_own_ask on public.aerion_dialogue for insert to authenticated with check
 (owner_id=(select auth.uid()) and kind='question' and private.has_project_role(project_id,array['director'::public.lab_role]));
