# 🏪 Inventory Management API — v2.0

Production-grade REST API with **JWT authentication**, **role-based access control**, **inventory audit logs**, **bulk upload**, **soft delete**, **dashboard stats**, **Swagger docs**, and **Docker support**.

---

## 🏗️ Architecture

```
HTTP → Routes → Validators → Controllers → Services → Repositories → MongoDB
                                              ↓
                                        InventoryLog (audit trail)
```

**Clean Architecture layers:**
- **Routes** — URL mapping + middleware chain
- **Validators** — express-validator input rules
- **Controllers** — thin HTTP handlers (extract → call service → respond)
- **Services** — business logic, mass-assignment guards, audit logging
- **Repositories** — all Mongoose queries, aggregations

---

## 📁 Project Structure

```
├── config/          db.js · index.js (fail-fast env config)
├── constants/       index.js (roles, HTTP codes, limits)
├── controllers/     auth · product · stats · log
├── middleware/      auth.js · errorHandler.js · rateLimiter.js · validate.js
├── models/          User · Product · InventoryLog
├── repositories/    user · product · log (all DB calls)
├── routes/          auth · product · stats · log
├── services/        auth · product · stats
├── utils/           ApiError · asyncHandler · response · jwt
├── validations/     authValidation · productValidation
├── public/          frontend dashboard (index.html)
├── app.js           Express setup (Helmet, CORS, Morgan, Swagger)
├── server.js        Entry point (DB + HTTP + graceful shutdown)
├── swagger.js       OpenAPI 3.0 spec
├── Dockerfile       Multi-stage, non-root user
└── docker-compose.yml  API + MongoDB
```

---

## ⚙️ Setup

### Prerequisites
- Node.js >= 18  
- MongoDB running locally (or use Docker Compose)

### Local setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment (already done)
# Edit .env if needed — MONGO_URI, JWT_SECRET, PORT

# 3. Start development server (nodemon)
npm run dev

# 4. Production start
npm start
```

### Docker setup

```bash
# Start MongoDB + API together
docker-compose up -d

# View logs
docker-compose logs -f api
```

---

## 🔐 Authentication & Roles

All `/api/products`, `/api/stats`, and `/api/logs` routes require a JWT Bearer token.

| Role    | Register | Create | Update | Delete | Stats/Logs |
|---------|----------|--------|--------|--------|------------|
| admin   | ✅       | ✅     | ✅     | ✅     | ✅         |
| manager | ✅       | ✅     | ✅     | ❌     | ✅         |
| staff   | ✅       | ❌     | ❌     | ❌     | ❌         |

**Quick start:**
```bash
# 1. Register
POST /api/auth/register  { name, email, password, role }

# 2. Login → get token
POST /api/auth/login     { email, password }

# 3. Use token in all requests
Authorization: Bearer <token>
```

---

## 📦 Product Schema

| Field          | Type    | Required | Notes                           |
|----------------|---------|----------|---------------------------------|
| `productName`  | String  | ✅       | max 200 chars                   |
| `sku`          | String  | ✅       | Unique, uppercase, alphanumeric |
| `quantity`     | Number  | ✅       | >= 0                            |
| `price`        | Number  | ✅       | > 0                             |
| `supplier`     | String  | ❌       |                                 |
| `category`     | String  | ❌       | default: Uncategorized          |
| `reorderLevel` | Number  | ❌       | default: 5 (low-stock threshold)|
| `instock`      | Boolean | auto     | Set from quantity via hook      |
| `isDeleted`    | Boolean | auto     | Soft delete flag                |
| `deletedAt`    | Date    | auto     |                                 |
| `createdAt`    | Date    | auto     |                                 |
| `updatedAt`    | Date    | auto     |                                 |

---

## 🛣️ API Endpoints

### Base URL: `http://localhost:5000/api`

#### Auth
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/auth/register` | Public | Register new user |
| POST | `/auth/login` | Public | Login, get JWT |
| GET  | `/auth/me` | Any authenticated | Get my profile |

#### Products
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/products` | Admin, Manager | Create product |
| GET  | `/products` | All authenticated | List (paginated, sortable, filterable) |
| GET  | `/products/low-stock` | All | Products where qty < reorderLevel |
| GET  | `/products/search?name=` | All | Name search |
| POST | `/products/bulk` | Admin, Manager | Bulk create from JSON array |
| GET  | `/products/:id` | All | Get one product |
| PUT  | `/products/:id` | Admin, Manager | Update (whitelist enforced) |
| DELETE | `/products/:id` | Admin only | Soft delete |

#### Stats & Logs
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | `/stats` | Admin, Manager | Dashboard stats + category breakdown |
| GET | `/logs` | Admin, Manager | All audit logs (paginated) |
| GET | `/logs/product/:id` | Admin, Manager | Logs for a specific product |

#### Docs
| Route | Description |
|-------|-------------|
| `GET /api/docs` | Swagger UI |

---

## 🔍 Query Parameters

### GET /api/products

| Param | Default | Description |
|-------|---------|-------------|
| `page` | 1 | Page number |
| `limit` | 10 | Items per page (max 100) |
| `sort` | createdAt | Field: `price`, `quantity`, `productName`, `createdAt`, `sku` |
| `order` | desc | `asc` or `desc` |
| `category` | — | Filter by category (partial match) |
| `instock` | — | `true` or `false` |

---

## 🔒 Security Features

| Feature | Implementation |
|---------|----------------|
| Helmet | HTTP security headers |
| CORS | Configurable per environment |
| Rate Limiting | 100 req/15min (API), 20 req/15min (auth) |
| Mongo Sanitize | Prevents `$where` / operator injection |
| Password Hashing | bcrypt with salt rounds = 12 |
| JWT | HS256, configurable expiry |
| Soft Delete | Data never physically removed |
| Input Validation | express-validator on all write routes |

---

## 🧪 Testing with Postman

1. **Import** `postman_collection.json` into Postman
2. Run **"Login → auto-saves token"** — token is captured automatically
3. Run **"Create Product"** — productId is captured automatically
4. All subsequent requests use `{{token}}` and `{{productId}}` variables

---

## 📚 Swagger API Docs

Interactive API documentation available at:  
**http://localhost:5000/api/docs**

Click **Authorize** → paste your JWT token → test any endpoint directly.
