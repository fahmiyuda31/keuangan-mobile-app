# Keuangan Mobile App 1.1.0

This release adds cloud backup, Google login, an AI financial assistant, and
on-device AI, on top of the existing offline SQLite finance tracker.

## Highlights

### Cloud backup and Google login

- Back up and restore your data to Firebase Firestore, manually, from Settings.
- Sign in with Google in addition to email and password.
- Import from local backup files again works correctly; previously some
  transactions were dropped during import.

### AI Financial Assistant

- New chat screen that answers questions about your own transactions using the
  data already stored on the device.
- Choose between cloud (Gemini), on-device (local Gemma model), or automatic
  fallback in Settings.
- On-device mode can run fully offline after you download the model once; the
  app falls back to the cloud when the local model is unavailable.
- Chat replies render Markdown, and the keyboard no longer covers the input box.

### Dashboard and transactions

- Filter the dashboard by date.
- See a savings summary on the transactions screen.
- New period comparison chart for trends.
- Filter and export transactions, including PostgreSQL-style text exports and
  Samsung Notes `.sdocx` files.

## Under the hood

- Moved local storage from Realm to SQLite (`keuangan.db`), still fully offline.
- Upgraded to Expo SDK 57 (React Native 0.86, React 19.2).
- Added Jest tests for i18n, aggregation, Firebase sync, and import logic.

## Notes

- This is a native build (expo-sqlite, SecureStore, Google Sign-In, llama.rn);
  it does not run in Expo Go.
- On-device AI needs a device with enough memory and a one-time model download.
