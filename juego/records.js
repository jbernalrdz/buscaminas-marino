// Conecta la tabla de récords del juego con Supabase.
window.openRecords = async () => {
  const c = window.RECORDS || {}, key = String(c.key || '').trim();
  const base = String(c.url || '').trim().replace(/\/(rest\/v1\/?)?$/, '');
  if (!/^https:\/\//.test(base) || !key || key.startsWith('PEGA') || key.startsWith('sb_secret_')) return null;
  const table = base + '/rest/v1/records', refresh = new Set();
  const call = (q, opt = {}) => fetch(table + q, { ...opt, cache: 'no-store', signal: AbortSignal.timeout?.(12000), headers: { apikey: key, ...opt.headers } });

  return {
    async add(x) {
      const r = await call('', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ id: x.id, n: x.n, ms: x.ms, map: x.map })
      });
      if (!r.ok && r.status !== 409) throw new Error('Récord no guardado: ' + r.status); // 409: ya estaba guardado
      refresh.forEach(f => f());
    },
    // Mejores 100 de un nivel; se actualiza cada 30 s mientras la página está visible
    watch(map, next, fail) {
      const load = async () => {
        try {
          const r = await call(`?select=id,n,ms,map,at&map=eq.${encodeURIComponent(map)}&order=ms.asc,at.asc&limit=100`);
          if (!r.ok) throw new Error(r.status);
          next((await r.json()).map(x => ({ ...x, at: Date.parse(x.at) })));
        } catch (e) { console.warn('Récords:', e); fail() }
      };
      refresh.add(load); load();
      setInterval(() => document.hidden || load(), 30000);
      document.addEventListener('visibilitychange', () => document.hidden || load());
    }
  };
};
