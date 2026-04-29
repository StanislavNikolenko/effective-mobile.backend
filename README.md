# User Service API

Backend service for user management built with TypeScript, Express, PostgreSQL and TypeORM.

## Features

- User registration
- User authorization (JWT)
- Get user by ID (admin or owner)
- Get users list (admin only)
- Block user (admin or owner)

## Setup

1. Copy `.env.example` to `.env` and fill values.
2. Install dependencies:

```bash
npm install
```

3. Start in development mode:

```bash
npm run dev
```

4. Build:

```bash
npm run build
```

## API endpoints

Base prefix: `/api`

- `POST /auth/register`
- `POST /auth/login`
- `GET /users/:id` (Bearer token, admin or owner)
- `GET /users` (Bearer token, admin only)
- `PATCH /users/:id/block` (Bearer token, admin or owner)
