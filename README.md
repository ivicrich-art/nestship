# NESTSHIP — Shop Smart. Ship Easy.

A mobile-first React marketplace starter for the NESTSHIP project.

## Included in this starter
- Responsive marketplace homepage and product browsing/search
- Category filters and product cards
- Local shopping cart preview
- Digital-services catalogue placeholder
- Supabase email/password authentication integration
- Seller shop application and product submission scaffold
- Account and admin-workspace placeholder screens
- Environment-variable setup for Supabase

## Important: prototype status
This is a **frontend starter**, not a production marketplace. The shopping cart is stored in browser memory only. Checkout, Paystack, stored-value wallet, supplier vending, delivery integrations, real order creation, seller settlements, and admin approval workflows are not live. Do not accept real payments or customer funds through this prototype.

A trusted adult project owner should handle provider/business onboarding and review legal, security, and privacy requirements before any real financial services are enabled. A reusable stored-value wallet requires an appropriately licensed provider/partner; Paystack checkout alone does not create one.

## Run locally
1. Install Node.js on a computer.
2. Extract this ZIP.
3. In the project folder, run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Add the Supabase Project URL and Publishable key (not a secret/service-role key).
6. Run `npm run dev`.
7. Open the local address printed in the terminal.

## Supabase setup
The project uses:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

These are the Supabase project URL and publishable/anon key. Never place a Supabase secret/service-role key or a Paystack secret key in frontend code, a public repository, or a browser environment variable.

The starter expects the tables already created in your Supabase project:
`profiles`, `shops`, `categories`, `products`, `addresses`, `cart_items`, `wishlists`, `orders`, `order_items`, `payment_transactions`, `shipments`, `seller_commissions`, `seller_payout_requests`, `admin_users`, `service_categories`, `service_products`, `service_orders`, `service_transactions`.

Your existing schema may need additional row-level-security policies and server-side functions before writes/checkout are safe. Review every policy before production. The frontend does not use a service-role key.

## Deploy to Netlify
For a Vite app, set:
- Build command: `npm run build`
- Publish directory: `dist`
- Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

You can deploy the extracted project folder through Netlify's supported Git workflow or deploy the generated `dist` folder after building. Keep `.env.local` private; do not upload it to a public repository.
