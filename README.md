# APEX APTITUDE

Timed aptitude mock exam simulator and practice game for undergraduate exam preparation. Runs entirely in the browser using localStorage, with zero backend dependencies.

## Features

- **Two Exam Modes per Set**:
  - **Neural Overdrive**: Timed practice mode with instant shortcut feedback, speed streaks (`< 60s` for x1.5, x2, x3 speed bonus multipliers), 90-second/120-second stopwatch warnings, Section B boss encounters (4/5 or 5/5 correct clears the boss), and three one-use lifelines (`50:50`, `Chrono Freeze`, `Logic Spark`).
  - **120-Minute Simulator**: Strict `120:00` countdown persisted across page refreshes via an absolute end timestamp, free Q1-Q80 navigation palette, `beforeunload` exit warning, and submission autopsy.
- **Exam Blueprint (80 Questions, 120 Minutes, No Negative Marking)**:
  - **Section A (Q1-Q40)**: 40 standalone MCQs covering Vedic maths and approximations, number classification, percentages, ratio and proportion, ages, variation, averages, data sufficiency, odd one out, and analogy.
  - **Section B (Q41-Q80)**: 8 caselets of 5 sub-questions each in a 52%/48% desktop split view with structured sticky-header tables, footnotes, directions, and per-caselet tabs.
- **Rough Sheet Drawer**: Slide-over freehand HTML5 drawing canvas (mouse and touch) with color swatches, eraser, and text scratchpad. Toggle anytime with `R`.
- **Keyboard Shortcuts**: `1-4` or `A-D` to select an option, `Enter` for next, `M` to mark for review, `R` to toggle Rough Sheet.
- **Results, Autopsy & Friend Challenge Codes**:
  - Score out of 80, accuracy, Match Points, Speed Bonus, Boss Matrix, XP bar, Rank progression (`Aspirant` to `Topper`), and Top 5 Time-Sinks.
  - Filterable Autopsy (`All`, `Wrong`, `Slow (>90s)`, `Marked`) with exact PDF shortcuts and caselet tables.
  - Base64url + checksum challenge cards for friendly side-by-side comparison on `/friends`.

## Scoring & Progression

- **Exam Score**: Count of correct answers out of 80 (never modified by streaks).
- **Neural Overdrive Points**: `10` Match Points per correct answer, `+20` Boss Bonus for 4/5 or `+40` for 5/5 in a Section B caselet, and `5` Speed Bonus points per correct answer under 60s multiplied by the active streak multiplier (`3+` = x1.5, `5+` = x2, `8+` = x3).
- **XP & Levels**: Overdrive awards `Match Points + Speed Bonus` XP; Simulator awards `5` XP per correct answer. Advancing from Level `n` to `n+1` requires `100 x n` XP.
- **Ranks**: Levels 1-4 Aspirant, 5-9 Candidate, 10-14 Analyst, 15-19 Strategist, 20+ Topper.

## Tech Stack

- React, TypeScript, Vite, Tailwind CSS
- Framer Motion, Lucide React, React Router
- Self-hosted `@fontsource/jetbrains-mono` and Web Audio API sound synthesis
- Vitest for unit and render verification

## Project Scripts

```bash
npm install          # Install dependencies
npm run dev          # Start local dev server
npm run validate:data # Validate src/data/mockSets.json schema and integrity
npm run check:style  # Run static content and style checks
npm run typecheck    # Run TypeScript compiler check
npm run lint         # Run ESLint (--max-warnings 0)
npm test             # Run Vitest unit and render tests
npm run build        # Run validate:data, check:style, typecheck, lint, and vite build
```

## Adding Future Mock Sets

Append a new set object following the schema in `src/data/mockSets.json` and run `npm run validate:data` to verify counts, sequential IDs (1-40 and 41-80), option letters, and table row lengths.

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for Vercel deployment, custom domain DNS setup, and SPA routing verification (`vercel.json` is included). See [LAUNCH_CHECKLIST.md](./LAUNCH_CHECKLIST.md) for pre-launch tasks.
