# Illimité

![Angular](https://img.shields.io/badge/Angular-20-DD0031?style=flat-square&logo=angular&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.x-000000?style=flat-square&logo=express&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Firestore%20%7C%20Auth%20%7C%20Storage-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![Hosted on Firebase & Render](https://img.shields.io/badge/Live-Firebase%20%2B%20Render-4285F4?style=flat-square)

**Illimité** is a full-stack e-commerce platform curated for modern home styling, objects, and furnishings. Designed with a reactive **Angular 20** frontend and a **Node.js / Express 5** REST API backed by **Google Cloud Firestore**, **Firebase Authentication**, and **Cloud Storage**, it delivers a complete end-to-end shopping experience—from catalog discovery and real-time cart synchronization to transactional checkout, order tracking, and role-protected admin operations.

---

## Live Demo

- **Web Application (Firebase Hosting):** https://illimite-ec139.web.app
- **Backend API Health Check (Render):** https://illimite.onrender.com/api/health

> **Cold-Start Note:** The Express backend runs on Render's free tier, which spins down after 15 minutes of inactivity. The initial API request after an idle period may take ~30–50 seconds to wake the instance.

---

## Table of Contents

- [System Architecture](#system-architecture)
- [Core Features](#core-features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [REST API Reference](#rest-api-reference)
- [Firestore Data Schema](#firestore-data-schema)
- [Frontend Routes & Access Control](#frontend-routes--access-control)
- [Local Development Setup](#local-development-setup)
- [Production Deployment](#production-deployment)

---

## System Architecture

```mermaid
flowchart LR
    User["Browser / Angular 20 SPA\n(Firebase Hosting)"]
    Auth["Firebase Authentication\n(ID Tokens)"]
    API["Express 5 REST API\n(Render Web Service)"]
    Firestore["Cloud Firestore\n(Products, Carts, Orders, Users)"]
    Storage["Cloud Storage\n(Product Images)"]

    User -- "Sign In / Sign Up" --> Auth
    User -- "HTTPS + Bearer ID Token" --> API
    API -- "Verify Token (Firebase Admin)" --> Auth
    API -- "Transactional Reads/Writes" --> Firestore
    API -- "Multer Image Uploads" --> Storage
    User -- "Public Asset Delivery" --> Storage
```

1. **Client-Side State & Rendering:** Angular 20 manages reactive UI state using Signals, `computed()` values, and RxJS streams, paired with Angular Material 20 components and custom CSS.
2. **Stateless Token Security:** Authenticated requests attach a Firebase ID token (`Authorization: Bearer <token>`), verified server-side via `verifyFirebaseToken` middleware using the Firebase Admin SDK.
3. **Role-Based Admin Protection:** Admin endpoints enforce `requireAdmin`, checking the user's `role` field in Firestore (`users/{uid}`) before allowing catalog mutations, image uploads, or order status updates.
4. **Transactional Inventory Integrity:** Order creation (`POST /api/orders`) runs inside a Firestore transaction to validate product availability and atomically update stock and order records.

---

## Core Features

### Customer Experience
- **Curated Catalog & Filtering:** Browse products across home decor categories, filter/search items in real time, and inspect high-resolution product detail pages (`/products/:slug`) with multi-image galleries.
- **Wishlist & Persistent Cart:** Save favorite items to a wishlist and manage cart quantities (`/cart`) with server-side synchronization (`carts/{uid}`) for signed-in users.
- **Customer Feedback:** Submit comments and inquiries via `/api/comments`.
- **Checkout & Order Tracking:** Complete purchases through `/checkout`, receive an instant confirmation view (`/orders/:id/confirmation`), and track fulfillment states (`paid` → `shipped` → `delivered`) in `/orders` and `/orders/:id`.

### Admin & Operations
- **Admin Dashboard (`/admin`):** Protected by both `authGuard` and `adminGuard`.
- **Catalog Management:** Create, update, and delete products (`POST/PATCH/DELETE /api/products`) with slug-based document IDs to prevent duplicate entries.
- **Cloud Media Uploads:** Upload product images directly through Multer (`POST /api/upload/product-image`) into the Firebase Storage bucket.
- **Order & Comment Moderation:** View all customer orders (`/api/admin/orders`), update fulfillment statuses (`/api/orders/:id/status`), and review customer comments (`/api/admin/comments`).

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | Angular 20, Angular Material 20, Angular CDK, TypeScript 5.9, RxJS 7.8, `@angular/fire` 20 |
| **Backend** | Node.js, Express 5.2, Firebase Admin SDK 13.10, Multer 2.1, CORS, `dotenv`, `uuid` |
| **Database & Auth** | Google Cloud Firestore, Firebase Authentication, Firestore & Storage Security Rules |
| **Deployment** | Firebase Hosting (Frontend SPA + CDN), Render (Node.js Web Service) |

---

## Project Structure

```text
illimite/
├── illimite-client/                 # Angular 20 Frontend Application
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/          # Feature & page components (Login, Register, Cart, Checkout, Orders, Admin, Wishlist, Profile)
│   │   │   ├── core/                # Auth/Admin guards, HTTP interceptors, shared models, and core services
│   │   │   ├── services/            # API product & comment data services
│   │   │   ├── app.routes.ts        # Client-side routing configuration
│   │   │   ├── app.ts               # Root shell logic
│   │   │   └── app.html             # Root shell layout
│   │   └── environments/            # Local (development) & production environment configs
│   └── package.json
├── illimite-server/                 # Express 5 + Firebase Admin Backend
│   ├── config/
│   │   └── firebase.js              # Firebase Admin initialization (env JSON or key file)
│   ├── middleware/
│   │   └── auth.js                  # Firebase ID token verification middleware
│   ├── routes/
│   │   ├── cart.js                  # Authenticated cart CRUD endpoints
│   │   └── upload.js                # Multer + Firebase Storage image upload router
│   ├── services/                    # Backend cart business logic
│   ├── utils/                       # Order ID generator and helpers
│   ├── server.js                    # Express app entry point & core API endpoints
│   ├── seed.js                      # Firestore database seeding script
│   └── package.json
├── docs/                            # Technical documentation & Postman collections
├── firebase.json                    # Firebase Hosting, Firestore, and Storage rules config
├── firestore.rules                  # Cloud Firestore security rules
└── storage.rules                    # Cloud Storage security rules
```

---

## REST API Reference

Base URL: `https://illimite.onrender.com/api` (or `http://localhost:5000/api` locally)

### Health & Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Returns server health status. |
| `GET` | `/api/auth/session` | Auth | Verifies the caller's Firebase ID token and returns UID/email. |

### Catalog
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/categories` | Public | Lists all product categories. |
| `GET` | `/api/products` | Public | Lists all products. |
| `GET` | `/api/products/:id` | Public | Fetches a single product by ID/slug. |
| `POST` | `/api/products` | Admin | Creates a new product. |
| `PATCH` | `/api/products/:id` | Admin | Updates an existing product. |
| `DELETE` | `/api/products/:id` | Admin | Deletes a product. |

### Cart (`/api/cart`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/cart` | Auth | Retrieves the signed-in user's cart. |
| `PUT` | `/api/cart` | Auth | Replaces/syncs the entire cart. |
| `POST` | `/api/cart/items` | Auth | Adds an item to the cart. |
| `PATCH` | `/api/cart/items/:productId` | Auth | Updates an item's quantity. |
| `DELETE` | `/api/cart/items/:productId` | Auth | Removes a specific item from the cart. |
| `DELETE` | `/api/cart` | Auth | Clears the user's cart. |

### Orders, Comments & Media
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/orders` | Auth | Lists orders belonging to the signed-in user. |
| `GET` | `/api/orders/:id` | Auth | Fetches details for a specific order (owner or admin). |
| `POST` | `/api/orders` | Auth | Places a new order using a Firestore transaction. |
| `GET` | `/api/admin/orders` | Admin | Lists all customer orders sorted by creation date. |
| `PATCH` | `/api/orders/:id/status` | Admin | Updates order status (`paid`, `shipped`, `delivered`). |
| `POST` | `/api/comments` | Public | Submits a customer comment/message. |
| `GET` | `/api/admin/comments` | Admin | Lists all submitted comments. |
| `POST` | `/api/upload/product-image` | Admin | Uploads a product image (`image` field) to Cloud Storage. |

---

## Firestore Data Schema

- **`categories/{id}`:** `id`, `name`, `slug`, `imageUrl`
- **`products/{slug}`:** `id`, `slug`, `name`, `description`, `price` (INR), `originalPrice`, `discountPercent`, `stock`, `categoryId`, `categoryName`, `imageUrl`, `imageUrls`
- **`carts/{uid}`:** `uid`, `items` (`productId`, `qty`, `price`, etc.), `updatedAt`
- **`orders/{id}`:** `id`, `userId`, `items`, `total`, `status` (`paid` | `shipped` | `delivered`), `createdAt`, `updatedAt`
- **`users/{uid}`:** User profile & authorization role (`customer` | `admin`)
- **`comments/{id}`:** Customer comments and timestamps

---

## Frontend Routes & Access Control

| Route | Guard | Purpose |
| --- | --- | --- |
| `/`, `/products/:slug` | Public | Storefront catalog & product detail pages |
| `/login`, `/register` | Public | Firebase email/password authentication |
| `/cart`, `/wishlist` | Public | Shopping cart & saved wishlist |
| `/profile`, `/checkout` | `authGuard` | Account profile & checkout flow |
| `/orders`, `/orders/:id`, `/orders/:id/confirmation` | `authGuard` | Order history, tracking, and confirmation |
| `/admin` | `authGuard` + `adminGuard` | Admin dashboard for inventory & orders |

---

## Local Development Setup

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- A **Firebase project** with Firestore, Authentication, and Cloud Storage enabled
- A **Firebase Admin service account JSON** key

### 1. Clone the repository
```bash
git clone https://github.com/Anandhumv/illimite.git
cd illimite
```

### 2. Configure & run the backend (`illimite-server`)
```bash
cd illimite-server
npm install
```

Create a `.env` file in `illimite-server/`:
```env
PORT=5000
SERVICE_ACCOUNT_PATH=./config/your-firebase-adminsdk-key.json
```
*(Alternatively, set `FIREBASE_SERVICE_ACCOUNT_JSON` with the raw JSON string.)*

Start the backend server (and optionally seed sample data with `node seed.js`):
```bash
npm start
```
The API runs at `http://localhost:5000`.

### 3. Run the frontend (`illimite-client`)
Open a second terminal from the repository root:
```bash
cd illimite-client
npm install
npm start
```
Open `http://localhost:4200` in your browser. Local development builds use `src/environments/environment.development.ts` (`http://localhost:5000/api`).

---

## Production Deployment

### Backend (Render)
1. Create a **Web Service** on [Render](https://render.com) pointing to this repository with **Root Directory** set to `illimite-server`.
2. Configure **Build Command:** `npm install` and **Start Command:** `npm start`.
3. Add `FIREBASE_SERVICE_ACCOUNT_JSON` under **Environment Variables** with your Firebase Admin service account JSON.

### Frontend (Firebase Hosting)
1. Confirm `apiBaseUrl` in `illimite-client/src/environments/environment.ts` points to your live backend URL (`https://illimite.onrender.com/api`).
2. Build and deploy:
   ```bash
   cd illimite-client
   npm run build
   cd ..
   npx firebase-tools login
   npx firebase-tools deploy --only hosting
   ```
