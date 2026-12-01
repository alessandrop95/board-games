-- Tornei tra amici, «serata a punti»: chi lo crea sceglie da 2 a 6 giochi e gli amici che partecipano; per ogni gioco si apre
-- un tavolo legato al torneo e ogni partecipante, a fine partita, registra il risultato anche per il torneo (report_result con p_tourn).
-- Punti per piazzamento: 1º 10, 2º 6, 3º 4, 4º 3, 5º 2, poi 1. Per ogni gioco conta la prima partita giocata nel torneo.

create table if not exists public.tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner uuid not null references public.players on delete cascade,
  games text[] not null,
  created_at timestamptz not null default now(),
  done boolean not null default false
);
create table if not exists public.tournament_players (
  tid uuid not null references public.tournaments on delete cascade,
  player_id uuid not null references public.players on delete cascade,
  primary key (tid, player_id)
);
create index if not exists tournament_players_player on public.tournament_players (player_id);
alter table public.results add column if not exists tourn uuid references public.tournaments on delete set null;
create index if not exists results_tourn on public.results (tourn) where tourn is not null;

alter table public.tournaments enable row level security;
alter table public.tournament_players enable row level security;
revoke all on public.tournaments, public.tournament_players from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then execute 'revoke all on public.tournaments, public.tournament_players from anon'; end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then execute 'revoke all on public.tournaments, public.tournament_players from authenticated'; end if;
end $$;

create or replace function public._tpoints(p_place int, p_won boolean) returns int
language sql immutable as $$
  select case coalesce(p_place, case when p_won then 1 end) when 1 then 10 when 2 then 6 when 3 then 4 when 4 then 3 when 5 then 2 else 1 end;
$$;

-- Nuovo torneo: nome, giochi (in ordine) e amici che partecipano (oltre a chi lo crea).
create or replace function public.tourn_create(p_token uuid, p_name text, p_games text[], p_friends text[]) returns uuid
language plpgsql security definer set search_path = public as $$
declare v uuid := _who(p_token); t uuid; g text; n text; f uuid; nm text := left(btrim(coalesce(p_name, '')), 40);
begin
  if length(nm) < 2 then raise exception 'Dai un nome al torneo.'; end if;
  if p_games is null or array_length(p_games, 1) is null or array_length(p_games, 1) not between 2 and 6 then raise exception 'Scegli da 2 a 6 giochi.'; end if;
  foreach g in array p_games loop if not _game_ok(g) then raise exception 'Gioco sconosciuto.'; end if; end loop;
  if (select count(distinct x) from unnest(p_games) x) <> array_length(p_games, 1) then raise exception 'Ogni gioco una volta sola.'; end if;
  if coalesce(array_length(p_friends, 1), 0) < 1 then raise exception 'Scegli almeno un amico.'; end if;
  if array_length(p_friends, 1) > 11 then raise exception 'Al massimo 12 partecipanti.'; end if;
  perform _limit(v, 'tourn', 10, interval '1 day');
  insert into tournaments (name, owner, games) values (nm, v, p_games) returning id into t;
  insert into tournament_players (tid, player_id) values (t, v);
  foreach n in array p_friends loop
    f := _pid(n);
    if f is null or f = v or not exists (select 1 from friends x where x.status = 'accepted' and ((x.a = v and x.b = f) or (x.b = v and x.a = f))) then
      raise exception 'Nel torneo puoi mettere solo i tuoi amici (%).', left(n, 18);
    end if;
    insert into tournament_players (tid, player_id) values (t, f) on conflict do nothing;
  end loop;
  return t;
end $$;

-- I miei tornei (i più recenti), con il primo in classifica.
create or replace function public.tourn_list(p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare v uuid := _who(p_token);
begin
  return (select coalesce(json_agg(json_build_object('id', t.id, 'name', t.name, 'games', t.games, 'at', t.created_at, 'done', t.done,
            'owner', (select username from players where id = t.owner), 'n', (select count(*) from tournament_players x where x.tid = t.id),
            'played', (select count(distinct r.game) from results r where r.tourn = t.id))
          order by t.done, t.created_at desc), '[]'::json)
          from (select t.* from tournaments t join tournament_players m on m.tid = t.id and m.player_id = v order by t.created_at desc limit 20) t);
end $$;

-- Un torneo: giochi, partecipanti e classifica (solo per chi partecipa).
create or replace function public.tourn_view(p_token uuid, p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare v uuid := _who(p_token); t tournaments;
begin
  select * into t from tournaments where id = p_id;
  if t.id is null or not exists (select 1 from tournament_players where tid = p_id and player_id = v) then raise exception 'Torneo non trovato.'; end if;
  return json_build_object('id', t.id, 'name', t.name, 'games', t.games, 'at', t.created_at, 'done', t.done,
    'owner', (select username from players where id = t.owner), 'mine', t.owner = v,
    'players', (select coalesce(json_agg(json_build_object('username', p.username, 'me', p.id = v, 'pts', coalesce(s.pts, 0), 'per', coalesce(s.per, '{}'::json))
                 order by coalesce(s.pts, 0) desc, coalesce(s.firsts, 0) desc, p.uname), '[]'::json)
                from tournament_players m join players p on p.id = m.player_id
                left join (select f.player_id, sum(f.pts) pts, count(*) filter (where f.place = 1) firsts,
                                  json_object_agg(f.game, json_build_object('place', f.place, 'won', f.won, 'pts', f.pts)) per
                           from (select distinct on (r.player_id, r.game) r.player_id, r.game, r.won, r.place, _tpoints(r.place, r.won) pts
                                 from results r where r.tourn = p_id order by r.player_id, r.game, r.at) f
                           group by f.player_id) s on s.player_id = m.player_id
                where m.tid = p_id),
    'played', (select coalesce(json_agg(distinct r.game), '[]'::json) from results r where r.tourn = p_id));
end $$;

-- Chi ha creato il torneo lo chiude (la classifica resta).
create or replace function public.tourn_close(p_token uuid, p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v uuid := _who(p_token);
begin
  update tournaments set done = true where id = p_id and owner = v;
  if not found then raise exception 'Solo chi ha creato il torneo può chiuderlo.'; end if;
end $$;

-- report_result: in più il torneo del tavolo (conta solo se chi registra partecipa e il gioco è tra quelli del torneo aperto).
-- p_tourn ha un valore predefinito, così le app non ancora aggiornate continuano a registrare come prima.
drop function if exists public.report_result(uuid, text, text, boolean, int, int, int, text[]);
create or replace function public.report_result(p_token uuid, p_game text, p_match text, p_won boolean, p_place int, p_players int, p_score int, p_rivals text[], p_tourn uuid default null) returns void
language plpgsql security definer set search_path = public as $$
declare v uuid := _who(p_token); tt uuid;
begin
  if not _game_ok(p_game) then raise exception 'Gioco sconosciuto.'; end if;
  if p_match is null or length(p_match) not between 8 and 80 then raise exception 'Partita non valida.'; end if;
  perform _limit(v, 'result', 40, interval '1 hour');
  if p_tourn is not null then
    select t.id into tt from tournaments t join tournament_players m on m.tid = t.id and m.player_id = v
     where t.id = p_tourn and not t.done and p_game = any (t.games);
  end if;
  insert into results (player_id, match, game, won, place, players, score, rivals, tourn)
  values (v, p_match, p_game, coalesce(p_won, false),
          case when p_place between 1 and 10 then p_place end,
          case when p_players between 1 and 10 then p_players end,
          case when p_score between -10000 and 10000 then p_score end,
          coalesce((select array_agg(left(btrim(r), 18)) from unnest((coalesce(p_rivals, '{}'::text[]))[1:9]) r where btrim(r) <> ''), '{}'),
          tt)
  on conflict do nothing;
end $$;

/* ---------- permessi ----------
   Le funzioni nuove nascono aperte a tutti: _tpoints resta chiusa, le altre si aprono come le altre dell'app.
   Se una prossima migrazione rifà l'elenco completo dei permessi, deve includere: report_result(uuid, text, text, boolean, int, int, int, text[], uuid),
   my_profile(uuid), friend_profile(uuid, text), tourn_create(uuid, text, text[], text[]), tourn_list(uuid), tourn_view(uuid, uuid), tourn_close(uuid, uuid). */
revoke execute on function public._tpoints(int, boolean), public.tourn_create(uuid, text, text[], text[]), public.tourn_list(uuid), public.tourn_view(uuid, uuid),
  public.tourn_close(uuid, uuid), public.report_result(uuid, text, text, boolean, int, int, int, text[], uuid) from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke execute on function public._tpoints(int, boolean) from %I', r);
      execute format('grant execute on function public.tourn_create(uuid, text, text[], text[]), public.tourn_list(uuid), public.tourn_view(uuid, uuid), public.tourn_close(uuid, uuid), public.report_result(uuid, text, text, boolean, int, int, int, text[], uuid) to %I', r);
    end if;
  end loop;
end $$;
