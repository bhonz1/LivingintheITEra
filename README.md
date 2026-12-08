# Living in the IT Era — Learning Portal

An interactive learning portal for the **Living in the IT Era** course, built with
Next.js (App Router) + TypeScript, Bootstrap 5, and Supabase (PostgreSQL + Auth).

## Features

- Fixed header with scroll progress bar, collapsible mobile menu, and light/dark theme toggle
- Two-column hero with an interactive digital-safety scenario panel (Scenario / Clues / Feedback tabs)
- Eight core learning-area cards with concrete outcomes
- Course chapter catalog read live from Supabase (loading / empty / error states)
- Interactive practice playground: phishing clues, privacy settings, and source evaluation
- Student registration + student/admin login powered by Supabase Auth
- Server-enforced student and admin dashboards
- Expandable classroom policy cards, about preview, contact form, and footer

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create a Supabase project** at https://supabase.com, then copy `.env.example`
   to `.env.local` and fill in your keys (Project Settings → API):

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```

3. **Prepare the database** — the app expects these tables in Supabase:

   - `profiles` (one row per auth user: `id`, `role`, `full_name`,
     `student_number`, `course_section`)
   - `chapters` (`id`, `display_order`, `title`, `summary`, `duration`,
     `difficulty`, `icon`, `is_published`) — the homepage reads rows where
     `is_published` is true
   - `inquiries` (`name`, `email`, `subject`, `message`, `is_read`) —
     contact form submissions

   Set `role = 'admin'` on a profile row to grant admin access. Admins sign
   in at `/login/admin`; students at `/login/student`.

5. **Run the dev server**

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

## Project structure

```
app/                  App Router pages (home, login, registration, about,
                      contact, course-outline, dashboards, auth confirm)
components/home/      Landing page sections
components/layout/    Header and footer
components/forms/     Login, registration, and contact forms
components/ui/        Theme toggle
lib/constants.ts      Navigation, learning areas, policies, icon map
utils/supabase/       Browser / server Supabase clients + session refresh
proxy.ts              Supabase session refresh on each request (Next.js proxy)
```

## Notes

- The publishable key is safe for the browser. Never commit secret/service-role
  keys — privileged credentials stay server-side only.
- Chapter cards on the homepage come from the `chapters` table; if the table
  is missing or empty, the section shows an error or empty state with a retry
  action.
- Policy text lives in `lib/constants.ts` for easy instructor review and editing.
