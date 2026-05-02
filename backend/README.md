# Movie Website Backend

Backend API for a Netflix-style MERN streaming platform.

## Architecture

```text
backend/
  src/
    config/
    controllers/
    middleware/
    models/
    routes/
    scripts/
    utils/
    app.js
    server.js
```

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy environment variables:

   ```bash
   cp .env.example .env
   ```

3. Update `.env` with your MongoDB URI and strong JWT secrets.

4. Start the API:

   ```bash
   npm run dev
   ```

5. Seed an admin account:

   ```bash
   npm run seed:admin
   ```

## Auth Endpoints

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/v1/auth/register` | Public | Create a user account |
| POST | `/api/v1/auth/login` | Public | Login and receive access token |
| POST | `/api/v1/auth/refresh` | Public cookie | Rotate refresh token |
| POST | `/api/v1/auth/logout` | Authenticated | Revoke refresh token |
| POST | `/api/v1/auth/logout-all` | Authenticated | Revoke all sessions |
| GET | `/api/v1/auth/me` | Authenticated | Get current profile |

Refresh tokens are stored as httpOnly cookies and as hashed token records on the user document.
