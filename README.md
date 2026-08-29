# Built Young Daily News Check-in

This project is a Vite + React app for the Built Young Daily News Check-in public student page and a protected admin dashboard.

## Local development

```bash
npm install
npm run dev
```

## Environment setup

Create a `.env` file in the project root with your Supabase values:

```bash
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

## Admin access

1. Open your Supabase project.
2. Go to Authentication > Users.
3. Add a new Email/Password admin user.
4. Sign in at `/admin`.

## Dashboard URLs

- Student page: `/`
- Admin login: `/admin`
- Admin dashboard: `/admin/dashboard`

## Supabase table and RLS

The student submission table should be named `daily_checkins` with these expected fields:

- `id`
- `student_name`
- `completed`
- `news_highlight`
- `checkin_date`
- `created_at`

The SQL file in `supabase/admin-policies.sql` includes the recommended RLS setup:

- anonymous/public users can `INSERT`
- authenticated users can `SELECT`
- no public `SELECT` policy is created
- RLS remains enabled

## Notes

- Students do not need an account to submit their check-in.
- Only the admin dashboard requires authentication.
- The public page should insert responses into `daily_checkins` and the admin dashboard should read them through the authenticated Supabase session.
