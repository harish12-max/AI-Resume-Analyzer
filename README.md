# AI Resume Analyzer & Skill Gap Finder

Step 1 foundation built with React (Vite), Tailwind CSS, and Firebase Auth/Firestore wiring.

## Setup

1. Install dependencies:
   - `npm install`
2. Copy env file:
   - `cp .env.example .env`
3. Fill Firebase credentials in `.env`.
4. Run app:
   - `npm run dev`

## Implemented in Step 1

- Vite + React base scaffold
- Tailwind CSS setup
- Modular folder structure under `src`
- Firebase app initialization (`auth` + `db`)
- Service layer for auth actions
- Login and signup pages with validation and error handling
- Protected dashboard route and auth persistence
- Navbar with profile menu and logout

## Notes

- Keep Firebase calls inside service/context layers only.
- Dashboard is intentionally a placeholder for next steps.
