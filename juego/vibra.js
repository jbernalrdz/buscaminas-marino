/* Vibración corta al jugar. Android usa la función del navegador. En iPhone no existe:
   se intenta con un interruptor oculto, que en algunas versiones de iOS da un toque suave. */
{
let on = true, sw = null; try { on = localStorage.getItem('bm-vibra') !== '0' } catch {}
const ios = !navigator.vibrate && /iPhone/.test(navigator.userAgent);
const P = { abre: 12, zona: [14, 24, 14], boya: 28, quita: 10, gana: [40, 50, 40, 50, 120], bum: [350, 60, 180, 60, 120], no: [20, 40, 20] };
window.Vibra = {
  si: () => on, hay: () => !!navigator.vibrate || ios,
  cambia() { on = !on; try { localStorage.setItem('bm-vibra', on ? '1' : '0') } catch {} if (on) this.da('boya'); return on },
  da(k) {
    if (!on) return;
    try {
      if (navigator.vibrate) return void navigator.vibrate(P[k]);
      if (!ios) return;
      if (!sw) { sw = document.createElement('label'); sw.setAttribute('aria-hidden', 'true'); sw.style.display = 'none'; sw.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.append(sw) }
      sw.click();
    } catch {}
  }
};
}
