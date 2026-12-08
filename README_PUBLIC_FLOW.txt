PROJECTHUB - PUBLIC + COLLEGE ONBOARDING FLOW

Included:
- index.html: animated public landing page
- login.html: role-based portal redirect page
- join.html: college registration
- admin-info.html: college admin registration
- subscription.html: 1 / 5 / 10 year plans
- payment.html: secure checkout UI
- payment-result.html: pending/verification step
- payment-success.html: demo verified registration
- admin-login.html: college admin login
- admin-dashboard.html: college admin preview
- super/: Super Admin panel with college management
- css/public.css: public UI system
- js/public.js: shared front-end state helpers

DEMO FUNCTIONALITY
The public flow uses localStorage so you can test redirects without a backend.
After demo payment verification, the registered college is injected into Super Admin -> Manage Colleges.

PRODUCTION PAYMENT
Do NOT use the demo verification in production. Connect payment.html to a real gateway such as Razorpay/Stripe/etc. The server must verify the gateway signature/status and only then create:
1. College
2. College Admin
3. Subscription
4. Payment transaction

Recommended database fields:
College: college_id, name, type, address, city, state, country, postal, status
Admin: admin_id, college_id, name, email, phone, password_hash, status
Subscription: college_id, plan, price, start_date, expiry_date, payment_status, subscription_status, transaction_id

The existing Student, Faculty and Admin folders from the supplied ProjectHUB project are preserved.


AUTHENTICATION RULES (UPDATED)
- Login requires role + registered university/school + credentials.
- University/school dropdowns are populated only from completed ProjectHub college onboarding records.
- College Admin is created only through the college registration/payment flow; there is no Admin signup page. The password is exactly the password entered during Admin Information.
- Super Admin has no signup page. Fixed demo credentials: username `super_admin`, password `super@123`.
- Student and Faculty can self-register only after selecting a registered university/school.
- This remains a front-end/localStorage demo; production authentication should use a server/database with hashed passwords and sessions.
