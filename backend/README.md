# Backend API — Universal Aircons

Node.js + Express.js + MongoDB (Mongoose) backend.

## Quick Start

```powershell
cd backend
npm install
copy .env.example .env
# configure .env (see root README.md for full instructions)
npm run seed
npm run create-admin
npm start
```

Server: `http://localhost:5000` · Health: `http://localhost:5000/health`

## Database Modes

Set `DB_MODE` in `.env`:

- `DB_MODE=local` → `MONGODB_LOCAL_URI` (e.g. `mongodb://127.0.0.1:27017/second_hand_appliances`)
- `DB_MODE=atlas` → `MONGODB_ATLAS_URI` (`mongodb+srv://...`)

Connection logic is centralized in `config/database.js`. Invalid or missing configuration throws a clear startup error.

## Environment Variables (`backend/.env.example`)

| Variable | Description |
| --- | --- |
| `PORT` | Server port (default `5000`) |
| `NODE_ENV` | `development` or `production` |
| `CLIENT_URL` | Allowed CORS origin(s), comma-separated |
| `DB_MODE` | `local` or `atlas` |
| `MONGODB_LOCAL_URI` | Local MongoDB URI including database name |
| `MONGODB_ATLAS_URI` | MongoDB Atlas SRV URI |
| `JWT_SECRET` | Strong secret (16+ chars) for signing JWTs |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `ADMIN_NAME` | Display name for the sole administrator |
| `ADMIN_EMAIL` | Login email for the administrator |
| `ADMIN_PASSWORD` | Login password (8+ chars; hashed by `npm run create-admin`) |
| `IMGBB_API_KEY` | ImgBB API key used for image uploads |
| `IMGBB_UPLOAD_URL` | ImgBB upload endpoint (default `https://api.imgbb.com/1/upload`) |
| `UPLOAD_DIR` | Legacy local upload directory served for old images (default `uploads`) |

## Collections

- **admins**: `name`, `email`, `passwordHash`, `role`, `createdAt`
- **spareparts**: `name`, `slug`, `description`, `applianceCategory` (`washing-machine` | `refrigerator` | `ac`), `compatibleBrand`, `compatibleModel`, `condition`, `availabilityCount` (>= 0), `images[]`, `createdAt`, `updatedAt` — **no price field**
- **reviews**: `sparePartId`, `customerName`, `rating` (1–5), `comment`, `status` (`approved` | `pending` | `rejected`), `createdAt`

## Tests

```powershell
npm test
```
