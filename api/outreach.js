import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { get, put } from '@vercel/blob';
import { INITIAL_B2B_TARGETS } from '../src/data/outreachData.js';

const BLOB_PATH = 'crm/outreach.json';
const VALID_STATUSES = new Set(['pending', 'sent', 'replied', 'converted', 'skipped']);

let memoryTargets = null;

function getExpectedPin() {
  return String(process.env.CRM_PIN || '2010').trim();
}

function isPinValid(providedPin) {
  const expected = getExpectedPin();
  const actual = String(providedPin || '').trim();
  const a = Buffer.from(actual);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function cleanStr(val, max = 300) {
  return String(val ?? '').trim().slice(0, max);
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

async function parseBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

async function readTargets() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    if (!memoryTargets) memoryTargets = [...INITIAL_B2B_TARGETS];
    return memoryTargets;
  }
  try {
    const result = await get(BLOB_PATH, { access: 'private', useCache: false });
    if (!result || result.statusCode !== 200 || !result.stream) {
      await writeTargets(INITIAL_B2B_TARGETS);
      return [...INITIAL_B2B_TARGETS];
    }
    const text = await new Response(result.stream).text();
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      await writeTargets(INITIAL_B2B_TARGETS);
      return [...INITIAL_B2B_TARGETS];
    }
    return parsed;
  } catch (err) {
    if (err?.name === 'BlobNotFoundError' || err?.statusCode === 404) {
      await writeTargets(INITIAL_B2B_TARGETS);
      return [...INITIAL_B2B_TARGETS];
    }
    throw err;
  }
}

async function writeTargets(targets) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    memoryTargets = targets;
    return;
  }
  await put(BLOB_PATH, JSON.stringify(targets), {
    access: 'private',
    contentType: 'application/json',
    allowOverwrite: true,
    addRandomSuffix: false,
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export default async function handler(req, res) {
  const pin = req.headers['x-crm-pin'];
  if (!isPinValid(pin)) {
    return sendJson(res, 401, { ok: false, error: 'Неверный PIN-код доступа' });
  }

  const method = (req.method || 'GET').toUpperCase();
  const smtpEnvConfigured = Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );

  try {
    if (method === 'GET') {
      const targets = await readTargets();
      return sendJson(res, 200, {
        ok: true,
        targets,
        smtpConfigured: smtpEnvConfigured,
      });
    }

    if (method === 'POST') {
      const body = await parseBody(req);
      const action = body.action || 'add';

      if (action === 'add') {
        const items = Array.isArray(body.items) ? body.items : [body.item || body];
        const existing = await readTargets();
        const existingEmails = new Set(
          existing.map((t) => (t.email || '').toLowerCase()).filter(Boolean)
        );
        const created = [];

        for (const raw of items.slice(0, 200)) {
          const company = cleanStr(raw.company, 140);
          if (!company) continue;
          const email = cleanStr(raw.email, 140);
          if (email && existingEmails.has(email.toLowerCase())) continue;

          const item = {
            id: `b2b_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
            company,
            segment: ['developer', 'warehouse', 'factory', 'partner'].includes(raw.segment)
              ? raw.segment
              : 'warehouse',
            city: cleanStr(raw.city || 'Казань', 60),
            phone: cleanStr(raw.phone || '', 40),
            email,
            website: cleanStr(raw.website || '', 120),
            status: 'pending',
            notes: cleanStr(raw.notes || '', 500),
            createdAt: new Date().toISOString(),
          };
          if (email) existingEmails.add(email.toLowerCase());
          created.push(item);
        }

        const updated = [...created, ...existing].slice(0, 1500);
        await writeTargets(updated);
        return sendJson(res, 201, { ok: true, added: created.length, targets: updated });
      }

      if (action === 'update') {
        const id = cleanStr(body.id, 80);
        if (!id) return sendJson(res, 400, { ok: false, error: 'Не указан ID компании' });

        const targets = await readTargets();
        const idx = targets.findIndex((t) => t.id === id);
        if (idx === -1) return sendJson(res, 404, { ok: false, error: 'Компания не найдена' });

        const cur = targets[idx];
        targets[idx] = {
          ...cur,
          status: VALID_STATUSES.has(body.status) ? body.status : cur.status,
          notes: body.notes !== undefined ? cleanStr(body.notes, 500) : cur.notes,
          email: body.email !== undefined ? cleanStr(body.email, 140) : cur.email,
          phone: body.phone !== undefined ? cleanStr(body.phone, 40) : cur.phone,
          lastChannel: body.lastChannel ? cleanStr(body.lastChannel, 30) : cur.lastChannel,
          sentAt: body.sentAt || (body.status === 'sent' ? new Date().toISOString() : cur.sentAt),
        };
        await writeTargets(targets);
        return sendJson(res, 200, { ok: true, target: targets[idx] });
      }

      if (action === 'delete') {
        const id = cleanStr(body.id, 80);
        const targets = await readTargets();
        const next = targets.filter((t) => t.id !== id);
        await writeTargets(next);
        return sendJson(res, 200, { ok: true });
      }

      if (action === 'send_email') {
        const targetId = cleanStr(body.targetId, 80);
        const toEmail = cleanStr(body.to, 140);
        const subject = cleanStr(body.subject, 200);
        const text = cleanStr(body.text, 5000);

        if (!toEmail || !toEmail.includes('@')) {
          return sendJson(res, 400, { ok: false, error: 'Некорректный email получателя' });
        }
        if (!subject || !text) {
          return sendJson(res, 400, { ok: false, error: 'Заполните тему и текст письма' });
        }

        const smtpHost = cleanStr(body.smtp?.host || process.env.SMTP_HOST, 120);
        const smtpPort = Number(body.smtp?.port || process.env.SMTP_PORT || 465);
        const smtpUser = cleanStr(body.smtp?.user || process.env.SMTP_USER, 140);
        const smtpPass = String(body.smtp?.pass || process.env.SMTP_PASS || '').trim();
        const fromName = cleanStr(
          body.smtp?.fromName || process.env.SMTP_FROM_NAME || 'Арбайтен Клининг (ООО Благоустройство)',
          120
        );

        if (!smtpHost || !smtpUser || !smtpPass) {
          return sendJson(res, 400, {
            ok: false,
            error: 'Укажите настройки SMTP (Яндекс / Mail.ru) или задайте SMTP_* в Vercel',
          });
        }

        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: { user: smtpUser, pass: smtpPass },
          connectionTimeout: 12000,
          greetingTimeout: 10000,
        });

        const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.58;color:#162334;max-width:640px;">${escapeHtml(
          text
        ).replaceAll('\n', '<br />')}</div>`;

        await transporter.sendMail({
          from: `"${fromName}" <${smtpUser}>`,
          replyTo: smtpUser,
          to: toEmail,
          subject,
          text,
          html,
        });

        // Mark target as sent in persistent Blob store
        if (targetId) {
          const targets = await readTargets();
          const idx = targets.findIndex((t) => t.id === targetId);
          if (idx !== -1) {
            targets[idx] = {
              ...targets[idx],
              status: 'sent',
              lastChannel: 'smtp',
              sentAt: new Date().toISOString(),
            };
            await writeTargets(targets);
          }
        }

        return sendJson(res, 200, { ok: true, sentTo: toEmail });
      }

      return sendJson(res, 400, { ok: false, error: 'Неизвестное действие' });
    }

    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  } catch (err) {
    console.error('[api/outreach] error:', err);
    return sendJson(res, 500, {
      ok: false,
      error: err?.message ? `Ошибка отправки: ${err.message.slice(0, 180)}` : 'Ошибка сервера',
    });
  }
}
