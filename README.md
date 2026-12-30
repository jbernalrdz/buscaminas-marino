# Buscaminas marino

Buscaminas para el navegador, con un tutorial y cuatro niveles: amanecer, bahía, tormenta y kraken.

- `juego/`: la página que publica Netlify. Cada cambio en `main` se publica solo.
- `juego/config.js`: dirección y clave pública de Supabase. Nunca pongas aquí la clave secreta.
- `juego/luces.js`: luces y sombras en WebGL, con calidad automática. Sin WebGL el juego usa el diseño plano.
- `juego/mundos.js`: los 4 mundos y sus 20 niveles, estrellas y escenas de los menús.
- `juego/menu.js`: menú inicial, mapas, listas de niveles, récords y ajustes.
- `juego/reto.js`: reto diario y rachas. No cambiar cómo genera los tableros.
- `juego/vibra.js`: vibración.
- `juego/sw.js`: juego sin internet. En cada versión, cambiar el nombre `V`.
- `reto.sql`: amplía la tabla de récords para los niveles nuevos y el reto diario.
- `juego/explosion.js`: explosión en pantalla completa al tocar una mina.
- `juego/img/`: dibujos en pixel art hechos con PixelLab.
- `juego/compartir.js`: tarjeta con el récord para compartir. Usa los dibujos de `juego/img/`.
- `base-de-datos.sql`: tabla de récords. Se ejecuta a mano en Supabase, en SQL Editor.
- `niveles.sql`: actualiza una tabla ya creada cuando se agregan niveles.

Página: https://buscaminas-marino.netlify.app/
