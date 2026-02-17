# ATC Radio Trainer — Project Handoff Notes for Claude

This file is for Claude Code to pick up context when resuming work on this project.

---

## How to Run

1. Press `Win + R`, type `cmd`, hit Enter
2. Type the following commands:

```cmd
cd "C:\Godot Games\Traffic_Control"
npm install
npm run dev
```

3. Open **http://localhost:3000** in Chrome

> `npm install` only needed the first time or after pulling new changes. After that, just `npm run dev`.

---

## 🔴 CRITICAL NEXT PRIORITY — Admin Interface + Database

The app currently uses hardcoded scenarios in `lib/scenarios.ts`. The top priority for scaling is:

### What to build
1. **Database** — migrate scenarios out of the flat file into a real database so they can be managed without code changes
2. **Admin UI** — a `/admin` section in this same Next.js app where a logged-in admin can create, edit, and delete scenarios via forms (no code required)
3. **Auth** — protect the admin routes so only authorized users can access them

### Why this matters
Once built, a non-developer (flight instructor, curriculum designer) can add/edit scenarios and grading criteria independently. That is what makes this a real scalable product vs. a developer-only tool.

### Recommended tech stack (all in one service)
- **Supabase** — handles Postgres database + Auth + file storage (free tier, hosted)
- Admin UI built as `/admin` pages in this existing Next.js app (no separate codebase)
- Future real audio clips stored in Supabase Storage

### Rough effort estimate
| Feature | Effort |
|---|---|
| Add Supabase DB + migrate hardcoded scenarios | 1 day |
| Admin login page | Half day |
| Admin scenario editor (create/edit/delete forms) | 1–2 days |
| TTS preview inside the editor | 2 hours |
| User score history / leaderboard | 1 day |

### Order of operations when resuming
1. Set up Supabase project, get `SUPABASE_URL` and `SUPABASE_ANON_KEY`
2. Create `scenarios` and `grading_criteria` tables in Supabase
3. Seed them with the 5 existing hardcoded scenarios
4. Replace `lib/scenarios.ts` reads with Supabase queries
5. Build `/admin` login using Supabase Auth
6. Build scenario editor forms under `/admin/scenarios`

---

## What This Is

A web-based Air Traffic Control (ATC) radio call training app. Users practice FAA standard radio phraseology by:
1. Reading a scenario context
2. Listening to an ATC transmission (text-to-speech via Web Speech API)
3. Speaking their readback (recorded via browser MediaRecorder API)
4. Getting AI-graded feedback (Whisper transcription → Claude grading)

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS
**Node requirement:** Node 18 (the WSL environment runs v18.19.1 — do NOT upgrade to Next.js 15/16 without upgrading Node first)
**Config note:** Use `next.config.js` not `next.config.ts` — Next.js 14 on Node 18 does not support the `.ts` config extension.

---

## Environment Setup

```bash
cd "C:\Godot Games\Traffic_Control"   # Windows path
# WSL path: /mnt/c/Godot Games/Traffic_Control

npm install       # Install deps
npm run dev       # Start at http://localhost:3000
npx tsc --noEmit  # Type check
```

### API Keys — `.env.local`

```
OPENAI_API_KEY=your-openai-api-key-here
ANTHROPIC_API_KEY=your-anthropic-api-key-here
```

- **OpenAI key** → used for Whisper speech-to-text (`/api/transcribe`)
- **Anthropic key** → used for Claude grading (`/api/grade`)
- Keys are **never** exposed to the browser — all API calls go through Next.js API routes
- App loads and TTS/PTT work without keys; API calls return a clear error message

---

## File Structure

```
Traffic_Control/
├── app/
│   ├── layout.tsx                  # Root layout: nav bar, dark theme shell, footer
│   ├── page.tsx                    # Home page: hero, feature grid, CRAFT reference
│   ├── globals.css                 # Tailwind imports + cockpit CSS vars + scanline effect
│   ├── scenarios/
│   │   └── page.tsx                # Scenario browser — grouped by difficulty
│   ├── training/
│   │   └── [id]/
│   │       ├── page.tsx            # Server component — looks up scenario, 404s if missing
│   │       └── TrainingClient.tsx  # "use client" — full interactive training state machine
│   └── api/
│       ├── transcribe/
│       │   └── route.ts            # POST: base64 audio → OpenAI Whisper → transcript text
│       └── grade/
│           └── route.ts            # POST: transcript + scenarioId → Claude → GradingResult JSON
├── components/
│   ├── ATCPlayer.tsx               # Plays ATC script via Web Speech API (SpeechSynthesis)
│   ├── PushToTalkButton.tsx        # PTT: mouse hold / touch hold / spacebar hold
│   ├── GradingResults.tsx          # Full results view: grade, score bar, comparison, actions
│   └── ScoreBreakdown.tsx          # Per-criterion scored bars with individual feedback
├── lib/
│   └── scenarios.ts                # 5 hardcoded Scenario objects + getScenarioById()
├── types/
│   └── index.ts                    # All TypeScript interfaces and union types
├── next.config.js                  # Minimal Next.js config (must be .js not .ts on Node 18)
├── tailwind.config.ts              # Custom cockpit color palette + animations
├── postcss.config.js
├── tsconfig.json
├── package.json                    # name: "atc-radio-trainer" (lowercase to avoid npm error)
├── .env.local                      # API keys (gitignored)
├── .gitignore
└── claude.md                       # This file
```

---

## Architecture — Training Loop

```
TrainingClient.tsx manages TrainingPhase state:

  "intro"       User sees scenario context + ATC player
      ↓  (plays ATC)
  "listening"   ATC playback complete, PTT unlocked
      ↓  (holds PTT)
  "recording"   MediaRecorder active, timer ticking
      ↓  (releases PTT)
  "processing"  → /api/transcribe (Whisper) → /api/grade (Claude)
      ↓  (APIs respond)
  "results"     GradingResult displayed, can Try Again or pick new scenario
```

---

## The 5 Training Scenarios

All defined in `lib/scenarios.ts`. Each scenario has: `id`, `title`, `category`, `difficulty`, `callsign`, `tags`, `context`, `atcScript`, `expectedResponse`, `gradingCriteria[]`.

| id | Title | Category | Difficulty |
|----|-------|----------|------------|
| `clearance-001` | IFR Clearance Readback | clearance | intermediate |
| `ground-001` | Ground Taxi Instructions | ground | beginner |
| `tower-001` | Takeoff Clearance | tower | beginner |
| `approach-001` | Frequency Change Handoff | approach | beginner |
| `atis-001` | ATIS Acknowledgment — Initial Ground Contact | atis | beginner |

### Adding New Scenarios

Add a new `Scenario` object to the array in `lib/scenarios.ts`. No database or migration needed — the app picks it up immediately. Minimum required fields:

```typescript
{
  id: "unique-id",           // Used in URL: /training/unique-id
  title: "...",
  category: "ground",        // clearance | ground | tower | approach | departure | atis
  difficulty: "beginner",    // beginner | intermediate | advanced
  callsign: "N12345",
  tags: ["Ground", "Taxi"],
  context: "...",            // Shown to user before they hear ATC
  atcScript: "...",          // Spoken by TTS
  expectedResponse: "...",   // Shown after grading as ideal answer
  gradingCriteria: [
    {
      id: "unique-criterion-id",
      label: "Criterion Name",
      description: "What is being checked",
      maxPoints: 25,
      isCritical: true,      // Optional: true = wrong answer → auto-fail
    }
  ]
}
```

---

## API Routes

### `POST /api/transcribe`
**Request body:**
```json
{ "audioBase64": "<base64 string>", "mimeType": "audio/webm" }
```
**Response:**
```json
{ "transcript": "November one two three four five..." }
```
Uses OpenAI Whisper model `whisper-1`. Audio comes from browser MediaRecorder as base64-encoded blob.

### `POST /api/grade`
**Request body:**
```json
{ "transcript": "...", "scenarioId": "ground-001" }
```
**Response:**
```json
{
  "result": {
    "overallScore": 85,
    "letterGrade": "B",
    "passed": true,
    "feedback": "...",
    "criticalError": null,
    "idealResponse": "...",
    "userResponse": "...",
    "criteriaScores": [...]
  }
}
```
Uses Anthropic `claude-3-5-haiku-20241022`. Claude is prompted to return **only** valid JSON — no markdown wrapper. Parse errors are caught and return a 500.

---

## Design System — Cockpit Theme

Custom color palette in `tailwind.config.ts`:

| Token | Hex | Usage |
|-------|-----|-------|
| `cockpit-bg` | `#0a0e1a` | Page background |
| `cockpit-panel` | `#0f1629` | Cards, nav, panels |
| `cockpit-border` | `#1e2d4a` | Borders, dividers |
| `cockpit-green` | `#00ff88` | Primary accent, passing grades |
| `cockpit-amber` | `#ffb700` | Section labels, warnings |
| `cockpit-blue` | `#1e90ff` | CTAs, links, active states |
| `cockpit-red` | `#ff4444` | Errors, recording indicator, failing grades |
| `cockpit-muted` | `#4a5568` | Secondary text |

Subtle scanline overlay applied via `body::before` in `globals.css`.

---

## Known Limitations / TODOs

- **No real audio files** — ATC script uses browser TTS (`SpeechSynthesis`). Real `.mp3` clips should replace this eventually. See `ATCPlayer.tsx` — swap `speak()` for an `<audio>` element.
- **No database** — scenarios are hardcoded. Add a database (e.g., Supabase) to store user scores over time.
- **No auth** — no user accounts. All sessions are stateless and local.
- **No user history** — scores are not saved between sessions.
- **MediaRecorder MIME type** — browser support varies. The app tries `audio/webm;codecs=opus` → `audio/webm` → `audio/ogg` → `audio/mp4` in order. Whisper accepts all of these.
- **TTS voice quality** — Web Speech API voices vary by OS/browser. Chrome on Windows tends to have better voices.
- **Node 18 constraint** — the WSL environment runs Node 18.19.1. Next.js 14.2.x is the last version that reliably supports Node 18. Do not upgrade `next` past `14.x` without first upgrading Node to 20+.

---

## Git / GitHub

- **Remote:** `https://github.com/Cort404/ATC.git`
- **Branch:** `main`
- `.env.local` is gitignored — never commit API keys

---

## Grading Logic (Claude prompt summary)

Claude is given: scenario context, ATC script, expected response, student's actual response, and the list of grading criteria with point values. It scores each criterion 0–maxPoints, flags any critical errors, and returns structured JSON. The prompt instructs:
- Critical errors cap the overall score at 59 (auto F)
- Overall score = sum of criterion scores
- Letter grades: A ≥ 90, B ≥ 80, C ≥ 70, D ≥ 60, F < 60
- Passed = score ≥ 70 AND no critical error

See full prompt in `app/api/grade/route.ts`.
