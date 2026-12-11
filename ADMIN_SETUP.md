# Admin Dashboard Setup

## Included files
- `admin.html`: admin sign-in and dashboard interface.
- `admin.css`: responsive dashboard styling.
- `admin.js`: Firebase Authentication, admin UID check, analytics and profile listing.
- `database.rules.json`: suggested Realtime Database security rules.

## One-time Firebase setup

1. Open Firebase Console and select project `singin-18deb`.
2. Open **Authentication → Users** and create/sign in with the account that should be the administrator.
3. Copy that account's Firebase **UID**.
4. Open **Realtime Database → Data**. Create a top-level `admins` node and add a child whose key is the exact admin UID and whose value is boolean `true`. Do not use the email as the key.
5. Open **Realtime Database → Rules** and publish the rules from `database.rules.json`.
6. Open `admin.html` (or the Admin dashboard link on the login page) and sign in with that approved account.

## Security notes

- The dashboard checks `admins/{uid}` after Firebase Authentication. It does not grant admin access based on a client-side email string.
- The rules deny access by default, let users read/write only their own `users/{uid}` profile, and let approved admins read/manage user profiles.
- Admin membership is intentionally not writable through the client. Add or remove admin UIDs manually in the Firebase Console using a trusted project-owner account.
- The Users table's **Remove profile** action deletes only the Realtime Database profile. It does not delete the Firebase Authentication account.
- Firebase web configuration values (including the web API key) identify the project; they are not a substitute for Database Rules. Keep privileged service-account credentials out of browser code.
- This is a static HTML/JavaScript project. No automated browser test or production deployment was run as part of this change.
