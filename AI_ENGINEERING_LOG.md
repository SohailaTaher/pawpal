# PawPal — AI Engineering Log

Record of significant AI-assisted work, kept as development progresses.
The full log is a Phase 2 deliverable; entries start in Phase 1.

**Team:** Member 1 — Sohaila Taher Shaker (pets & health); Member 2 — Abdelrahman Magdy (care & community). Entries 1–8 were written while the plan still had three members.

**How to use this log**

- Add one entry per significant interaction: a new feature, a non-trivial fix, or a design decision.
- Paste the **actual prompt** (not a summary). Long prompts go in `docs/ai-log/` and are linked.
- The sections marked **✍ Team to complete** must be written by the team member responsible, in your own words. They describe *your* judgement, so they cannot be filled in by the AI.
- Before submission, check the module's AI-use rules (e.g. limits on generic prompts or on unmodified AI code) and make sure each entry shows what you changed, understood and tested yourself.

| # | Date | Area | Member | Tool |
|---|------|------|--------|------|
| 1 | 23 Oct 2026 | Scope & Phase 1 compliance plan | All | Claude (Anthropic), claude.ai |
| 2 | 23 Oct 2026 | Project setup, NativeWind, design system | Member 1 | Claude (Anthropic), claude.ai |
| 3 | 23 Oct 2026 | Model layer & ViewModels (MVVM) | All | Claude (Anthropic), claude.ai |
| 4 | 23 Oct 2026 | 20 UI screens + navigation | M1 / M2 / M3 | Claude (Anthropic), claude.ai |
| 5 | 23 Oct 2026 | UML & data-model diagrams | M2 / M3 | Claude (Anthropic), claude.ai |
| 6 | 23 Oct 2026 | Phase 1 report draft | All | Claude (Anthropic), claude.ai |
| 7 | 24 Oct 2026 | Report restructured to team outline; app logo; navigation map | All | Claude (Anthropic), claude.ai |
| 8 | 24 Oct 2026 | Phase 1 reduced to the 9 proposal screens | All | Claude (Anthropic), claude.ai |
| 9 | 24 Oct 2026 | Sign In / Sign Up (not counted) | All | Claude (Anthropic), claude.ai |
| 10 | 25 Oct 2026 | Phase 1 report filled from the team template | All | Claude (Anthropic), claude.ai |
| 11 | 27 Oct 2026 | Project split into Member 1 / Member 2 parts for Git | All | Claude (Anthropic), claude.ai |

---

## Entry 1 — Scope and Phase 1 compliance plan

**Why AI was used:** to turn a long design brief and the Phase 1 rubric into a checked scope and plan before coding.

**Actual prompts**
- [`docs/ai-log/prompt-01-pawpal-design-brief.txt`](docs/ai-log/prompt-01-pawpal-design-brief.txt): the PawPal vision, palette, 22-screen plan and staging instructions (with a reference image).
- [`docs/ai-log/prompt-02-phase1-compliance.txt`](docs/ai-log/prompt-02-phase1-compliance.txt): the Phase 1 compliance request and the follow-up “we will use react native (nativewind) and vs code and expo go”.

**AI output:** a compliance checklist mapping each rubric item to a deliverable. It flagged conflicts: the marking sheet says Flutter but the announcement requires NativeWind, the team may be 2 people rather than 3, and no word limits were provided. It also proposed a Phase 1 / Phase 2 boundary.

**Verification by AI:** the checklist was re-checked against the finished project (see `docs/PHASE1_CHECKLIST.md`).

**✍ Team to complete:**
- *Critical analysis:* Did the plan match the instructor’s brief? Anything over-scoped?
- *Decisions / modifications:* e.g. confirm the framework with the instructor; confirm team size and screen split.

---

## Entry 2 — Project setup, NativeWind and design system

**Prompt:** Entry 1 prompts (design brief §2 “Visual design and colour palette” and §12 “Technical requirements”).

**Generated:** Expo SDK 58 project with Expo Router; NativeWind v4 setup (`babel.config.js`, `metro.config.js`, `tailwind.config.js`, `global.css`); design tokens (`src/views/theme/tokens.ts`, `meta.ts`); shared components (`src/views/components/*`); original SVG pet illustrations (`PetIllustration.tsx`); custom bottom tab bar.

**Problems found and fixed during AI verification** (useful for your analysis):

| Problem | Cause | Fix |
|---|---|---|
| Web bundle failed: “Cannot find module babel-preset-expo” | Preset not hoisted to the project root | Added `babel-preset-expo` as a dev dependency |
| Runtime error “Cannot manually set color scheme…” | NativeWind defaults to `darkMode: 'media'` | Set `darkMode: 'class'` (app is light-only) |
| Tab bar type error (`navigation` missing) | Expo Router 58 tab bar props changed (`emitter`, `navigateToTab`) | Rewrote `TabBar.tsx` for the new API |
| Some text colours failed WCAG AA on tints | Brand accents too light for small text | Added darker text shades (contrast measured, ≥ 4.5:1) |

**✍ Team to complete:** critical analysis; what you changed (e.g. colours, spacing, fonts); how you verified it on your own phone in Expo Go.

---

## Entry 3 — Model layer and ViewModels (MVVM)

**Prompt:** Entry 1 prompts (requirement 5: “Select a suitable pattern, such as MVVM… show how it is reflected in the actual project structure”).

**Generated:**
- `src/model/entities/` — types, pure business rules and dates
- `src/model/datasource/` — `DataSource` interface, `MemoryDataSource`, sample data
- `src/model/repositories/` — six repositories
- `src/viewmodels/` — one hook per screen, plus `useForm` and validators

**Problems found and fixed:** small-pet weights displayed as “0.0 kg” (now grams/ounces); the vaccination “up to date” count differed between Pet Profile and Health Centre (now both count “not overdue”); a new reminder created late at night defaulted to midnight (now 9 AM next day).

**✍ Team to complete:** explain in your own words why each layer exists; any rule you changed; which functions in `rules.ts` you will unit-test in Phase 2 and why.

---

## Entry 4 — UI screens and navigation

**Prompt:** Entry 1 prompts (design brief §3–§11; requirement 4).

**Generated:** 20 screens in `src/views/screens/member{1,2,3}-*/` and their routes in `src/app/`.

**Verification by AI:**
- `npx tsc --noEmit` passes.
- Android and iOS bundles build (`npx expo export`).
- All 20 routes render with no runtime errors (web preview).
- A scripted click-through ran 19 checks, all passed: form validation, add pet, complete reminder, vaccination → reminder → appointment, lost report and reunite, weight-unit preference.

**✍ Team to complete (each member for their own screens):** what you reviewed line by line; what you changed and why; screenshots or notes from testing on your own phone; anything you did not understand and how you resolved it.

---

## Entry 5 — UML and data-model diagrams

**Prompt:** Entry 1 prompts (requirements 2, 3 and 6).

**Generated:** `docs/diagrams/build_diagrams.py` → `use_case`, `activity`, `data_model` and `architecture` (SVG and PNG).

**Notation choices to check:**
- «include» arrows point from the base use case to the included one.
- «extend» arrows point from the extension to the base use case.
- Associations are plain solid lines.
- The activity diagram has one start node and one end node, guards on every decision, and merges before rejoining.

**✍ Team to complete:** confirm the notation against the lecture slides; note any change requested by the instructor.

---

## Entry 6 — Phase 1 report draft

**Prompt:** Entry 1 prompts (requirement 7).

**Generated:** `PawPal_Phase1_Report.docx` (built by script), including a team contribution table on page 1.

**✍ Team to complete:** fill in names and IDs; edit wording into your own voice; check against any word limits in the course document.

---

## Entry 7 — Report restructured to the team's outline

**Prompt:** [`docs/ai-log/prompt-03-report-outline.txt`](docs/ai-log/prompt-03-report-outline.txt), the team's report outline with cover-page contents and sections 1–8.

**Generated:**
- Rebuilt `PawPal_Phase1_Report.docx` (`docs/report-build.js`) to the outline. New content: objectives, technologies, actors, six use-case descriptions, navigation map, colour-palette table, references and appendices.
- Original app logo (`docs/diagrams/logo.svg`), also used as the app icon and splash image.
- Navigation-map diagram (`docs/diagrams/navigation.*`).

**Problems found and fixed:** Care showed “1 overdue task need attention” (now singular/plural aware). Appendix B cross-referenced the wrong table numbers (now generated automatically).

**✍ Team to complete:** insert the official university and module logos (placeholders on the cover); fill in names, IDs and the submission date; confirm the reference list format matches the module's referencing style.

---

## Entry 8 — Phase 1 reduced to the 9 main screens

**Prompt:** [`docs/ai-log/prompt-04-nine-screens.txt`](docs/ai-log/prompt-04-nine-screens.txt). The team asked for only the 9 required screens and chose the screen set from the approved proposal.

**Generated / changed:**
- Removed 11 screens and their routes. The full 20-screen version is kept in `pawpal-full-phase2-start.zip` for Phase 2.
- Recording a vaccination, logging a visit and adding a reminder now open as bottom sheets (`Sheet.tsx`, `sheets/*`) inside the screens, so core features still work without extra screens.
- Tabs reduced to My Pets / Reminders / Nearby Vets / Lost & Found; added sample vet clinics.
- Pruned the ViewModels.
- Updated the use-case diagram (Phase 2 use cases dashed), the activity diagram (booking branch removed), the navigation map, the architecture diagram and the report.

**Verification by AI:** `tsc` and `expo lint` clean; Android/iOS bundles build; 9/9 screens render; 21/21 scripted checks pass. Note: a full page reload resets the in-memory sample data — expected in Phase 1, so tests navigate inside the app.

**✍ Team to complete:** confirm the screen split per member; review the sheets on your own phones; critical analysis of removing screens vs. keeping them.

---

## Entry 9 — Sign In and Sign Up (not counted in the 9)

**Prompt:** [`docs/ai-log/prompt-05-signin-signup.txt`](docs/ai-log/prompt-05-signin-signup.txt). The team asked to include sign-in/up without counting them in the 9 main screens.

**Generated / changed:**
- `authRepository` (prototype in-memory session; passwords never stored), `authViewModels` (`useSession`, `useSignInViewModel`, `useSignUpViewModel`, validation rules, password-strength meter).
- `views/screens/auth/`: `AuthHero`, `SignInScreen`, `SignUpScreen`; routes `sign-in.tsx` / `sign-up.tsx`.
- Root layout uses `Stack.Protected` so the 9 screens are reachable only when signed in; avatar on My Pets signs out.
- `TextField` gained password/secure-entry props; link colours fixed to use style colours (NativeWind class clash).
- Report: scope row, NFR7 privacy & security, 5.2 additional-screens table, screenshots, Appendix A/B updates.

**Verification by AI:** `tsc` and `expo lint` clean; Android/iOS/web bundles build; 11/11 sign-in/up checks (validation errors, strength meter, guard redirects, sign-out) plus 21/21 app checks pass.

**✍ Team to complete:** decide which member owns the shared auth screens in Git; critical analysis of a prototype session vs. Firebase Authentication.

---

## Entry 10 — Phase 1 report filled from the team template

**Prompt:** the team's report template (`Mobile_Development_Phase11.docx`) with: "this is the last project file and i need to fill this report and also this phase we need Phase 1 — Analysis, architecture & prototype. Use case 5 · Activity 5 · UI 9 · Architecture 6 (+ report)."

**Generated / changed:** report rebuilt on the team's cover and outline for 2 members and 10 screens (the team had added Post Report, real pet photos and a caramel palette); diagrams redrawn (Post report now Phase 1; 2 member boxes; new palette); new screenshots; Post Report use-case description.

**Verification by AI:** `tsc` and lint clean; Android/iOS/web exports build; 25 app checks + 11 sign-in/up checks pass.

**✍ Team to complete:** check the contribution table; critical analysis of the report content.

---

## Entry 11 — Project split for Git

**Prompt:** "can you separate the file into 2 so i push my part in git and my friend pull and push his part …"

**Generated / changed:** the project was split by ownership. Member 1's part contains the shared base (config, Model, shared components, theme, auth) and Member 1's screens, with placeholder routes and a placeholder `ReminderSheet` so the app runs before Member 2's work is merged. Member 2's part contains his screens, ViewModels, `IllustratedMap` and routes, which replace the placeholders. Step-by-step GitHub / VS Code instructions were provided.

**✍ Team to complete:** confirm each member reviewed the other's pull request.

---

## Template for new entries

```
## Entry N — <short title>
Date / member / tool:
Why AI was used:
Actual prompt (verbatim or link):
What AI generated (files / functions):
Critical analysis (correctness, security, fit with MVVM, alternatives):
What I changed and why:
How I verified it (tests run, device used, result):
```
