import { ClientError, publish, readPortfolio } from './portfolio.js';
import { authorize, login, logout } from './session.js';
import { upload, uploadsReady } from './photo.js';

export async function handle(req, res, loginOnly) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      throw new ClientError(405, 'Použite POST.');
    }
    if (
      process.env.VERCEL_ENV !== 'production' ||
      req.headers.host !== 'www.arhos.sk' ||
      req.headers.origin !== 'https://www.arhos.sk' ||
      req.headers['x-arhos-admin'] !== '1' ||
      (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')
    )
      throw new ClientError(403, 'Správa portfólia je dostupná iba na www.arhos.sk/admin.');
    const type = (req.headers['content-type'] || '').split(';')[0].trim();
    const binary = type === 'application/octet-stream';
    if (!binary && type !== 'application/json') throw new ClientError(415, 'Nepodporovaný formát.');
    if (
      !binary &&
      (Number(req.headers['content-length']) > 950000 ||
        Buffer.byteLength(JSON.stringify(req.body ?? {})) > 950000)
    )
      throw new ClientError(413, 'Príliš veľa údajov.');
    const action = binary ? 'upload' : req.body?.action;
    if (loginOnly !== (action === 'login')) throw new ClientError(400, 'Neznáma operácia.');
    if (action === 'logout') {
      logout(res);
      return res.status(200).json({ ok: true });
    }
    const password = process.env.ARHOS_ADMIN_PASSWORD;
    if (
      !process.env.GITHUB_TOKEN?.trim() ||
      !password ||
      password.trim().length < 24 ||
      password.length > 512
    )
      throw new ClientError(503, 'Správa čaká na nastavenie servera. Pozrite návod pre administrátora.');
    if (action === 'login') {
      login(req, res);
      return res.status(200).json({ ok: true });
    }
    if (!['load', 'publish', 'upload'].includes(action)) throw new ClientError(400, 'Neznáma operácia.');
    authorize(req, action);
    if (binary) return res.status(200).json(await upload(req.body));
    if (action === 'load')
      return res.status(200).json({ ...(await readPortfolio()), uploadsReady: uploadsReady() });
    if (action === 'publish') return res.status(200).json(await publish(req.body));
    throw new ClientError(400, 'Chýba fotografia.');
  } catch (error) {
    if (error instanceof ClientError) return res.status(error.status).json({ error: error.message });
    return res
      .status(502)
      .json({ error: 'Server operáciu nepotvrdil. Skontrolujte pripojenie a skúste znova.' });
  }
}
