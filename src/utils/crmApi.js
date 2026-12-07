const LOCAL_BACKUP_KEY = 'arbeiten_crm_local_leads_v1';

function readLocalLeads() {
  try {
    const raw = localStorage.getItem(LOCAL_BACKUP_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalLeads(leads) {
  try {
    localStorage.setItem(LOCAL_BACKUP_KEY, JSON.stringify(leads.slice(0, 200)));
  } catch {
    // ignore quota errors
  }
}

export async function submitLeadToCrm(payload) {
  try {
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      const data = await res.json();
      return { ok: true, lead: data.lead, mode: 'server' };
    }

    // If static host (e.g. GitHub Pages) returns 404/405, fall back gracefully to local browser CRM storage
    if (res.status === 404 || res.status === 405) {
      const localLead = {
        ...payload,
        id: `local_${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'new',
      };
      writeLocalLeads([localLead, ...readLocalLeads()]);
      return { ok: true, lead: localLead, mode: 'local' };
    }

    const errData = await res.json().catch(() => ({}));
    return { ok: false, error: errData.error || 'Не удалось сохранить заявку' };
  } catch {
    const localLead = {
      ...payload,
      id: `local_${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'new',
    };
    writeLocalLeads([localLead, ...readLocalLeads()]);
    return { ok: true, lead: localLead, mode: 'local' };
  }
}

export async function fetchCrmLeads(pin) {
  const res = await fetch('/api/leads', {
    method: 'GET',
    headers: { 'x-crm-pin': pin },
  });
  if (res.status === 401) {
    return { ok: false, unauthorized: true, error: 'Неверный PIN-код' };
  }
  if (!res.ok) {
    return {
      ok: true,
      leads: readLocalLeads(),
      storageMode: 'local',
      telegramConfigured: false,
    };
  }
  const data = await res.json();
  return {
    ok: true,
    leads: data.leads || [],
    storageMode: data.storageMode || 'vercel-blob',
    telegramConfigured: Boolean(data.telegramConfigured),
  };
}

export async function updateCrmLead(pin, patch) {
  const res = await fetch('/api/leads', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-crm-pin': pin,
    },
    body: JSON.stringify(patch),
  });
  if (!res.ok) {
    const local = readLocalLeads().map((l) => (l.id === patch.id ? { ...l, ...patch } : l));
    writeLocalLeads(local);
    return { ok: true, lead: local.find((l) => l.id === patch.id) };
  }
  return res.json();
}

export async function deleteCrmLead(pin, id) {
  const res = await fetch(`/api/leads?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { 'x-crm-pin': pin },
  });
  if (!res.ok) {
    writeLocalLeads(readLocalLeads().filter((l) => l.id !== id));
    return { ok: true };
  }
  return res.json();
}
