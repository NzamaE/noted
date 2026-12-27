# Noted: an AI organiser for messy notes

Paste in meeting notes or a voice-note transcript. Noted returns a short summary and action items, lets you check them, and keeps them all in one place.

## What it does

- Summarises notes and extracts tasks with owner, due date, priority and time estimate
- Flags a missing owner or date with "Check this" instead of guessing
- Lets you edit or delete tasks before saving
- Groups tasks into Overdue, Today, Upcoming and Done, with a Mine / All filter
- **Plan my day:** suggests what to do in the hours you have, and why
- Fills in the meeting title and project from your notes
- Groups tasks by project or due date
- Exports dated tasks to Google Calendar or Outlook (.ics)
## How to run it

You need Node.js, a free Supabase project and a free Gemini API key.

1. Clone the repository and run `npm install`.
2. In the Supabase SQL Editor, run `schema.sql`.
3. Create `.env.local` in the project root:

   ```
   SUPABASE_URL=your-project-url
   SUPABASE_SECRET_KEY=your-sb_secret-key
   GEMINI_API_KEY=your-gemini-key
   ```

4. Run `npm run dev` and open http://localhost:3000.

Use made-up notes. On Gemini's free tier, Google may use what you send to improve its products.

## Decisions and why

- **Next.js, Supabase and Gemini:** one TypeScript project for screens and server, with free tiers.
- **Review before saving:** the AI can be wrong, so nothing is stored until you check it.
- **A calendar in the prompt:** the model is given weekday names and dates, so it doesn't have to work them out.
- **Unknown stays unknown:** missing owners and dates are left empty and flagged.
- **A fallback model:** if the main model request fails, a lighter one is tried.
- **Plan checked in code:** the AI orders the tasks, and the code enforces the hour limit and drops repeats or unknown tasks.
- **Secret keys stay on the server.**

[Add in your own words: why you chose this problem and whether you would use it.]

## Sample notes

Three test inputs are in `samples/`: clear notes, messy notes and a voice-note transcript.

## How I used AI

- Claude: planning, code and debugging
- Figma Make: first UI design
- Gemini: summaries, task extraction and day planning inside the app

[Add in your own words: what you did yourself, how you checked the AI's work and what you learned.]

## Where the AI got it wrong

**A wrong date.** With a meeting date of 27 December 2026, the app dated "Friday" as 31 December, which is a Thursday. The fix was to put a calendar in the prompt.

[Add in your own words: how you confirmed the fix.]

Other cases:

- The setup SQL from my AI assistant left out table permissions, so saving failed until they were granted.
- Its `export const dynamic` line broke the build with my Next.js settings.

## Known limitations

- **No login.** Run it locally; don't host it publicly as it is.
- Priority isn't always consistent: a broken login was once marked medium.
- Time estimates vary between runs (60 and 120 minutes for the same task).
- "Before next Monday" is ambiguous, and the app picks one reading.
- Saving the same notes twice creates duplicates.
- Notes with no action items can't be saved.
- The summary is stored but not shown after saving.

## With more time

- Sign-in with per-user data
- A task details view showing the original notes
- Editing and deleting saved tasks
- Duplicate detection
- Reminders and a weekly planner
- Automated tests