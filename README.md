# Illimité

**Illimité** is a modern, full-stack e-commerce platform curated for contemporary home styling, objects, and furnishings. Built with **Angular 20**, **Express 5**, and **Firebase**, it delivers an end-to-end shopping experience from catalog discovery and cart synchronization to secure checkout, order tracking, and admin management.

## Live Deployment

- **Frontend (Firebase Hosting):** https://illimite-ec139.web.app
- **Backend API (Render):** https://illimite.onrender.com/api/health

> **Note:** The backend is hosted on Render's free tier, so the first request after 15 minutes of inactivity may take ~30–50 seconds to cold-start.

---

## Key Features

- **Product Catalog & Discovery:** Browse curated categories, search and filter products, and view rich product detail pages with image galleries and customer comments.
- **Cart & Wishlist:** Persistent shopping cart and wishlist support, with backend cart synchronization for authenticated users.
- **Authentication & Role-Based Access:** Firebase Authentication with route guards (`authGuard` and `adminGuard`) protecting user and admin workflows.
- **Checkout & Order Tracking:** End-to-end checkout flow with order confirmation, order history, and detailed order status tracking (`paid`, `shipped`, `delivered`).
- **Admin Dashboard:** Protected admin interface for managing products, image uploads (Cloud Storage), and order fulfillment statuses.

---

## Tech Stack

### Frontend (`illimite-client`)
- **Framework:** Angular 20 (Signals, `computed()`, RxJS)
- **UI & Styling:** Angular Material 20, Angular CDK, custom responsive CSS
- **Firebase Integration:** `@angular/fire` & `firebase` Client SDK (Auth, Firestore)

### Backend (`illimite-server`)
- **Runtime & Framework:** Node.js, Express 5
- **Firebase Integration:** `firebase-admin` (Auth token verification, Firestore, Cloud Storage)
- **Utilities & Middleware:** `multer` (file uploads), `cors`, `dotenv`, `uuid`

### Database & Hosting
- **Database:** Google Cloud Firestore
- **Asset Storage:** Google Cloud Storage
- **Hosting:** Firebase Hosting (frontend) & Render Web Service (backend)

---

## Project Structure

```text
illimite/
├── illimite-client/             # Angular 20 frontend application
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/      # Page & UI components (Login, Cart, Checkout, Admin, etc.)
│   │   │   ├── core/            # Route guards, interceptors, models, and core services
│   │   │   ├── services/        # Product and comment API services
│   │   │   ├── app.routes.ts    # Application route definitions
│   │   │   ├── app.ts           # Root component
│   │   │   └── app.html         # Root shell template
│   │   └── environments/        # Dev & production environment configs
│   └── package.json
├── illimite-server/             # Express 5 + Firebase Admin backend
│   ├── config/                  # Firebase Admin SDK initialization
│   ├── middleware/              # Firebase ID token verification middleware
│   ├── routes/                  # Modular API routers (upload, cart)
│   ├── services/                # Business logic services (cart)
│   ├── utils/                   # Helper utilities (order ID generator)
│   ├── server.js                # Express app entry point & core API endpoints
│   ├── seed.js                  # Firestore database seeder
│   └── package.json
├── docs/                        # Technical docs & Postman collections
├── firebase.json                # Firebase Hosting, Firestore, and Storage config
├── firestore.rules              # Cloud Firestore security rules
└── storage.rules                # Cloud Storage security rules
```

---

## Data Models (Firestore)

| Collection | Document Key | Description |
| --- | --- | --- |
| `categories` | `{id}` | Product categories (`id`, `name`, `slug`, `imageUrl`). |
| `products` | `{slug}` | Product catalog items (`name`, `description`, `price`, `originalPrice`, `discountPercent`, `stock`, `categoryId`, `imageUrl`, `imageUrls`). |
| `carts` | `{uid}` | User shopping carts synced by Firebase Auth UID (`items`, `updatedAt`). |
| `orders` | `{id}` | Customer orders (`userId`, `items`, `total`, `status`, timestamps). |

---

## Frontend Routes

- **Public:** `/`, `/login`, `/register`, `/products/:slug`, `/cart`, `/wishlist`
- **Authenticated (`authGuard`):** `/profile`, `/checkout`, `/orders`, `/orders/:id`, `/orders/:id/confirmation`
- **Admin (`authGuard` + `adminGuard`):** `/admin`

---

## Local Development Setup

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- A **Firebase project** with Firestore, Authentication, and Storage enabled
- A **Firebase Admin service account JSON** key

### 1. Clone the repository
```bash
git clone https://github.com/Anandhumv/illimite.git
cd illimite
```

### 2. Configure & start the backend (`illimite-server`)
```bash
cd illimite-server
npm install
```

Create a `.env` file inside `illimite-server/`:
```env
PORT=5000
SERVICE_ACCOUNT_PATH=./config/your-firebase-adminsdk-key.json
```
*(Alternatively, you can provide `FIREBASE_SERVICE_ACCOUNT_JSON` as an environment variable containing the JSON string.)*

Start the backend server:
```bash
npm start
```
The API will be available at `http://localhost:5000` (health check: `GET /api/health`).

### 3. Configure & start the frontend (`illimite-client`)
Open a new terminal from the project root:
```bash
cd illimite-client
npm install
npm start
```
The app will be available at `http://localhost:4200`. Development builds use `src/environments/environment.development.ts` (`http://localhost:5000/api`).

---

## Deployment

### Backend (Render)
1. Create a **Web Service** on Render connected to this repository with **Root Directory** set to `illimite-server`.
2. Set **Build Command** to `npm install` and **Start Command** to `npm start`.
3. Add the `FIREBASE_SERVICE_ACCOUNT_JSON` environment variable with your Firebase Admin service account JSON.

### Frontend (Firebase Hosting)
1. Ensure `apiBaseUrl` in `illimite-client/src/environments/environment.ts` points to your live backend API URL.
2. Build and deploy:
   ```bash
   cd illimite-client
   npm run build
   cd ..
   npx firebase-tools login
   npx firebase-tools deploy --only hosting
   ```
