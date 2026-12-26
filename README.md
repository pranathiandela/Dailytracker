# Daily & Weekly Habit Tracker

React + TypeScript + Vite, with Supabase (hosted Postgres) for accounts and data.

## Setup (about 10 minutes, once)

You need Node.js 20 or newer.

1. Create a free project at https://supabase.com.
2. In the project, open **SQL Editor**, paste all of `supabase/schema.sql`, press **Run**.
3. Copy `.env.example` to `.env`. From **Project Settings -> API Keys**, fill in the project URL
   and the **publishable** key. Never put the secret / service_role key in this app.
4. **Authentication -> URL Configuration**: set *Site URL* to `http://localhost:5173` and add
   `http://localhost:5173` under *Redirect URLs*. Password reset links need this.
5. For your own testing, you can turn off **Confirm email**
   (Authentication -> Sign In / Providers -> Email). Turn it back on before others sign up.
6. Run:

       npm install
       npm run dev

## Before other people use it

**Email (required for "Forgot password").** Supabase's built-in email sender is for testing only:
it sends only to members of your Supabase team, about 2 emails per hour. Add your own email
provider (for example Resend, Brevo or Postmark) under **Authentication -> Emails -> SMTP Settings**.

**Hosting.** `npm run build` creates `dist/`. Deploy it to Vercel, Netlify or similar, set the two
`VITE_...` variables there, and add your live address to Site URL and Redirect URLs.

## Moving data from the old version

In the old app: Settings -> Export data. In this app: Settings -> Import data.
Import replaces everything in your account.

## How progress is calculated

- Tasks: completed tasks / all tasks.
- Habits: ticked boxes / (7 x number of habits). A habit counts from the week you added it,
  or any earlier week where you ticked it.
- A week belongs to the month and year in which its Thursday falls.
- Month and year add up all their weeks. Empty and future weeks are left out.
- The current week counts while still in progress.

## Good to know

- New accounts start with sample data in the current week.
  Settings -> Delete all data and start empty removes it.
- With auto-save off, changes are kept only after pressing **Save**.
- If the same week is edited on two devices at once, the last save wins. Reload to see
  changes made elsewhere.
- Internet is required; there is no offline mode.

## Layout

    supabase/schema.sql    tables, per-user security, import/reset function
    src/auth/              sign in, sign up, forgot and reset password
    src/context/           app state and saving
    src/lib/               Supabase client and database calls
    src/components/        tracker, dashboard, profile, settings
