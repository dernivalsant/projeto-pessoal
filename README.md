# Caixa da Sede — Prestação de Contas

Aplicação web para controle de caixa, mensalistas, eventos/jogos e geração automática da prestação de contas semanal para WhatsApp.

## Estrutura
- `frontend/`: Interface web responsiva (HTML, CSS e JS) preparada para consumir a API REST em Python.
- `API_CONTRACT.md`: Especificação dos endpoints REST para o back-end Python (FastAPI/Flask) e PostgreSQL.

## Como executar o front-end
Abra `frontend/index.html` no navegador ou sirva com Python:

```powershell
cd frontend
python -m http.server 5500
```
