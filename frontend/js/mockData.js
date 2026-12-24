// Schemas em snake_case compatíveis com FastAPI / Pydantic (Python)
window.INCOME_CATEGORIES = [
  { id: 'mensalidades', label: 'Mensalidades', number: 1 },
  { id: 'bar', label: 'Bar', number: 2 },
  { id: 'material', label: 'Material', number: 3 },
  { id: 'diversos_receita', label: 'Diversos', number: 4 }
];

window.EXPENSE_CATEGORIES = [
  { id: 'bebidas', label: 'Bebidas', number: 1 },
  { id: 'cozinha_limpeza', label: 'Cozinha e limpeza', number: 2 },
  { id: 'diversos_despesa', label: 'Diversos', number: 3 },
  { id: 'internet_sede', label: 'Internet da sede', number: 4 }
];

window.MOCK_SEED = {
  sede_name: 'Sede',
  previous_closing_date: '10.12.2026',
  current_closing_date: '17.12.2026',
  previous_cash: 53824.50,
  current_month_label: 'Dezembro/2026',

  events: [
    {
      id: 'ev-1',
      name: 'Palmeiras x Mamelodi (RSA)',
      date: '2026-12-15',
      type: 'Jogo',
      notes: 'Movimento forte no bar durante o jogo.'
    }
  ],

  members: [
    { id: 'm-1', name: 'Nara', default_amount: 20.00, paid: true, tx_id: 'tx-m-1' },
    { id: 'm-2', name: 'Gilvana', default_amount: 20.00, paid: true, tx_id: 'tx-m-2' },
    { id: 'm-3', name: 'Thiago Aragão', default_amount: 25.00, paid: true, tx_id: 'tx-m-3' },
    { id: 'm-4', name: 'Robson Lopes', default_amount: 20.00, paid: true, tx_id: 'tx-m-4' },
    { id: 'm-5', name: 'Kakau', default_amount: 20.00, paid: true, tx_id: 'tx-m-5' },
    { id: 'm-6', name: 'Beto', default_amount: 15.00, paid: true, tx_id: 'tx-m-6' },
    { id: 'm-7', name: 'Felipe da Barra', default_amount: 20.00, paid: true, tx_id: 'tx-m-7' },
    { id: 'm-8', name: 'Paulo Henrique', default_amount: 20.00, paid: true, tx_id: 'tx-m-8' },
    { id: 'm-9', name: 'Quinho', default_amount: 20.00, paid: false, tx_id: null },
    { id: 'm-10', name: 'Carlinhos', default_amount: 20.00, paid: false, tx_id: null },
    { id: 'm-11', name: 'Diego Silva', default_amount: 20.00, paid: false, tx_id: null }
  ],

  transactions: [
    // I) Receitas - 1) Mensalidades
    { id: 'tx-m-1', type: 'income', category: 'mensalidades', description: 'Nara', amount: 20.00, date: '2026-12-12', member_id: 'm-1' },
    { id: 'tx-m-2', type: 'income', category: 'mensalidades', description: 'Gilvana', amount: 20.00, date: '2026-12-12', member_id: 'm-2' },
    { id: 'tx-m-3', type: 'income', category: 'mensalidades', description: 'Thiago Aragão', amount: 25.00, date: '2026-12-13', member_id: 'm-3' },
    { id: 'tx-m-4', type: 'income', category: 'mensalidades', description: 'Robson Lopes', amount: 20.00, date: '2026-12-14', member_id: 'm-4' },
    { id: 'tx-m-5', type: 'income', category: 'mensalidades', description: 'Kakau', amount: 20.00, date: '2026-12-14', member_id: 'm-5' },
    { id: 'tx-m-6', type: 'income', category: 'mensalidades', description: 'Beto', amount: 15.00, date: '2026-12-15', member_id: 'm-6' },
    { id: 'tx-m-7', type: 'income', category: 'mensalidades', description: 'Felipe da Barra', amount: 20.00, date: '2026-12-15', member_id: 'm-7' },
    { id: 'tx-m-8', type: 'income', category: 'mensalidades', description: 'Paulo Henrique', amount: 20.00, date: '2026-12-16', member_id: 'm-8' },

    // I) Receitas - 2) Bar
    { id: 'tx-b-1', type: 'income', category: 'bar', description: 'Palmeiras x Mamelodi (RSA)', amount: 2891.50, date: '2026-12-15', event_id: 'ev-1' },

    // I) Receitas - 3) Material
    { id: 'tx-mat-1', type: 'income', category: 'material', description: 'Bermuda', amount: 120.00, date: '2026-12-15', event_id: 'ev-1' },
    { id: 'tx-mat-2', type: 'income', category: 'material', description: 'Boné', amount: 90.00, date: '2026-12-15', event_id: 'ev-1' },

    // I) Receitas - 4) Diversos
    { id: 'tx-div-1', type: 'income', category: 'diversos_receita', description: 'Ajuda Churrasco Quinho', amount: 100.00, date: '2026-12-16' },

    // II) Despesas - 1) Bebidas
    { id: 'tx-beb-1', type: 'expense', category: 'bebidas', description: '15cx amstel', amount: 562.50, date: '2026-12-14', qty: 15, unit: 'cx', event_id: 'ev-1' },
    { id: 'tx-beb-2', type: 'expense', category: 'bebidas', description: '2 fardos Heineken', amount: 280.00, date: '2026-12-14', qty: 2, unit: 'fardo', event_id: 'ev-1' },
    { id: 'tx-beb-3', type: 'expense', category: 'bebidas', description: '4cx Itaipava', amount: 114.00, date: '2026-12-14', qty: 4, unit: 'cx', event_id: 'ev-1' },
    { id: 'tx-beb-4', type: 'expense', category: 'bebidas', description: '2cx e meia coca cola', amount: 105.00, date: '2026-12-14', qty: 2.5, unit: 'cx', event_id: 'ev-1' },
    { id: 'tx-beb-5', type: 'expense', category: 'bebidas', description: '1cx e meia guaraná', amount: 54.00, date: '2026-12-14', qty: 1.5, unit: 'cx', event_id: 'ev-1' },
    { id: 'tx-beb-6', type: 'expense', category: 'bebidas', description: '5cx água mineral', amount: 49.00, date: '2026-12-14', qty: 5, unit: 'cx', event_id: 'ev-1' },

    // II) Despesas - 2) Cozinha e limpeza
    { id: 'tx-coz-1', type: 'expense', category: 'cozinha_limpeza', description: '1 pct Batata', amount: 27.00, date: '2026-12-15', qty: 1, unit: 'pct', event_id: 'ev-1' },
    { id: 'tx-coz-2', type: 'expense', category: 'cozinha_limpeza', description: '1cx Ketchup', amount: 11.00, date: '2026-12-15', qty: 1, unit: 'cx', event_id: 'ev-1' },
    { id: 'tx-coz-3', type: 'expense', category: 'cozinha_limpeza', description: 'Óleo de soja', amount: 9.00, date: '2026-12-15', event_id: 'ev-1' },
    { id: 'tx-coz-4', type: 'expense', category: 'cozinha_limpeza', description: 'Papel Toalha', amount: 11.00, date: '2026-12-15' },
    { id: 'tx-coz-5', type: 'expense', category: 'cozinha_limpeza', description: 'Caldinho', amount: 30.00, date: '2026-12-15', event_id: 'ev-1' },
    { id: 'tx-coz-6', type: 'expense', category: 'cozinha_limpeza', description: 'Sabão em pó', amount: 3.50, date: '2026-12-16' },

    // II) Despesas - 3) Diversos
    { id: 'tx-dd-1', type: 'expense', category: 'diversos_despesa', description: 'Ajuda Irmãos Presos Dezembro', amount: 50.00, date: '2026-12-13' },
    { id: 'tx-dd-2', type: 'expense', category: 'diversos_despesa', description: '2cx pistolão', amount: 70.00, date: '2026-12-15', qty: 2, unit: 'cx', event_id: 'ev-1' },
    { id: 'tx-dd-3', type: 'expense', category: 'diversos_despesa', description: 'Metade da banda Confraternização', amount: 600.00, date: '2026-12-16' },
    { id: 'tx-dd-4', type: 'expense', category: 'diversos_despesa', description: '2cx amstel lavagem', amount: 90.00, date: '2026-12-16', qty: 2, unit: 'cx' },
    { id: 'tx-dd-5', type: 'expense', category: 'diversos_despesa', description: '1 água mineral 1,5l', amount: 3.00, date: '2026-12-16', qty: 1, unit: 'un' },

    // II) Despesas - 4) Internet da sede
    { id: 'tx-int-1', type: 'expense', category: 'internet_sede', description: 'Dezembro', amount: 89.00, date: '2026-12-12' }
  ],

  merch_catalog: [
    { id: 'prod-1', name: 'Bermuda', price: 120.00, stock: 8 },
    { id: 'prod-2', name: 'Boné', price: 90.00, stock: 12 },
    { id: 'prod-3', name: 'Camisa da Sede', price: 110.00, stock: 15 }
  ],

  fixed_expenses: [
    { id: 'fix-1', name: 'Internet da sede', category: 'internet_sede', default_amount: 89.00 }
  ],

  closed_weeks: []
};
