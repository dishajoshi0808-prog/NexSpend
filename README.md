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



## Financial calculation used
For the current calendar month:
- Expenses = sum of the signed-in user's expense records dated in the current month.
- Remaining budget = monthly budget − current-month expenses.
- Available balance = starting balance + optional monthly income − current-month expenses.


## Security notes
- Supabase Auth handles passwords. Passwords are not stored in the profiles table.
- Row Level Security policies in `supabase.sql` restrict profile and transaction rows to their owner.
- Frontend uses the anon/publishable key only. RLS is essential; do not disable it.
- For a public production launch, add stronger server-side validation, rate limiting/abuse protection, and review the Supabase Auth email and redirect settings.
