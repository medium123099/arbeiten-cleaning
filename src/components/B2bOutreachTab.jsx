import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Mail,
  MessageCircle,
  Play,
  Plus,
  Send,
  Settings,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  INITIAL_B2B_TARGETS,
  OUTREACH_SEGMENTS,
  OUTREACH_TEMPLATES,
  renderOutreachText,
} from '../data/outreachData';
import { submitLeadToCrm } from '../utils/crmApi';

const OUTREACH_STATUSES = [
  { id: 'pending', label: 'К отправке', pill: 'bg-[#F4F6F9] text-[#162334] border border-[#E4E8F0]' },
  { id: 'sent', label: 'КП отправлено', pill: 'bg-blue-100 text-blue-900' },
  { id: 'replied', label: 'Есть ответ', pill: 'bg-[#FFE01B] text-[#162334]' },
  { id: 'converted', label: 'В воронке CRM', pill: 'bg-emerald-100 text-emerald-900' },
  { id: 'skipped', label: 'Пропущен', pill: 'bg-slate-200 text-slate-600' },
];

const SMTP_SESSION_KEY = 'arbeiten_smtp_cfg_v1';

function normalizePhone(phone) {
  const d = String(phone || '').replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('8')) return `7${d.slice(1)}`;
  if (d.length === 10) return `7${d}`;
  return d;
}

function isMobilePhone(phone) {
  const d = normalizePhone(phone);
  return d.length === 11 && d.startsWith('79');
}

export default function B2bOutreachTab({ pin, onConvertedToLead }) {
  const [targets, setTargets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [smtpServerReady, setSmtpServerReady] = useState(false);

  const [segmentFilter, setSegmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [copiedId, setCopiedId] = useState('');

  // Editable templates in UI
  const [templates, setTemplates] = useState(OUTREACH_TEMPLATES);
  const [previewSegment, setPreviewSegment] = useState('developer');
  const [showTemplates, setShowTemplates] = useState(false);

  // SMTP config (session only — never saved to Blob)
  const [showSmtp, setShowSmtp] = useState(false);
  const [smtp, setSmtp] = useState(() => {
    try {
      const raw = sessionStorage.getItem(SMTP_SESSION_KEY);
      return raw
        ? JSON.parse(raw)
        : { host: 'smtp.yandex.ru', port: 465, user: '', pass: '', fromName: 'Арбайтен Клининг' };
    } catch {
      return { host: 'smtp.yandex.ru', port: 465, user: '', pass: '', fromName: 'Арбайтен Клининг' };
    }
  });

  // Batch safe email sender state
  const [sendingOneId, setSendingOneId] = useState('');
  const [batchRunning, setBatchRunning] = useState(false);
  const [batchLog, setBatchLog] = useState('');
  const batchAbortRef = useRef(false);

  // Import modal
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [importSegment, setImportSegment] = useState('warehouse');

  const fetchOutreach = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/outreach', {
        headers: { 'x-crm-pin': pin },
      });
      if (res.ok) {
        const data = await res.json();
        setTargets(data.targets || []);
        setSmtpServerReady(Boolean(data.smtpConfigured));
      } else {
        setTargets(INITIAL_B2B_TARGETS);
      }
    } catch {
      setTargets(INITIAL_B2B_TARGETS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOutreach();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin]);

  const saveSmtpSession = (next) => {
    setSmtp(next);
    try {
      sessionStorage.setItem(SMTP_SESSION_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const canSendSmtp = smtpServerReady || Boolean(smtp.host && smtp.user && smtp.pass);

  const filtered = useMemo(() => {
    return targets.filter((t) => {
      if (segmentFilter !== 'all' && t.segment !== segmentFilter) return false;
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      return true;
    });
  }, [targets, segmentFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = targets.length;
    const pending = targets.filter((t) => t.status === 'pending').length;
    const sent = targets.filter((t) => t.status === 'sent' || t.status === 'replied').length;
    const converted = targets.filter((t) => t.status === 'converted').length;
    return { total, pending, sent, converted };
  }, [targets]);

  const updateTarget = async (id, patch) => {
    setTargets((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    try {
      await fetch('/api/outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-crm-pin': pin },
        body: JSON.stringify({ action: 'update', id, ...patch }),
      });
    } catch {
      // ignore
    }
  };

  const deleteTarget = async (id) => {
    setTargets((prev) => prev.filter((t) => t.id !== id));
    try {
      await fetch('/api/outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-crm-pin': pin },
        body: JSON.stringify({ action: 'delete', id }),
      });
    } catch {
      // ignore
    }
  };

  const getOfferFor = (target) => {
    const tpl = templates[target.segment] || templates.warehouse;
    return {
      subject: tpl.subject,
      emailBody: renderOutreachText(tpl.emailBody, target.company),
      messengerBody: renderOutreachText(tpl.messengerBody, target.company),
    };
  };

  const sendViaSmtp = async (target) => {
    if (!target.email) {
      setBatchLog(`У ${target.company} не указан email.`);
      return false;
    }
    if (!canSendSmtp) {
      setShowSmtp(true);
      setBatchLog('Сначала укажите логин и пароль приложения Яндекс/Mail.ru в настройках SMTP.');
      return false;
    }

    const offer = getOfferFor(target);
    setSendingOneId(target.id);
    setBatchLog(`Отправка на ${target.email}...`);

    try {
      const res = await fetch('/api/outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-crm-pin': pin },
        body: JSON.stringify({
          action: 'send_email',
          targetId: target.id,
          to: target.email,
          subject: offer.subject,
          text: offer.emailBody,
          smtp: smtp.user && smtp.pass ? smtp : undefined,
        }),
      });
      const data = await res.json();
      setSendingOneId('');
      if (!res.ok || !data.ok) {
        setBatchLog(`Ошибка (${target.email}): ${data.error || 'проверьте SMTP'}`);
        return false;
      }
      setTargets((prev) =>
        prev.map((t) =>
          t.id === target.id
            ? { ...t, status: 'sent', lastChannel: 'smtp', sentAt: new Date().toISOString() }
            : t
        )
      );
      setBatchLog(`Отправлено: ${target.company} (${target.email})`);
      return true;
    } catch (err) {
      setSendingOneId('');
      setBatchLog(`Сбой отправки: ${err.message}`);
      return false;
    }
  };

  const runSafeBatchSend = async () => {
    if (!canSendSmtp) {
      setShowSmtp(true);
      setBatchLog('Настройте SMTP (Яндекс/Mail.ru), чтобы запустить автоматическую рассылку.');
      return;
    }

    const queue = filtered
      .filter((t) => t.email && (selectedIds.size > 0 ? selectedIds.has(t.id) : t.status === 'pending'))
      .slice(0, 15);

    if (queue.length === 0) {
      setBatchLog('Нет выбранных компаний с email в статусе «К отправке».');
      return;
    }

    setBatchRunning(true);
    batchAbortRef.current = false;
    let sentOk = 0;

    for (let i = 0; i < queue.length; i++) {
      if (batchAbortRef.current) break;
      const item = queue[i];
      setBatchLog(`[${i + 1}/${queue.length}] Отправляем в ${item.company} (${item.email})...`);
      const ok = await sendViaSmtp(item);
      if (ok) sentOk++;
      // Random human-like 18-28s anti-spam pause between emails
      if (i < queue.length - 1 && !batchAbortRef.current) {
        const delayMs = 18000 + Math.floor(Math.random() * 10000);
        setBatchLog(`[${i + 1}/${queue.length}] Отправлено. Антиспам-пауза ${Math.round(delayMs / 1000)} сек...`);
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }

    setBatchRunning(false);
    setSelectedIds(new Set());
    setBatchLog(`Рассылка завершена: отправлено ${sentOk} из ${queue.length} писем.`);
  };

  const handleConvertToCrmLead = async (target) => {
    const res = await submitLeadToCrm({
      segment: 'b2b',
      city: target.city || 'Казань',
      objectType: `${target.company} (${OUTREACH_SEGMENTS.find((s) => s.id === target.segment)?.label || 'B2B'})`,
      area: 'По запросу (от 1 000 м²)',
      phone: target.phone || '+7 (843) 000-00-00',
      name: target.company,
      dealAmount: 350000,
      status: 'estimate',
      channel: target.lastChannel || 'email',
      source: 'B2B Рассылка',
      notes: `Email: ${target.email || '—'}. ${target.notes || ''}`,
    });
    if (res.ok) {
      await updateTarget(target.id, { status: 'converted' });
      onConvertedToLead?.(res.lead);
    }
  };

  const handleBulkImport = async (e) => {
    e.preventDefault();
    const lines = importText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const parsed = lines.map((line) => {
      const parts = line.split(/[;\t,|]/).map((p) => p.trim());
      const email = parts.find((p) => p.includes('@')) || '';
      const phone = parts.find((p) => /\+?[78][\d\s()-]{8,}/.test(p) && !p.includes('@')) || '';
      const company = parts[0] || email || 'Новая компания';
      const city =
        parts.find((p) => /^(Казань|Москва|Екатеринбург|Краснодар|Набережные Челны)$/i.test(p)) ||
        'Казань';
      return { company, segment: importSegment, city, phone, email, notes: 'Импорт базы' };
    });

    if (parsed.length === 0) return;
    const res = await fetch('/api/outreach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-crm-pin': pin },
      body: JSON.stringify({ action: 'add', items: parsed }),
    });
    if (res.ok) {
      const data = await res.json();
      setTargets(data.targets || []);
      setImportText('');
      setShowImport(false);
      setBatchLog(`Добавлено в базу: ${data.added} компаний.`);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-5">
      {/* KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E4E8F0] rounded-[18px] p-4">
          <div className="text-[12px] font-semibold text-[#526071]">Компаний в B2B-базе</div>
          <div className="mt-1 text-[26px] font-extrabold text-[#162334]">{stats.total}</div>
        </div>
        <div className="bg-white border border-[#E4E8F0] rounded-[18px] p-4">
          <div className="text-[12px] font-semibold text-[#526071]">Готовы к отправке сегодня</div>
          <div className="mt-1 text-[26px] font-extrabold text-[#162334]">{stats.pending}</div>
        </div>
        <div className="bg-white border border-[#E4E8F0] rounded-[18px] p-4">
          <div className="text-[12px] font-semibold text-[#526071]">Отправлено КП</div>
          <div className="mt-1 text-[26px] font-extrabold text-blue-700">{stats.sent}</div>
        </div>
        <div className="bg-white border border-[#E4E8F0] rounded-[18px] p-4">
          <div className="text-[12px] font-semibold text-[#526071]">Переведено в лиды CRM</div>
          <div className="mt-1 text-[26px] font-extrabold text-emerald-700">{stats.converted}</div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="bg-white border border-[#E4E8F0] rounded-[18px] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={segmentFilter}
            onChange={(e) => setSegmentFilter(e.target.value)}
            className="h-10 px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[13px] font-bold"
          >
            <option value="all">Все сегменты</option>
            {OUTREACH_SEGMENTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[13px] font-bold"
          >
            <option value="all">Все статусы</option>
            {OUTREACH_STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowTemplates((v) => !v)}
            className="h-10 px-3.5 rounded-[10px] bg-[#F4F6F9] hover:bg-[#E4E8F0] border border-[#E4E8F0] text-[13px] font-bold cursor-pointer"
          >
            {showTemplates ? 'Скрыть шаблоны КП' : 'Шаблоны КП (4 шт)'}
          </button>

          <button
            type="button"
            onClick={() => setShowSmtp((v) => !v)}
            className={`h-10 px-3.5 rounded-[10px] border text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              canSendSmtp
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-[#F4F6F9] border-[#E4E8F0] text-[#162334]'
            }`}
          >
            <Settings className="w-4 h-4" />
            {canSendSmtp ? 'SMTP готов' : 'Настроить SMTP'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowImport(true)}
            className="h-10 px-3.5 rounded-[10px] bg-[#F4F6F9] hover:bg-[#E4E8F0] border border-[#E4E8F0] text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Импорт из 2ГИС / CSV
          </button>

          {batchRunning ? (
            <button
              type="button"
              onClick={() => {
                batchAbortRef.current = true;
              }}
              className="btn-press h-10 px-4 rounded-[10px] bg-red-600 text-white text-[13px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5" />
              Остановить
            </button>
          ) : (
            <button
              type="button"
              onClick={runSafeBatchSend}
              className="btn-press h-10 px-4 rounded-[10px] bg-[#FFE01B] hover:bg-[#F2D200] text-[#162334] text-[13px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              {selectedIds.size > 0
                ? `Авто-рассылка (${selectedIds.size})`
                : 'Авто-рассылка (до 15 шт, пауза 20с)'}
            </button>
          )}
        </div>
      </div>

      {batchLog && (
        <div
          role="status"
          className="px-4 py-3 rounded-[14px] bg-[#162334] text-white text-[13px] font-semibold flex items-center justify-between gap-3"
        >
          <span>{batchLog}</span>
          <button
            type="button"
            onClick={() => setBatchLog('')}
            className="text-[#CBD4E1] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* SMTP Config Panel */}
      {showSmtp && (
        <div className="bg-white border border-[#E4E8F0] rounded-[18px] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[16px] font-extrabold text-[#162334]">
                Настройка почты для прямой авто-рассылки (SMTP)
              </h3>
              <p className="text-[13px] text-[#526071] mt-0.5">
                Используйте реальный ящик Яндекс Почты или Mail.ru + <strong>пароль приложения</strong> (безопасно, не сохраняется в базе). Лимит авто-рассылки — до 30 писем за прогон с паузой 4 сек.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => saveSmtpSession({ ...smtp, host: 'smtp.yandex.ru', port: 465 })}
                className="h-8 px-3 rounded-[8px] bg-[#F4F6F9] hover:bg-[#E4E8F0] text-[12px] font-bold cursor-pointer"
              >
                Яндекс Почта
              </button>
              <button
                type="button"
                onClick={() => saveSmtpSession({ ...smtp, host: 'smtp.mail.ru', port: 465 })}
                className="h-8 px-3 rounded-[8px] bg-[#F4F6F9] hover:bg-[#E4E8F0] text-[12px] font-bold cursor-pointer"
              >
                Mail.ru
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              value={smtp.host}
              onChange={(e) => saveSmtpSession({ ...smtp, host: e.target.value })}
              placeholder="smtp.yandex.ru"
              className="h-10 px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[13px] font-semibold"
            />
            <input
              type="number"
              value={smtp.port}
              onChange={(e) => saveSmtpSession({ ...smtp, port: Number(e.target.value) })}
              placeholder="465"
              className="h-10 px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[13px] font-semibold"
            />
            <input
              type="email"
              value={smtp.user}
              onChange={(e) => saveSmtpSession({ ...smtp, user: e.target.value })}
              placeholder="Ваш email (отправитель)"
              className="h-10 px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[13px] font-semibold"
            />
            <input
              type="password"
              value={smtp.pass}
              onChange={(e) => saveSmtpSession({ ...smtp, pass: e.target.value })}
              placeholder="Пароль приложения"
              className="h-10 px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[13px] font-semibold"
            />
            <input
              type="text"
              value={smtp.fromName}
              onChange={(e) => saveSmtpSession({ ...smtp, fromName: e.target.value })}
              placeholder="Имя отправителя"
              className="h-10 px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[13px] font-semibold"
            />
          </div>
        </div>
      )}

      {/* Template Editor */}
      {showTemplates && (
        <div className="bg-white border border-[#E4E8F0] rounded-[18px] p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {OUTREACH_SEGMENTS.map((seg) => (
              <button
                key={seg.id}
                type="button"
                onClick={() => setPreviewSegment(seg.id)}
                className={`h-9 px-3.5 rounded-[10px] text-[13px] font-bold cursor-pointer ${
                  previewSegment === seg.id
                    ? 'bg-[#162334] text-white'
                    : 'bg-[#F4F6F9] text-[#526071] hover:text-[#162334]'
                }`}
              >
                {seg.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-2.5">
              <label className="block text-[12px] font-bold text-[#526071]">
                Тема письма (используйте <code>{'{{company}}'}</code> для подстановки)
              </label>
              <input
                type="text"
                value={templates[previewSegment].subject}
                onChange={(e) =>
                  setTemplates((prev) => ({
                    ...prev,
                    [previewSegment]: { ...prev[previewSegment], subject: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[14px] font-bold"
              />
              <label className="block text-[12px] font-bold text-[#526071]">Текст письма (Email)</label>
              <textarea
                rows={10}
                value={templates[previewSegment].emailBody}
                onChange={(e) =>
                  setTemplates((prev) => ({
                    ...prev,
                    [previewSegment]: { ...prev[previewSegment], emailBody: e.target.value },
                  }))
                }
                className="w-full p-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[13px] leading-[1.5]"
              />
            </div>

            <div className="space-y-2.5">
              <label className="block text-[12px] font-bold text-[#526071]">
                Короткий оффер для WhatsApp / Telegram
              </label>
              <textarea
                rows={12}
                value={templates[previewSegment].messengerBody}
                onChange={(e) =>
                  setTemplates((prev) => ({
                    ...prev,
                    [previewSegment]: { ...prev[previewSegment], messengerBody: e.target.value },
                  }))
                }
                className="w-full p-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[13px] leading-[1.5]"
              />
            </div>
          </div>
        </div>
      )}

      {/* B2B Target Table */}
      <div className="bg-white border border-[#E4E8F0] rounded-[18px] overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-[14px] text-[#526071]">Загрузка B2B-базы...</div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[980px]">
            <thead>
              <tr className="border-b border-[#E4E8F0] bg-[#F4F6F9] text-[12px] font-bold text-[#526071]">
                <th className="py-3 px-3 w-10">
                  <input
                    type="checkbox"
                    aria-label="Выбрать все"
                    checked={filtered.length > 0 && selectedIds.size === filtered.length}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds(new Set(filtered.map((t) => t.id)));
                      } else {
                        setSelectedIds(new Set());
                      }
                    }}
                  />
                </th>
                <th className="py-3 px-3">Компания и сегмент</th>
                <th className="py-3 px-3">Контакты (Email / Тел)</th>
                <th className="py-3 px-3">Статус</th>
                <th className="py-3 px-3 text-right">Отправка КП сегодня</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E8F0] text-[13px]">
              {filtered.map((t) => {
                const offer = getOfferFor(t);
                const digits = normalizePhone(t.phone);
                const mobile = isMobilePhone(t.phone);
                const mailtoHref = t.email
                  ? `mailto:${encodeURIComponent(t.email)}?subject=${encodeURIComponent(
                      offer.subject
                    )}&body=${encodeURIComponent(offer.emailBody)}`
                  : '';

                return (
                  <tr key={t.id} className="hover:bg-[#F4F6F9]/60">
                    <td className="py-3.5 px-3 align-top">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(t.id)}
                        onChange={() => toggleSelect(t.id)}
                        aria-label={`Выбрать ${t.company}`}
                      />
                    </td>

                    <td className="py-3.5 px-3 align-top">
                      <div className="font-extrabold text-[14px] text-[#162334]">{t.company}</div>
                      <div className="mt-0.5 text-[12px] text-[#526071]">
                        {OUTREACH_SEGMENTS.find((s) => s.id === t.segment)?.label} · {t.city}
                        {t.website ? ` · ${t.website}` : ''}
                      </div>
                      {t.notes && (
                        <div className="mt-1 text-[12px] text-[#526071] max-w-[340px]">{t.notes}</div>
                      )}
                    </td>

                    <td className="py-3.5 px-3 align-top whitespace-nowrap">
                      {t.email && <div className="font-bold text-[#162334]">{t.email}</div>}
                      {t.phone && <div className="text-[#526071] font-medium mt-0.5">{t.phone}</div>}
                    </td>

                    <td className="py-3.5 px-3 align-top">
                      <select
                        value={t.status}
                        onChange={(e) => updateTarget(t.id, { status: e.target.value })}
                        className="h-8 px-2.5 rounded-[8px] bg-[#F4F6F9] border border-[#E4E8F0] text-[12px] font-bold"
                      >
                        {OUTREACH_STATUSES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="py-3.5 px-3 align-top text-right">
                      <div className="inline-flex flex-wrap justify-end items-center gap-1.5">
                        {t.email && (
                          <>
                            <button
                              type="button"
                              disabled={sendingOneId === t.id || batchRunning}
                              onClick={() => sendViaSmtp(t)}
                              className="h-8 px-2.5 rounded-[8px] bg-[#162334] hover:bg-[#22354D] text-white text-[12px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              title="Отправить письмо напрямую через SMTP"
                            >
                              <Mail className="w-3.5 h-3.5 text-[#FFE01B]" />
                              {sendingOneId === t.id ? '...' : 'SMTP'}
                            </button>

                            <a
                              href={mailtoHref}
                              onClick={() => updateTarget(t.id, { status: 'sent', lastChannel: 'mailto' })}
                              className="h-8 px-2.5 rounded-[8px] bg-[#F4F6F9] hover:bg-[#E4E8F0] border border-[#E4E8F0] text-[#162334] text-[12px] font-bold inline-flex items-center gap-1"
                              title="Открыть готовое письмо в вашем почтовом клиенте"
                            >
                              Почта
                            </a>
                          </>
                        )}

                        {mobile && (
                          <>
                            <a
                              href={`https://wa.me/${digits}?text=${encodeURIComponent(offer.messengerBody)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => updateTarget(t.id, { status: 'sent', lastChannel: 'whatsapp' })}
                              className="h-8 px-2.5 rounded-[8px] bg-emerald-600 hover:bg-emerald-700 text-white text-[12px] font-bold inline-flex items-center gap-1"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              WA
                            </a>
                            <a
                              href={`https://t.me/+${digits}?text=${encodeURIComponent(offer.messengerBody)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => updateTarget(t.id, { status: 'sent', lastChannel: 'telegram' })}
                              className="h-8 px-2.5 rounded-[8px] bg-sky-600 hover:bg-sky-700 text-white text-[12px] font-bold inline-flex items-center gap-1"
                            >
                              <Send className="w-3.5 h-3.5" />
                              TG
                            </a>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(`${offer.subject}\n\n${offer.emailBody}`);
                            setCopiedId(t.id);
                            setTimeout(() => setCopiedId(''), 1500);
                          }}
                          className="h-8 px-2 rounded-[8px] bg-[#F4F6F9] hover:bg-[#E4E8F0] border border-[#E4E8F0] text-[#162334] inline-flex items-center justify-center cursor-pointer"
                          title="Скопировать персональный текст КП"
                        >
                          {copiedId === t.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-700" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>

                        {t.status !== 'converted' && (
                          <button
                            type="button"
                            onClick={() => handleConvertToCrmLead(t)}
                            className="h-8 px-2.5 rounded-[8px] bg-[#FFE01B] hover:bg-[#F2D200] text-[#162334] text-[12px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
                            title="Перевести в основную воронку лидов CRM"
                          >
                            В лид
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => deleteTarget(t.id)}
                          aria-label="Удалить компанию"
                          className="h-8 w-8 rounded-[8px] hover:bg-red-50 text-[#526071] hover:text-red-600 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Bulk Import Modal */}
      {showImport && (
        <div
          className="fixed inset-0 z-50 bg-[#162334]/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowImport(false)}
        >
          <div
            className="w-full max-w-[540px] bg-white rounded-[22px] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[20px] font-extrabold text-[#162334]">
                Импорт компаний из 2ГИС / Excel / CSV
              </h3>
              <button
                type="button"
                onClick={() => setShowImport(false)}
                className="w-9 h-9 rounded-[10px] bg-[#F4F6F9] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[13px] text-[#526071] mb-4">
              Вставьте по одной компании в строку через <code>;</code> или запятую:
              <br />
              <code>ООО Логистик-Парк; Казань; +79170001122; zakaz@logpark.ru</code>
            </p>

            <form onSubmit={handleBulkImport} className="space-y-3.5">
              <div>
                <label className="block text-[12px] font-bold mb-1">Сегмент для загружаемых компаний</label>
                <select
                  value={importSegment}
                  onChange={(e) => setImportSegment(e.target.value)}
                  className="w-full h-10 px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[14px] font-bold"
                >
                  {OUTREACH_SEGMENTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={7}
                required
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder={'ООО Склад-Терминал; Казань; +79051112233; info@terminal.ru\nГК СтройМонтаж; Москва; +79162223344; tender@stroymontazh.ru'}
                className="w-full p-3 rounded-[12px] bg-[#F4F6F9] border border-[#E4E8F0] text-[13px] font-mono"
              />

              <button
                type="submit"
                className="btn-press w-full min-h-[48px] rounded-[12px] bg-[#FFE01B] hover:bg-[#F2D200] text-[#162334] text-[15px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Добавить компании в B2B-базу
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
