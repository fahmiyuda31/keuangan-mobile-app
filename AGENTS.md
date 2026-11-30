# Expo HAS CHANGED

This project is pinned to **Expo SDK 57** (`expo ~57.0.0`, RN 0.86, React 19.2, TypeScript ~6.0). Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code. Do not use pre-v57 docs or assume older APIs still exist — many expo-* packages moved to `~/57.x` releases.

## Commands

- Verify before finishing: `npm run lint` -> `npm run type-check`
- `npm run lint:fix` (auto-fix) is available. There is **no** `format` or `format:check` script — do not call them.
- Dev: `npm start`, `npm run android|ios|web`
- `npm run prebuild` = `expo prebuild --clean` — destructively regenerates the gitignored `ios/`/`android/` folders
- Tests: `npm test` (jest, preset `jest-expo`). Spec files live in `src/**/__tests__/*.test.ts` (i18n, aggregate, firebaseSync, import, sdocx). All are pure-logic tests — no native mocking setup.

## Architecture (not obvious from filenames)

- Entry is `app/index.tsx` (`main: expo-router/entry`) with NO `_layout.tsx` and no other route files. Navigation is manual React Navigation, not expo-router file routing. Add screens under `src/screens/` and register them in `src/navigation/BottomTabNavigator.tsx` + `src/navigation/types.ts` (RootStackParamList / TabParamList).
- Zustand stores in `src/store/` are **in-memory only** - they hydrate from and write through to SQLite via `src/services/dbService.ts` (expo-sqlite, DB file `keuangan.db`). Registered stores: `appStore`, `transactionStore`, `categoryStore`, `budgetStore`, `modelStore`.
- expo-sqlite is a native module: the app needs a dev build (`npx expo run:android`), it will NOT work in Expo Go. The `Transaction` SQL table name must be quoted as `"Transaction"` (SQLite reserved keyword). Schema is migrated via the ordered `migrations[]` array in `dbService.ts` — append a new function, never edit an existing migration.
- `react-native-get-random-values` must be imported before `uuid` (already done at the top of `app/index.tsx`) — keep any new uuid usage after it.
- AI has **two backends** behind `src/services/aiService.ts`, switched by `AiMode` (`'on-device' | 'cloud' | 'auto'`, see `src/store/modelStore.ts`): `geminiService.ts` (cloud) and `onDeviceAiService.ts` (llama.rn + local GGUF Gemma, downloaded at runtime). Do not import either backend directly from a screen — go through `aiService.ts`.
- Gemini reads its API key at call time via `src/services/keyService.ts`: priority is `expo-secure-store` (set from Settings screen) then fallback `process.env.EXPO_PUBLIC_GEMINI_API_KEY`. `isGeminiConfigured()` is async. env vars need the `EXPO_PUBLIC_` prefix to be inlined; configure via `.env` (gitignored; `.env.example` is the template).
- Path aliases: `@/*` -> `src/*`, `@/assets/*` -> `assets/*`.
- `app.json` enables `experiments.typedRoutes` and `experiments.reactCompiler` — respect React Compiler constraints: no mutating props/state in place, keep components pure.
- UI strings: `src/i18n/index.ts` provides `useT()` with `id` and `en` message sets, driven by `appStore.language` (`id` is the default). New user-facing strings go through `useT()`, not hardcoded. The product targets id-ID / IDR.

## Conventions

- Prettier: single quotes, semicolons, printWidth 100, trailingComma es5, `endOfLine: auto` (repo uses CRLF on Windows via git `core.autocrlf`). No prettier script exists, but `prettier/prettier` runs as an **error** inside ESLint, so formatting violations fail `npm run lint`. Fix with `npm run lint:fix`.
- ESLint: flat config `eslint.config.js` (CommonJS `module.exports`, not ESM). `@typescript-eslint` recommended + `prettier/prettier: error`; `no-console` and `no-unused-vars` are warnings; `no-explicit-any` and `no-require-imports` are off. `.eslintrc.json` also exists but is **legacy/unused** — `eslint.config.js` wins under ESLint 9.
- Styling is RN `StyleSheet` (no NativeWind/Tailwind installed; `src/global.css` only declares CSS font variables for web). Two color sources exist and both are in use: `src/constants/theme.ts` (`Colors.light`/`Colors.dark`, plus `useTheme()` from `@/hooks/use-theme`) and `src/constants/index.ts` (`COLORS` flat object). Prefer `Colors` + `useTheme()` for new dark-mode-aware UI. Brand primary `#208AEF`.
- `docs/` (PRD, IMPLEMENTATION-CHECKLIST, GEMINI-INTEGRATION-GUIDE, etc.) is maintained to match the code, but **README.md still says "Expo SDK 54"** — the code and `package.json` (SDK 57) are authoritative. Trust code first.
- `DESIGN.md` holds the visual direction (calm ledger, green=income, red=expense, tabular numerals). `anti-slop/` holds audit notes; both are advisory, not build steps.

Existing instruction sources: `CLAUDE.md` just includes this file. `.agents/AGENTS.md` holds generic workspace rules (immutability, file size, Zod validation) and complements this file.
