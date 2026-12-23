# API reference

Base URL (dev): `http://localhost:5013` (or `/api` through the Vite proxy). Interactive docs: `/swagger`.
All endpoints except `POST /api/auth/login` and `GET /api/health` require the auth cookie.
Errors are JSON `ProblemDetails`: `{ "title", "status", "detail" }`; validation errors (400) add `"errors": { "Field": ["message"] }`.

| Method | Path | Description | Success | Errors |
|---|---|---|---|---|
| GET | `/api/health` | API + DB check (anonymous) | 200 | |
| POST | `/api/auth/login` | Sign in, sets cookie | 200 | 400, 401 |
| POST | `/api/auth/logout` | Sign out | 204 | 401 |
| GET | `/api/auth/me` | Current user | 200 | 401 |
| GET | `/api/dashboard/summary` | Summary counts | 200 | 401 |
| GET | `/api/customers?search=` | List/search (name, email, code) | 200 | 401 |
| GET | `/api/customers/{id}` | Details | 200 | 401, 404 |
| POST | `/api/customers` | Create | 201 | 400, 401, 409 |
| PUT | `/api/customers/{id}` | Replace/update | 200 | 400, 401, 404, 409 |
| DELETE | `/api/customers/{id}` | Delete | 204 | 401, 404, 409 (has orders) |
| GET | `/api/service-orders?search=&status=&customerId=` | List/filter | 200 | 400, 401 |
| GET | `/api/service-orders/{id}` | Details | 200 | 401, 404 |
| POST | `/api/service-orders` | Create (status starts `Pending`) | 201 | 400, 401 |
| PATCH | `/api/service-orders/{id}/status` | Change status | 200 | 400, 401, 404, 409 |

## Examples

**Login**
```http
POST /api/auth/login
{ "userName": "admin", "password": "<password>" }

200 { "userName": "admin", "displayName": "Demo Admin" }
401 { "title": "Invalid credentials", "status": 401, "detail": "Invalid username or password." }
```

**Dashboard**
```http
GET /api/dashboard/summary
200 { "totalCustomers": 4, "totalServiceOrders": 5, "openOrders": 4, "completedOrders": 1 }
```

**Create customer** (`customerCode`, `id`, `createdAt` are server-generated)
```http
POST /api/customers
{ "name": "Umbrella Services", "email": "hello@umbrella.example", "phone": "+1 555 0110", "address": null, "isActive": true }

201 { "id": 4, "customerCode": "CUST-0004", "name": "Umbrella Services", "email": "hello@umbrella.example",
      "phone": "+1 555 0110", "address": null, "isActive": true, "createdAt": "2026-12-21T12:11:32Z" }
400 { "title": "One or more validation errors occurred.", "status": 400, "errors": { "Email": ["The Email field is not a valid e-mail address."] } }
409 { "title": "Conflict", "status": 409, "detail": "A customer with this email already exists." }
```
Field rules: `name` required ≤200; `email` required, valid, ≤254, unique; `phone` ≤30 (digits, space, `+ ( ) - .`); `address` ≤500.

**Create service order**
```http
POST /api/service-orders
{ "customerId": 4, "title": "Inspect generator", "description": "Annual check" }

201 { "id": 5, "orderNumber": "SO-00005", "customerId": 4, "customerName": "Umbrella Services", "customerCode": "CUST-0004",
      "title": "Inspect generator", "description": "Annual check", "status": "Pending",
      "createdAt": "…Z", "updatedAt": "…Z" }
```

**Change status**
```http
PATCH /api/service-orders/5/status
{ "status": "InProgress" }          // Pending | InProgress | Completed

200 { …order with "status": "InProgress" }
409 { "title": "Conflict", "status": 409, "detail": "Cannot change status from Pending to Completed." }
```
