-- Profilo e traguardi: un riassunto delle partite registrate (tabella results), da cui l'app calcola i traguardi.
-- Niente tabelle nuove: i traguardi si ricavano dai risultati, quindi valgono anche per le partite già giocate.

-- Il riassunto di un giocatore (uso interno: lo chiamano my_profile e friend_profile).
create or replace function public._profile(p uuid) returns json
language sql stable security definer set search_path = public as $$
  with res as (select game, at, won, players, (at at time zone 'Europe/Rome') as loc from results where player_id = p),
  ord as (select won, row_number() over (order by at) rn, row_number() over (partition by won order by at) rw from res),
  runs as (select count(*) n from ord where won group by rn - rw),          -- vittorie di fila (isole di vittorie consecutive)
  per as (select game, count(*) n, count(*) filter (where won) w, max(at) last from res group by game)
  select json_build_object(
    'since', (select created_at from players where id = p),
    'played', (select count(*) from res),
    'won', (select count(*) from res where won),
    'games', (select count(*) from per),
    'days', (select count(distinct loc::date) from res),
    'best_streak', (select coalesce(max(n), 0) from runs),
    'streak', (select count(*) from res where won and at > coalesce((select max(at) from res where not won), '-infinity'::timestamptz)),
    'big_win', (select count(*) from res where won and players >= 5),
    'night', (select count(*) from res where extract(hour from loc) < 5),
    'xmas', (select count(*) from res where extract(month from loc) = 12 and extract(day from loc) between 24 and 26),
    'top_game_wins', (select coalesce(max(w), 0) from per),
    'fav', (select game from per order by n desc, last desc limit 1),
    'per_game', (select coalesce(json_agg(json_build_object('game', game, 'played', n, 'won', w) order by n desc, last desc), '[]'::json) from per));
$$;

-- Il mio profilo.
create or replace function public.my_profile(p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare v uuid := _who(p_token);
begin
  return json_build_object('username', (select username from players where id = v), 'me', true, 'p', _profile(v));
end $$;

-- Il profilo di un amico (solo tra amici).
create or replace function public.friend_profile(p_token uuid, p_username text) returns json
language plpgsql security definer set search_path = public as $$
declare v uuid := _who(p_token); f uuid;
begin
  select id into f from players where uname = lower(btrim(coalesce(p_username, '')));
  if f is null then raise exception 'Giocatore non trovato.'; end if;
  if f <> v and not exists (select 1 from friends x where x.status = 'accepted' and ((x.a = v and x.b = f) or (x.b = v and x.a = f))) then
    raise exception 'Puoi vedere solo il profilo dei tuoi amici.';
  end if;
  return json_build_object('username', (select username from players where id = f), 'me', f = v, 'p', _profile(f));
end $$;

/* ---------- permessi ----------
   Le funzioni nuove nascono aperte a tutti: _profile resta chiusa, le altre due si aprono come le altre dell'app.
   Se una prossima migrazione rifà l'elenco completo dei permessi, deve includere my_profile(uuid) e friend_profile(uuid, text). */
revoke execute on function public._profile(uuid), public.my_profile(uuid), public.friend_profile(uuid, text) from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke execute on function public._profile(uuid) from %I', r);
      execute format('grant execute on function public.my_profile(uuid), public.friend_profile(uuid, text) to %I', r);
    end if;
  end loop;
end $$;
