# Hajri: tuition attendance and fees (working prototype)
Open index.html in a browser (internet is needed for the QR library). Set your UPI ID under Owner > Settings.

Data stays in this one browser. There is no login. The owner PIN (1111 at first) and teacher PINs (the first is 2222) are checked in the browser only, so they are not real security, so do not use it with real students yet.

Before selling it: add Supabase Auth and database (schema.sql is a starting point), row security policies, and server-side fee and payment checks. Test the QR with your own UPI ID.
