# Run this before the demo (none of it has been run against the real backend)
- [ ] `backend/setup` builds, creates the migration and seeds
- [ ] Register, log in, open Profile
- [ ] Search, filter by category, page, open a product, see alternatives
- [ ] Add to cart, check out with and without a prescription note
- [ ] Stock drops; two browsers buying the last item: only one succeeds
- [ ] Customer cancels a pending order; stock returns
- [ ] Admin approves, rejects with reason, dispatches, delivers
- [ ] Dashboard and revenue match the delivered orders
- [ ] Invoice downloads as a readable PDF
- [ ] Category and product create, edit, delete; low-stock warning
- [ ] Check every page at phone width
- [ ] Take screenshots for the project report

## Known limitations
- Order times are stored in UTC but returned without a zone marker, so times near midnight may show the previous date.
- Two registrations with the same email at the same instant would give a 500, not a 409.
- The cart is per browser, not per account.
- Project report and screenshots are not written; nothing was pushed to GitHub.
