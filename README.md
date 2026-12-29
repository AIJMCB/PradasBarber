# Web barbería

## Antes de publicar: sustituir
- `[NOMBRE]`, `[LOCALIDAD]`, `[CALLE Y NÚMERO]`, `[CP]`, `[NOMBRE FISCAL]`, `[NIF]`, `[DIRECCIÓN]`, `[CORREO]`
- Teléfono `600 000 000` (también `+34600000000`), `hola@tudominio.es`, horario, productos y precios
- La búsqueda del mapa (`Puente+Genil`) por la dirección exacta
- Las imágenes de ejemplo: fotos con el mismo nombre en `originales/` y `npm run imagenes`
- `public/img/og.jpg` (1200x630)
- Si cambia el precio de los vídeos: index.html, terminos.html y el precio en Stripe

## Publicar
1. `npm install`
2. `npm run dominio -- https://tu-dominio` y `npm run enlaces`
3. Sube a GitHub e importa el repositorio en Vercel (Framework: Other)
4. En Settings > Environment Variables, añade las de `.env.example`
5. En Project > Analytics, activa Web Analytics
6. Stripe: crea un producto con precio único y copia su `price_...`. Prueba primero con claves `sk_test_` (tarjeta 4242 4242 4242 4242)
7. Resend: verifica el dominio del remitente
8. Google Search Console: envía `/sitemap.xml`

El plan Hobby de Vercel es solo para uso no comercial: para un negocio hace falta Pro.

## Limitaciones
- Quien haya pagado puede compartir la URL de un vídeo. Para evitarlo, usa un servicio con URLs firmadas que caducan (Mux, Cloudflare Stream, Vercel Blob privado).
- El acceso no se traslada a otro dispositivo y un reembolso no lo revoca.
- El antispam es básico (campo trampa y tiempo); si llega spam, añade Turnstile o un límite de peticiones en el firewall de Vercel.
- Los textos legales son una base: que los revise un asesor.
