import Stripe from 'stripe';
import { cookieAcceso, tieneAcceso } from '../lib/acceso.js';

// Las URLs de los vídeos solo salen del servidor si el pago está verificado.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    let ok = tieneAcceso(req);
    const id = req.query?.session_id;
    if (!ok && typeof id === 'string' && id.startsWith('cs_')) {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const s = await stripe.checkout.sessions.retrieve(id);
      // El enlace de vuelta solo sirve 24 h para dar acceso
      ok = s.payment_status === 'paid' && s.metadata?.producto === 'videos' && Date.now() / 1000 - s.created < 86400;
      if (ok) res.setHeader('Set-Cookie', cookieAcceso());
    }
    if (!ok) return res.status(402).json({ error: 'Pago necesario' });
    res.status(200).json({ videos: JSON.parse(process.env.VIDEOS_JSON || '[]') });
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: 'No se pudieron cargar los vídeos.' });
  }
}
