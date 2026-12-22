-- Shared database for the Manager and Sales agents (Postgres / Supabase)
create table leads (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  full_name text not null,
  phone text unique,
  email text unique,
  source text,
  language text not null default 'en',
  purpose text check (purpose in ('live_in','investment','rent')),
  areas text[],
  property_type text,
  bedrooms int check (bedrooms >= 0),
  budget_min_aed numeric check (budget_min_aed >= 0),
  budget_max_aed numeric check (budget_max_aed > 0),
  timeline_months int check (timeline_months >= 0),
  financing text check (financing in ('cash','pre_approved','mortgage_needed')),
  stage text not null default 'new' check (stage in
    ('new','contacted','qualified','viewing','negotiating','won','lost')),
  do_not_contact boolean not null default false,
  next_action text,
  next_action_at timestamptz,
  notes text,
  check (budget_min_aed <= budget_max_aed)
);
create table interactions (
  id bigint generated always as identity primary key,
  lead_id bigint not null references leads(id),
  happened_at timestamptz not null default now(),
  direction text not null check (direction in ('inbound','outbound')),
  channel text not null,
  content text not null
);
create table tasks (
  id bigint generated always as identity primary key,
  lead_id bigint references leads(id),
  title text not null,
  assigned_to text not null check (assigned_to in ('owner','manager','sales')),
  due_at timestamptz,
  done_at timestamptz
);
create table approvals (
  id bigint generated always as identity primary key,
  lead_id bigint references leads(id),
  created_at timestamptz not null default now(),
  content text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  sent_at timestamptz,
  check (sent_at is null or status = 'approved')
);
create index on interactions (lead_id, happened_at desc);
create index on approvals (status);

-- Editing a draft cancels its approval; opted-out leads cannot be messaged.
create function guard_approval() returns trigger language plpgsql set search_path = public as $$
begin
  if tg_op = 'UPDATE' and new.content is distinct from old.content then
    if old.sent_at is not null then raise exception 'Sent messages cannot be edited'; end if;
    new.status := 'pending';
  end if;
  if new.sent_at is not null and exists
     (select 1 from leads where id = new.lead_id and do_not_contact) then
    raise exception 'Lead has asked not to be contacted';
  end if;
  return new;
end $$;
create trigger guard_approval before insert or update on approvals
  for each row execute function guard_approval();

-- Score out of 100: budget 20, timeline 25, financing 20, area 10, purpose 5, recent reply 20
create view lead_scores with (security_invoker = true) as
with s as (
  select l.*, i.last_inbound_at,
    case when purpose = 'rent' then 'rental' when purpose is not null then 'sale' else 'unknown' end as deal_type,
    (case when budget_max_aed is not null then 20 else 0 end
   + case when timeline_months <= 1 then 25 when timeline_months <= 3 then 20
          when timeline_months <= 6 then 10 else 0 end
   + case when purpose = 'rent' or financing in ('cash','pre_approved') then 20
          when financing = 'mortgage_needed' then 10 else 0 end
   + case when cardinality(areas) > 0 then 10 else 0 end
   + case when purpose is not null then 5 else 0 end
   + case when i.last_inbound_at > now() - interval '3 days' then 20
          when i.last_inbound_at > now() - interval '7 days' then 10 else 0 end) as score
  from leads l
  left join lateral (select max(happened_at) as last_inbound_at from interactions
    where lead_id = l.id and direction = 'inbound') i on true
  where not do_not_contact and stage not in ('won','lost')
)
select id, full_name, stage, score,
  case when stage = 'new' then 'new' when score >= 70 then 'hot'
       when score >= 40 then 'warm' else 'cold' end as band,
  array_remove(array[
    case when purpose is null then 'purpose' end,
    case when coalesce(cardinality(areas),0) = 0 then 'area' end,
    case when budget_max_aed is null then 'budget' end,
    case when timeline_months is null then 'timeline' end,
    case when financing is null and purpose is distinct from 'rent' then 'financing' end
  ], null) as missing,
  last_inbound_at, next_action, next_action_at,
  coalesce(next_action_at < now(), false) as overdue,
  deal_type,
  rank() over (partition by deal_type order by score desc, budget_max_aed desc nulls last) as rank_in_type
from s;

-- Private by default: no public access until access rules are added.
alter table leads enable row level security;
alter table interactions enable row level security;
alter table tasks enable row level security;
alter table approvals enable row level security;
