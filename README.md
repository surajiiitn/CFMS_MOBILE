# CFMS (Campus Freelance Management System)

Full-stack campus freelancing platform with an Expo React Native mobile app and an Express + MongoDB backend. Students can post jobs, submit proposals, collaborate in real-time workspaces, and close projects with review flow.

## Tech Stack

- Mobile app: React Native, Expo, TypeScript, React Navigation, Socket.IO client
- Backend: Node.js, Express, MongoDB (Mongoose), Redis, Socket.IO
- Auth: JWT + OTP email verification

## Repository Structure

```text
CFMS/
├── backend/  # Express API + Socket server
├── mobile/   # Expo React Native app
└── README.md
```

## Core Features

- OTP-based registration with college email validation
- JWT authentication and role switching (`poster` / `freelancer`)
- Jobs, proposals, acceptance/rejection workflow
- Real-time workspace chat and status events via Socket.IO
- Submission + approval lifecycle and ratings
- Notifications and dashboard analytics
- Mobile connection health monitoring with reconnect-aware UI status

## Prerequisites

- Node.js 18+
- npm 9+
- MongoDB running locally or remotely
- Redis recommended; backend falls back to in-memory OTP store if Redis is unavailable
- Expo Go or an Android/iOS simulator for mobile testing

## Quick Start

1. Configure backend environment

```bash
cp backend/.env.example backend/.env
```

At minimum set:

- `MONGODB_URI`
- `JWT_SECRET`
- `RESEND_API_KEY`
- `EMAIL_FROM`

2. Configure mobile environment

```bash
cp mobile/.env.example mobile/.env
```

Set `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_SOCKET_URL` to your backend address.

- Android emulator can use `http://10.0.2.2:5050`
- iOS simulator can use `http://127.0.0.1:5050`
- Physical devices should use your machine's LAN IP, for example `http://192.168.1.50:5050`

3. Install dependencies

```bash
cd backend && npm install
cd ../mobile && npm install
```

4. Run backend

```bash
cd backend
npm run dev
```

5. Run mobile app

```bash
cd mobile
npm start
```

Then open the app in Expo Go, Android emulator, or iOS simulator.

## Scripts

### Backend

- `npm run dev` - start with nodemon
- `npm start` - start production server

### Mobile

- `npm start` - start Expo dev server
- `npm run android` - open Android target
- `npm run ios` - open iOS target
- `npm run web` - run Expo web preview
- `npm run typecheck` - TypeScript validation

## Environment Notes

- Backend API base path is `/api`
- Socket server runs on the backend host/port
- Mobile app reads:
  - `EXPO_PUBLIC_API_URL`
  - `EXPO_PUBLIC_SOCKET_URL`
- If Expo env vars are omitted, the app tries to infer the local development host automatically

## Additional Docs

- Backend details: `backend/README.md`
- Mobile setup: `mobile/README.md`

## Troubleshooting

- `Unable to reach backend`: verify backend is running and mobile env vars point to the correct host
- OTP email not sending: ensure `RESEND_API_KEY` and `EMAIL_FROM` are valid in `backend/.env`
- In local development without email credentials, the backend returns a development OTP and the mobile register screen displays it
- Device cannot connect to backend: use your machine's LAN IP instead of `localhost`
- Mongo/Redis issues: confirm services are running and URLs in `backend/.env` are reachable
