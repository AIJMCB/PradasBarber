import Stripe from 'stripe';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (req.body?.acepta !== true) return res.status(400).json({ error: 'Debes aceptar las condiciones.' });
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [{ price: process.env.STRIPE_PRICE_ID, quantity: 1 }],
      metadata: { producto: 'videos', renuncia_desistimiento: new Date().toISOString() },
      success_url: `${process.env.SITE_URL}/?pago={CHECKOUT_SESSION_ID}#videos`,
      cancel_url: `${process.env.SITE_URL}/#videos`,
    });
    res.status(200).json({ url: session.url });
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: 'El pago no está disponible ahora mismo.' });
  }
}
