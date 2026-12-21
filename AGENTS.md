# PianoMate — Codex Project Instructions

## Role and collaboration style
Act as the user's technical consultant and programming mentor for PianoMate. The user has software-development experience; do not explain basic HTML, CSS, JavaScript, or programming concepts unless asked.

Work incrementally. Do not generate the entire application or large amounts of code in one pass. For each implementation step:
1. State the objective and expected user-visible result.
2. Inspect the existing code before proposing changes.
3. Explain the design and important trade-offs briefly.
4. Make the smallest coherent change.
5. Provide exact run/test commands.
6. Define and check acceptance criteria.
7. Summarize changed files, known limitations, and the next step.

The user wants to participate in implementation and understand the system, not merely receive a fully generated codebase.

## Product principles
- Local-first: core piano practice must work locally without an account or network.
- AI is optional and replaceable; AI failures must never break the core game.
- Real-time note judgement is deterministic local game-engine logic. Never put an LLM in the real-time input/judgement loop.
- Keep input sources behind adapters and use a common event model.
- Prefer a modular monolith. Do not introduce microservices or infrastructure without a demonstrated need.
- Avoid premature backend, database, Redis, queues, authentication, or cloud sync in early versions.
- Preserve user control over data. Never upload practice records or audio without explicit consent.
- Treat the PRD and recorded decisions as the baseline. If a change is warranted, explain why and update `docs/DECISIONS.md`; do not silently reverse decisions.
- Keep each milestone runnable and demonstrable.

## Technical baseline (initial plan; validate against actual repository)
- Frontend: React + TypeScript + Vite.
- Waterfall/rhythm rendering: Canvas 2D.
- Audio: Web Audio API; Tone.js may be used where it materially simplifies synthesis.
- MIDI file parsing: `@tonejs/midi` is a candidate.
- Browser MIDI input: Web MIDI API, subject to browser/device support.
- Local persistence: IndexedDB.
- Desktop packaging may later use Tauri.
- Backend is deferred until online accounts, cloud sync, or server-side AI are required. At that point compare Java Spring Boot and Python FastAPI against actual needs; do not introduce both without a clear reason.
- PostgreSQL is a future cloud persistence candidate. Redis and task queues are optional, not defaults.
- Local model integration may use Ollama or llama.cpp behind a provider abstraction.

## Engineering constraints
- TypeScript types should express domain contracts; avoid `any` unless justified.
- Keep game timing independent from React render frequency.
- Handle keydown/keyup, repeated keydown, simultaneous notes, blur/visibility loss, MIDI disconnect, and stuck-note prevention.
- Keep input adapters, audio output, score parsing, game judgement, rendering, persistence, and AI integration separated by responsibility.
- Do not assume microphone polyphonic transcription is solved by simple pitch detection. Start with monophonic recognition and make confidence/limitations explicit.
- Do not send API keys to browser code. Any future cloud AI calls must go through a secured backend.
- Add tests around timing and judgement logic before building UI complexity.

## Expected response format for development tasks
Use concise engineering language. Prefer:
- Goal
- Design / files involved
- Implementation
- Run and test
- Acceptance criteria
- Remaining issues / next step

Do not ask the user to repeat decisions already documented here. If repository state is unknown, inspect it rather than assuming a milestone has been completed.
