// Backend for the contact form. Vercel serves this file at /api/contact.
// It checks the message, then emails it to Aline through Resend.
//
// Environment variables (Vercel > Project > Settings > Environment Variables):
//   RESEND_API_KEY    required, from https://resend.com/api-keys
//   CONTACT_FROM      optional, a sender on a domain verified in Resend

// Without a domain verified in Resend, messages can only go to the Resend
// account's own address, which is the email in src/constants.js.
import { CV_DATA } from '../src/constants.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LIMITS = { name: 100, email: 200, message: 5000 };

// Light spam protection: 5 messages per visitor every 10 minutes.
// This lives in memory, so it resets whenever Vercel starts a new instance.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recent = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  for (const [key, times] of recent) {
    if (now - times[times.length - 1] > WINDOW_MS) recent.delete(key);
  }
  const times = (recent.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (times.length >= MAX_PER_WINDOW) return true;
  recent.set(ip, [...times, now]);
  return false;
}

function validate({ name, email, message }) {
  const errors = {};
  if (!name) errors.name = 'Name is required';
  else if (name.length > LIMITS.name) errors.name = 'Name is too long';

  if (!email) errors.email = 'Email is required';
  else if (email.length > LIMITS.email || !EMAIL_PATTERN.test(email)) errors.email = 'Please enter a valid email';

  if (message.length < 10) errors.message = 'Message must be at least 10 characters';
  else if (message.length > LIMITS.message) errors.message = 'Message is too long';
  return errors;
}

const text = (value) => (typeof value === 'string' ? value.trim() : '');

// Reads a setting, ignoring spaces or quotes picked up when it was pasted.
const setting = (name) => (process.env[name] || '').trim().replace(/^(["'])(.*)\1$/, '$2').trim();

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  if (!body || typeof body !== 'object') {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }

  // "website" is a hidden field. People never see it, but bots fill it in.
  if (text(body.website)) return Response.json({ ok: true });

  const data = {
    name: text(body.name).replace(/\s+/g, ' '),
    email: text(body.email),
    message: text(body.message),
  };
  const errors = validate(data);
  if (Object.keys(errors).length > 0) {
    return Response.json({ error: 'Please check the form', errors }, { status: 400 });
  }

  const RESEND_API_KEY = setting('RESEND_API_KEY');
  const CONTACT_FROM = setting('CONTACT_FROM');
  if (!RESEND_API_KEY) {
    console.error('Contact form: RESEND_API_KEY is not set');
    return Response.json({ error: 'The contact form is not available right now' }, { status: 503 });
  }

  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  if (isRateLimited(ip)) {
    return Response.json({ error: 'Too many messages. Please try again in a few minutes.' }, { status: 429 });
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: CONTACT_FROM || 'Portfolio <onboarding@resend.dev>',
        to: [CV_DATA.email],
        reply_to: data.email,
        subject: `Portfolio message from ${data.name}`,
        text: `Name: ${data.name}\nEmail: ${data.email}\n\n${data.message}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Resend answered ${response.status}: ${await response.text()}`);
  } catch (error) {
    console.error('Contact form: email not sent.', error);
    // On Vercel previews (visible only to the site owner) say exactly what went wrong.
    const reason = process.env.VERCEL_ENV === 'preview' ? ` (${error.message})` : '';
    return Response.json({ error: `Your message could not be sent${reason}` }, { status: 502 });
  }

  return Response.json({ ok: true });
}
