# FinCore Frontend

React 19 + Vite + Tailwind v4 frontend for the FinCore microservices backend.
Everything goes through the **API Gateway** (default `http://localhost:8080`).

## Run
```bash
npm install
cp .env.example .env     # set VITE_API_BASE_URL if your gateway is not on :8080
npm run dev              # http://localhost:5173  (matches the gateway's CORS origin)
```

## Backend ↔ frontend map
| Screen | Gateway call | Service |
|---|---|---|
| Register / Login | `POST /auth/register`, `POST /auth/login` | auth-service |
| Profile (create / edit) | `POST` / `GET` / `PUT /customers/me` | customer-service |
| Admin → Customers | `GET /customers?page&size&sort` | customer-service (ADMIN) |
| Transactions | `GET/POST /expenses`, `GET/PUT/DELETE /expenses/{id}` | expense-service |
| Budget progress | `GET /expenses/summary?category&startDate&endDate` | expense-service |
| Budgets | `GET/POST /budgets`, `GET/PATCH/DELETE /budgets/{id}` | budget-service |

All responses use the envelope `{ status, message, data }`; list endpoints return a Spring `Page`.
