// Stands in for the services the app gets inside Claude: saving, a user id, file saving and notifications.
// Everything stays in this browser. Nothing here needs Claude, an account or a server.
(() => {
  const KEY = 'my-schedule:docs', listeners = new Set();
  const read = k => { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { throw { code: 'quota_exceeded' }; } };
  const snap = () => ({ metadata: { fromCache: false }, docs: Object.entries(read(KEY)).map(([id, d]) => ({ id, data: () => d })) });
  const tell = () => { const s = snap(); listeners.forEach(f => f(s)); };
  const put = (id, d) => {
    const all = read(KEY); if (d) all[id] = d; else delete all[id];
    write(KEY, all); tell();
  };
  const db = { collection: () => ({
    doc: id => ({ set: async d => put(id, d), delete: async () => put(id, null) }),
    onSnapshot: f => { listeners.add(f); queueMicrotask(() => f(snap())); return () => listeners.delete(f); },
  }) };
  addEventListener('storage', e => { if (e.key === KEY || e.key === null) tell(); });
  const works = () => { try { localStorage.setItem(KEY + ':test', '1'); localStorage.removeItem(KEY + ':test'); return true; } catch { return false; } };
  const downloads = { async save({ filename, data }) {
    const type = filename.endsWith('.png') ? 'image/png' : filename.endsWith('.ics') ? 'text/calendar' : 'application/json';
    const file = new File([data], filename, { type });
    // On phones, open the share sheet so a picture can go straight to a chat.
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return { status: 'saved' }; }
      catch (e) { if (e.name === 'AbortError') throw { code: 'declined' }; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = filename;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return { status: 'saved' };
  } };
  const N = window.Notification;
  const remind = {
    can: () => !!N && N.permission === 'default',
    ask: async () => !!N && await N.requestPermission() === 'granted',
    show: async (title, body, tag) => { if (N?.permission !== 'granted') return; try { const r = await navigator.serviceWorker?.getRegistration(); r ? await r.showNotification(title, { body, tag, icon: 'icon-192.png' }) : new N(title, { body, tag }); } catch {} },
  };
  window.claude = { remind, use: async n => n === 'db' ? (works() ? db : null) : n === 'user' ? { id: async () => 'me' } : n === 'downloads' ? downloads : null };
  navigator.storage?.persist?.().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
