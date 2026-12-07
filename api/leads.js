import crypto from 'node:crypto';
import { get, put } from '@vercel/blob';

const BLOB_PATH = 'crm/leads.json';
const VALID_STATUSES = new Set(['new', 'estimate', 'visit', 'work', 'won', 'lost']);

// Fallback memory store when running locally without BLOB_READ_WRITE_TOKEN
let memoryLeads = [];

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

function cleanNum(val) {
  const n = Number(String(val ?? '').replace(/[^\d.]/g, ''));
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0;
}

async function readLeads() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return memoryLeads;
  }
  try {
    const result = await get(BLOB_PATH, {
      access: 'private',
      useCache: false,
    });
    if (!result || result.statusCode !== 200 || !result.stream) {
      return [];
    }
    const text = await new Response(result.stream).text();
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err?.name === 'BlobNotFoundError' || err?.statusCode === 404) {
      return [];
    }
    throw err;
  }
}

async function writeLeads(leads) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    memoryLeads = leads;
    return;
  }
  await put(BLOB_PATH, JSON.stringify(leads), {
    access: 'private',
    contentType: 'application/json',
    allowOverwrite: true,
    addRandomSuffix: false,
  });
}

async function notifyTelegram(lead) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;

  const segmentLabel = lead.segment === 'home' ? 'Для дома' : 'B2B / Бизнес';
  const lines = [
    'Новая заявка — Арбайтен Клининг',
    '',
    `Сегмент: ${segmentLabel}`,
    `Город: ${lead.city}`,
    `Объект: ${lead.objectType}`,
    `Площадь: ${lead.area}`,
    lead.estimatedRange ? `Ориентир: ${lead.estimatedRange}` : null,
    `Телефон: ${lead.phone}`,
    lead.name ? `Контакт: ${lead.name}` : null,
    lead.channel ? `Способ связи: ${lead.channel}` : null,
    lead.files?.length ? `Файлы: ${lead.files.join(', ')}` : null,
    '',
    'CRM: https://arbeiten-cleaning-ru.vercel.app/crm',
  ].filter(Boolean);

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n'),
        disable_web_page_preview: true,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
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

export default async function handler(req, res) {
  const method = (req.method || 'GET').toUpperCase();

  try {
    if (method === 'GET') {
      const pin = req.headers['x-crm-pin'];
      if (!isPinValid(pin)) {
        return sendJson(res, 401, { ok: false, error: 'Неверный PIN-код доступа' });
      }
      const leads = await readLeads();
      return sendJson(res, 200, {
        ok: true,
        leads,
        storageMode: process.env.BLOB_READ_WRITE_TOKEN ? 'vercel-blob' : 'memory',
        telegramConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
      });
    }

    if (method === 'POST') {
      const body = await parseBody(req);
      const phone = cleanStr(body.phone, 40);
      if (phone.replace(/\D/g, '').length < 10) {
        return sendJson(res, 400, { ok: false, error: 'Укажите корректный номер телефона' });
      }

      const files = Array.isArray(body.files)
        ? body.files.slice(0, 10).map((f) => cleanStr(f, 120)).filter(Boolean)
        : [];

      const status = VALID_STATUSES.has(body.status) ? body.status : 'new';

      const lead = {
        id: `lead_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
        createdAt: new Date().toISOString(),
        status,
        segment: body.segment === 'home' ? 'home' : 'b2b',
        city: cleanStr(body.city || 'Казань', 60),
        objectType: cleanStr(body.objectType || 'Склад или цех', 120),
        area: cleanStr(body.area || 'Не указана', 60),
        detail: cleanStr(body.detail || '', 80),
        crew: cleanStr(body.crew || '', 80),
        estimatedRange: cleanStr(body.estimatedRange || '', 80),
        dealAmount: cleanNum(body.dealAmount),
        phone,
        name: cleanStr(body.name || '', 120),
        channel: cleanStr(body.channel || 'звонок', 40),
        source: cleanStr(body.source || 'Сайт', 60),
        files,
        notes: cleanStr(body.notes || '', 1000),
      };

      const leads = await readLeads();
      const updated = [lead, ...leads].slice(0, 1000);
      await writeLeads(updated);

      const telegramSent = await notifyTelegram(lead);
      return sendJson(res, 201, { ok: true, lead, telegramSent });
    }

    if (method === 'PATCH') {
      const pin = req.headers['x-crm-pin'];
      if (!isPinValid(pin)) {
        return sendJson(res, 401, { ok: false, error: 'Неверный PIN-код доступа' });
      }
      const body = await parseBody(req);
      const id = cleanStr(body.id, 80);
      if (!id) {
        return sendJson(res, 400, { ok: false, error: 'Не указан ID заявки' });
      }

      const leads = await readLeads();
      const idx = leads.findIndex((l) => l.id === id);
      if (idx === -1) {
        return sendJson(res, 404, { ok: false, error: 'Заявка не найдена' });
      }

      const current = leads[idx];
      const next = {
        ...current,
        updatedAt: new Date().toISOString(),
        status: VALID_STATUSES.has(body.status) ? body.status : current.status,
        dealAmount: body.dealAmount !== undefined ? cleanNum(body.dealAmount) : current.dealAmount,
        notes: body.notes !== undefined ? cleanStr(body.notes, 1000) : current.notes,
        name: body.name !== undefined ? cleanStr(body.name, 120) : current.name,
        city: body.city !== undefined ? cleanStr(body.city, 60) : current.city,
        objectType: body.objectType !== undefined ? cleanStr(body.objectType, 120) : current.objectType,
        area: body.area !== undefined ? cleanStr(body.area, 60) : current.area,
      };

      leads[idx] = next;
      await writeLeads(leads);
      return sendJson(res, 200, { ok: true, lead: next });
    }

    if (method === 'DELETE') {
      const pin = req.headers['x-crm-pin'];
      if (!isPinValid(pin)) {
        return sendJson(res, 401, { ok: false, error: 'Неверный PIN-код доступа' });
      }
      const url = new URL(req.url || '/', 'http://localhost');
      const id = cleanStr(url.searchParams.get('id'), 80);
      if (!id) {
        return sendJson(res, 400, { ok: false, error: 'Не указан ID заявки' });
      }

      const leads = await readLeads();
      const filtered = leads.filter((l) => l.id !== id);
      await writeLeads(filtered);
      return sendJson(res, 200, { ok: true });
    }

    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  } catch (err) {
    console.error('[api/leads] error:', err);
    return sendJson(res, 500, { ok: false, error: 'Ошибка сервера CRM' });
  }
}
