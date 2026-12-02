-- v41: sfc_save_state rounds decimals (xp, streak, best_streak, total_touches, sessions, juggle_pb) instead of failing the whole save. Pairs with v40.
CREATE OR REPLACE FUNCTION public.sfc_save_state(p_token text, p_player uuid, p_state jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare d public.sfc_devices := public.sfc_device_from_token(p_token); old public.sfc_players;
begin
  select * into old from public.sfc_players where id = p_player and family_id = d.family_id;
  if old.id is null then raise exception 'not_on_this_device'; end if;
  update public.sfc_players set
    xp            = greatest(0, least(coalesce(round((p_state->>'xp')::numeric)::int, xp), xp + 2000)),
    streak        = greatest(0, coalesce(round((p_state->>'streak')::numeric)::int, streak)),
    best_streak   = greatest(best_streak, coalesce(round((p_state->>'best_streak')::numeric)::int, 0)),
    last_log      = coalesce((p_state->>'last_log')::date, last_log),
    total_touches = greatest(0, least(coalesce(round((p_state->>'total_touches')::numeric)::int, total_touches), total_touches + 20000)),
    sessions      = greatest(0, coalesce(round((p_state->>'sessions')::numeric)::int, sessions)),
    juggle_pb     = greatest(0, least(coalesce(round((p_state->>'juggle_pb')::numeric)::int, juggle_pb), 10000)),
    avatar        = coalesce(p_state->'avatar', avatar),
    unlocks       = coalesce(p_state->'unlocks', unlocks),
    badges        = coalesce(p_state->'badges', badges),
    pbs           = case when jsonb_typeof(p_state->'pbs') = 'object' then p_state->'pbs' else pbs end,
    seasons       = case when jsonb_typeof(p_state->'seasons') = 'object' and length(p_state->>'seasons') < 4000
                         then seasons || (p_state->'seasons') else seasons end,
    -- kid can only write their own worksheet; parent goals and coach comments are untouched
    goals         = case when jsonb_typeof(p_state->'goals'->'sheet') = 'object' and length(p_state->'goals'->>'sheet') < 4000
                         then jsonb_set(goals, '{sheet}', p_state->'goals'->'sheet') else goals end
  where id = p_player;
end $function$;
