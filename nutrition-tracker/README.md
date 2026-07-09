# Nourish — Health & Nutrition Tracker

A full-stack app for tracking daily food intake against calorie and macro goals.
Users can sign up with email/password or **log in with Google**.

**Stack:** React (Vite) frontend · Node/Express backend · SQLite database · JWT auth · Google Identity Services for OAuth

```
nutrition-tracker/
├── backend/     Express API + SQLite
└── frontend/    React app (Vite)
```

## Features

- Email/password signup and login (passwords hashed with bcrypt)
- "Sign in with Google" — one click, no password to remember
- Daily food log: add meals with calories, protein, carbs, fat
- Daily summary with a ring visualization vs. your goals
- Editable daily goals (calories, protein, carbs, fat)
- Browse previous/future days

## 1. Google OAuth setup (needed for "Log in with Google")

1. Go to [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials).
2. Create a project (or pick an existing one).
3. Click **Create Credentials → OAuth client ID**.
   - Application type: **Web application**
   - Authorized JavaScript origins: `http://localhost:5173`
   - Authorized redirect URIs: not required for this flow (uses Google Identity Services, not a redirect)
4. Copy the generated **Client ID** — you'll need it in both `.env` files below.

You can skip this step and the app will still work with email/password signup; the Google button just won't complete sign-in until a real Client ID is set.

## 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`:
```
PORT=4000
JWT_SECRET=make_this_a_long_random_string
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
CLIENT_URL=http://localhost:5173
```

Run it:
```bash
npm run dev
```
The API starts at `http://localhost:4000`. A `nutrition.db` SQLite file is created automatically on first run — no external database needed.

## 3. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
```

Edit `frontend/.env`:
```
VITE_API_URL=http://localhost:4000/api
VITE_GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
```

Run it:
```bash
npm run dev
```
Open `http://localhost:5173`.

## How the Google login works

The frontend uses Google Identity Services to get a signed **ID token** directly in the browser (no server-side redirect flow). That token is sent to `POST /api/auth/google`, where the backend verifies it with Google's `google-auth-library` and either creates a new user or logs in an existing one — matching on Google account ID first, then email (so a user who originally signed up with a password can also log in with Google on the same email, and the accounts merge).

## API overview

| Method | Route                  | Description                          |
|--------|-------------------------|--------------------------------------|
| POST   | `/api/auth/signup`      | Create account with name/email/password |
| POST   | `/api/auth/login`       | Log in with email/password           |
| POST   | `/api/auth/google`      | Log in/sign up via Google ID token   |
| GET    | `/api/auth/me`          | Get current user (requires token)    |
| GET    | `/api/goals`            | Get daily nutrition goals            |
| PUT    | `/api/goals`            | Update daily nutrition goals         |
| GET    | `/api/logs?date=`       | List food entries for a date         |
| POST   | `/api/logs`             | Add a food entry                     |
| DELETE | `/api/logs/:id`         | Remove a food entry                  |
| GET    | `/api/logs/summary/day?date=` | Totals + goals for a date      |

All routes except signup/login/google require an `Authorization: Bearer <token>` header.

## Notes on moving to production

- Swap the SQLite file for Postgres/MySQL if you need multiple server instances (the query layer in `db.js` is the only place that would need to change).
- Serve the built frontend (`npm run build` in `frontend/`) from a static host or CDN, and point `VITE_API_URL` at your deployed backend.
- Set a strong, unique `JWT_SECRET` and restrict CORS (`CLIENT_URL`) to your real frontend domain.
