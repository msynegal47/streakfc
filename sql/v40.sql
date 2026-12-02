-- v40: sfc_log_session accepts decimal numbers (e.g. touches 1077.5) by rounding, instead of rejecting the whole log
CREATE OR REPLACE FUNCTION public.sfc_log_session(p_token text, p_player uuid, p_session jsonb, p_state jsonb)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare d public.sfc_devices := public.sfc_device_from_token(p_token);
  m text := left(p_session->>'mode', 20); dt date := coalesce((p_session->>'date')::date, current_date);
  have int; t int := least(greatest(coalesce(round((p_session->>'touches')::numeric)::int, 0), 0), 20000);
begin
  if not exists (select 1 from public.sfc_players where id = p_player and family_id = d.family_id)
    then raise exception 'not_on_this_device'; end if;
  if m in ('epa','checkin','goalsheet','homework') and exists (select 1 from public.sfc_sessions where player_id = p_player and date = dt and mode = m and source = 'kid') then return; end if;
  if m = 'weekly' and exists (select 1 from public.sfc_sessions where player_id = p_player and mode = 'weekly' and source = 'kid'
       and date_trunc('week', date) = date_trunc('week', dt::timestamp)) then return; end if;
  select coalesce(sum(touches), 0) into have from public.sfc_sessions where player_id = p_player and date = dt;
  t := greatest(0, least(t, 6000 - have));
  insert into public.sfc_sessions(family_id, player_id, date, touches, juggle_high, juggle_total,
    bm_skills, mv_skills, difficulty, full_session, xp_earned, source, mode, rounds)
  values (d.family_id, p_player, dt, t,
    coalesce(round((p_session->>'juggle_high')::numeric)::int, 0), coalesce(round((p_session->>'juggle_total')::numeric)::int, 0),
    coalesce(array(select jsonb_array_elements_text(p_session->'bm_skills')), '{}'),
    coalesce(array(select jsonb_array_elements_text(p_session->'mv_skills')), '{}'),
    p_session->>'difficulty', coalesce((p_session->>'full_session')::boolean, false),
    least(greatest(coalesce(round((p_session->>'xp_earned')::numeric)::int, 0), 0), 1000), 'kid', m,
    case when jsonb_typeof(p_session->'rounds') = 'array' then p_session->'rounds' else null end);
  perform public.sfc_save_state(p_token, p_player, p_state);
end $function$;
