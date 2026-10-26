# PawPal — Your Pet's Little World

Mobile Application Development (26CSCI38H) · **Phase 1** — analysis, architecture and prototype.
React Native + Expo (SDK 58) + NativeWind + Expo Router, MVVM.

| Member | Area | Screens | Branch |
|---|---|---|---|
| Sohaila Taher Shaker (Member 1) | Pets & Health | My Pets, Pet Profile, Add / Edit Pet, Vaccination Schedule, Vet Visit Log | `member1-pets-health` |
| Abdelrahman Magdy (Member 2) | Care & Community | Reminders, Nearby Vets, Vet Details, Lost Pets Feed, Post Report | `member2-care-community` |

Sign In / Sign Up are shared and are not counted in the screen total.

## Run

1. Install Node.js (LTS), VS Code and Expo Go on your phone.
2. In the project folder: `npm install`
3. `npx expo start` and scan the QR code with Expo Go (same Wi-Fi; otherwise `npx expo start --tunnel`).

**Sign in:** any valid email and a password of 8+ characters with a letter and a number (e.g. `su@example.com` / `pawpal123`).

Checks: `npx tsc --noEmit` · `npx expo lint`

> Phase 1 data is sample data held in memory; it resets when the app reloads.

## Architecture (MVVM)

```
src/
  app/          Expo Router routes (4 tabs + stack screens, sign-in / sign-up)
  views/        VIEW — screens/member1-pets-health, screens/member2-care-community,
                screens/auth, components, theme
  viewmodels/   VIEWMODEL — one custom hook per screen + shared useForm / rules
  model/        MODEL — entities, business rules, repositories, DataSource
```

## Git workflow

- `main` holds the shared base.
- Each member works on their own branch and opens a pull request; the other member reviews and merges it.
- AI use is recorded in `AI_ENGINEERING_LOG.md`.
