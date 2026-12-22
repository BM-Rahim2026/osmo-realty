-- Lets the website save an enquiry in one safe step.
alter table leads add column if not exists consent_at timestamptz;

create or replace function submit_enquiry(p jsonb) returns text
language plpgsql set search_path = public as $$
declare
  v_phone text := nullif(p->>'phone','');
  v_email text := lower(nullif(p->>'email',''));
  v_areas text[] := (select array_agg(x) from jsonb_array_elements_text(coalesce(nullif(p->'areas','null'),'[]')) x);
  l leads;
begin
  if v_phone is null and v_email is null then raise exception 'phone or email required'; end if;
  if coalesce((p->>'consent')::boolean, false) is not true then raise exception 'consent required'; end if;
  perform pg_advisory_xact_lock(hashtext('submit_enquiry'));

  select * into l from leads where phone = v_phone or lower(email) = v_email
    order by (phone = v_phone) desc nulls last limit 1;

  if found then
    if (select count(*) from interactions where lead_id = l.id and channel = 'website'
        and happened_at > now() - interval '1 hour') >= 5 then
      return 'rate_limited';
    end if;
    -- The form is public, so it only fills gaps. It never overwrites what is already known.
    update leads set
      phone = coalesce(phone, case when not exists (select 1 from leads where phone = v_phone) then v_phone end),
      email = coalesce(email, case when not exists (select 1 from leads where lower(email) = v_email) then v_email end),
      purpose = coalesce(purpose, p->>'purpose'),
      areas = coalesce(areas, v_areas),
      budget_max_aed = coalesce(budget_max_aed, greatest((p->>'budget_max_aed')::numeric, budget_min_aed)),
      timeline_months = coalesce(timeline_months, (p->>'timeline_months')::int),
      financing = coalesce(financing, p->>'financing'),
      consent_at = now(),
      next_action = case when do_not_contact then next_action else 'Reply to new website enquiry' end,
      next_action_at = case when do_not_contact then next_action_at else now() end
    where id = l.id;
    -- These leads are hidden from scoring, so tell the owner directly.
    if l.do_not_contact or l.stage in ('won','lost') then
      insert into tasks(lead_id, title, assigned_to, due_at)
      values (l.id, case when l.do_not_contact then 'Opted-out lead sent a new enquiry: review before any contact'
                         else 'Closed lead sent a new enquiry: review and reopen if needed' end, 'owner', now());
    end if;
  else
    insert into leads(full_name, phone, email, source, purpose, areas, budget_max_aed,
                      timeline_months, financing, consent_at, next_action, next_action_at)
    values (p->>'full_name', v_phone, v_email, 'website', p->>'purpose', v_areas,
            (p->>'budget_max_aed')::numeric, (p->>'timeline_months')::int, p->>'financing',
            now(), 'Send first reply', now())
    returning * into l;
  end if;

  insert into interactions(lead_id, direction, channel, content)
  values (l.id, 'inbound', 'website', p->>'content');
  return 'saved';
end $$;

-- Only the website's server key may call this.
revoke execute on function submit_enquiry(jsonb) from public, anon, authenticated;
grant execute on function submit_enquiry(jsonb) to service_role;
grant select, insert, update on leads, interactions, tasks to service_role;
