-- Agrega el ranking del nivel 1 (6x6, 5 minas). No borra ningún récord.
alter table public.records drop constraint if exists tiempo_creible;
alter table public.records add constraint tiempo_creible check (
  (map = '6x6-5'    and ms >= 1000) or
  (map = '8x8-10'   and ms >= 2000) or
  (map = '9x11-16'  and ms >= 5000) or
  (map = '10x12-22' and ms >= 8000));
