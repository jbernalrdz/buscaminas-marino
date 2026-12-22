-- Récords de Buscaminas marino. Pega todo en Supabase > SQL Editor y pulsa Run.
-- Se puede ejecutar más de una vez sin borrar los récords.

create table if not exists public.records (
  id  text primary key check (id ~ '^r[a-z0-9]{6,30}$'),
  n   text not null check (char_length(n) between 1 and 4 and n !~ '[[:space:][:digit:][:punct:]<>&]'),
  ms  integer not null check (ms <= 86400000),
  map text not null,
  at  timestamptz not null default now(),
  -- niveles válidos y tiempo mínimo creíble de cada uno
  constraint tiempo_creible check (
    (map = '6x6-5'    and ms >= 1000) or
    (map = '8x8-10'   and ms >= 2000) or
    (map = '9x11-16'  and ms >= 5000) or
    (map = '10x12-22' and ms >= 8000))
);
create index if not exists records_map_ms on public.records (map, ms);
create index if not exists records_at on public.records (at);

-- Freno contra abuso: máximo 30 récords nuevos por minuto entre todos
create or replace function public.records_limit() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.records where at > now() - interval '1 minute') >= 30 then
    raise exception 'Demasiados récords, intenta en un minuto';
  end if;
  return new;
end $$;
drop trigger if exists records_limit on public.records;
create trigger records_limit before insert on public.records
  for each row execute function public.records_limit();

-- Permisos: cualquiera puede ver y agregar; nadie puede cambiar ni borrar desde el juego
alter table public.records enable row level security;
revoke all on public.records from anon, authenticated;
grant select on public.records to anon;
grant insert (id, n, ms, map) on public.records to anon;
drop policy if exists "ver" on public.records;
drop policy if exists "agregar" on public.records;
create policy "ver" on public.records for select to anon using (true);
create policy "agregar" on public.records for insert to anon with check (true);

-- Récords que ya existían en la versión de Claude
insert into public.records (id, n, ms, map, at) values
  ('rmxy6vrgir6we8i', 'JB', 173194, '8x8-10', to_timestamp(1797912836.802)),
  ('rmxy976xzb4f297', 'JB', 101999, '8x8-10', to_timestamp(1797916729.319))
on conflict (id) do nothing;
