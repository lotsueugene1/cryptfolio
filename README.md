# Cryptfolio

Cryptfolio is a full-stack cryptocurrency portfolio tracker built with React, Vite, Express, and SQLite. It uses CoinLore for live market data and keeps each user's holdings in a private account.

## Demo login

```text
Email: demo@example.com
Password: demopass123
```

## Features

- Create an account and sign in securely.
- Browse and search cryptocurrency markets.
- View prices, market caps, and price changes.
- Add and remove portfolio holdings.
- Track total invested, current value, and profit or loss.
- Keep holdings separate for each user.
- Expanded test coverage for authentication flows, protected routes, and validation edge cases.

## Screenshots

### Dashboard

![Dashboard](image.png)



### Markets and portfolio

![Markets](image-1.png)

![Portfolio](image-2.png)


## Tech stack

- React 19 and React Router
- Vite 8
- Express 5
- Turso and SQLite through libSQL
- JSON Web Tokens in HTTP-only cookies
- CoinLore API

## Setup guide

### Requirements

- Node.js 20.19 or newer
- npm
- An internet connection for live market data

### 1. Install dependencies

From the project directory, run:

```sh
npm install
```

### 2. Configure the environment

Create a `.env` file in the project root:

```env
JWT_SECRET=replace-with-a-random-secret-at-least-32-characters-long
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
VITE_API_URL=http://localhost:3001
```

Generate a secure JWT secret with:

```sh
openssl rand -hex 32
```

Only `JWT_SECRET` is required for local development. The other values match the app's local defaults.

By default, the API creates and uses `server/cryptfolio.db`. To use Turso instead, add these values to `.env`:

```env
TURSO_DATABASE_URL=your-database-url
TURSO_AUTH_TOKEN=your-auth-token
```

### 3. Start the API

Open one terminal and run:

```sh
node --watch server/index.js
```

The API runs at `http://localhost:3001`.

### 4. Start the web app

Open a second terminal and run:

```sh
npm run dev
```

Open `http://localhost:5173`, create an account, and start adding holdings.

## Production configuration

In Vercel, set `CLIENT_ORIGIN` to the exact deployed frontend URL without a trailing slash:

```env
CLIENT_ORIGIN=https://cryptfolio-nine.vercel.app
```

Redeploy the app after changing environment variables.

## Available commands

```sh
npm run dev        # Start the Vite development server
npm run build      # Create a production build
npm run preview    # Preview the production build
npm run lint       # Check the code with Oxlint
npm test           # Run the test suite once
npm run test:coverage # Run tests and generate a coverage report
npm run test:watch # Run tests in watch mode
```

## API routes

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `GET /api/holdings`
- `POST /api/holdings`
- `DELETE /api/holdings/:holdingId`
