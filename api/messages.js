// Private inbox API, protected by the ADMIN_TOKEN environment variable.
//   GET    /api/messages            list the latest messages
//   PATCH  /api/messages?id=123     body {"is_read": true|false}
//   DELETE /api/messages?id=123     delete a message
import { db, ensureTable, isAdmin, readJson } from './_db.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (!process.env.ADMIN_TOKEN) return res.status(500).json({ error: 'ADMIN_TOKEN is not set' });
  if (!isAdmin(req)) return res.status(401).json({ error: 'Unauthorised' });

  const sql = db();
  if (!sql) return res.status(500).json({ error: 'Database is not connected' });

  try {
    await ensureTable(sql);
    const id = Number.parseInt(req.query?.id, 10);

    if (req.method === 'GET') {
      const rows = await sql`SELECT id, created_at, name, email, subject, message, is_read
                             FROM contact_messages ORDER BY created_at DESC LIMIT 500`;
      return res.status(200).json({ messages: rows });
    }
    if (req.method === 'PATCH' && id > 0) {
      const body = readJson(req) || {};
      await sql`UPDATE contact_messages SET is_read = ${Boolean(body.is_read)} WHERE id = ${id}`;
      return res.status(200).json({ success: true });
    }
    if (req.method === 'DELETE' && id > 0) {
      await sql`DELETE FROM contact_messages WHERE id = ${id}`;
      return res.status(200).json({ success: true });
    }
    res.setHeader('Allow', 'GET, PATCH, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('messages: failed', err);
    return res.status(500).json({ error: 'Database error' });
  }
}
