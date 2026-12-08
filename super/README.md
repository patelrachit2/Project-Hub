# ProjectHub Super Admin — Professional Demo Build

This package contains the ProjectHub public landing page and Super Admin panel. The build is browser-based and uses localStorage/sessionStorage for persistence.

## Working areas
- Public pricing cards sync with Super Admin plan-card edits.
- Basic / Standard / Premium durations are automatic: 1 / 5 / 10 years.
- Subscription View and Edit are fully interactive.
- No manual subscription Renew action and no Reset Plans action.
- College CSV export is located on the Colleges page.
- Reports use live college/subscription data and render working canvas charts.
- Dashboard contains summary metrics and college overview only; the old System Data block is removed.
- Settings includes working password change, account details, notification preferences, session timeout, appearance density and system preferences.
- Login reads the current stored Super Admin password after it is changed in Settings.
- Public Join page is functional and stores onboarding requests locally.
- Navigation links are aligned with the current pages.

## Demo login
Username: `super_admin`
Initial password: `super@123`

After logging in, change the password from **Settings → Security**.

## Important
This is a front-end/local-storage demo, not a production backend. For production, connect authentication, college data, notifications, subscriptions/payments and onboarding requests to a secure server/database.


Recent UI update: removed the separate “My Profile” sidebar item because account details are available under Settings. The public subscription selection page reads the plan-card configuration saved by Super Admin → Subscriptions. The existing Continue to Payment redirect remains unchanged.
