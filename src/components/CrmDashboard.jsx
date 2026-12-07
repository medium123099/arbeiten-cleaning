import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Building2,
  Download,
  Home,
  LayoutGrid,
  List,
  Lock,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { CITIES } from '../data/siteData';
import {
  deleteCrmLead,
  fetchCrmLeads,
  submitLeadToCrm,
  updateCrmLead,
} from '../utils/crmApi';
import { BrandLogo } from './Header';
import B2bOutreachTab from './B2bOutreachTab';

const STATUSES = [
  { id: 'new', label: 'Новая заявка', pill: 'bg-[#FFE01B] text-[#162334]' },
  { id: 'estimate', label: 'Смета отправлена', pill: 'bg-blue-100 text-blue-900' },
  { id: 'visit', label: 'Выезд технолога', pill: 'bg-amber-100 text-amber-900' },
  { id: 'work', label: 'Договор / В работе', pill: 'bg-[#162334] text-white' },
  { id: 'won', label: 'Сдана и оплачена', pill: 'bg-emerald-100 text-emerald-900' },
  { id: 'lost', label: 'Отказ', pill: 'bg-slate-200 text-slate-700' },
];

const SESSION_PIN_KEY = 'arbeiten_crm_pin_v1';

function formatMoney(n) {
  return `${new Intl.NumberFormat('ru-RU').format(Math.round(n || 0))} ₽`;
}

function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function normalizePhoneDigits(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('8')) return `7${digits.slice(1)}`;
  if (digits.length === 10) return `7${digits}`;
  return digits;
}

export default function CrmDashboard({ onBackToSite }) {
  const [pin, setPin] = useState(() => sessionStorage.getItem(SESSION_PIN_KEY) || '');
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [isAuthed, setIsAuthed] = useState(false);

  const [leads, setLeads] = useState([]);
  const [storageMode, setStorageMode] = useState('vercel-blob');
  const [telegramConfigured, setTelegramConfigured] = useState(false);
  const [loading, setLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('leads');
  const [viewMode, setViewMode] = useState('kanban');
  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [segmentFilter, setSegmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [selectedLead, setSelectedLead] = useState(null);
  const [editNotes, setEditNotes] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editName, setEditName] = useState('');
  const [savingLead, setSavingLead] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);
  const [showTgInfo, setShowTgInfo] = useState(false);
  const [newLead, setNewLead] = useState({
    segment: 'b2b',
    city: 'Казань',
    objectType: 'Склад или цех',
    area: '1 500 м²',
    phone: '',
    name: '',
    dealAmount: '300000',
    source: 'Исходящий B2B / Звонок',
    notes: '',
  });

  const loadLeads = async (activePin) => {
    setLoading(true);
    setAuthError('');
    const res = await fetchCrmLeads(activePin);
    setLoading(false);

    if (!res.ok && res.unauthorized) {
      sessionStorage.removeItem(SESSION_PIN_KEY);
      setIsAuthed(false);
      setAuthError('Неверный PIN-код. Проверьте переменную CRM_PIN.');
      return;
    }

    sessionStorage.setItem(SESSION_PIN_KEY, activePin);
    setPin(activePin);
    setIsAuthed(true);
    setLeads(res.leads || []);
    setStorageMode(res.storageMode || 'vercel-blob');
    setTelegramConfigured(Boolean(res.telegramConfigured));
  };

  useEffect(() => {
    if (pin) {
      loadLeads(pin);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredLeads = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((l) => {
      if (cityFilter !== 'all' && l.city !== cityFilter) return false;
      if (segmentFilter !== 'all' && l.segment !== segmentFilter) return false;
      if (statusFilter !== 'all' && l.status !== statusFilter) return false;
      if (!q) return true;
      return [l.phone, l.name, l.objectType, l.city, l.notes, l.area]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [leads, query, cityFilter, segmentFilter, statusFilter]);

  const metrics = useMemo(() => {
    const newCount = leads.filter((l) => l.status === 'new').length;
    const activeCount = leads.filter((l) => ['estimate', 'visit', 'work'].includes(l.status)).length;
    const pipelineSum = leads
      .filter((l) => !['won', 'lost'].includes(l.status))
      .reduce((acc, l) => acc + (Number(l.dealAmount) || 0), 0);
    const wonSum = leads
      .filter((l) => l.status === 'won')
      .reduce((acc, l) => acc + (Number(l.dealAmount) || 0), 0);
    return { newCount, activeCount, pipelineSum, wonSum };
  }, [leads]);

  const handleStatusChange = async (leadId, nextStatus) => {
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: nextStatus } : l)));
    if (selectedLead?.id === leadId) {
      setSelectedLead((prev) => (prev ? { ...prev, status: nextStatus } : null));
    }
    await updateCrmLead(pin, { id: leadId, status: nextStatus });
  };

  const openLeadDrawer = (lead) => {
    setSelectedLead(lead);
    setEditName(lead.name || '');
    setEditAmount(lead.dealAmount ? String(lead.dealAmount) : '');
    setEditNotes(lead.notes || '');
  };

  const handleSaveSelected = async (e) => {
    e.preventDefault();
    if (!selectedLead) return;
    setSavingLead(true);
    const patch = {
      id: selectedLead.id,
      name: editName,
      dealAmount: Number(editAmount.replace(/[^\d]/g, '')) || 0,
      notes: editNotes,
      status: selectedLead.status,
    };
    const res = await updateCrmLead(pin, patch);
    setSavingLead(false);
    if (res?.lead) {
      setLeads((prev) => prev.map((l) => (l.id === res.lead.id ? res.lead : l)));
      setSelectedLead(res.lead);
    }
  };

  const handleDeleteLead = async (id) => {
    if (!window.confirm('Удалить эту заявку из CRM?')) return;
    setLeads((prev) => prev.filter((l) => l.id !== id));
    if (selectedLead?.id === id) setSelectedLead(null);
    await deleteCrmLead(pin, id);
  };

  const handleAddManualLead = async (e) => {
    e.preventDefault();
    if (newLead.phone.replace(/\D/g, '').length < 10) return;
    setSavingLead(true);
    const res = await submitLeadToCrm(newLead);
    setSavingLead(false);
    if (res.ok && res.lead) {
      setLeads((prev) => [res.lead, ...prev]);
      setShowAddForm(false);
      setNewLead({
        segment: 'b2b',
        city: 'Казань',
        objectType: 'Склад или цех',
        area: '1 500 м²',
        phone: '',
        name: '',
        dealAmount: '300000',
        source: 'Исходящий B2B / Звонок',
        notes: '',
      });
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Дата',
      'Статус',
      'Сегмент',
      'Город',
      'Объект',
      'Площадь',
      'Сумма сделки',
      'Ориентир',
      'Контакт',
      'Телефон',
      'Канал',
      'Источник',
      'Комментарий',
    ];
    const rows = filteredLeads.map((l) => [
      formatDate(l.createdAt),
      STATUSES.find((s) => s.id === l.status)?.label || l.status,
      l.segment === 'home' ? 'Для дома' : 'B2B',
      l.city,
      l.objectType,
      l.area,
      l.dealAmount || 0,
      l.estimatedRange || '',
      l.name || '',
      l.phone,
      l.channel || '',
      l.source || '',
      (l.notes || '').replace(/\n/g, ' '),
    ]);
    const csv =
      '\uFEFF' +
      [header, ...rows]
        .map((r) => r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(';'))
        .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arbeiten-crm-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // PIN login gate
  if (!isAuthed) {
    return (
      <div className="min-h-screen bg-[#F4F6F9] flex flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-[420px] bg-white border border-[#E4E8F0] rounded-[24px] p-7 sm:p-8 shadow-lg">
          <div className="flex items-center justify-between gap-3 mb-6">
            <BrandLogo />
            <button
              type="button"
              onClick={onBackToSite}
              className="text-[13px] font-bold text-[#526071] hover:text-[#162334] inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              На сайт
            </button>
          </div>

          <div className="w-11 h-11 rounded-[12px] bg-[#162334] text-[#FFE01B] flex items-center justify-center mb-4">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-[24px] font-extrabold text-[#162334] tracking-[-0.02em]">
            Вход в CRM Арбайтен
          </h1>
          <p className="mt-1.5 text-[14px] text-[#526071]">
            Заявки с сайта, воронка B2B-сделок и быстрый переход в мессенджеры.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadLeads(pinInput);
            }}
            className="mt-6 space-y-4"
          >
            <div>
              <label htmlFor="crm-pin-input" className="block text-[13px] font-bold text-[#162334] mb-1.5">
                PIN-код менеджера
              </label>
              <input
                id="crm-pin-input"
                type="password"
                inputMode="numeric"
                autoFocus
                required
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Введите PIN"
                className="arbeiten-input w-full min-h-[48px] px-4 rounded-[12px] bg-[#F4F6F9] border border-[#E4E8F0] font-bold tracking-[0.2em]"
              />
              {authError && (
                <p role="alert" className="mt-1.5 text-[13px] font-semibold text-red-600">
                  {authError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-press w-full min-h-[50px] rounded-[14px] bg-[#FFE01B] hover:bg-[#F2D200] text-[#162334] text-[15px] font-extrabold cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Проверка...' : 'Открыть CRM'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#162334]">
      {/* CRM Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E4E8F0]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-[70px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-5">
            <BrandLogo />
            <div className="inline-flex p-1 rounded-[12px] bg-[#F4F6F9] border border-[#E4E8F0]">
              <button
                type="button"
                onClick={() => setActiveTab('leads')}
                className={`h-9 px-3 sm:px-4 rounded-[9px] text-[13px] font-extrabold cursor-pointer transition-colors ${
                  activeTab === 'leads'
                    ? 'bg-[#162334] text-white'
                    : 'text-[#526071] hover:text-[#162334]'
                }`}
              >
                Воронка ({leads.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('outreach')}
                className={`h-9 px-3 sm:px-4 rounded-[9px] text-[13px] font-extrabold cursor-pointer transition-colors ${
                  activeTab === 'outreach'
                    ? 'bg-[#FFE01B] text-[#162334]'
                    : 'text-[#526071] hover:text-[#162334]'
                }`}
              >
                B2B Рассылка
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTgInfo((v) => !v)}
              className={`min-h-[40px] px-3 rounded-[10px] border text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                telegramConfigured
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-[#F4F6F9] border-[#E4E8F0] text-[#162334]'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span className="hidden md:inline">
                {telegramConfigured ? 'Telegram подключён' : 'Подключить Telegram'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => loadLeads(pin)}
              aria-label="Обновить заявки"
              className="w-10 h-10 rounded-[10px] bg-[#F4F6F9] hover:bg-[#E4E8F0] inline-flex items-center justify-center cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="btn-press min-h-[40px] px-3.5 rounded-[10px] bg-[#FFE01B] hover:bg-[#F2D200] text-[#162334] text-[13px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Новый лид</span>
            </button>

            <button
              type="button"
              onClick={onBackToSite}
              className="min-h-[40px] px-3 rounded-[10px] bg-[#162334] text-white text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">На сайт</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
        {/* Telegram Setup Banner (collapsible) */}
        {showTgInfo && (
          <div className="mb-6 bg-[#162334] text-white rounded-[18px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-[14px] leading-[1.55]">
              <div className="font-extrabold text-[#FFE01B] mb-1">
                Мгновенные уведомления в Telegram о каждой заявке
              </div>
              <p className="text-[#CBD4E1]">
                Создайте бота в <code>@BotFather</code> и добавьте две переменные в Vercel (Settings → Environment Variables):
                <code className="mx-1 px-1.5 py-0.5 rounded bg-white/10 text-white">TELEGRAM_BOT_TOKEN</code> и
                <code className="mx-1 px-1.5 py-0.5 rounded bg-white/10 text-white">TELEGRAM_CHAT_ID</code>.
                Хранилище CRM: <strong>{storageMode === 'vercel-blob' ? 'Vercel Private Blob (облако)' : 'Локальный режим'}</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowTgInfo(false)}
              className="w-9 h-9 rounded-[10px] bg-white/10 hover:bg-white/20 inline-flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* B2B Outreach Tab vs Pipeline Tab */}
        {activeTab === 'outreach' ? (
          <B2bOutreachTab
            pin={pin}
            onConvertedToLead={(lead) => {
              if (lead) setLeads((prev) => [lead, ...prev]);
              setActiveTab('leads');
            }}
          />
        ) : (
        <>
        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white border border-[#E4E8F0] rounded-[18px] p-5">
            <div className="text-[13px] font-semibold text-[#526071]">Новые заявки</div>
            <div className="mt-1.5 text-[28px] font-extrabold text-[#162334]">{metrics.newCount}</div>
          </div>
          <div className="bg-white border border-[#E4E8F0] rounded-[18px] p-5">
            <div className="text-[13px] font-semibold text-[#526071]">В работе (смета / выезд / цех)</div>
            <div className="mt-1.5 text-[28px] font-extrabold text-[#162334]">{metrics.activeCount}</div>
          </div>
          <div className="bg-white border border-[#E4E8F0] rounded-[18px] p-5">
            <div className="text-[13px] font-semibold text-[#526071]">Сумма активной воронки</div>
            <div className="mt-1.5 text-[26px] font-extrabold text-[#162334]">
              {formatMoney(metrics.pipelineSum)}
            </div>
          </div>
          <div className="bg-white border border-[#E4E8F0] rounded-[18px] p-5">
            <div className="text-[13px] font-semibold text-[#526071]">Оплаченные сделки</div>
            <div className="mt-1.5 text-[26px] font-extrabold text-emerald-700">
              {formatMoney(metrics.wonSum)}
            </div>
          </div>
        </div>

        {/* Filters & View Toolbar */}
        <div className="bg-white border border-[#E4E8F0] rounded-[18px] p-3.5 mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative flex-1 min-w-[200px] max-w-[320px]">
              <Search className="w-4 h-4 text-[#526071] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Поиск по телефону, объекту, имени..."
                className="w-full h-10 pl-9 pr-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[14px] font-medium"
              />
            </div>

            <select
              value={segmentFilter}
              onChange={(e) => setSegmentFilter(e.target.value)}
              className="h-10 px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[13px] font-bold"
            >
              <option value="all">Все сегменты</option>
              <option value="b2b">Только B2B</option>
              <option value="home">Только Для дома</option>
            </select>

            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="h-10 px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[13px] font-bold"
            >
              <option value="all">Все города</option>
              {CITIES.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[13px] font-bold"
            >
              <option value="all">Все статусы</option>
              {STATUSES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex p-1 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0]">
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`h-8 px-3 rounded-[8px] text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'kanban' ? 'bg-white text-[#162334] shadow-xs' : 'text-[#526071]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Воронка
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`h-8 px-3 rounded-[8px] text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-[#162334] shadow-xs' : 'text-[#526071]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                Таблица
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="h-10 px-3.5 rounded-[10px] bg-[#F4F6F9] hover:bg-[#E4E8F0] border border-[#E4E8F0] text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              CSV
            </button>
          </div>
        </div>

        {/* Empty State */}
        {filteredLeads.length === 0 ? (
          <div className="bg-white border border-[#E4E8F0] rounded-[20px] p-12 text-center">
            <div className="text-[18px] font-extrabold text-[#162334]">Заявок пока нет</div>
            <p className="mt-1.5 text-[14px] text-[#526071]">
              Оставьте тестовую заявку на главной странице или добавьте B2B-клиента вручную кнопкой «Новый лид».
            </p>
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="btn-press mt-5 min-h-[44px] px-5 rounded-[12px] bg-[#FFE01B] hover:bg-[#F2D200] text-[#162334] text-[14px] font-extrabold cursor-pointer"
            >
              Добавить первого клиента
            </button>
          </div>
        ) : viewMode === 'kanban' ? (
          /* KANBAN BOARD */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-4 items-start">
            {STATUSES.map((col) => {
              const colLeads = filteredLeads.filter((l) => l.status === col.id);
              return (
                <div
                  key={col.id}
                  className="bg-white border border-[#E4E8F0] rounded-[18px] p-3.5 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E4E8F0]">
                    <span className={`px-2.5 py-1 rounded-full text-[12px] font-extrabold ${col.pill}`}>
                      {col.label}
                    </span>
                    <span className="text-[13px] font-extrabold text-[#526071]">{colLeads.length}</span>
                  </div>

                  <div className="space-y-2.5">
                    {colLeads.map((lead) => {
                      const cleanDigits = normalizePhoneDigits(lead.phone);
                      return (
                        <article
                          key={lead.id}
                          onClick={() => openLeadDrawer(lead)}
                          className="p-3.5 rounded-[14px] bg-[#F4F6F9] hover:bg-[#EBF0F6] border border-[#E4E8F0] cursor-pointer transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#526071] mb-1.5">
                            <span className="inline-flex items-center gap-1">
                              {lead.segment === 'home' ? (
                                <Home className="w-3 h-3" />
                              ) : (
                                <Building2 className="w-3 h-3" />
                              )}
                              {lead.segment === 'home' ? 'Дом' : 'B2B'} · {lead.city}
                            </span>
                            <span>{formatDate(lead.createdAt)}</span>
                          </div>

                          <div className="text-[14px] font-extrabold text-[#162334] leading-snug">
                            {lead.objectType} · {lead.area}
                          </div>

                          {lead.name && (
                            <div className="text-[13px] font-semibold text-[#526071] mt-0.5">
                              {lead.name}
                            </div>
                          )}

                          <div className="mt-2 text-[14px] font-extrabold text-[#162334]">
                            {lead.dealAmount > 0
                              ? formatMoney(lead.dealAmount)
                              : lead.estimatedRange || 'Расчёт по запросу'}
                          </div>

                          <div
                            className="mt-3 pt-2.5 border-t border-[#E4E8F0] flex items-center justify-between gap-1.5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <select
                              aria-label="Сменить статус"
                              value={lead.status}
                              onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                              className="h-8 px-2 rounded-[8px] bg-white border border-[#E4E8F0] text-[12px] font-bold max-w-[130px]"
                            >
                              {STATUSES.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.label}
                                </option>
                              ))}
                            </select>

                            <div className="flex items-center gap-1">
                              <a
                                href={`tel:+${cleanDigits}`}
                                aria-label="Позвонить"
                                className="w-8 h-8 rounded-[8px] bg-[#162334] text-white inline-flex items-center justify-center"
                              >
                                <Phone className="w-3.5 h-3.5" />
                              </a>
                              <a
                                href={`https://wa.me/${cleanDigits}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="WhatsApp"
                                className="w-8 h-8 rounded-[8px] bg-white border border-[#E4E8F0] text-[#162334] inline-flex items-center justify-center"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* TABLE VIEW */
          <div className="bg-white border border-[#E4E8F0] rounded-[18px] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[920px]">
              <thead>
                <tr className="border-b border-[#E4E8F0] bg-[#F4F6F9] text-[12px] font-bold text-[#526071]">
                  <th className="py-3 px-4">Дата</th>
                  <th className="py-3 px-4">Клиент и телефон</th>
                  <th className="py-3 px-4">Объект и город</th>
                  <th className="py-3 px-4">Сумма / Ориентир</th>
                  <th className="py-3 px-4">Статус</th>
                  <th className="py-3 px-4 text-right">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E8F0] text-[14px]">
                {filteredLeads.map((lead) => {
                  const cleanDigits = normalizePhoneDigits(lead.phone);
                  return (
                    <tr
                      key={lead.id}
                      onClick={() => openLeadDrawer(lead)}
                      className="hover:bg-[#F4F6F9]/70 cursor-pointer"
                    >
                      <td className="py-3.5 px-4 text-[#526071] whitespace-nowrap">
                        {formatDate(lead.createdAt)}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-extrabold text-[#162334]">{lead.phone}</div>
                        <div className="text-[12px] text-[#526071]">
                          {lead.name || lead.source} · {lead.channel}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[#162334]">
                          {lead.objectType} ({lead.area})
                        </div>
                        <div className="text-[12px] text-[#526071]">
                          {lead.segment === 'home' ? 'Для дома' : 'B2B'} · {lead.city}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-[#162334] whitespace-nowrap">
                        {lead.dealAmount > 0 ? formatMoney(lead.dealAmount) : lead.estimatedRange || '—'}
                      </td>
                      <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={lead.status}
                          onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                          className="h-9 px-2.5 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[13px] font-bold"
                        >
                          {STATUSES.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1.5">
                          <a
                            href={`tel:+${cleanDigits}`}
                            className="w-9 h-9 rounded-[10px] bg-[#162334] text-white inline-flex items-center justify-center"
                            aria-label="Позвонить"
                          >
                            <Phone className="w-4 h-4" />
                          </a>
                          <a
                            href={`https://t.me/+${cleanDigits}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-9 h-9 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[#162334] inline-flex items-center justify-center"
                            aria-label="Telegram"
                          >
                            <Send className="w-4 h-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeleteLead(lead.id)}
                            className="w-9 h-9 rounded-[10px] bg-[#F4F6F9] hover:bg-red-50 text-[#526071] hover:text-red-600 inline-flex items-center justify-center cursor-pointer"
                            aria-label="Удалить"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        </>
        )}
      </main>

      {/* Lead Edit Side Drawer */}
      {selectedLead && (
        <div
          className="fixed inset-0 z-50 bg-[#162334]/50 backdrop-blur-xs flex justify-end"
          onClick={() => setSelectedLead(null)}
        >
          <div
            className="w-full max-w-[460px] bg-white h-full overflow-y-auto p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E4E8F0]">
              <div>
                <div className="text-[12px] font-bold text-[#526071]">
                  {selectedLead.segment === 'home' ? 'Для дома' : 'B2B / Юрлицо'} · {selectedLead.city} · {formatDate(selectedLead.createdAt)}
                </div>
                <h2 className="mt-1 text-[20px] font-extrabold text-[#162334]">
                  {selectedLead.objectType} ({selectedLead.area})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="w-9 h-9 rounded-[10px] bg-[#F4F6F9] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={`tel:+${normalizePhoneDigits(selectedLead.phone)}`}
                className="min-h-[42px] px-4 rounded-[10px] bg-[#162334] text-white text-[13px] font-bold inline-flex items-center gap-1.5"
              >
                <Phone className="w-4 h-4 text-[#FFE01B]" />
                {selectedLead.phone}
              </a>
              <a
                href={`https://wa.me/${normalizePhoneDigits(selectedLead.phone)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] px-3.5 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[13px] font-bold inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
              <a
                href={`https://t.me/+${normalizePhoneDigits(selectedLead.phone)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] px-3.5 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] text-[13px] font-bold inline-flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                Telegram
              </a>
            </div>

            {selectedLead.estimatedRange && (
              <div className="mt-4 p-3.5 rounded-[12px] bg-[#F4F6F9] border border-[#E4E8F0] text-[13px]">
                <span className="text-[#526071] font-semibold">Ориентир калькулятора: </span>
                <strong className="text-[#162334]">{selectedLead.estimatedRange}</strong>
                {selectedLead.crew && (
                  <div className="text-[#526071] mt-1">Бригада: {selectedLead.crew}</div>
                )}
                {selectedLead.files?.length > 0 && (
                  <div className="text-[#526071] mt-1">Файлы: {selectedLead.files.join(', ')}</div>
                )}
              </div>
            )}

            <form onSubmit={handleSaveSelected} className="mt-5 space-y-4">
              <div>
                <label className="block text-[13px] font-bold mb-1.5">Статус сделки</label>
                <select
                  value={selectedLead.status}
                  onChange={(e) => setSelectedLead({ ...selectedLead, status: e.target.value })}
                  className="arbeiten-input w-full min-h-[46px] px-3.5 rounded-[12px] bg-[#F4F6F9] border border-[#E4E8F0] font-bold"
                >
                  {STATUSES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-bold mb-1.5">Имя / Компания (ЛПР)</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Например, ООО Промстрой / главный инженер"
                  className="arbeiten-input w-full min-h-[46px] px-3.5 rounded-[12px] bg-[#F4F6F9] border border-[#E4E8F0] font-semibold"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold mb-1.5">Сумма сметы / сделки (₽)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  placeholder="419800"
                  className="arbeiten-input w-full min-h-[46px] px-3.5 rounded-[12px] bg-[#F4F6F9] border border-[#E4E8F0] font-bold"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold mb-1.5">Заметки технолога / менеджера</label>
                <textarea
                  rows={4}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Дата выезда, подъёмники, НДС, реквизиты..."
                  className="arbeiten-input w-full p-3.5 rounded-[12px] bg-[#F4F6F9] border border-[#E4E8F0] font-medium"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  disabled={savingLead}
                  className="btn-press flex-1 min-h-[48px] rounded-[12px] bg-[#FFE01B] hover:bg-[#F2D200] text-[#162334] text-[15px] font-extrabold cursor-pointer"
                >
                  {savingLead ? 'Сохранение...' : 'Сохранить карточку'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteLead(selectedLead.id)}
                  className="min-h-[48px] px-4 rounded-[12px] bg-red-50 hover:bg-red-100 text-red-700 text-[14px] font-bold cursor-pointer"
                >
                  Удалить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Add Lead Modal */}
      {showAddForm && (
        <div
          className="fixed inset-0 z-50 bg-[#162334]/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowAddForm(false)}
        >
          <div
            className="w-full max-w-[500px] bg-white rounded-[22px] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[20px] font-extrabold text-[#162334]">Добавить лид вручную</h2>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="w-9 h-9 rounded-[10px] bg-[#F4F6F9] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddManualLead} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-bold mb-1">Сегмент</label>
                  <select
                    value={newLead.segment}
                    onChange={(e) => setNewLead({ ...newLead, segment: e.target.value })}
                    className="arbeiten-input w-full min-h-[44px] px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] font-bold"
                  >
                    <option value="b2b">B2B / Бизнес</option>
                    <option value="home">Для дома</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-bold mb-1">Город</label>
                  <select
                    value={newLead.city}
                    onChange={(e) => setNewLead({ ...newLead, city: e.target.value })}
                    className="arbeiten-input w-full min-h-[44px] px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] font-bold"
                  >
                    {CITIES.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-bold mb-1">Телефон *</label>
                  <input
                    type="tel"
                    required
                    value={newLead.phone}
                    onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
                    placeholder="+7 (999) 000-00-00"
                    className="arbeiten-input w-full min-h-[44px] px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold mb-1">Компания / ЛПР</label>
                  <input
                    type="text"
                    value={newLead.name}
                    onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
                    placeholder="Название или имя"
                    className="arbeiten-input w-full min-h-[44px] px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-bold mb-1">Тип объекта</label>
                  <input
                    type="text"
                    value={newLead.objectType}
                    onChange={(e) => setNewLead({ ...newLead, objectType: e.target.value })}
                    className="arbeiten-input w-full min-h-[44px] px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold mb-1">Площадь</label>
                  <input
                    type="text"
                    value={newLead.area}
                    onChange={(e) => setNewLead({ ...newLead, area: e.target.value })}
                    className="arbeiten-input w-full min-h-[44px] px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-bold mb-1">Ожидаемая сумма (₽)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={newLead.dealAmount}
                  onChange={(e) => setNewLead({ ...newLead, dealAmount: e.target.value })}
                  className="arbeiten-input w-full min-h-[44px] px-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0] font-bold"
                />
              </div>

              <div>
                <label className="block text-[12px] font-bold mb-1">Комментарий</label>
                <textarea
                  rows={2}
                  value={newLead.notes}
                  onChange={(e) => setNewLead({ ...newLead, notes: e.target.value })}
                  placeholder="Источник, дедлайн, условия по НДС..."
                  className="arbeiten-input w-full p-3 rounded-[10px] bg-[#F4F6F9] border border-[#E4E8F0]"
                />
              </div>

              <button
                type="submit"
                disabled={savingLead}
                className="btn-press w-full min-h-[48px] rounded-[12px] bg-[#FFE01B] hover:bg-[#F2D200] text-[#162334] text-[15px] font-extrabold cursor-pointer"
              >
                {savingLead ? 'Сохранение...' : 'Сохранить в CRM'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
