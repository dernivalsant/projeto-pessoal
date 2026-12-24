/**
 * Cliente REST preparado para back-end em Python (FastAPI / Flask).
 *
 * - Ao iniciar, testa `GET /api/health` (mesma origem ou http://localhost:8000).
 * - Se o servidor Python estiver rodando, todas as operações vão via HTTP JSON.
 * - Se aberto diretamente (file://) ou sem o servidor Python ativo, entra em
 *   "Modo Mock" local usando o mesmo contrato JSON (snake_case), permitindo
 *   testar e iterar no front-end sem bloquear.
 */
window.ApiClient = (() => {
  const MOCK_STORAGE_KEY = 'caixa_sede_py_mock_v1';
  const DEFAULT_API_BASE = window.location.protocol === 'file:'
    ? 'http://localhost:8000/api'
    : '/api';

  let mode = 'mock'; // 'http' | 'mock'
  let apiBase = DEFAULT_API_BASE;

  // ---- Mock Store (simula o back-end Python + SQLite localmente) ----
  function loadMockDb() {
    try {
      const raw = localStorage.getItem(MOCK_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn('Erro ao ler mock localStorage:', e);
    }
    return JSON.parse(JSON.stringify(window.MOCK_SEED));
  }

  let db = loadMockDb();

  function saveMockDb() {
    try {
      localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      console.warn('Erro ao salvar mock localStorage:', e);
    }
  }

  function uid(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function formatNumberBR(val) {
    return Number(val || 0).toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function computeTotalsFromDb() {
    const incomes = db.transactions.filter(t => t.type === 'income');
    const expenses = db.transactions.filter(t => t.type === 'expense');

    const total_income = incomes.reduce((s, t) => s + Number(t.amount || 0), 0);
    const total_expense = expenses.reduce((s, t) => s + Number(t.amount || 0), 0);
    const week_profit = total_income - total_expense;
    const total_cash = Number(db.previous_cash || 0) + week_profit;

    const bar_income = incomes
      .filter(t => t.category === 'bar')
      .reduce((s, t) => s + Number(t.amount || 0), 0);
    const bar_operational_cost = expenses
      .filter(t => t.category === 'bebidas' || t.category === 'cozinha_limpeza')
      .reduce((s, t) => s + Number(t.amount || 0), 0);
    const bar_operational_result = bar_income - bar_operational_cost;

    return {
      total_income,
      total_expense,
      week_profit,
      total_cash,
      bar_income,
      bar_operational_cost,
      bar_operational_result
    };
  }

  function buildWhatsAppTextFromDb() {
    const totals = computeTotalsFromDb();
    const lines = [];

    lines.push(`Prestação de contas em ${db.current_closing_date}`);
    lines.push('');
    lines.push(`Caixa na última prestação de contas em ${db.previous_closing_date} ${formatNumberBR(db.previous_cash)}`);
    lines.push('');
    lines.push('I) Receitas');
    lines.push('');

    window.INCOME_CATEGORIES.forEach(cat => {
      const items = db.transactions.filter(t => t.type === 'income' && t.category === cat.id);
      const sub = items.reduce((s, t) => s + Number(t.amount || 0), 0);
      lines.push(`${cat.number}) ${cat.label}`);
      lines.push('');
      if (items.length === 0) lines.push('(Sem lançamentos)');
      else items.forEach(i => lines.push(`${i.description} ${formatNumberBR(i.amount)}`));
      lines.push('');
      lines.push(`Total ${formatNumberBR(sub)}`);
      lines.push('');
    });

    lines.push(`Total receitas ${formatNumberBR(totals.total_income)}`);
    lines.push('');
    lines.push('II) Despesas');
    lines.push('');

    window.EXPENSE_CATEGORIES.forEach(cat => {
      const items = db.transactions.filter(t => t.type === 'expense' && t.category === cat.id);
      const sub = items.reduce((s, t) => s + Number(t.amount || 0), 0);
      lines.push(`${cat.number}) ${cat.label}`);
      lines.push('');
      if (items.length === 0) lines.push('(Sem lançamentos)');
      else items.forEach(i => lines.push(`${i.description} ${formatNumberBR(i.amount)}`));
      lines.push('');
      lines.push(`Total ${formatNumberBR(sub)}`);
      lines.push('');
    });

    lines.push(`Total despesas ${formatNumberBR(totals.total_expense)}`);
    lines.push('');
    lines.push(`${totals.week_profit >= 0 ? 'Lucro' : 'Prejuízo'} do caixa ${formatNumberBR(totals.week_profit)}`);
    lines.push('');
    lines.push(`Total Caixa ${formatNumberBR(totals.total_cash)}`);

    return lines.join('\n');
  }

  // ---- HTTP helper ----
  async function httpRequest(path, options = {}) {
    const res = await fetch(`${apiBase}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options
    });
    if (!res.ok) {
      let detail = `Erro HTTP ${res.status}`;
      try {
        const body = await res.json();
        if (body.detail) detail = body.detail;
      } catch (_) {}
      throw new Error(detail);
    }
    if (res.status === 204) return null;
    return res.json();
  }

  // ---- Public API ----
  async function init() {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 900);
      const res = await fetch(`${apiBase}/health`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        mode = 'http';
        return { mode, api_base: apiBase };
      }
    } catch (_) {
      // Back-end Python ainda não está rodando -> usa mock local
    }
    mode = 'mock';
    return { mode, api_base: apiBase };
  }

  function getMode() {
    return mode;
  }

  async function getDashboard() {
    if (mode === 'http') return httpRequest('/dashboard');

    const totals = computeTotalsFromDb();
    const pending = db.members.filter(m => !m.paid);
    const pending_members_total = pending.reduce((s, m) => s + Number(m.default_amount || 0), 0);

    const income_breakdown = window.INCOME_CATEGORIES.map(cat => {
      const total = db.transactions
        .filter(t => t.type === 'income' && t.category === cat.id)
        .reduce((s, t) => s + Number(t.amount || 0), 0);
      return {
        ...cat,
        total,
        percent: totals.total_income > 0 ? Math.round((total / totals.total_income) * 100) : 0
      };
    });

    const expense_breakdown = window.EXPENSE_CATEGORIES.map(cat => {
      const total = db.transactions
        .filter(t => t.type === 'expense' && t.category === cat.id)
        .reduce((s, t) => s + Number(t.amount || 0), 0);
      return {
        ...cat,
        total,
        percent: totals.total_expense > 0 ? Math.round((total / totals.total_expense) * 100) : 0
      };
    });

    return {
      period: {
        previous_closing_date: db.previous_closing_date,
        current_closing_date: db.current_closing_date,
        previous_cash: db.previous_cash,
        current_month_label: db.current_month_label
      },
      totals,
      income_breakdown,
      expense_breakdown,
      pending_members_count: pending.length,
      pending_members_total
    };
  }

  async function listTransactions({ filter = 'all', q = '' } = {}) {
    if (mode === 'http') {
      const params = new URLSearchParams();
      if (filter === 'income' || filter === 'expense') params.set('type', filter);
      else if (filter !== 'all') params.set('category', filter);
      if (q.trim()) params.set('q', q.trim());
      return httpRequest(`/transactions?${params.toString()}`);
    }

    const eventMap = Object.fromEntries(db.events.map(e => [e.id, e.name]));
    const items = db.transactions
      .filter(tx => {
        if (filter === 'income' && tx.type !== 'income') return false;
        if (filter === 'expense' && tx.type !== 'expense') return false;
        if (filter !== 'all' && filter !== 'income' && filter !== 'expense' && tx.category !== filter) return false;
        if (q.trim()) {
          const needle = q.toLowerCase();
          const evName = (eventMap[tx.event_id] || '').toLowerCase();
          return tx.description.toLowerCase().includes(needle) || evName.includes(needle);
        }
        return true;
      })
      .map(tx => ({
        ...tx,
        event_name: tx.event_id ? (eventMap[tx.event_id] || null) : null,
        unit_cost: tx.qty && tx.qty > 0 ? Number((tx.amount / tx.qty).toFixed(2)) : null
      }));

    return { items };
  }

  async function createTransaction(payload) {
    if (mode === 'http') {
      return httpRequest('/transactions', { method: 'POST', body: JSON.stringify(payload) });
    }
    const created = {
      id: uid('tx'),
      date: new Date().toISOString().slice(0, 10),
      ...payload
    };
    db.transactions.push(created);
    saveMockDb();
    return created;
  }

  async function updateTransaction(id, payload) {
    if (mode === 'http') {
      return httpRequest(`/transactions/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
    }
    const idx = db.transactions.findIndex(t => t.id === id);
    if (idx < 0) throw new Error('Lançamento não encontrado.');
    db.transactions[idx] = { ...db.transactions[idx], ...payload, id };
    saveMockDb();
    return db.transactions[idx];
  }

  async function deleteTransaction(id) {
    if (mode === 'http') {
      return httpRequest(`/transactions/${encodeURIComponent(id)}`, { method: 'DELETE' });
    }
    const tx = db.transactions.find(t => t.id === id);
    if (tx?.member_id) {
      const m = db.members.find(x => x.id === tx.member_id);
      if (m) {
        m.paid = false;
        m.tx_id = null;
      }
    }
    db.transactions = db.transactions.filter(t => t.id !== id);
    saveMockDb();
    return null;
  }

  async function listEvents() {
    if (mode === 'http') return httpRequest('/events');

    const items = db.events.map(ev => {
      const linked = db.transactions.filter(t => t.event_id === ev.id);
      const total_income = linked.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0);
      const total_expense = linked.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0);
      return {
        ...ev,
        transactions_count: linked.length,
        total_income,
        total_expense,
        net_result: total_income - total_expense
      };
    });
    return { items };
  }

  async function createEvent(payload) {
    if (mode === 'http') {
      return httpRequest('/events', { method: 'POST', body: JSON.stringify(payload) });
    }
    const created = { id: uid('ev'), ...payload };
    db.events.unshift(created);
    saveMockDb();
    return created;
  }

  async function deleteEvent(id) {
    if (mode === 'http') {
      return httpRequest(`/events/${encodeURIComponent(id)}`, { method: 'DELETE' });
    }
    db.events = db.events.filter(e => e.id !== id);
    db.transactions.forEach(t => { if (t.event_id === id) delete t.event_id; });
    saveMockDb();
    return null;
  }

  async function listMembers({ status = 'all', q = '' } = {}) {
    if (mode === 'http') {
      const params = new URLSearchParams();
      if (status !== 'all') params.set('status', status);
      if (q.trim()) params.set('q', q.trim());
      return httpRequest(`/members?${params.toString()}`);
    }

    const paid_members = db.members.filter(m => m.paid);
    const pending_members = db.members.filter(m => !m.paid);
    const items = db.members.filter(m => {
      if (status === 'paid' && !m.paid) return false;
      if (status === 'pending' && m.paid) return false;
      if (q.trim() && !m.name.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });

    return {
      month_label: db.current_month_label,
      summary: {
        total_count: db.members.length,
        paid_count: paid_members.length,
        paid_total: paid_members.reduce((s, m) => s + Number(m.default_amount || 0), 0),
        pending_count: pending_members.length,
        pending_total: pending_members.reduce((s, m) => s + Number(m.default_amount || 0), 0)
      },
      items
    };
  }

  async function createMember(payload) {
    if (mode === 'http') {
      return httpRequest('/members', { method: 'POST', body: JSON.stringify(payload) });
    }
    const created = {
      id: uid('m'),
      name: payload.name,
      default_amount: Number(payload.default_amount || 20),
      paid: false,
      tx_id: null
    };
    db.members.push(created);
    saveMockDb();
    return created;
  }

  async function toggleMemberPayment(memberId) {
    if (mode === 'http') {
      return httpRequest(`/members/${encodeURIComponent(memberId)}/toggle-payment`, { method: 'POST' });
    }
    const m = db.members.find(x => x.id === memberId);
    if (!m) throw new Error('Sócio não encontrado.');

    if (!m.paid) {
      const txId = uid('tx-m');
      db.transactions.push({
        id: txId,
        type: 'income',
        category: 'mensalidades',
        description: m.name,
        amount: Number(m.default_amount || 0),
        date: new Date().toISOString().slice(0, 10),
        member_id: m.id
      });
      m.paid = true;
      m.tx_id = txId;
    } else {
      if (m.tx_id) {
        db.transactions = db.transactions.filter(t => t.id !== m.tx_id);
      }
      m.paid = false;
      m.tx_id = null;
    }
    saveMockDb();
    return m;
  }

  async function deleteMember(memberId) {
    if (mode === 'http') {
      return httpRequest(`/members/${encodeURIComponent(memberId)}`, { method: 'DELETE' });
    }
    db.members = db.members.filter(m => m.id !== memberId);
    saveMockDb();
    return null;
  }

  async function getCurrentClosing() {
    if (mode === 'http') return httpRequest('/closings/current');

    return {
      previous_closing_date: db.previous_closing_date,
      current_closing_date: db.current_closing_date,
      previous_cash: db.previous_cash,
      totals: computeTotalsFromDb(),
      whatsapp_text: buildWhatsAppTextFromDb(),
      history: db.closed_weeks
    };
  }

  async function updateCurrentClosing(payload) {
    if (mode === 'http') {
      return httpRequest('/closings/current', { method: 'PATCH', body: JSON.stringify(payload) });
    }
    if (payload.current_closing_date !== undefined) db.current_closing_date = payload.current_closing_date;
    if (payload.previous_cash !== undefined) db.previous_cash = Number(payload.previous_cash);
    saveMockDb();
    return getCurrentClosing();
  }

  async function closeCurrentWeek() {
    if (mode === 'http') {
      return httpRequest('/closings/close', { method: 'POST' });
    }
    const totals = computeTotalsFromDb();
    const snapshot = {
      id: uid('close'),
      closing_date: db.current_closing_date,
      previous_date: db.previous_closing_date,
      total_income: totals.total_income,
      total_expense: totals.total_expense,
      week_profit: totals.week_profit,
      total_cash: totals.total_cash,
      whatsapp_text: buildWhatsAppTextFromDb()
    };
    db.closed_weeks.unshift(snapshot);
    db.previous_closing_date = db.current_closing_date;
    db.previous_cash = totals.total_cash;
    db.transactions = [];
    saveMockDb();
    return snapshot;
  }

  async function getCatalog() {
    if (mode === 'http') return httpRequest('/catalog');
    return {
      merch: db.merch_catalog,
      fixed_expenses: db.fixed_expenses
    };
  }

  async function sellMerch(productId) {
    if (mode === 'http') {
      return httpRequest(`/catalog/merch/${encodeURIComponent(productId)}/sell`, { method: 'POST' });
    }
    const prod = db.merch_catalog.find(p => p.id === productId);
    if (!prod) throw new Error('Produto não encontrado.');
    if (prod.stock > 0) prod.stock -= 1;
    db.transactions.push({
      id: uid('tx-mat'),
      type: 'income',
      category: 'material',
      description: prod.name,
      amount: prod.price,
      date: new Date().toISOString().slice(0, 10)
    });
    saveMockDb();
    return prod;
  }

  async function launchFixedExpense(fixedId) {
    if (mode === 'http') {
      return httpRequest(`/catalog/fixed-expenses/${encodeURIComponent(fixedId)}/launch`, { method: 'POST' });
    }
    const fix = db.fixed_expenses.find(f => f.id === fixedId);
    if (!fix) throw new Error('Despesa fixa não encontrada.');
    db.transactions.push({
      id: uid('tx-fix'),
      type: 'expense',
      category: fix.category,
      description: db.current_month_label.split('/')[0],
      amount: fix.default_amount,
      date: new Date().toISOString().slice(0, 10)
    });
    saveMockDb();
    return fix;
  }

  async function resetMockDemo() {
    localStorage.removeItem(MOCK_STORAGE_KEY);
    db = JSON.parse(JSON.stringify(window.MOCK_SEED));
    saveMockDb();
  }

  return {
    init,
    getMode,
    getDashboard,
    listTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    listEvents,
    createEvent,
    deleteEvent,
    listMembers,
    createMember,
    toggleMemberPayment,
    deleteMember,
    getCurrentClosing,
    updateCurrentClosing,
    closeCurrentWeek,
    getCatalog,
    sellMerch,
    launchFixedExpense,
    resetMockDemo
  };
})();
