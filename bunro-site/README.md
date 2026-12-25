# BUNRO website (live setup)
Menu site: `/`  (keep the chef address private; it is not linked anywhere)   ·   Chef login: `/chef-67srmetd7zoowp/`

1. Upload this whole folder to Netlify (drag & drop), Vercel or GitHub Pages. Nothing to build.
2. In Supabase (project "bunro") open Authentication > Users > Add user. Create the chef's email + password (tick "Auto Confirm User").
3. Authorise that user as chef (SQL editor, replace the email):
   insert into public.chefs (user_id) select id from auth.users where email = 'chef@example.com';
4. Authentication > Sign In / Providers: turn OFF "Allow new users to sign up".
5. Open yourdomain.com/chef-67srmetd7zoowp/ and sign in. Tap In stock / Sold out; the public menu updates live.

Security: the anon key in config.js is public by design. The database rules (RLS) only let users listed in `public.chefs` change anything.

## Orders and loyalty card
- Every website order is saved in Supabase. Prices, stock and discounts are calculated by the database, not the browser.
- Chef panel > Orders: tap "Mark completed" at pickup, then "Send loyalty card" (opens WhatsApp with the card ready).
- Chef panel > Loyalty offer: orders needed, discount %, maximum discount, minimum order.
- Database changes are in the project's migration "loyalty_and_orders" (supabase.sql only covers the first setup).
