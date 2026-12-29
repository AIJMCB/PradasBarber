import crypto from 'node:crypto';

const DIAS = 30;
const firma = (v) => {
  const s = process.env.ACCESS_SECRET;
  if (!s || s.length < 32) throw new Error('ACCESS_SECRET no configurado');
  return crypto.createHmac('sha256', s).update(v).digest('base64url');
};

export function cookieAcceso() {
  const exp = String(Date.now() + DIAS * 864e5);
  return `acceso=${exp}.${firma(exp)}; Path=/; Max-Age=${DIAS * 86400}; HttpOnly; Secure; SameSite=Lax`;
}

export function tieneAcceso(req) {
  const [exp, f] = String(req.cookies?.acceso || '').split('.');
  if (!exp || !f || Number(exp) < Date.now()) return false;
  const a = Buffer.from(f), b = Buffer.from(firma(exp));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
