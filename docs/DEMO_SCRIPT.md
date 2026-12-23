# Demo script (about 8 minutes)

1. **Context (30 s):** "A small service-desk app: React front end, ASP.NET Core API, SQL database. Everything you see is live data."
2. **Security first (1 min):** open the app signed out → redirected to login. Try a wrong password, then sign in as `admin`. Mention: HttpOnly cookie, the API itself rejects anonymous calls (show `/swagger` → 401 on `/api/customers`).
3. **Dashboard (30 s):** four live counters from the API; click "Open orders".
4. **Customers (2 min):** search "glob"; create a new customer in the slide-over drawer (show validation by submitting empty, then a duplicate email, then success message); edit it (cancel and save both keep you on the list); try to delete one that has orders → friendly refusal.
5. **Service orders (2 min):** from the new customer page click "+ New order" (drawer, customer preselected), create it; show it as Pending; Start work → Completed; show that skipping steps is blocked by the API.
6. **Back to the dashboard (30 s):** the numbers moved.
7. **Resilience (1 min):** stop the API → error with Retry; start it → Retry works. Expire the session → graceful return to login.
8. **Under the hood (1 min):** layered architecture (controllers → services → EF Core), typed React service layer, tests, README.
9. **Next steps:** roles, paging, SQL Server/PostgreSQL, CI, anti-forgery, audit trail.
