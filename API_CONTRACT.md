# Contrato de API para Back-end em Python (FastAPI / Flask)

O front-end em `frontend/` já consome esta API via `fetch` (`frontend/js/api.js`) com payloads em `snake_case`.
Quando o servidor Python não está rodando, o cliente detecta falha em `GET /api/health` e ativa automaticamente o **Modo Mock local** com os mesmos schemas.

## Como plugar o Python depois
No **FastAPI**, basta servir a pasta `frontend/` como arquivos estáticos (ou habilitar CORS para `http://localhost:8000`) e expor os endpoints abaixo sob o prefixo `/api`:

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/health` | Health-check (`{"status": "ok"}`). Ativa o modo HTTP automaticamente no front-end. |
| `GET` | `/api/dashboard` | Retorna `period`, `totals`, `income_breakdown`, `expense_breakdown`, `pending_members_count` e `pending_members_total`. |
| `GET` | `/api/transactions` | Lista lançamentos da semana aberta. Query params: `type` (`income`\|`expense`), `category`, `q`. |
| `POST` | `/api/transactions` | Cria receita ou despesa (`type`, `category`, `description`, `amount`, `qty?`, `unit?`, `event_id?`). |
| `PUT` | `/api/transactions/{id}` | Atualiza lançamento existente. |
| `DELETE` | `/api/transactions/{id}` | Exclui lançamento (e desmarca mensalista vinculado se houver `member_id`). |
| `GET` | `/api/events` | Lista jogos/eventos já agregados com `transactions_count`, `total_income`, `total_expense` e `net_result`. |
| `POST` | `/api/events` | Cria jogo/evento (`name`, `type`, `date`, `notes?`). |
| `DELETE` | `/api/events/{id}` | Remove evento e desvincula lançamentos. |
| `GET` | `/api/members` | Lista mensalistas + `summary` (`total_count`, `paid_count`, `paid_total`, `pending_count`, `pending_total`). Query params: `status`, `q`. |
| `POST` | `/api/members` | Cadastra mensalista (`name`, `default_amount`). |
| `POST` | `/api/members/{id}/toggle-payment` | Alterna `paid` de forma atômica no banco, criando ou removendo o lançamento em `mensalidades`. |
| `DELETE` | `/api/members/{id}` | Remove mensalista. |
| `GET` | `/api/closings/current` | Retorna dados do fechamento aberto, `totals`, `whatsapp_text` formatado no servidor e `history`. |
| `PATCH` | `/api/closings/current` | Atualiza `current_closing_date` e/ou `previous_cash`. |
| `POST` | `/api/closings/close` | Encerra a semana, grava snapshot no histórico e atualiza `previous_cash` para o próximo ciclo. |
| `GET` | `/api/catalog` | Retorna `{ "merch": [...], "fixed_expenses": [...] }`. |
| `POST` | `/api/catalog/merch/{id}/sell` | Decrementa estoque do produto e cria receita em `material`. |
| `POST` | `/api/catalog/fixed-expenses/{id}/launch` | Lança a despesa fixa no mês atual. |
