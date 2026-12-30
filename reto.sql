-- Agrega el ranking del reto diario y de los niveles nuevos. No borra ningún récord. Se aplica al pasar el reto al juego público.
alter table public.records drop constraint if exists tiempo_creible;
alter table public.records add constraint tiempo_creible check (
  (map = '6x6-5'    and ms >= 1000) or
  (map = '8x8-10'   and ms >= 2000) or
  (map = '9x11-16'  and ms >= 5000) or
  (map = '10x12-22' and ms >= 8000) or
  (map ~ '^mar-[0-9]{1,2}$' and ms >= 1000) or
  (map ~ '^dia-20[0-9]{2}-[0-9]{2}-[0-9]{2}$' and ms >= 4000));
