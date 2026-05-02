# CineStream Frontend

Netflix-style React frontend for the MERN movie streaming platform.

## Stack

- React + Vite
- Tailwind CSS
- Framer Motion
- React Router
- Context API
- React Player
- Axios

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

The app expects the backend at:

```text
http://localhost:5000/api/v1
```

Set a different API URL with:

```text
VITE_API_URL=https://your-api.example.com/api/v1
```

## Demo Login

The frontend includes a local demo login while the movie backend is being completed:

```text
Email: demo@cinestream.dev
Password: Password123!
```

Real registration and login are already wired to the backend auth endpoints.
