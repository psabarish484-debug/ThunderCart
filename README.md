# ⚡ ThunderCart

A full-stack e-commerce web application: a React storefront backed by an Express REST API and PostgreSQL. It covers the whole shopping flow - product catalogue, cart, checkout, order tracking - plus an admin console for managing products and orders.

## Features

- **Product catalogue** with search, category filters, sorting and pagination
- **Cart** that persists in `localStorage`, with quantity controls and stock awareness
- **Checkout** with shipping address, payment method and server-side stock validation
- **Authentication** with JWT and role-based access control (Admin / Customer)
- **Order tracking** with a status timeline (pending → processing → shipped → delivered) and customer cancellation
- **Admin console** with dashboard stats, product CRUD and order fulfilment
- **Responsive, accessible UI** - no UI framework, just clean CSS

## Tech stack

| Layer    | Technology                          |
| -------- | ----------------------------------- |
| Frontend | React 18, Vite, React Router         |
| Backend  | Node.js, Express 4                  |
| Database | PostgreSQL (pg)                     |
| Auth     | JWT (jsonwebtoken) + bcryptjs        |
| Hosting  | Vercel + Neon Postgres              |

## Project structure

```
thundercart/
├─ api/                  # Vercel serverless entry for the Express API
├─ client/               # React storefront (Vite)
│  ├─ public/images/     # local product artwork (SVG)
│  └─ src/
│     ├─ api/            # fetch wrapper
│     ├─ components/     # shared UI
│     ├─ context/        # auth + cart state
│     ├─ pages/          # storefront + admin pages
│     └─ utils/
├─ server/               # Express API
│  └─ src/
│     ├─ config/         # MongoDB connection
│     ├─ controllers/    # auth, products, orders, admin
│     ├─ middleware/     # auth guard, error handling
│     ├─ models/         # User, Product, Order
│     ├─ routes/
│     ├─ seed.js         # demo data
│     └─ app.js          # Express app factory
├─ scripts/smoke.mjs     # end-to-end API smoke test
├─ docker-compose.yml    # local MongoDB
└─ vercel.json
```

## Getting started

**Prerequisites:** Node.js 18+ and either Docker or a PostgreSQL connection string.

```bash
npm install

# 1. Start PostgreSQL (data is stored in ./.data/postgres)
docker compose up -d

# 2. Create the tables
npm run db:init

# 3. Create the server environment file
#    Windows:
Copy-Item server/.env.example server/.env
#    macOS / Linux:
#    cp server/.env.example server/.env

# 4. Load demo data (products, orders, users)
npm run seed

# 5. Run API (http://localhost:5000) and storefront (http://localhost:5173)
npm run dev
```

### Demo accounts

| Role     | Email                    | Password    |
| -------- | ------------------------ | ----------- |
| Customer | jane@example.com         | password123 |

Admin access is created by the seed script only. Set `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in `server/.env` (never committed) to choose your own admin credentials before running `npm run seed`. Want different customer accounts too? Use `SEED_CUSTOMER_EMAIL` / `SEED_CUSTOMER_PASSWORD`. New sign-ups are always customers.

## Scripts

| Command            | What it does                                        |
| ------------------ | --------------------------------------------------- |
| `npm run dev`      | Runs API and storefront together in watch mode      |
| `npm run seed`     | Resets the database with demo data                  |
| `npm run build`    | Builds the React storefront into `client/dist`       |
| `npm start`        | Serves API + built storefront on port 5000           |
| `node scripts/smoke.mjs` | End-to-end check of the API (server must be running) |

## API overview

All endpoints are under `/api`.

| Method | Endpoint                    | Access  | Description                          |
| ------ | --------------------------- | ------- | ------------------------------------ |
| POST   | `/auth/register`            | Public  | Create a customer account            |
| POST   | `/auth/login`               | Public  | Log in, returns a JWT                |
| GET    | `/auth/me`                  | User    | Current profile                      |
| GET    | `/products`                 | Public  | List (search, category, sort, page)   |
| GET    | `/products/categories`      | Public  | Distinct categories                  |
| GET    | `/products/:id`             | Public  | Product detail                       |
| POST   | `/products`                 | Admin   | Create product                       |
| PUT    | `/products/:id`             | Admin   | Update product                       |
| DELETE | `/products/:id`             | Admin   | Delete product                       |
| POST   | `/orders`                   | User    | Place an order (checkout)             |
| GET    | `/orders/mine`              | User    | My orders                            |
| GET    | `/orders/:id`               | User/Owner or Admin | Order detail            |
| PATCH  | `/orders/:id/cancel`        | Owner   | Cancel a pending/processing order     |
| GET    | `/admin/stats`              | Admin   | Dashboard aggregates                 |
| GET    | `/admin/orders`             | Admin   | All orders (filter by status)         |
| PATCH  | `/admin/orders/:id/status`  | Admin   | Advance order status                 |
| GET    | `/admin/users`              | Admin   | List users                           |

## Deployment (Vercel + Neon Postgres)

`vercel.json` builds the React app and serves it statically, while `api/index.js` runs the Express API as a serverless function at `/api/*`. The hosted database is Neon Postgres, provisioned from the Vercel Marketplace (no separate account needed):

1. In your Vercel project, open **Storage / Marketplace** and add **Neon**. It injects `DATABASE_URL` into the project.
2. Set `JWT_SECRET` to a long random string in the project's environment variables.
3. Deploy with `vercel --prod` (or connect the GitHub repo and it deploys on every push).
4. Create the tables and load demo data against the hosted database:

```bash
vercel env pull .env.production.local --environment production
# PowerShell - load DATABASE_URL from the file, then:
npm run db:init
npm run seed
```

The live storefront is then available at your Vercel production URL.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
