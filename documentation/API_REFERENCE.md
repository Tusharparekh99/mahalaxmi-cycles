# MahaLaxmi Cycles — REST API Reference

All responses follow `ApiResponse<T>`:
```json
{
  "success": true,
  "message": "...",
  "data": { ... },
  "timestamp": "2026-12-24T13:00:00Z"
}
```

## Public Endpoints (No Auth Required)
- `GET /api/health` — Service health check.
- `GET /api/public/bootstrap` — Shop settings (public fields only), active categories, and arrived in-stock products (`stock > 0 && arrived && active`).
- `GET /api/public/products` — Public in-stock product list.
- `GET /api/public/categories` — Active categories and subcategories.
- `POST /api/public/enquiries` — Submit website Contact Us enquiry (validates 10-digit mobile + email; triggers Brevo notification to owner).

## Authentication Endpoints
- `POST /api/auth/login` — Admin login (`username`, `password`, `remember`) returning JWT Bearer token.
- `GET /api/auth/me` — Current authenticated Admin summary (`Bearer` token).
- `POST /api/auth/forgot-password` — Generate 6-digit password reset code and send via Brevo email.
- `POST /api/auth/reset-password` — Verify code and set new BCrypt-hashed password.
- `PUT /api/auth/admins/{id}/password` — Admin password update (authenticated).

## Protected Admin Endpoints (`Authorization: Bearer <token>`)
- `GET /api/admin/bootstrap` — Complete initial admin payload (settings, products, categories, customers, supplier orders, invoices, returns, repairs, payments, expenses, stock ledger, enquiries).
- **Products & Pricing:** `GET/POST /api/admin/products`, `PUT /api/admin/products/{id}`, `PATCH /api/admin/products/{id}/toggle`, `PUT /api/admin/products/{id}/pricing`, `POST /api/admin/uploads`
- **Categories:** `GET/POST /api/admin/categories`, `PUT /api/admin/categories/{id}`, `PATCH /api/admin/categories/{id}/reorder`, `PATCH /api/admin/categories/{id}/toggle`, `DELETE /api/admin/categories/{id}`, `POST /api/admin/categories/{id}/subcategories`, `DELETE /api/admin/categories/{catId}/subcategories/{subId}`
- **Inventory:** `POST /api/admin/inventory/adjust`, `GET /api/admin/inventory/ledger`
- **Supplier Orders (WhatsApp):** `GET/POST /api/admin/orders`, `PATCH /api/admin/orders/{id}/ordered`, `PATCH /api/admin/orders/{id}/receive`, `PATCH /api/admin/orders/{id}/cancel`
- **Sales, Invoices & Returns:** `GET/POST /api/admin/sales`, `PATCH /api/admin/invoices/{id}/cancel`, `DELETE /api/admin/invoices/{id}/items/{itemIndex}`, `GET/POST /api/admin/returns`
- **Repairs:** `GET/POST /api/admin/repairs`, `PUT /api/admin/repairs/{id}`, `POST /api/admin/repairs/{id}/spares`, `DELETE /api/admin/repairs/{id}/spares/{index}`
- **Customers, Payments, Expenses, Enquiries, Settings:** `GET/POST /api/admin/customers`, `PUT /api/admin/customers/{id}`, `PATCH /api/admin/customers/{id}/toggle`, `PATCH /api/admin/customers/{id}/notes`, `GET/POST /api/admin/payments`, `GET/POST /api/admin/expenses`, `DELETE /api/admin/expenses/{id}`, `POST /api/admin/expense-categories`, `GET /api/admin/enquiries`, `PATCH /api/admin/enquiries/{id}/resolve`, `DELETE /api/admin/enquiries/{id}`, `PUT /api/admin/settings`
