# PianoMate

Local-first, AI-pluggable piano learning game.

## Project status
The product requirements and staged roadmap are documented. Check `docs/DEVELOPMENT_CONTEXT.md` and inspect the repository before assuming any milestone is complete.

## Documentation
- `AGENTS.md` — instructions for AI coding agents
- `docs/PRD.md` — product requirements
- `docs/ROADMAP.md` — milestone plan and acceptance criteria
- `docs/ARCHITECTURE.md` — initial architecture
- `docs/DECISIONS.md` — accepted technical decisions
- `docs/DEVELOPMENT_CONTEXT.md` — handoff context and current known status

## Initial setup (if frontend does not exist yet)

```powershell
mkdir PianoMate
cd PianoMate
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npm run dev
```

Then open the local URL printed by Vite.

## Development principle
Build one demonstrable milestone at a time. Keep the core game local and independent from AI/network availability.
