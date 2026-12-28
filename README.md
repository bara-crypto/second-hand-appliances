# Universal Aircons — Second-Hand Appliance Spare Parts Website

A spare-parts showcase and enquiry platform for **washing machines, refrigerators, and air conditioners only**.
There are **no prices, no shopping cart, and no online checkout** — customers browse parts and contact the business directly to enquire about availability and compatibility.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | Angular 21 (standalone components, HttpClient, Router) |
| Backend | Node.js + Express.js |
| Database | MongoDB (local MongoDB Community Server or MongoDB Atlas) |
| Inspection | MongoDB Compass |
| Auth | bcryptjs password hashing + JWT + protected routes/APIs |
| Image upload | Multer (memory) + ImgBB API (image URL stored in MongoDB) |

---

## Project Structure

```text
SecondHandAppliances/
├── backend/
│   ├── config/             # database.js (local / atlas), constants.js
│   ├── controllers/        # auth, sparePart, review
│   ├── middleware/         # authMiddleware, uploadMiddleware, errorHandler
│   ├── models/             # Admin, SparePart, Review, PlaceholderImage
│   ├── routes/             # authRoutes, sparePartRoutes, reviewRoutes
│   ├── utils/              # validation, serialize, imgbb
│   ├── tests/              # Jest unit tests
│   ├── uploads/            # legacy uploaded spare-part images (gitignored)
│   ├── .env.example
│   ├── scripts/create-admin.js, upload-placeholders.js
│   ├── seed.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── angular.json, package.json, eslint.config.js, tsconfig*.json
│   ├── src/app/
│   │   ├── components/     # navbar, footer, search-bar, spare-part-card, loading
│   │   ├── pages/          # home, search, spare-part-details, contact, admin/{login,dashboard}
│   │   ├── services/       # spare-part, auth, review, site-config
│   │   ├── guards/         # adminGuard
│   │   ├── interceptors/   # authInterceptor (Bearer token)
│   │   ├── models/         # TypeScript interfaces
│   │   ├── app.routes.ts
│   │   └── app.config.ts
│   ├── src/environments/   # apiBaseUrl configuration
│   ├── src/assets/         # Sample Images and other static assets
│   └── src/index.html, main.ts, styles.css
├── .gitignore
└── README.md
```

---

## A. Prerequisites

Install the following on your Windows machine:

1. **Node.js (LTS, v20 or newer)** — https://nodejs.org/ (includes `npm`)
   Verify in PowerShell:
   ```powershell
   node -v
   npm -v
   ```
2. **Angular CLI (optional but recommended)**:
   ```powershell
   npm install -g @angular/cli
   ng version
   ```
3. **MongoDB Community Server** (for local development/testing) — https://www.mongodb.com/try/download/community
   - Install as a Windows Service (default), or start `mongod` manually.
   - Default connection: `mongodb://127.0.0.1:27017`
4. **MongoDB Compass** (GUI to inspect/manage MongoDB) — https://www.mongodb.com/products/tools/compass
   - **Compass is only a database management tool.** The Node.js backend connects directly to the MongoDB server or Atlas.
5. (Production only) **MongoDB Atlas account** — https://www.mongodb.com/atlas

---

## B. Install Dependencies & Configure Environment

Open **two terminals** — one in `backend`, one in `frontend`.

### Backend setup

```powershell
cd backend
npm install
copy .env.example .env
```

Edit `backend\.env` (never commit it):

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:4200

DB_MODE=local
MONGODB_LOCAL_URI=mongodb://127.0.0.1:27017/second_hand_appliances
MONGODB_ATLAS_URI=mongodb+srv://<username>:<password>@<cluster-url>/second_hand_appliances?retryWrites=true&w=majority

JWT_SECRET=replace_with_a_secure_secret_at_least_16_chars
JWT_EXPIRES_IN=7d

ADMIN_NAME=your_admin_name
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace_with_a_secure_admin_password

UPLOAD_DIR=uploads
```

- `JWT_SECRET`: generate a long random string (e.g. `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`).
- **Admin account**: public admin registration is disabled. Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend\.env` (gitignored), then run `npm run create-admin` in `backend` to create or update the sole administrator with a bcrypt-hashed password.

### Frontend setup

In the second terminal (`frontend` folder):

```powershell
cd D:\Users\balac\AngularApp\SecondHandAppliances\frontend
npm install
```

The API base URL is centralized in `frontend/src/environments/environment.ts` and `environment.prod.ts`
(`http://localhost:5000/api` by default). If you deploy the backend elsewhere, change it there only.

---

## C. Run with Local MongoDB (with MongoDB Compass)

### 1. Start local MongoDB

- If installed as a Windows Service, it usually starts automatically. Verify:
  ```powershell
  Get-Service MongoDB
  ```
- If not running:
  ```powershell
  Start-Service MongoDB
  ```
- Or run manually (adjust the path to your MongoDB installation):
  ```powershell
  & "C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe" --dbpath "C:\data\db"
  ```

### 2. Inspect with MongoDB Compass

1. Open **MongoDB Compass**.
2. Connect to `mongodb://127.0.0.1:27017`.
3. Select/open database `second_hand_appliances` and inspect collections: `admins`, `spareparts`, `reviews`.

### 3. Configure backend for local MongoDB

In `backend\.env`:
```env
DB_MODE=local
MONGODB_LOCAL_URI=mongodb://127.0.0.1:27017/second_hand_appliances
```

### 4. Seed sample spare parts (optional, idempotent)

```powershell
cd backend
npm run seed
```
This populates sample spare parts using the existing images in `frontend/src/assets/Sample Images/`.
**No fake reviews are created.**

### 5. Start backend and frontend

**Terminal 1 — Backend** (in `...\SecondHandAppliances\backend`):
```powershell
npm start
```
Backend: `http://localhost:5000` · Health: `http://localhost:5000/health`

**Terminal 2 — Frontend** (in `...\SecondHandAppliances\frontend`):
```powershell
npm start
```
Website: `http://localhost:4200`

### 6. Create the admin and log in

1. In `backend`, run `npm run create-admin` (uses `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` from `backend\.env`).
2. Log in at `http://localhost:4200/admin/login` with the configured `ADMIN_EMAIL` and `ADMIN_PASSWORD` → redirected to `/admin/dashboard`.
3. Use the dashboard to add/edit/delete spare parts, update availability, upload/remove images, and moderate reviews.

---

## D. Run with MongoDB Atlas (Production)

### 1. Create an Atlas cluster

1. Sign in to MongoDB Atlas and create a free/shared or dedicated cluster.
2. **Database Access**: create a database user with a strong password and `readWrite` access to `second_hand_appliances`.
3. **Network Access**: add your public IP (or `0.0.0.0/0` only if appropriate for your hosting environment).
4. **Connect → Drivers → Node.js**: copy the `mongodb+srv://...` connection string and replace `<username>` and `<password>` with your database user credentials.

### 2. Configure backend for Atlas

In `backend\.env`:
```env
DB_MODE=atlas
MONGODB_ATLAS_URI=mongodb+srv://<username>:<password>@<cluster-url>/second_hand_appliances?retryWrites=true&w=majority
JWT_SECRET=<your-long-random-secret>
ADMIN_NAME=<your-admin-name>
ADMIN_EMAIL=<your-admin-email>
ADMIN_PASSWORD=<your-admin-password>
```

Switching between local and Atlas requires **only changing `DB_MODE` (and the corresponding URI)** in `.env` — no source-code edits.

### 3. Seed, create admin, and start with Atlas

**Terminal 1 — Backend** (in `...\SecondHandAppliances\backend`):
```powershell
npm run seed
npm run create-admin
npm start
```

**Terminal 2 — Frontend** (in `...\SecondHandAppliances\frontend`):
```powershell
npm start
```

For a production frontend build:
```powershell
npm run build
```
Update `frontend/src/environments/environment.prod.ts` with your deployed backend API URL before building if it is not `http://localhost:5000/api`.

> Tip: You can also inspect Atlas data through MongoDB Compass by connecting with the same `mongodb+srv://` URI.

---

## E. Running the Complete Application — Exact PowerShell Commands

Assuming the project is at `D:\Users\balac\AngularApp\SecondHandAppliances`:

**Terminal 1 (Backend):**
```powershell
cd "D:\Users\balac\AngularApp\SecondHandAppliances\backend"
npm install
copy .env.example .env
# edit .env: set DB_MODE=local (or atlas), JWT_SECRET, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD
npm run seed
npm run create-admin
npm start
```

**Terminal 2 (Frontend):**
```powershell
cd "D:\Users\balac\AngularApp\SecondHandAppliances\frontend"
npm install
npm start
```

Open **http://localhost:4200** in your browser.

### Tests & Builds

```powershell
# Backend unit tests (in backend folder)
npm test

# Frontend tests, lint, production build (in frontend folder)
$env:CHROME_BIN = "C:\Program Files\Google\Chrome\Application\chrome.exe"
npm test
npm run lint
npm run build
```

---

## Routes

| Route | Page |
| --- | --- |
| `/` | Landing page (hero, categories, live spare parts, contact info) |
| `/search` | Search, filters (category, availability, condition, brand), sorting, pagination |
| `/spare-parts/:id` | Single spare-part details, images, availability, approved reviews + review form, contact links |
| `/contact` | Contact number, email, Google Maps embed/link |
| `/admin/login` | Admin login |
| `/admin/dashboard` | Protected admin management dashboard |

## REST API Overview

| Method & Path | Access | Purpose |
| --- | --- | --- |
| `GET /health` | Public | Server health |
| `GET /api/config` | Public | Contact info + categories |
| `POST /api/auth/login` | Public | Login (returns JWT) |
| `GET /api/auth/me` | Admin | Validate session |
| `POST /api/auth/logout` | Admin | End session |
| `GET /api/spare-parts` | Public | Search (`q`), filter (`category`, `availability`, `condition`, `brand`), sort, paginate |
| `GET /api/spare-parts/categories` | Public | Category counts |
| `GET /api/spare-parts/brands` | Public | Distinct compatible brands |
| `GET /api/spare-parts/:id` | Public | Spare-part details (ID or slug) |
| `POST /api/spare-parts` | Admin | Create spare part + images (multipart) |
| `PUT /api/spare-parts/:id` | Admin | Update details + append images |
| `PATCH /api/spare-parts/:id/availability` | Admin | Update availability count |
| `DELETE /api/spare-parts/:id/images/:imageId` | Admin | Remove a single image |
| `DELETE /api/spare-parts/:id` | Admin | Delete spare part, its images, and its reviews |
| `GET /api/reviews/spare-parts/:sparePartId` | Public | Approved reviews + rating stats |
| `POST /api/reviews/spare-parts/:sparePartId` | Public | Submit a review |
| `GET /api/reviews` | Admin | All reviews for moderation |
| `PATCH /api/reviews/:id` | Admin | Set review status (`approved`, `pending`, `rejected`) |
| `DELETE /api/reviews/:id` | Admin | Delete review |

## Important Notes

- **No pricing**: the `SparePart` schema has no price field and none is returned by the API.
- **Categories**: limited to `washing-machine`, `refrigerator`, and `ac`.
- **Images**: admin uploads are stored on ImgBB; legacy local uploads in `backend/uploads/` (gitignored) are served at `/uploads/<filename>`; seeded/showcase images reference `frontend/src/assets/Sample Images/`. A fallback image is shown when an image fails to load.
- **Contact & Google Maps**: Universal Aircons contact details (`+91 9790568002`, `universalaircons1991@gmail.com`) and the Universal Aircon map embed/link are configured in `backend/config/constants.js` and mirrored in `frontend/src/app/models/contact.model.ts` (exposed through `/api/config`).
- **Security**: public admin signup is disabled; the sole admin is created locally via `npm run create-admin` from gitignored `.env` with bcrypt (cost 12), JWT auth on all admin APIs, Multer file-type/size limits (JPG/PNG/WEBP/GIF, max 5 MB each, max 10 files), and server-side input validation. Never commit `.env`.
