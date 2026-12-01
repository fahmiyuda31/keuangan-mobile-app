# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-11-30

Baseline is the initial `1.0.0` project state (no prior release tags existed in
the repository), so this entry covers everything shipped up to this release.

### Added

- Cloud backup and restore to Firebase Firestore, with manual export/import and
  email/password authentication.
- Google Sign-In on the auth screen (`@react-native-google-signin/google-signin`,
  Firebase Auth), including handling for cancelled sign-in and missing Play
  Services.
- AI Financial Assistant chat screen that answers questions about the user's
  own transactions using the current SQLite data as context.
- On-device AI engine (`llama.rn` + local Gemma GGUF model) with in-app model
  download, plus a hybrid AI mode that falls back between on-device and cloud
  Gemini automatically.
- Dashboard date-picker filter and a savings summary on the transactions screen.
- Period trend comparison chart on the dashboard (`TrendComparisonChart`).
- Local backup export and import (including PostgreSQL text export and
  Samsung Notes `.sdocx` files).
- Gemini API key storage in `expo-secure-store` with `.env` fallback.
- Jest test suite and ESLint/Prettier configuration.
- Project documentation: `docs/PROJECT-INFO.md`, `DESIGN.md`, and updated PRD,
  setup, and implementation-checklist docs.

### Changed

- Persistence moved from Realm to SQLite (`expo-sqlite`, database `keuangan.db`)
  with Zustand stores hydrating from and writing through to the database.
- Upgraded to Expo SDK 57 (React Native 0.86, React 19.2, TypeScript 6.0).
- Reworked the dashboard trend view and transaction filtering.
- Settings screen now lets users choose the AI mode and manage the local model.
- README consolidated into a single setup/information document.

### Fixed

- Restored missing transactions when importing from a local backup.
- Keyboard avoidance in the AI chat on Android and iOS.
- Markdown formatting in AI chat responses now renders correctly.
- Safe-area handling via `react-native-safe-area-context`.

### Documentation

- Linked README to the `docs/` folder.
- Updated version and SDK references in `README.md` and `docs/` to 1.1.0 / Expo SDK 57.
- Added `AGENTS.md` project guidance and `anti-slop/` audit notes.

## [1.0.0]

Initial project baseline. No release tag was created for this version.
