// POST /api/contact: validates a contact-form message and saves it to the database.
import { db, ensureTable, hashIp, readJson } from './_db.js';

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001F\u007F]+/g, ' ').trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = readJson(req);
  if (!body) return res.status(400).json({ error: 'Bad request' });

  // Honeypot: bots fill in the hidden "website" field, people never see it.
  if (body.website) return res.status(200).json({ success: true });

  const name = clean(body.name, 100);
  const email = clean(body.email, 150);
  const subject = clean(body.subject, 150) || 'Portfolio enquiry';
  const message = String(body.message ?? '').trim().slice(0, 4000);
  if (!name || !EMAIL.test(email) || !message) {
    return res.status(400).json({ error: 'Missing or invalid fields' });
  }

  const sql = db();
  if (!sql) return res.status(500).json({ error: 'Not configured' });

  try {
    await ensureTable(sql);
    const ipHash = hashIp(req);

    // Rate limit: one message per visitor per 60 seconds.
    const [{ n }] = await sql`SELECT count(*)::int AS n FROM contact_messages
                               WHERE ip_hash = ${ipHash} AND created_at > now() - interval '60 seconds'`;
    if (n > 0) return res.status(429).json({ error: 'Please wait a moment' });

    await sql`INSERT INTO contact_messages (name, email, subject, message, ip_hash, user_agent)
              VALUES (${name}, ${email}, ${subject}, ${message}, ${ipHash}, ${clean(req.headers['user-agent'], 300)})`;
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('contact: save failed', err);
    return res.status(500).json({ error: 'Could not save' });
  }
}
