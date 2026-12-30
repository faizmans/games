# Hajri Flutter app (core stage)

Included: class sign-in, subscription check, PIN login, sync with three-way merge, attendance, students (add, search), fees (create, UTR, cash, approve, reject), batches and teachers (add, assign), UPI settings, QR sharing, receipts, WhatsApp absence messages, student editing, and monthly fees from plans made on the web.

Offline: after one sign-in and sync with internet, the app opens and saves changes without internet, and uploads them when back online. A subscription check older than 7 days needs internet.

Not built yet: dashboard, delete, Excel export, audit log screen, owner PIN change after setup, creating monthly plans, past attendance, tablet layout.

## Run
    flutter create . --platforms=android,ios --project-name hajri
    flutter pub get
    flutter test
    flutter run --dart-define=SUPABASE_URL=https://vkdfjivhxvcokzbexesv.supabase.co --dart-define=SUPABASE_ANON_KEY=your_publishable_key

`flutter create` adds the android and ios folders. Delete the sample test/widget_test.dart it creates.
Use a separate test Supabase project with made-up data first. Class data is cached unencrypted on the device in this stage.
