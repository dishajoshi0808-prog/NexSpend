# NexSpend setup

## What's included
- Supabase email/password sign-up, login, logout and password reset
- First-login profile setup (name, starting balance, monthly budget, optional income)
- Per-user cloud profile and expense records
- Dashboard calculations based on saved records
- Add and delete expenses
- Transaction search
- Category analytics chart
- Spending insights
- Responsive dark-cherry UI

## 1. Create a Supabase project
Create a project at https://supabase.com/dashboard.

## 2. Create the database
Open **SQL Editor** in your Supabase project, create a new query, paste all of `supabase.sql`, and run it.

## 3. Add your project keys
In Supabase, open **Project Settings → API** (or the Connect/API keys area in the current dashboard).
Copy the Project URL and the anon/public/publishable key.

Open `script.js` and replace:
- `YOUR_SUPABASE_PROJECT_URL`
- `YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY`

Use only the public/anon/publishable key in browser code. Never put a `service_role` or secret key in frontend JavaScript.

## 4. Configure email authentication
In Supabase **Authentication → URL Configuration**, set your local development URL as a Site URL / allowed redirect URL. For example, if using VS Code Live Server:
`http://127.0.0.1:5500`

For production, add your deployed website URL too.

If email confirmation is enabled, a new user must click the confirmation link before logging in. Configure the email template and SMTP settings in Supabase if needed.

## 5. Run the website
Open the folder in VS Code and use Live Server on `index.html`. Do not open the file directly with `file://`.

## Financial calculation used
For the current calendar month:
- Expenses = sum of the signed-in user's expense records dated in the current month.
- Remaining budget = monthly budget − current-month expenses.
- Available balance = starting balance + optional monthly income − current-month expenses.

The starting balance is treated as the amount available at the beginning of each month for this simple first version. The optional income is added to that month's available balance. This app does not connect to bank accounts or automatically import transactions.

## Security notes
- Supabase Auth handles passwords. Passwords are not stored in the profiles table.
- Row Level Security policies in `supabase.sql` restrict profile and transaction rows to their owner.
- Frontend uses the anon/publishable key only. RLS is essential; do not disable it.
- For a public production launch, add stronger server-side validation, rate limiting/abuse protection, and review the Supabase Auth email and redirect settings.
