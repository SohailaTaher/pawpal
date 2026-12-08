# PawPal — Your Pet's Little World

A pet care app built with React Native and Expo for Mobile Application Development (26CSCI38H). Owners can keep track of their pets' health, vaccinations, vet visits, medications and care reminders, book vet appointments, find nearby vets, and post or browse lost and found pet reports.

**Team:** Sohaila Taher (Pets & Health) · Abdelrahman Magdy (Care & Community)

## Tech stack

- React Native + Expo (Expo Router), TypeScript, NativeWind
- Supabase: PostgreSQL database with Row Level Security, Auth (accounts) and Storage (photos)
- YouTube Data API v3: care videos on Pet Profile, lost-pet tips on Lost & Found
- Device features: camera / photo gallery (`expo-image-picker`) and location (`expo-location`)
- Architecture: MVVM (`src/views` → `src/viewmodels` → `src/model`)
- Unit tests: Jest (`jest-expo`)

## Setup

1. Install dependencies:

   ```
   npm install
   ```

2. Create a `.env` file in the project root by copying `.env.example`, then fill in the values:

   ```
   EXPO_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_your_key_here
   EXPO_PUBLIC_YOUTUBE_API_KEY=your-youtube-data-api-key
   ```

   `.env` is not committed to GitHub. Ask a team member for the values, or use your own Supabase project and Google Cloud API key (see below). Without the Supabase values the app stops at start-up with a "Supabase is not configured" message; without the YouTube key the video sections show "Video suggestions are not set up yet."

3. Start the app:

   ```
   npx expo start -c
   ```

   Scan the QR code with Expo Go (phone and computer on the same Wi-Fi). Use `-c` (clear cache) after changing `.env`.

4. Create an account on the **Sign Up** screen (name, email, password of at least 8 characters with a letter and a number), then sign in.

## Using your own Supabase project (optional)

1. Create a project at supabase.com.
2. Open **SQL Editor**, paste the contents of `supabase/schema.sql` and run it. This creates the 9 tables, the Row Level Security policies, the sign-up trigger and the `pet-photos` / `report-photos` storage buckets.
3. In **Authentication → Sign In / Providers → Email**, turn off "Confirm email" so new accounts can sign in straight away (demo setting).
4. Copy the project URL and the publishable key from **Project Settings → API Keys** into `.env`.

## YouTube Data API key (optional)

In Google Cloud Console, create a project, enable **YouTube Data API v3**, create an API key restricted to that API, and put it in `.env`. Only the free daily quota is used.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Start Expo |
| `npm test` | Run the unit tests (4 suites, 32 tests) |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |

The unit test report is in `docs/unit-test-report.md`.

## Project structure

```
src/
├─ app/          Expo Router routes (tabs and stack screens)
├─ views/        Screens and shared UI components (no data or device code)
├─ viewmodels/   One hook per screen: state, validation, actions
└─ model/
   ├─ entities/      Types and pure business rules (tested)
   ├─ repositories/  Data access: Supabase, YouTube
   ├─ services/      Device features: camera / gallery, location
   └─ datasource/    Supabase client, row mappers, sync, local cache
__tests__/       Jest unit tests
supabase/        Database schema and security policies
```
