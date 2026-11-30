// 星穹獵手搬家：austine-ho.github.io/astral-hunter/* → astral-hunter.pages.dev/*
// 同時把這個網址底下的存檔（localStorage）帶到新網址，並清掉舊的離線快取。
(async () => {
  const NEW = 'https://astral-hunter.pages.dev';
  const rest = (location.pathname.replace(/^\/astral-hunter/, '') || '/') + location.search;
  try {
    const regs = (await navigator.serviceWorker?.getRegistrations?.()) || [];
    for (const r of regs) if (r.scope.includes('/astral-hunter/')) await r.unregister();
    if (self.caches) await caches.delete('astral-hunter-v1');
  } catch (e) { /* ignore */ }
  const keys = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith('astral-hunter') || k.startsWith('ah-'))) keys[k] = localStorage.getItem(k);
    }
  } catch (e) { /* 無痕模式 */ }
  if (!keys['astral-hunter-save-v1'] && !keys['ah-license-token']) return location.replace(NEW + rest);
  const json = JSON.stringify({ keys, to: rest });
  let payload;
  try {
    const buf = await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
    payload = 'z.' + b64u(new Uint8Array(buf));
  } catch (e) {
    payload = 'j.' + b64u(new TextEncoder().encode(json));
  }
  location.replace(NEW + '/#migrate=' + payload);
  function b64u(u) { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
})();
