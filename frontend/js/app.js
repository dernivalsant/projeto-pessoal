(() => {
  const api = window.ApiClient;

  let activeTab = 'inicio';
  let txFilter = 'all';
  let txSearch = '';
  let memberFilter = 'all';
  let memberSearch = '';
  let cachedEvents = [];

  const TAB_TITLES = {
    inicio: 'Visão Geral',
    lancamentos: 'Lançamentos',
    jogos: 'Jogos & Eventos',
    mensalistas: 'Mensalistas',
    fechamento: 'Fechamento Semanal'
  };

  // Biblioteca de ícones SVG padronizados
  const ICONS = {
    plusCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>',
    minusCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 12h8"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/></svg>',
    arrowDownLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 7 7 17"/><path d="M17 17H7V7"/></svg>',
    arrowUpRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    fileCheck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>'
  };

  // ---- UI Helpers ----
  function formatBRL(value, withSymbol = true) {
    const num = Number(value || 0);
    const formatted = num.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return withSymbol ? `R$ ${formatted}` : formatted;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function parseAmount(val) {
    if (typeof val === 'number') return val;
    const cleaned = String(val || '')
      .trim()
      .replace(/\./g, '')
      .replace(',', '.');
    const n = parseFloat(cleaned);
    return Number.isFinite(n) ? n : 0;
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getCategoryLabel(type, categoryId) {
    const list = type === 'income' ? window.INCOME_CATEGORIES : window.EXPENSE_CATEGORIES;
    const found = list.find(c => c.id === categoryId);
    return found ? found.label : categoryId;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2800);
  }

  function openModal(title, htmlContent, onMount) {
    document.getElementById('modal-title').textContent = title;
    const body = document.getElementById('modal-body');
    body.innerHTML = htmlContent;
    document.getElementById('modal-backdrop').classList.remove('hidden');
    if (typeof onMount === 'function') onMount(body);
  }

  function closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
  }

  function updateApiStatusBadge() {
    const isHttp = api.getMode() === 'http';
    const desktop = document.getElementById('api-status-desktop');
    const mobile = document.getElementById('api-status-mobile');

    [desktop, mobile].forEach(el => {
      if (!el) return;
      el.classList.remove('online', 'mock');
      el.classList.add(isHttp ? 'online' : 'mock');
    });

    if (desktop) {
      desktop.querySelector('.status-text').textContent = isHttp
        ? 'API Python conectada'
        : 'Modo Mock (sem Python)';
    }
    if (mobile) {
      mobile.querySelector('.status-text').textContent = isHttp ? 'Python' : 'Mock';
    }
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast('Texto copiado! Cole diretamente no grupo do WhatsApp.'),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast('Texto copiado! Cole diretamente no grupo do WhatsApp.');
  }

  // ---- Main Render Router ----
  async function render() {
    document.getElementById('page-title').textContent = TAB_TITLES[activeTab] || 'Caixa da Sede';
    document.querySelectorAll('[data-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === activeTab);
    });

    const container = document.getElementById('app-content');
    try {
      const dash = await api.getDashboard();
      document.getElementById('topbar-period').textContent =
        `Prestação prevista: ${dash.period.current_closing_date}  •  Base: ${dash.period.previous_closing_date}`;

      if (activeTab === 'inicio') {
        renderInicio(container, dash);
      } else if (activeTab === 'lancamentos') {
        await renderLancamentos(container);
      } else if (activeTab === 'jogos') {
        await renderJogos(container);
      } else if (activeTab === 'mensalistas') {
        await renderMensalistas(container);
      } else if (activeTab === 'fechamento') {
        await renderFechamento(container);
      }
    } catch (err) {
      console.error(err);
      container.innerHTML = `
        <div class="card empty-state">
          <p class="text-red" style="font-weight:700;margin-bottom:6px">Erro ao carregar dados</p>
          <p>${escapeHtml(err.message || 'Falha na comunicação com o servidor.')}</p>
        </div>
      `;
    }
  }

  // 1. INÍCIO
  function renderInicio(container, data) {
    const { period, totals, income_breakdown, expense_breakdown, pending_members_count, pending_members_total } = data;
    const growthPct = period.previous_cash > 0
      ? ((totals.week_profit / period.previous_cash) * 100).toFixed(1).replace('.', ',')
      : '0,0';
    const barMarginPct = totals.bar_income > 0
      ? Math.round((totals.bar_operational_result / totals.bar_income) * 100)
      : 0;

    const flowSum = totals.total_income + totals.total_expense;
    const incShare = flowSum > 0 ? Math.round((totals.total_income / flowSum) * 100) : 50;
    const expShare = 100 - incShare;

    const incomeBars = income_breakdown.map(cat => `
      <div class="breakdown-row">
        <div class="breakdown-top">
          <span>${cat.number}) ${escapeHtml(cat.label)}</span>
          <strong class="num">${formatBRL(cat.total)} <span class="text-muted" style="font-weight:500">(${cat.percent}%)</span></strong>
        </div>
        <div class="bar-track"><div class="bar-fill income" style="width:${cat.percent}%"></div></div>
      </div>
    `).join('');

    const expenseBars = expense_breakdown.map(cat => `
      <div class="breakdown-row">
        <div class="breakdown-top">
          <span>${cat.number}) ${escapeHtml(cat.label)}</span>
          <strong class="num">${formatBRL(cat.total)} <span class="text-muted" style="font-weight:500">(${cat.percent}%)</span></strong>
        </div>
        <div class="bar-track"><div class="bar-fill expense" style="width:${cat.percent}%"></div></div>
      </div>
    `).join('');

    container.innerHTML = `
      <section class="card hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-label">Saldo Total em Caixa</div>
            <div class="hero-value">${formatBRL(totals.total_cash)}</div>
          </div>
          <div class="hero-delta-pill ${totals.week_profit < 0 ? 'neg' : ''}">
            ${totals.week_profit >= 0 ? '+' : ''}${formatBRL(totals.week_profit)} (${totals.week_profit >= 0 ? '+' : ''}${growthPct}%)
          </div>
        </div>

        <div class="hero-metrics">
          <div class="hero-metric-card">
            <div class="hero-metric-label">Caixa anterior (${escapeHtml(period.previous_closing_date)})</div>
            <div class="hero-metric-val">${formatBRL(period.previous_cash)}</div>
          </div>
          <div class="hero-metric-card">
            <div class="hero-metric-label">Operação Bar (líquido)</div>
            <div class="hero-metric-val">${totals.bar_operational_result >= 0 ? '+' : ''}${formatBRL(totals.bar_operational_result)}</div>
          </div>
          <div class="hero-metric-card">
            <div class="hero-metric-label">Margem do Bar</div>
            <div class="hero-metric-val">${barMarginPct}%</div>
          </div>
        </div>
      </section>

      <!-- Grade organizada de funcionalidades: Botões Brancos com Texto e Ícone Verdes -->
      <section class="action-dock" aria-label="Ações rápidas">
        <button class="action-card-btn" id="qa-new-income">
          <span class="action-card-icon" aria-hidden="true">${ICONS.plusCircle}</span>
          <span class="action-card-text">
            <span class="action-card-title">Nova Receita</span>
            <span class="action-card-sub">Bar, material ou extra</span>
          </span>
        </button>

        <button class="action-card-btn" id="qa-new-expense">
          <span class="action-card-icon" aria-hidden="true">${ICONS.minusCircle}</span>
          <span class="action-card-text">
            <span class="action-card-title">Nova Despesa</span>
            <span class="action-card-sub">Bebidas, cozinha, fixas</span>
          </span>
        </button>

        <button class="action-card-btn" id="qa-open-catalog">
          <span class="action-card-icon" aria-hidden="true">${ICONS.bag}</span>
          <span class="action-card-text">
            <span class="action-card-title">Lojinha &amp; Fixas</span>
            <span class="action-card-sub">Venda rápida e internet</span>
          </span>
        </button>

        <button class="action-card-btn" id="qa-go-closing">
          <span class="action-card-icon" aria-hidden="true">${ICONS.fileCheck}</span>
          <span class="action-card-text">
            <span class="action-card-title">Fechar Semana</span>
            <span class="action-card-sub">Copiar texto WhatsApp</span>
          </span>
        </button>
      </section>

      <section class="kpi-strip">
        <div class="kpi-box">
          <div class="kpi-box-head">
            <span>Entradas da semana</span>
            <span class="badge badge-income">Receitas</span>
          </div>
          <div class="kpi-box-val text-green">${formatBRL(totals.total_income)}</div>
          <div class="kpi-box-sub">${incShare}% do volume movimentado</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-box-head">
            <span>Saídas da semana</span>
            <span class="badge badge-expense">Despesas</span>
          </div>
          <div class="kpi-box-val text-red">${formatBRL(totals.total_expense)}</div>
          <div class="kpi-box-sub">${expShare}% do volume movimentado</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-box-head">
            <span>Mensalidades pendentes</span>
            <span class="badge badge-amber">${pending_members_count} sócio(s)</span>
          </div>
          <div class="kpi-box-val text-amber">${formatBRL(pending_members_total)}</div>
          <div style="margin-top:4px">
            <button class="btn btn-sm" id="kpi-pending-btn">${ICONS.users} Cobrar / Baixar</button>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="section-header" style="margin-bottom:4px">
          <h2 class="section-title">Equilíbrio da Semana</h2>
          <span class="badge ${totals.week_profit >= 0 ? 'badge-income' : 'badge-expense'}">
            ${totals.week_profit >= 0 ? 'Lucro' : 'Prejuízo'}: ${formatBRL(totals.week_profit)}
          </span>
        </div>
        <div class="flow-bar-track">
          <div class="flow-bar-income" style="width:${incShare}%"></div>
          <div class="flow-bar-expense" style="width:${expShare}%"></div>
        </div>
        <div class="flow-legend">
          <span>Receitas: <strong>${formatBRL(totals.total_income)}</strong></span>
          <span>Despesas: <strong>${formatBRL(totals.total_expense)}</strong></span>
        </div>
      </section>

      <section class="grid-2">
        <div class="card">
          <div class="section-header">
            <h2 class="section-title">I) Receitas por Grupo</h2>
            <span class="section-total text-green">${formatBRL(totals.total_income)}</span>
          </div>
          <div class="breakdown-list">${incomeBars}</div>
        </div>

        <div class="card">
          <div class="section-header">
            <h2 class="section-title">II) Despesas por Grupo</h2>
            <span class="section-total text-red">${formatBRL(totals.total_expense)}</span>
          </div>
          <div class="breakdown-list">${expenseBars}</div>
        </div>
      </section>
    `;

    document.getElementById('qa-new-income').addEventListener('click', () => openTransactionModal('income'));
    document.getElementById('qa-new-expense').addEventListener('click', () => openTransactionModal('expense'));
    document.getElementById('qa-open-catalog').addEventListener('click', openSettingsModal);
    document.getElementById('qa-go-closing').addEventListener('click', () => {
      activeTab = 'fechamento';
      render();
    });
    document.getElementById('kpi-pending-btn').addEventListener('click', () => {
      memberFilter = 'pending';
      activeTab = 'mensalistas';
      render();
    });
  }

  // 2. LANÇAMENTOS
  async function renderLancamentos(container) {
    const res = await api.listTransactions({ filter: txFilter, q: txSearch });
    const items = res.items || [];

    const filteredIncome = items.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount || 0), 0);
    const filteredExpense = items.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount || 0), 0);
    const filteredNet = filteredIncome - filteredExpense;

    const filterChips = [
      { id: 'all', label: 'Todos' },
      { id: 'income', label: 'Receitas' },
      { id: 'expense', label: 'Despesas' },
      { id: 'bebidas', label: 'Bebidas' },
      { id: 'bar', label: 'Bar' },
      { id: 'mensalidades', label: 'Mensalidades' },
      { id: 'cozinha_limpeza', label: 'Cozinha/Limpeza' },
      { id: 'material', label: 'Material' }
    ];

    const listHtml = items.length === 0
      ? `<div class="card empty-state">Nenhum lançamento encontrado para este filtro.</div>`
      : items.map(tx => {
          const isInc = tx.type === 'income';
          const catLabel = getCategoryLabel(tx.type, tx.category);
          const unitBadge = tx.qty && tx.unit && tx.unit_cost != null
            ? `<span class="badge badge-neutral">${tx.qty} ${escapeHtml(tx.unit)} • ${formatBRL(tx.unit_cost)}/${escapeHtml(tx.unit)}</span>`
            : '';
          const evBadge = tx.event_name
            ? `<span class="badge badge-primary">${escapeHtml(tx.event_name)}</span>`
            : '';

          return `
            <div class="list-item">
              <div class="item-leading ${isInc ? 'income' : 'expense'}" aria-hidden="true">
                ${isInc ? ICONS.arrowDownLeft : ICONS.arrowUpRight}
              </div>
              <div class="item-main">
                <div class="item-title">${escapeHtml(tx.description)}</div>
                <div class="item-meta">
                  <span class="badge ${isInc ? 'badge-income' : 'badge-expense'}">${escapeHtml(catLabel)}</span>
                  ${unitBadge}
                  ${evBadge}
                </div>
              </div>
              <div class="item-right">
                <span class="item-amount ${isInc ? 'text-green' : 'text-red'}">
                  ${isInc ? '+' : '-'}${formatBRL(tx.amount)}
                </span>
                <div class="item-actions">
                  <button class="btn-icon-action" data-edit-tx="${escapeHtml(tx.id)}" title="Editar lançamento">${ICONS.edit}</button>
                  <button class="btn-icon-action" data-del-tx="${escapeHtml(tx.id)}" title="Excluir lançamento">${ICONS.trash}</button>
                </div>
              </div>
            </div>
          `;
        }).join('');

    container.innerHTML = `
      <div class="page-action-bar on-green-bar">
        <div class="page-action-info">
          <h2>Extrato da Semana</h2>
          <p>Gerencie todas as entradas e compras antes de fechar o caixa.</p>
        </div>
        <div class="btn-group">
          <button class="btn" id="btn-tx-inc">${ICONS.plus} Nova Receita</button>
          <button class="btn" id="btn-tx-exp">${ICONS.minus} Nova Despesa</button>
        </div>
      </div>

      <div class="filter-panel">
        <div class="search-wrap">
          ${ICONS.search}
          <input type="search" class="search-input" id="tx-search" placeholder="Buscar lançamento, bebida ou jogo..." value="${escapeHtml(txSearch)}" />
        </div>
        <div class="chips">
          ${filterChips.map(c => `
            <button class="chip ${txFilter === c.id ? 'active' : ''}" data-tx-filter="${c.id}">${c.label}</button>
          `).join('')}
        </div>
      </div>

      <div class="filter-summary-bar">
        <span><strong>${items.length}</strong> lançamento(s) exibido(s)</span>
        <span class="num">
          Saldo do filtro: <strong class="${filteredNet >= 0 ? 'text-green' : 'text-red'}">${filteredNet >= 0 ? '+' : ''}${formatBRL(filteredNet)}</strong>
        </span>
      </div>

      <div class="list-stack">${listHtml}</div>
    `;

    const searchInput = document.getElementById('tx-search');
    searchInput.addEventListener('input', async e => {
      txSearch = e.target.value;
      await renderLancamentos(container);
      const nextInput = document.getElementById('tx-search');
      nextInput.focus();
      nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
    });

    document.getElementById('btn-tx-inc').addEventListener('click', () => openTransactionModal('income'));
    document.getElementById('btn-tx-exp').addEventListener('click', () => openTransactionModal('expense'));

    container.querySelectorAll('[data-tx-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        txFilter = btn.dataset.txFilter;
        render();
      });
    });

    container.querySelectorAll('[data-edit-tx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tx = items.find(x => x.id === btn.dataset.editTx);
        if (tx) openTransactionModal(tx.type, tx);
      });
    });

    container.querySelectorAll('[data-del-tx]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await api.deleteTransaction(btn.dataset.delTx);
        showToast('Lançamento excluído.');
        render();
      });
    });
  }

  // 3. JOGOS / EVENTOS
  async function renderJogos(container) {
    const res = await api.listEvents();
    const events = res.items || [];
    cachedEvents = events;

    const cardsHtml = events.length === 0
      ? `<div class="card empty-state">Nenhum jogo ou evento cadastrado ainda. Clique em <strong>Novo Jogo / Evento</strong> acima para começar.</div>`
      : events.map(ev => {
          const margin = ev.total_income > 0 ? Math.round((ev.net_result / ev.total_income) * 100) : 0;
          return `
            <div class="card event-card">
              <div class="section-header" style="margin-bottom:0">
                <div>
                  <div class="item-title" style="font-size:16.5px">${escapeHtml(ev.name)}</div>
                  <div class="item-meta">
                    <span class="badge badge-primary">${escapeHtml(ev.type || 'Jogo')}</span>
                    <span class="badge ${ev.net_result >= 0 ? 'badge-income' : 'badge-expense'}">Margem ${margin}%</span>
                    <span>${escapeHtml(ev.date || '')}</span>
                    <span>• ${ev.transactions_count} lançamento(s)</span>
                  </div>
                </div>
                <button class="btn-icon-action" data-del-ev="${escapeHtml(ev.id)}" title="Remover evento">${ICONS.trash}</button>
              </div>

              ${ev.notes ? `<p class="text-muted" style="font-size:13px">${escapeHtml(ev.notes)}</p>` : ''}

              <div class="event-stats">
                <div>
                  <div class="event-stat-label">Entradas (Bar / Mat.)</div>
                  <div class="event-stat-val text-green">${formatBRL(ev.total_income)}</div>
                </div>
                <div>
                  <div class="event-stat-label">Gastos do dia</div>
                  <div class="event-stat-val text-red">${formatBRL(ev.total_expense)}</div>
                </div>
                <div>
                  <div class="event-stat-label">Lucro do evento</div>
                  <div class="event-stat-val ${ev.net_result >= 0 ? 'text-green' : 'text-red'}">${ev.net_result >= 0 ? '+' : ''}${formatBRL(ev.net_result)}</div>
                </div>
              </div>

              <div class="event-actions-grid">
                <button class="btn btn-sm" data-ev-add-inc="${escapeHtml(ev.id)}">${ICONS.plus} Lançar Receita do Bar</button>
                <button class="btn btn-sm" data-ev-add-exp="${escapeHtml(ev.id)}">${ICONS.minus} Lançar Gasto do Jogo</button>
              </div>
            </div>
          `;
        }).join('');

    container.innerHTML = `
      <div class="page-action-bar on-green-bar">
        <div class="page-action-info">
          <h2>Dias de Jogo e Eventos</h2>
          <p>Veja o retorno real de cada abertura da sede descontando bebidas e custos do dia.</p>
        </div>
        <div class="btn-group">
          <button class="btn" id="btn-new-event">${ICONS.plus} Novo Jogo / Evento</button>
        </div>
      </div>

      <div class="list-stack">${cardsHtml}</div>
    `;

    document.getElementById('btn-new-event').addEventListener('click', openEventModal);

    container.querySelectorAll('[data-ev-add-inc]').forEach(btn => {
      btn.addEventListener('click', () => openTransactionModal('income', null, { category: 'bar', event_id: btn.dataset.evAddInc }));
    });
    container.querySelectorAll('[data-ev-add-exp]').forEach(btn => {
      btn.addEventListener('click', () => openTransactionModal('expense', null, { category: 'bebidas', event_id: btn.dataset.evAddExp }));
    });
    container.querySelectorAll('[data-del-ev]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await api.deleteEvent(btn.dataset.delEv);
        showToast('Evento removido.');
        render();
      });
    });
  }

  // 4. MENSALISTAS
  async function renderMensalistas(container) {
    const res = await api.listMembers({ status: memberFilter, q: memberSearch });
    const { month_label, summary, items } = res;
    const paidPct = summary.total_count > 0 ? Math.round((summary.paid_count / summary.total_count) * 100) : 0;

    const rowsHtml = items.length === 0
      ? `<div class="card empty-state">Nenhum mensalista encontrado.</div>`
      : items.map(m => `
          <div class="list-item">
            <div class="item-leading ${m.paid ? 'avatar-paid' : 'avatar-pending'}">
              ${escapeHtml(getInitials(m.name))}
            </div>
            <div class="item-main">
              <div class="item-title">${escapeHtml(m.name)}</div>
              <div class="item-meta">
                <span class="badge ${m.paid ? 'badge-income' : 'badge-amber'}">
                  ${m.paid ? 'Pago' : 'Pendente'}
                </span>
                <span class="num">Mensalidade: ${formatBRL(m.default_amount)}</span>
              </div>
            </div>
            <div class="item-right">
              <div class="item-actions">
                ${m.paid
                  ? `<button class="btn btn-outline btn-sm" data-toggle-member="${escapeHtml(m.id)}">${ICONS.undo} Desfazer</button>`
                  : `<button class="btn btn-sm" data-toggle-member="${escapeHtml(m.id)}">${ICONS.check} Receber</button>`
                }
                <button class="btn-icon-action" data-del-member="${escapeHtml(m.id)}" title="Remover sócio">${ICONS.trash}</button>
              </div>
            </div>
          </div>
        `).join('');

    container.innerHTML = `
      <div class="page-action-bar on-green-bar">
        <div class="page-action-info">
          <h2>Controle de Mensalistas</h2>
          <p>Baixe pagamentos em 1 clique e lance automaticamente nas receitas da semana.</p>
        </div>
        <div class="btn-group">
          <button class="btn" id="btn-new-member">${ICONS.plus} Cadastrar Sócio</button>
        </div>
      </div>

      <section class="card progress-card">
        <div class="progress-header">
          <span>Arrecadação de ${escapeHtml(month_label)}</span>
          <span class="text-green num">${summary.paid_count} de ${summary.total_count} pagos (${paidPct}%)</span>
        </div>
        <div class="bar-track" style="height:10px">
          <div class="bar-fill income" style="width:${paidPct}%"></div>
        </div>
        <div class="flow-legend">
          <span>Recebido: <strong class="text-green num">${formatBRL(summary.paid_total)}</strong></span>
          <span>Pendente: <strong class="text-amber num">${formatBRL(summary.pending_total)}</strong></span>
        </div>
      </section>

      <div class="filter-panel">
        <div class="search-wrap">
          ${ICONS.search}
          <input type="search" class="search-input" id="member-search" placeholder="Buscar sócio por nome..." value="${escapeHtml(memberSearch)}" />
        </div>
        <div class="chips">
          <button class="chip ${memberFilter === 'all' ? 'active' : ''}" data-m-filter="all">Todos (${summary.total_count})</button>
          <button class="chip ${memberFilter === 'pending' ? 'active' : ''}" data-m-filter="pending">Pendentes (${summary.pending_count})</button>
          <button class="chip ${memberFilter === 'paid' ? 'active' : ''}" data-m-filter="paid">Pagos (${summary.paid_count})</button>
        </div>
      </div>

      <div class="list-stack">${rowsHtml}</div>
    `;

    document.getElementById('member-search').addEventListener('input', async e => {
      memberSearch = e.target.value;
      await renderMensalistas(container);
      const input = document.getElementById('member-search');
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    });

    document.getElementById('btn-new-member').addEventListener('click', openMemberModal);

    container.querySelectorAll('[data-m-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        memberFilter = btn.dataset.mFilter;
        render();
      });
    });

    container.querySelectorAll('[data-toggle-member]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const updated = await api.toggleMemberPayment(btn.dataset.toggleMember);
        showToast(updated.paid ? `Mensalidade de ${updated.name} lançada!` : `Pagamento de ${updated.name} desfeito.`);
        render();
      });
    });

    container.querySelectorAll('[data-del-member]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await api.deleteMember(btn.dataset.delMember);
        showToast('Sócio removido.');
        render();
      });
    });
  }

  // 5. FECHAMENTO
  async function renderFechamento(container) {
    const data = await api.getCurrentClosing();
    const history = data.history || [];

    const historyHtml = history.length === 0
      ? `<p class="text-muted" style="font-size:13px">Nenhum fechamento encerrado ainda. Ao encerrar esta semana, o registro ficará salvo aqui.</p>`
      : history.map((w, idx) => `
          <div class="list-item">
            <div class="item-main">
              <div class="item-title">Prestação de ${escapeHtml(w.closing_date)}</div>
              <div class="item-meta num">
                <span>Receitas: ${formatBRL(w.total_income)}</span>
                <span>• Despesas: ${formatBRL(w.total_expense)}</span>
                <span>• Caixa final: <strong>${formatBRL(w.total_cash)}</strong></span>
              </div>
            </div>
            <button class="btn btn-sm" data-copy-history="${idx}">${ICONS.copy} Copiar</button>
          </div>
        `).join('');

    container.innerHTML = `
      <div class="page-action-bar on-green-bar">
        <div class="page-action-info">
          <h2>Prestação de Contas Semanal</h2>
          <p>Confira os valores, copie a mensagem formatada para o WhatsApp e encerre o ciclo.</p>
        </div>
        <div class="btn-group">
          <button class="btn" id="btn-copy-wa-top">${ICONS.copy} Copiar para WhatsApp</button>
        </div>
      </div>

      <div class="closing-layout">
        <div class="list-stack" style="gap:16px">
          <section class="card">
            <div class="section-header">
              <h2 class="section-title">Dados do Fechamento</h2>
            </div>

            <div class="form-row" style="margin-bottom:14px">
              <div class="form-group">
                <label for="input-closing-date">Data desta prestação</label>
                <input type="text" class="form-control" id="input-closing-date" value="${escapeHtml(data.current_closing_date)}" placeholder="DD.MM.AAAA" />
              </div>
              <div class="form-group">
                <label for="input-prev-cash">Caixa anterior (${escapeHtml(data.previous_closing_date)})</label>
                <input type="text" class="form-control num" id="input-prev-cash" value="${formatBRL(data.previous_cash, false)}" />
              </div>
            </div>

            <div class="event-stats" style="margin-bottom:14px">
              <div>
                <div class="event-stat-label">Receitas</div>
                <div class="event-stat-val text-green">${formatBRL(data.totals.total_income)}</div>
              </div>
              <div>
                <div class="event-stat-label">Despesas</div>
                <div class="event-stat-val text-red">${formatBRL(data.totals.total_expense)}</div>
              </div>
              <div>
                <div class="event-stat-label">Total Caixa</div>
                <div class="event-stat-val">${formatBRL(data.totals.total_cash)}</div>
              </div>
            </div>

            <div class="list-stack" style="gap:10px">
              <button class="btn btn-block" id="btn-copy-wa">${ICONS.copy} Copiar Prestação para WhatsApp</button>
              <button class="btn btn-outline btn-block" id="btn-close-week">${ICONS.check} Encerrar Semana e Abrir Próxima</button>
            </div>
          </section>

          <section class="card">
            <div class="section-header">
              <h2 class="section-title">Histórico de Fechamentos</h2>
            </div>
            <div class="list-stack">${historyHtml}</div>
          </section>
        </div>

        <section class="wa-stage">
          <div class="wa-stage-header">
            <span>Prévia da Mensagem no WhatsApp</span>
            <span>Pronto para colar</span>
          </div>
          <div class="wa-bubble">
            <div class="wa-text" id="wa-preview">${escapeHtml(data.whatsapp_text)}</div>
            <div class="wa-meta">
              <span>Agora</span>
              <span style="color:#0f5132;font-weight:700">✓✓</span>
            </div>
          </div>
        </section>
      </div>
    `;

    document.getElementById('input-closing-date').addEventListener('change', async e => {
      await api.updateCurrentClosing({ current_closing_date: e.target.value.trim() || data.current_closing_date });
      render();
    });

    document.getElementById('input-prev-cash').addEventListener('change', async e => {
      await api.updateCurrentClosing({ previous_cash: parseAmount(e.target.value) });
      render();
    });

    document.getElementById('btn-copy-wa').addEventListener('click', () => copyText(data.whatsapp_text));
    document.getElementById('btn-copy-wa-top').addEventListener('click', () => copyText(data.whatsapp_text));

    document.getElementById('btn-close-week').addEventListener('click', async () => {
      await api.closeCurrentWeek();
      showToast('Semana encerrada! Novo caixa inicial atualizado.');
      render();
    });

    container.querySelectorAll('[data-copy-history]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = history[Number(btn.dataset.copyHistory)];
        if (item) copyText(item.whatsapp_text);
      });
    });
  }

  // ---- Modals ----
  async function openTransactionModal(initialType = 'income', existingTx = null, preset = {}) {
    if (cachedEvents.length === 0) {
      const evRes = await api.listEvents();
      cachedEvents = evRes.items || [];
    }

    const isEdit = Boolean(existingTx);
    let currentType = existingTx ? existingTx.type : initialType;

    function renderFormInsideModal(body) {
      const categories = currentType === 'income' ? window.INCOME_CATEGORIES : window.EXPENSE_CATEGORIES;
      const selectedCat = (existingTx && existingTx.type === currentType ? existingTx.category : null)
        || (preset.category && categories.some(c => c.id === preset.category) ? preset.category : categories[0].id);
      const selectedEv = existingTx?.event_id || preset.event_id || '';

      body.innerHTML = `
        <form id="tx-form" style="display:flex;flex-direction:column;gap:12px">
          ${!isEdit ? `
            <div class="segmented" role="group" aria-label="Tipo de lançamento">
              <button type="button" data-switch-type="income" class="${currentType === 'income' ? 'active-type' : ''}">+ Receita (Entrada)</button>
              <button type="button" data-switch-type="expense" class="${currentType === 'expense' ? 'active-type' : ''}">- Despesa (Saída)</button>
            </div>
          ` : ''}

          <div class="form-row">
            <div class="form-group">
              <label>Categoria</label>
              <select class="form-control" name="category" required>
                ${categories.map(c => `<option value="${c.id}" ${c.id === selectedCat ? 'selected' : ''}>${c.number}) ${escapeHtml(c.label)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Valor (R$)</label>
              <input type="text" class="form-control num" name="amount" required placeholder="0,00" value="${existingTx ? formatBRL(existingTx.amount, false) : ''}" />
            </div>
          </div>

          <div class="form-group">
            <label>Descrição</label>
            <input type="text" class="form-control" name="description" required placeholder="${currentType === 'income' ? 'Ex.: Palmeiras x Mamelodi, Bermuda...' : 'Ex.: 15cx amstel, 2 fardos Heineken...'}" value="${escapeHtml(existingTx?.description || '')}" />
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Quantidade (opcional)</label>
              <input type="number" step="0.5" min="0" class="form-control num" name="qty" placeholder="Ex.: 2.5" value="${existingTx?.qty ?? ''}" />
            </div>
            <div class="form-group">
              <label>Unidade (opcional)</label>
              <input type="text" class="form-control" name="unit" placeholder="cx, fardo, pct, un" value="${escapeHtml(existingTx?.unit || '')}" />
            </div>
          </div>

          <div class="form-group">
            <label>Vincular a um Jogo / Evento (opcional)</label>
            <select class="form-control" name="event_id">
              <option value="">Nenhum (geral da sede)</option>
              ${cachedEvents.map(ev => `<option value="${escapeHtml(ev.id)}" ${ev.id === selectedEv ? 'selected' : ''}>${escapeHtml(ev.name)}</option>`).join('')}
            </select>
          </div>

          <div class="form-actions">
            <button type="button" class="btn btn-outline" id="cancel-modal">Cancelar</button>
            <button type="submit" class="btn">
              ${ICONS.check}
              ${isEdit ? 'Salvar Alterações' : (currentType === 'income' ? 'Salvar Receita' : 'Salvar Despesa')}
            </button>
          </div>
        </form>
      `;

      body.querySelectorAll('[data-switch-type]').forEach(btn => {
        btn.addEventListener('click', () => {
          currentType = btn.dataset.switchType;
          document.getElementById('modal-title').textContent = currentType === 'income' ? 'Nova Receita' : 'Nova Despesa';
          renderFormInsideModal(body);
        });
      });

      body.querySelector('#cancel-modal').addEventListener('click', closeModal);
      body.querySelector('#tx-form').addEventListener('submit', async e => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const amount = parseAmount(fd.get('amount'));
        if (amount <= 0) {
          showToast('Informe um valor maior que zero.');
          return;
        }
        const payload = {
          type: currentType,
          category: String(fd.get('category')),
          description: String(fd.get('description')).trim(),
          amount,
          qty: fd.get('qty') ? parseFloat(fd.get('qty')) : null,
          unit: String(fd.get('unit') || '').trim() || null,
          event_id: String(fd.get('event_id') || '') || null
        };

        if (isEdit) await api.updateTransaction(existingTx.id, payload);
        else await api.createTransaction(payload);

        closeModal();
        showToast(isEdit ? 'Lançamento atualizado!' : 'Lançamento salvo!');
        render();
      });
    }

    openModal(
      isEdit ? 'Editar Lançamento' : (currentType === 'income' ? 'Nova Receita' : 'Nova Despesa'),
      '',
      renderFormInsideModal
    );
  }

  function openEventModal() {
    const html = `
      <form id="ev-form" style="display:flex;flex-direction:column;gap:12px">
        <div class="form-group">
          <label>Nome do Jogo ou Evento</label>
          <input type="text" class="form-control" name="name" required placeholder="Ex.: Palmeiras x Flamengo" />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Tipo</label>
            <select class="form-control" name="type">
              <option value="Jogo">Jogo</option>
              <option value="Confraternização">Confraternização</option>
              <option value="Churrasco">Churrasco</option>
              <option value="Outro">Outro</option>
            </select>
          </div>
          <div class="form-group">
            <label>Data</label>
            <input type="date" class="form-control" name="date" value="${new Date().toISOString().slice(0, 10)}" />
          </div>
        </div>
        <div class="form-group">
          <label>Observações (opcional)</label>
          <input type="text" class="form-control" name="notes" placeholder="Ex.: Jogo decisivo, casa cheia" />
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-outline" id="cancel-modal">Cancelar</button>
          <button type="submit" class="btn">${ICONS.check} Criar Evento</button>
        </div>
      </form>
    `;

    openModal('Novo Jogo / Evento', html, body => {
      body.querySelector('#cancel-modal').addEventListener('click', closeModal);
      body.querySelector('#ev-form').addEventListener('submit', async e => {
        e.preventDefault();
        const fd = new FormData(e.target);
        await api.createEvent({
          name: String(fd.get('name')).trim(),
          type: String(fd.get('type')),
          date: String(fd.get('date')),
          notes: String(fd.get('notes') || '').trim()
        });
        closeModal();
        showToast('Evento criado!');
        render();
      });
    });
  }

  function openMemberModal() {
    const html = `
      <form id="member-form" style="display:flex;flex-direction:column;gap:12px">
        <div class="form-group">
          <label>Nome do Sócio</label>
          <input type="text" class="form-control" name="name" required placeholder="Ex.: João da Sede" />
        </div>
        <div class="form-group">
          <label>Valor padrão da mensalidade (R$)</label>
          <input type="text" class="form-control num" name="default_amount" required value="20,00" />
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-outline" id="cancel-modal">Cancelar</button>
          <button type="submit" class="btn">${ICONS.check} Cadastrar Sócio</button>
        </div>
      </form>
    `;

    openModal('Novo Mensalista', html, body => {
      body.querySelector('#cancel-modal').addEventListener('click', closeModal);
      body.querySelector('#member-form').addEventListener('submit', async e => {
        e.preventDefault();
        const fd = new FormData(e.target);
        await api.createMember({
          name: String(fd.get('name')).trim(),
          default_amount: parseAmount(fd.get('default_amount')) || 20
        });
        closeModal();
        showToast('Sócio cadastrado!');
        render();
      });
    });
  }

  async function openSettingsModal() {
    const catalog = await api.getCatalog();
    const isMock = api.getMode() === 'mock';

    const merchRows = (catalog.merch || []).map(p => `
      <div class="list-item">
        <div class="item-main">
          <div class="item-title">${escapeHtml(p.name)}</div>
          <div class="item-meta num">Preço: ${formatBRL(p.price)} • Estoque: ${p.stock} un.</div>
        </div>
        <button class="btn btn-sm" data-sell-merch="${escapeHtml(p.id)}">${ICONS.plus} Vender 1</button>
      </div>
    `).join('');

    const fixedRows = (catalog.fixed_expenses || []).map(f => `
      <div class="list-item">
        <div class="item-main">
          <div class="item-title">${escapeHtml(f.name)}</div>
          <div class="item-meta num">Valor padrão: ${formatBRL(f.default_amount)}</div>
        </div>
        <button class="btn btn-sm" data-launch-fixed="${escapeHtml(f.id)}">${ICONS.check} Lançar mês</button>
      </div>
    `).join('');

    const html = `
      <div>
        <h3 class="section-title" style="margin-bottom:8px">Lojinha / Material (Venda rápida)</h3>
        <div class="list-stack">${merchRows}</div>
      </div>

      <div>
        <h3 class="section-title" style="margin-bottom:8px">Despesas Fixas Mensais</h3>
        <div class="list-stack">${fixedRows}</div>
      </div>

      ${isMock ? `
        <div style="border-top:1px solid var(--border);padding-top:14px;display:flex;justify-content:space-between;align-items:center;gap:10px">
          <span class="text-muted" style="font-size:12px">Modo Mock ativo (sem servidor Python).</span>
          <button class="btn btn-outline btn-sm" id="btn-reset-demo">${ICONS.undo} Restaurar exemplo</button>
        </div>
      ` : ''}
    `;

    openModal('Lojinha & Despesas Fixas', html, body => {
      body.querySelectorAll('[data-sell-merch]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const prod = await api.sellMerch(btn.dataset.sellMerch);
          showToast(`Venda de ${prod.name} registrada!`);
          closeModal();
          render();
        });
      });

      body.querySelectorAll('[data-launch-fixed]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const fix = await api.launchFixedExpense(btn.dataset.launchFixed);
          showToast(`${fix.name} lançada nas despesas!`);
          closeModal();
          render();
        });
      });

      const resetBtn = body.querySelector('#btn-reset-demo');
      if (resetBtn) {
        resetBtn.addEventListener('click', async () => {
          await api.resetMockDemo();
          showToast('Dados de exemplo restaurados!');
          closeModal();
          render();
        });
      }
    });
  }

  // ---- Bootstrap ----
  async function bootstrap() {
    document.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        render();
      });
    });

    document.getElementById('btn-open-settings-desktop').addEventListener('click', openSettingsModal);
    document.getElementById('btn-open-settings-mobile').addEventListener('click', openSettingsModal);
    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('modal-backdrop').addEventListener('click', e => {
      if (e.target.id === 'modal-backdrop') closeModal();
    });

    await api.init();
    updateApiStatusBadge();
    await render();
  }

  bootstrap();
})();
