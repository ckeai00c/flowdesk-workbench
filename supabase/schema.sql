create extension if not exists "pgcrypto";

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member', 'intern')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create table if not exists public.people (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  role text,
  scope text,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  category text not null default 'internal',
  status text not null default 'active',
  progress int not null default 0 check (progress >= 0 and progress <= 100),
  owner_person_id uuid references public.people(id) on delete set null,
  goal text,
  next_action text,
  risk text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  owner_person_id uuid references public.people(id) on delete set null,
  title text not null,
  category text not null default 'work',
  status text not null default 'todo',
  priority text not null default 'P2',
  due date,
  next_action text,
  note text,
  is_focus boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null,
  plan_date date not null,
  start_time time not null,
  end_time time,
  title text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  task_id uuid references public.tasks(id) on delete set null,
  title text not null,
  category text not null default 'other',
  file_name text,
  storage_path text,
  note text,
  text_preview text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.links (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  url text not null,
  category text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.inbox_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  text text not null,
  type text not null default 'thought',
  created_at timestamptz not null default now()
);

create table if not exists public.daily_starts (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  start_date date not null,
  must text,
  hard text,
  waiting text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (workspace_id, start_date)
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  review_date date not null,
  done text,
  blocked text,
  tomorrow text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.weekly_reviews (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  week_key text not null,
  focus text,
  done text,
  blocked text,
  next text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (workspace_id, week_key)
);

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.people enable row level security;
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
alter table public.plans enable row level security;
alter table public.resources enable row level security;
alter table public.links enable row level security;
alter table public.inbox_items enable row level security;
alter table public.daily_starts enable row level security;
alter table public.reviews enable row level security;
alter table public.weekly_reviews enable row level security;

create or replace function public.is_workspace_member(target_workspace_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = target_workspace_id
      and wm.user_id = auth.uid()
  );
$$;

create policy "members can read workspaces"
on public.workspaces for select
using (public.is_workspace_member(id));

create policy "owners can create workspaces"
on public.workspaces for insert
with check (owner_id = auth.uid());

create policy "members can read workspace members"
on public.workspace_members for select
using (public.is_workspace_member(workspace_id));

create policy "owners and admins can manage workspace members"
on public.workspace_members for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "members can manage people"
on public.people for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "members can manage projects"
on public.projects for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "members can manage tasks"
on public.tasks for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "members can manage plans"
on public.plans for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "members can manage resources"
on public.resources for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "members can manage links"
on public.links for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "members can manage inbox"
on public.inbox_items for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "members can manage daily starts"
on public.daily_starts for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "members can manage reviews"
on public.reviews for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "members can manage weekly reviews"
on public.weekly_reviews for all
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));
