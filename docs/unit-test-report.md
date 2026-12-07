# PawPal — Unit Test Report

Run on 07 December 2026, 02:17 (Cairo time) with Jest 30 (`jest-expo` preset). Command: `npm test`.

## Summary

| Test suites | Tests | Passed | Failed | Result |
|---|---|---|---|---|
| 3 | 25 | 25 | 0 | PASS |

All tests use fixed dates (for example 7 Dec 2026) instead of the real clock, so the results are the same every time they run. They test pure functions only, so they need no internet, database or phone.

## Test 1: `vaccineStatus.test.ts` — Sohaila (Member 1)

**Code under test:** `src/model/entities/rules.ts` — `vaccineStatus()`, `latestVaccinations()`

**Why it matters:** Decides the badge on every vaccine (overdue / due soon / up to date / complete) and the counts on Pet Profile and the Vaccination Schedule. A wrong boundary (e.g. due today shown as overdue) would mislead owners.

| # | Group | Case | Result | Time |
|---|---|---|---|---|
| 1 | vaccineStatus | is "complete" when no next dose is needed | ✅ Pass | 4 ms |
| 2 | vaccineStatus | is "overdue" when the next dose date has passed | ✅ Pass | 1 ms |
| 3 | vaccineStatus | is "due-soon" (not overdue) when the dose is due today | ✅ Pass | 0 ms |
| 4 | vaccineStatus | is "due-soon" up to and including 30 days ahead | ✅ Pass | 1 ms |
| 5 | vaccineStatus | is "up-to-date" from 31 days ahead | ✅ Pass | 0 ms |
| 6 | latestVaccinations | keeps only the most recent dose of each vaccine, ignoring case and spaces in the name | ✅ Pass | 1 ms |

## Test 2: `reminderRecurrence.test.ts` — Abdelrahman (Member 2)

**Code under test:** `src/model/entities/rules.ts` — `nextOccurrence()`, `reminderBucket()`; `src/model/entities/dates.ts` — `addMonths()`

**Why it matters:** When a repeating reminder is ticked, the next one is created from this date, and the bucket decides which tab it appears in. Month ends and year ends are the risky cases.

| # | Group | Case | Result | Time |
|---|---|---|---|---|
| 1 | nextOccurrence | moves a daily reminder to the same time tomorrow | ✅ Pass | 4 ms |
| 2 | nextOccurrence | moves a weekly reminder forward 7 days, across the end of the year | ✅ Pass | 0 ms |
| 3 | nextOccurrence | moves a monthly reminder to the same day next month | ✅ Pass | 0 ms |
| 4 | nextOccurrence | uses the last day of a shorter month instead of skipping into the next one | ✅ Pass | 1 ms |
| 5 | nextOccurrence | returns null for a one-off reminder | ✅ Pass | 0 ms |
| 6 | reminderBucket | puts a reminder later today in "today" | ✅ Pass | 1 ms |
| 7 | reminderBucket | puts a reminder whose time has passed in "overdue" | ✅ Pass | 0 ms |
| 8 | reminderBucket | puts a reminder on a later day in "upcoming" | ✅ Pass | 0 ms |
| 9 | reminderBucket | puts a ticked reminder in "completed", even if it was overdue | ✅ Pass | 0 ms |

## Test 3: `validation.test.ts` — Shared

**Code under test:** `src/viewmodels/petsViewModels.ts` — `validatePet()`; `src/model/entities/photos.ts` — `validatePhoto()`; `src/model/entities/errors.ts` — `friendlyError()`

**Why it matters:** Covers the two marked areas of input validation and exception handling: rejecting bad form input before it reaches Supabase, and turning server/network errors into messages the user can act on.

| # | Group | Case | Result | Time |
|---|---|---|---|---|
| 1 | validatePet | accepts a valid pet | ✅ Pass | 4 ms |
| 2 | validatePet | requires a name and rejects digits or symbols in it | ✅ Pass | 1 ms |
| 3 | validatePet | rejects a birth date in the future | ✅ Pass | 0 ms |
| 4 | validatePet | rejects zero, negative or unrealistic weights, and accepts a comma as the decimal sign | ✅ Pass | 1 ms |
| 5 | validatePet | only accepts microchip numbers with 9 to 15 digits | ✅ Pass | 0 ms |
| 6 | validatePhoto | rejects photos over 5 MB and unsupported file types | ✅ Pass | 1 ms |
| 7 | friendlyError | explains a wrong password | ✅ Pass | 0 ms |
| 8 | friendlyError | explains a lost internet connection | ✅ Pass | 0 ms |
| 9 | friendlyError | explains a database rule violation (e.g. a check constraint) | ✅ Pass | 1 ms |
| 10 | friendlyError | falls back to a general message for unknown errors | ✅ Pass | 0 ms |

## Defect found by the tests

The first run of Test 2 failed: **24 of 25 passed**.

```
● nextOccurrence › uses the last day of a shorter month instead of skipping into the next one

    Expected: "2027-02-28T10:00:00"
    Received: "2027-03-03T10:00:00"
```

**Cause.** `addMonths()` used `Date.setMonth(month + 1)`. When the day does not exist in the next month (31 January → February), JavaScript rolls the extra days over, so a monthly reminder set for the 31st jumped to 3 March and then kept drifting. The same function also schedules monthly medication doses.

**Fix.** `addMonths()` now moves to the 1st, changes the month, then sets the day to the smaller of the original day and the last day of the new month (31 Jan → 28 Feb, 31 Mar → 30 Apr). After the fix the full suite passes: **25 of 25**.

## How to run

```
npm test            # all suites
npx jest --verbose  # with every test case listed
```

Raw results from this run are in `docs/jest-results.json`.
