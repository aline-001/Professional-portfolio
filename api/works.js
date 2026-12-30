// The list of works on the site, editable from /admin.
//   GET   the saved list, or { works: null } when nothing has been saved yet
//   PUT   save the whole list (password needed)
//   POST  upload one picture (password needed)
//
// Setup in Vercel: connect a public Blob store to the project, and add the
// environment variable ADMIN_PASSWORD (at least 12 characters).
import { createHash, timingSafeEqual } from 'node:crypto';
import * as blob from '@vercel/blob';

const FILE = 'works.json';
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const LOCAL_IMAGE = /^\/[\w-]+\.(jpg|png|webp)$/;

// Replaced in tests
export const storage = { get: blob.get, put: blob.put };

const json = (data, status = 200, cache = 'no-store') =>
  Response.json(data, { status, headers: { 'Cache-Control': cache } });
const digest = (value) => createHash('sha256').update(value).digest();

// Slows down password guessing. In memory, so it resets with each new instance.
const failures = new Map();

function checkPassword(request) {
  const expected = (process.env.ADMIN_PASSWORD || '').trim();
  if (expected.length < 12) {
    return json({ error: 'Not set up yet. Add ADMIN_PASSWORD (12 characters or more) in Vercel, then redeploy.' }, 503);
  }
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const recent = (failures.get(ip) || []).filter((time) => now - time < 15 * 60 * 1000);
  if (recent.length >= 8) return json({ error: 'Too many wrong passwords. Wait 15 minutes.' }, 429);

  // Sent base64-encoded, because headers cannot carry every character
  const given = Buffer.from((request.headers.get('authorization') || '').replace(/^Bearer /, ''), 'base64').toString('utf8').trim();
  if (!timingSafeEqual(digest(given), digest(expected))) {
    failures.set(ip, [...recent, now]);
    return json({ error: 'Wrong password' }, 401);
  }
  return null;
}

function isOwnImage(value) {
  if (LOCAL_IMAGE.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname.endsWith('.public.blob.vercel-storage.com');
  } catch {
    return false;
  }
}

function isWebLink(value) {
  try {
    return ['https:', 'http:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export function clean(list) {
  if (!Array.isArray(list) || list.length > 60) throw new Error('The list of works is not valid');
  return list.map((item) => {
    const work = { title: text(item?.title, 80), desc: text(item?.desc, 600) };
    if (!work.title) throw new Error('Every work needs a name');
    if (!work.desc) throw new Error(`Describe “${work.title}” before saving`);
    work.tech = (Array.isArray(item.tech) ? item.tech : []).map((name) => text(name, 40)).filter(Boolean).slice(0, 15);
    if (item.link) {
      if (!isWebLink(item.link)) throw new Error(`The link for “${work.title}” should start with https://`);
      work.link = text(item.link, 500);
    }
    if (item.image) {
      if (!isOwnImage(item.image)) throw new Error(`Upload the picture for “${work.title}” again`);
      work.image = item.image;
      work.alt = text(item.alt, 200) || work.title;
    }
    return work;
  });
}

function storageError(error) {
  console.error('Works: storage failed.', error);
  return json({ error: 'Vercel storage did not answer. Check that a public Blob store is connected to this project.' }, 502);
}

async function readWorks() {
  const file = await storage.get(FILE, { access: 'public', useCache: false });
  return file?.stream ? JSON.parse(await new Response(file.stream).text()) : null;
}

export async function GET(request) {
  const isAdmin = new URL(request.url).searchParams.has('admin');
  if (isAdmin) {
    const refused = checkPassword(request);
    if (refused) return refused;
  }
  const hasStore = process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN;
  if (!hasStore) {
    return isAdmin
      ? json({ error: 'Not set up yet. Connect a public Blob store in Vercel, then redeploy.' }, 503)
      : json({ works: null }, 200, 'public, s-maxage=60');
  }
  try {
    const works = await readWorks();
    return json({ works }, 200, isAdmin ? 'no-store' : 'public, max-age=0, s-maxage=30, stale-while-revalidate=300');
  } catch (error) {
    // Visitors then see the works written in the code
    return isAdmin ? storageError(error) : json({ works: null });
  }
}

export async function PUT(request) {
  const refused = checkPassword(request);
  if (refused) return refused;
  let works;
  try {
    works = clean((await request.json())?.works);
  } catch (error) {
    return json({ error: error instanceof SyntaxError ? 'The list of works is not valid' : error.message }, 400);
  }
  try {
    await storage.put(FILE, JSON.stringify(works), {
      access: 'public', allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60,
    });
    return json({ works });
  } catch (error) {
    return storageError(error);
  }
}

export async function POST(request) {
  const refused = checkPassword(request);
  if (refused) return refused;
  const bytes = Buffer.from(await request.arrayBuffer());
  // The admin page converts every picture to JPEG first
  if (bytes.length > MAX_IMAGE_BYTES) return json({ error: 'This picture is too big' }, 413);
  if (bytes.length < 100 || bytes.readUIntBE(0, 3) !== 0xffd8ff) return json({ error: 'This file is not a picture' }, 400);
  try {
    const { url } = await storage.put('works/picture.jpg', bytes, {
      access: 'public', addRandomSuffix: true, contentType: 'image/jpeg',
    });
    return json({ url });
  } catch (error) {
    return storageError(error);
  }
}
