# CFMS Mobile

Expo React Native client for CFMS.

## Environment

Create a local env file:

```bash
cp .env.example .env
```

Recommended values:

```env
# Leave blank to let the app follow the current Expo host automatically.
EXPO_PUBLIC_API_URL=
EXPO_PUBLIC_SOCKET_URL=
```

The app will derive the backend host from the active Expo dev server in local development.
Only set these values manually if your backend is running on a different machine.

## Run

```bash
npm install
npm start
```

Optional shortcuts:

```bash
npm run android
npm run ios
```

## Verify

```bash
npm run typecheck
npx expo-doctor
```

## Notes

- The app mirrors the previous CFMS web flows in native screens.
- The API and socket client target the existing backend in `../backend`.
- If env vars are blank or omitted during local Expo development, the app infers the backend host from the Expo dev server.
- If the backend is running without Resend credentials, the register screen will display the development OTP returned by the backend.
