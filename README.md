# Noted: an AI organiser for messy notes

Paste or speak your notes. Noted returns a summary and action items, lets you check them, and helps you plan your day.

**Live demo:** [\[Link\]](https://noted-neon-alpha.vercel.app/welcome ) (click **Try the demo**, no sign-up needed)

## What it does

- Summarises notes and suggests a title and project
- Extracts tasks with owner, due date, priority and time estimate
- Flags a missing owner or date with "Check this", and lets you edit before saving
- Records voice notes in supported browsers
- Groups tasks by due date or project, with a Mine / All filter
- Shows the source notes behind each task
- **Plan my day:** orders your tasks to fit the hours you have, and says why
- **Ask Noted:** answers questions about your saved notes, with sources
- Exports dated tasks to a calendar file (.ics)
- Accounts and a temporary demo mode, with each user's data kept private

## How to run it

You need Node.js, a free Supabase project and a free Gemini API key.

1. Clone the repository and run `npm install`.
2. In the Supabase SQL Editor, run `schema.sql`.
3. In Supabase Authentication settings, turn on sign-ups and anonymous sign-ins, and turn off email confirmation.
4. Create `.env.local`:

   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   GEMINI_API_KEY=your-gemini-key
   ```

5. Run `npm run dev` and open http://localhost:3000.

Please use made-up notes. On Gemini's free tier, Google may use what you send to improve its products. Voice input may send audio to your browser's speech service.

## Decisions and why

- **Next.js, Supabase and Gemini:** one TypeScript project, on free tiers.
- **Review before saving:** the AI can be wrong, so you check its work first.
- **A calendar in the prompt:** the model gets weekday names and dates instead of working them out.
- **Unknown stays unknown:** missing owners and dates are flagged, not guessed.
- **Privacy in the database:** row level security limits users to their own rows.
- **Plan checked in code:** the AI orders tasks; code enforces the hour limit and drops unknown or repeated tasks.
- **A fallback model** if the first request fails.
- **AI limits** to protect the free quota.

<!----[Add in your own words: why you chose this design, and whether you would use it yourself.]----->

## Sample notes

See `samples/` for clear notes, messy notes and a voice-note transcript.

## How I used AI

- Claude: planning, code and debugging
- Google Stitch and Figma Make: UI design
- Gemini: summaries, extraction, planning and answers inside the app
- React Bits (Antigravity): the landing page animation

<!--[Add in your own words: what you did yourself, how you checked the AI's work and what you learned.]----->

## Where the AI got it wrong

**A wrong date.** With notes dated 27 December 2026, the app dated "Friday" as 31 December, a Thursday. I added a calendar to the prompt.

Other cases:

- A broken login was once marked medium priority.
- The assistant's setup SQL left out table permissions, so saving failed.
- Its plan code treated a 0-minute estimate as free, so the hour limit did nothing.

## Known limitations

- No password reset or email confirmation.
- The demo limit can be reset by starting a new demo; the app-wide limit still applies.
- Priority and time estimates can vary between runs.
- Phrases like "before next Monday" are ambiguous.
- Saving the same notes twice creates duplicates.
- A saved plan doesn't update when you tick off a task.
- Voice input doesn't work in every browser.
- Ask Noted only searches the 30 most recent notes.

## With more time

- Automated tests and CI
- Editing and deleting saved tasks
- Duplicate detection
- Reminders
- Search that scales beyond recent notes
- Photos of handwritten notes
