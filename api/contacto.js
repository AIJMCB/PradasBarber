export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { nombre = '', email = '', mensaje = '', web = '', t = 0, acepta } = req.body || {};
  // Antispam: campo trampa y tiempo mínimo de relleno
  if (web || Date.now() - Number(t) < 3000) return res.status(200).json({ ok: true });
  const valido = typeof nombre === 'string' && typeof email === 'string' && typeof mensaje === 'string'
    && nombre.trim() && nombre.length <= 80 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 120
    && mensaje.trim().length >= 5 && mensaje.length <= 1500 && (mensaje.match(/https?:/gi) || []).length <= 1
    && acepta === true;
  if (!valido) return res.status(400).json({ error: 'Revisa los datos del formulario.' });
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.CONTACT_FROM, to: process.env.CONTACT_TO, reply_to: email,
        subject: 'Mensaje desde la web', text: `${nombre} <${email}>\n\n${mensaje}` }),
    });
    if (!r.ok) throw new Error(`Resend ${r.status}`);
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: 'No se pudo enviar. Llámanos por teléfono.' });
  }
}
