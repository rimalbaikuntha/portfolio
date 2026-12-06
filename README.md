# Baikuntha Rimal — Portfolio

Static multi-page site (HTML/CSS/JS) hosted on Vercel, with a serverless contact form that saves messages to a Postgres database (Neon).

Pages: `index`, `about`, `experience`, `work`, `recognition`, `contact`.

## Contact form (Vercel + Neon Postgres)
No phone number or email address appears in any page. The form posts to
`/api/contact` (`api/contact.js`), which validates the message and saves it in
the `contact_messages` table. The table is created automatically on first use.

Setup, once:
1. In the Vercel project: **Storage → Create Database → Neon (Postgres)** and connect it
   to this project. This adds the `DATABASE_URL` environment variable.
2. **Settings → Environment Variables**, add:
   - `ADMIN_TOKEN`: a long random password for reading messages.
   - `IP_SALT`: any random string (used to hash visitor IPs for rate limiting).
3. Redeploy.

Read messages at `/admin.html` (enter `ADMIN_TOKEN`). You can also query the
`contact_messages` table directly in the Neon console.

Spam protection: hidden honeypot field, one message per visitor per minute, length limits.

Local testing needs the Vercel CLI: `npm i -g vercel`, `vercel link`, `vercel env pull`, `vercel dev`.

## Photo
`assets/baikuntha-rimal.webp` (background removed). Award logos live in `assets/logos/`.

## Editing
Content lives directly in the HTML files. Colours and fonts are CSS variables at the top of `css/style.css`.
