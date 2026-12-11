-- v42: academy challenges. A challenge with an org is automatic for every player in that org's programs
-- (no join request), scored on total XP from starts to ends, with a prize line. Global challenges unchanged.
alter table public.sfc_challenges add column if not exists org text, add column if not exists prize text,
  add column if not exists scoring text not null default 'weekly';

create or replace function public.sfc_in_org(p_player uuid, p_org text) returns boolean
 language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.sfc_players p cross join lateral jsonb_array_elements(coalesce(p.programs, '[]'::jsonb)) e
    join public.sfc_org_programs op on op.id = e->>'id' where p.id = p_player and op.org = p_org and not p.archived) $$;

create or replace function public.sfc_org_challenge_rows(p_challenge text, p_me uuid) returns json
 language sql stable security definer set search_path to 'public' as $$
  select coalesce(json_agg(r order by r.week_xp desc, r.days desc, r.nickname), '[]'::json) from (
    select p.id, p.nickname, p.color, p.avatar, p.unlocks @> '["avatar"]'::jsonb as has_avatar, p.streak, p.last_log, p.age_group,
      p.id = p_me as me, 0 as titles,
      coalesce(sum(s.xp_earned), 0)::int as week_xp,
      count(distinct s.date) filter (where coalesce(s.mode, '') <> 'speed')::int as days
    from public.sfc_challenges c
    join public.sfc_players p on not p.archived and public.sfc_in_org(p.id, c.org)
    left join public.sfc_sessions s on s.player_id = p.id and s.date between c.starts and least(c.ends, current_date)
    where c.id = p_challenge and c.org is not null
    group by p.id) r $$;

revoke execute on function public.sfc_in_org(uuid, text) from public, anon, authenticated;
revoke execute on function public.sfc_org_challenge_rows(text, uuid) from public, anon, authenticated;

create or replace function public.sfc_challenges_for(p_token text, p_player uuid)
 RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare fam uuid := public.sfc_caller_family(p_token);
begin
  if fam is null or not exists (select 1 from public.sfc_players where id = p_player and family_id = fam) then raise exception 'not_your_player'; end if;
  return coalesce((select json_agg(json_build_object('id', c.id, 'name', c.name, 'blurb', c.blurb, 'starts', c.starts, 'ends', c.ends,
      'org', c.org, 'prize', c.prize, 'scoring', c.scoring,
      'status', case when c.org is not null then 'joined' else m.status end,
      'members', case when c.org is not null then (select count(*) from public.sfc_players x where not x.archived and public.sfc_in_org(x.id, c.org))
                      else (select count(*) from public.sfc_challenge_members x where x.challenge_id = c.id and x.status = 'joined') end) order by c.org nulls last, c.starts)
    from public.sfc_challenges c left join public.sfc_challenge_members m on m.challenge_id = c.id and m.player_id = p_player
    where c.active and (
      (c.org is null and (c.ends is null or c.ends >= current_date))
      or (c.org is not null and c.ends >= current_date - 3 and public.sfc_in_org(p_player, c.org)))), '[]'::json);
end $function$;

-- coach console: academy challenges for a program the caller coaches
create or replace function public.sfc_coach_challenges(p_program text) returns json
 language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.sfc_is_coach(p_program) then raise exception 'not_coach'; end if;
  return coalesce((select json_agg(json_build_object('id', c.id, 'name', c.name, 'starts', c.starts, 'ends', c.ends, 'prize', c.prize,
      'rows', public.sfc_org_challenge_rows(c.id, null)) order by c.starts)
    from public.sfc_challenges c join public.sfc_org_programs op on op.id = p_program and op.org = c.org
    where c.active and c.ends >= current_date - 14), '[]'::json);
end $$;
revoke execute on function public.sfc_coach_challenges(text) from public, anon;
grant execute on function public.sfc_coach_challenges(text) to authenticated;

-- board: academy challenges return total-XP rows; everything else runs the existing code unchanged
do $do$ declare d text; a text := $a$  if not exists (select 1 from public.sfc_challenge_members where challenge_id = p_challenge and player_id = p_player and status = 'joined') then raise exception 'not_joined'; end if;$a$;
begin
  select pg_get_functiondef(oid) into d from pg_proc where proname = 'sfc_challenge_board';
  if position(a in d) = 0 then raise exception 'anchor_missing'; end if;
  d := replace(d, a, $b$  select * into c from public.sfc_challenges where id = p_challenge;
  if c.org is not null then
    if not public.sfc_in_org(p_player, c.org) then raise exception 'not_joined'; end if;
    return json_build_object('starts', c.starts, 'ends', c.ends, 'name', c.name, 'prize', c.prize, 'scoring', 'total',
      'rows', public.sfc_org_challenge_rows(c.id, p_player), 'last', null);
  end if;
$b$ || a);
  execute d;
end $do$;

-- parent dashboard opt-in list: global challenges only (academy ones are automatic and shown separately)
create or replace function public.sfc_family_challenges()
 RETURNS json LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  select coalesce(json_agg(json_build_object('id', c.id, 'name', c.name, 'blurb', c.blurb, 'starts', c.starts,
    'kids', (select coalesce(json_object_agg(p.id, coalesce(m.status, 'none')), '{}'::json) from public.sfc_players p
             left join public.sfc_challenge_members m on m.player_id = p.id and m.challenge_id = c.id
             where p.family_id = public.sfc_my_family() and not p.archived))), '[]'::json)
  from public.sfc_challenges c where c.active and c.org is null and (c.ends is null or c.ends >= current_date) and public.sfc_my_family() is not null
$function$;

-- the MSA winter break challenge (Wed Dec 16 to Sun Jan 4). Prize text can be updated any time.
insert into public.sfc_challenges(id, name, blurb, starts, ends, active, org, prize, scoring)
values ('msa-winter-26', 'MSA Winter Break Challenge', 'Every MSA player is in. Most XP over the break wins. Only XP earned from Dec 16 counts.',
  '2026-12-16', '2027-01-04', false, 'msa', 'A prize from Coach James', 'total')
on conflict (id) do nothing;
