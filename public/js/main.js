const $ = (s) => document.querySelector(s);
const leer = () => { try { return localStorage.getItem('consentimiento'); } catch { return null; } };

// Cookies: analítica y mapa solo con consentimiento
function activarTerceros() {
  const a = document.createElement('script');
  a.src = '/_vercel/insights/script.js'; a.defer = true;
  document.head.append(a);
  const mapa = $('#mapa');
  if (mapa) {
    const f = document.createElement('iframe');
    f.src = mapa.dataset.src; f.title = 'Mapa con la ubicación de la barbería'; f.loading = 'lazy';
    mapa.prepend(f); mapa.querySelector('p')?.remove();
  }
}
const banner = $('#cookies');
if (leer() === 'si') activarTerceros();
else if (!leer() && banner) banner.hidden = false;
document.querySelectorAll('[data-consent]').forEach((b) => b.addEventListener('click', () => {
  try { localStorage.setItem('consentimiento', b.dataset.consent); } catch {}
  banner.hidden = true;
  if (b.dataset.consent === 'si') activarTerceros();
}));
document.querySelectorAll('[data-cookies]').forEach((b) => b.addEventListener('click', () => {
  try { localStorage.removeItem('consentimiento'); } catch {}
  location.reload();
}));
document.querySelectorAll('[data-anio]').forEach((e) => (e.textContent = new Date().getFullYear()));

// Tarjetas giratorias
document.querySelectorAll('.tarjeta').forEach((t) => t.addEventListener('click', () => {
  const girada = t.getAttribute('aria-pressed') !== 'true';
  t.setAttribute('aria-pressed', girada);
  t.querySelector('.frente').setAttribute('aria-hidden', girada);
  t.querySelector('.dorso').setAttribute('aria-hidden', !girada);
}));

// Vídeos de pago
async function cargarVideos(id) {
  const r = await fetch('/api/videos' + (id ? `?session_id=${encodeURIComponent(id)}` : ''));
  if (!r.ok) return false;
  const { videos } = await r.json();
  if (!videos.length) { $('#estado-pago').textContent = 'Pago confirmado. Aún no hay vídeos publicados.'; return true; }
  const pista = $('.pista');
  for (const v of videos) {
    const fig = document.createElement('figure'), vid = document.createElement('video'), cap = document.createElement('figcaption');
    vid.src = v.url; vid.controls = true; vid.preload = 'metadata'; vid.playsInline = true;
    vid.setAttribute('controlslist', 'nodownload'); vid.setAttribute('aria-label', v.titulo);
    cap.textContent = v.titulo; fig.append(vid, cap); pista.append(fig);
  }
  $('#muro').hidden = true; $('#carrusel').hidden = false;
  return true;
}
if ($('#videos')) {
  const id = new URLSearchParams(location.search).get('pago');
  cargarVideos(id).then((ok) => { if (id && ok) history.replaceState(null, '', '/#videos'); }).catch(() => {});

  $('#pagar').addEventListener('click', async (e) => {
    const estado = $('#estado-pago');
    if (!$('#acepta-video').checked) { estado.textContent = 'Marca la casilla para continuar.'; return; }
    e.target.disabled = true; estado.textContent = 'Abriendo el pago…';
    try {
      const r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ acepta: true }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      location.href = d.url;
    } catch (err) { estado.textContent = err.message || 'Error al abrir el pago.'; e.target.disabled = false; }
  });
  document.querySelectorAll('[data-mover]').forEach((b) => b.addEventListener('click', () => {
    const p = $('.pista');
    p.querySelectorAll('video').forEach((v) => v.pause());
    p.scrollBy({ left: Number(b.dataset.mover) * p.clientWidth });
  }));

  // Formulario
  const form = $('#formulario'), inicio = Date.now();
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const estado = $('#estado-form'), datos = Object.fromEntries(new FormData(form));
    datos.acepta = datos.acepta === 'on'; datos.t = inicio;
    estado.textContent = 'Enviando…';
    try {
      const r = await fetch('/api/contacto', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      estado.textContent = 'Mensaje enviado. ¡Gracias!'; form.reset();
    } catch (err) { estado.textContent = err.message || 'No se pudo enviar.'; }
  });
}
