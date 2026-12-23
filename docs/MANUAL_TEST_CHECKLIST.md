# Manual test checklist

Start API + frontend (see README). Tick each item.

## Authentication
- [ ] Opening `/customers` while signed out redirects to the login page.
- [ ] Wrong password shows "Invalid username or password." and clears the password.
- [ ] Empty fields show a validation message without calling the API.
- [ ] Valid login lands on the page you originally requested; your name shows in the nav.
- [ ] Refreshing the browser keeps you signed in.
- [ ] Log out returns to login; the Back button does not reveal data (API calls return 401).
- [ ] Session expiry: sign out via another tab or wait 30 min, then click any nav link → login page with "session expired" notice.
- [ ] Anonymous request to `/api/customers` returns 401 (also try in Swagger).

## Dashboard
- [ ] Four cards load from the API; numbers match the lists. Cards link to their lists.
- [ ] Stop the API and reload → clear error with Retry; restart API and Retry works.

## Customers
- [ ] List shows loading state, then rows. Search by name, email, code narrows results; nonsense shows "No customers match your search."
- [ ] Create with empty form → field errors. Invalid email/phone → errors. Duplicate email → server message.
- [ ] "+ New customer" opens a slide-over drawer; the X or Cancel close it without leaving the list.
- [ ] Valid create → drawer closes, a green success message shows the new `CUST-` code, and the new row appears in the list.
- [ ] Edit (from the list and from the detail page) opens the drawer pre-filled; Save updates the data and shows a message; Cancel discards and you stay on the same page.
- [ ] Delete shows confirmation; Cancel keeps the customer; Confirm removes it with a green success message.
- [ ] Deleting a customer that has orders shows the 409 explanation as a red message and keeps the customer.
- [ ] Inactive customer: "+ New order" hidden on its detail page and not selectable in the order form.

## Service orders
- [ ] List shows rows; search by order number, title, customer name; status filter works; `?status=Completed` deep link works.
- [ ] "+ New order" (list, dashboard and customer page) opens a drawer; it requires customer and title; success shows a message with the new `SO-` number, and the order starts as Pending.
- [ ] Details page: Pending → "Start work" → In progress → "Mark completed" → Completed (no more buttons).
- [ ] "Move back to pending" works from In progress.
- [ ] Dashboard counts change accordingly.

## Responsive / accessibility
- [ ] At phone width the tables scroll horizontally and forms remain usable.
- [ ] Every input has a label; Tab order is logical; Cancel closes the delete dialog and the drawers.
