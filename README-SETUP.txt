PRATHYUSH N PORTFOLIO — PRIVATE ANALYTICS UPDATE
================================================

Files included
--------------
index.html             Updated portfolio with consent-based analytics loader
style.css              Your existing stylesheet (preserved)
script.js              Your existing site interactions (preserved)
analytics.js           Anonymous visitor and interaction tracking
admin.html             Private owner dashboard login and interface
admin.js               Supabase authentication and dashboard queries
supabase-setup.sql     Database table, indexes and Row Level Security policies

IMPORTANT: Supabase setup is required before tracking/dashboard data works.
GitHub Pages is static hosting and cannot provide private server-side storage
or authentication by itself.

SETUP
-----

1. Create a Supabase project at https://supabase.com/.

2. In Supabase > Authentication > Users, create your own administrator user.
   Confirm the email if your project requires confirmation. Copy that user's
   Auth UID.

3. Open supabase-setup.sql. Replace YOUR_ADMIN_AUTH_USER_UUID with the exact
   Auth UID from step 2. Run the entire SQL script in Supabase > SQL Editor.

4. In Supabase project settings, find the Project URL and anon/public key.
   Replace the two placeholders in BOTH analytics.js and admin.js:
     https://YOUR-PROJECT.supabase.co
     YOUR_SUPABASE_ANON_KEY

   Use only the anon/public key. NEVER put the service_role key in browser code,
   GitHub, or any public repository.

5. In Supabase Authentication settings, configure the site URL and redirect URL:
   https://prathyush123.github.io
   https://prathyush123.github.io/-prathyush-portfolio/admin.html

6. Upload/replace the files in the ROOT of your existing GitHub repository:
   index.html, style.css, script.js, analytics.js, admin.html, admin.js.
   Keep the existing README if you prefer, or replace it with this one.
   Also upload supabase-setup.sql for your own setup reference.

7. Wait for GitHub Pages to deploy. Visit:
   Public site:
   https://prathyush123.github.io/-prathyush-portfolio/
   Private dashboard:
   https://prathyush123.github.io/-prathyush-portfolio/admin.html

8. Open your public site in a fresh/private browser window. Accept the analytics
   notice and browse sections/click links. Then sign in to admin.html using the
   administrator email and password created in Supabase.

WHAT IS TRACKED
---------------
- Page views and first view of each portfolio section per page load
- Project-card interactions
- Email and LinkedIn link clicks
- PDF links (if you add a resume PDF link later)
- Button/link clicks
- Scroll-depth milestones
- Contact form focus and submit events (not the message/name/email contents)
- Device category, browser family and referrer hostname
- Anonymous visitor and session IDs

CONSENT
-------
Tracking starts only after a visitor chooses "Allow analytics". Choosing
"No thanks" prevents analytics events from being sent. The visitor choice is
stored in local browser storage. Provide any additional privacy notice required
for your circumstances and applicable law.

SECURITY NOTES
--------------
- The dashboard uses Supabase Auth; a secret/hidden URL is not treated as security.
- Database SELECT is restricted by Row Level Security to the configured admin UID.
- Public INSERT is needed for anonymous browser tracking. The public anon key is
  not a secret; the RLS policy is the access control.
- This basic direct-to-database ingestion can be spammed by a determined attacker.
  For stronger production protection, move event ingestion to a Supabase Edge
  Function with rate limiting and validation.
- Never store a service-role key in frontend files.
- Do not collect precise location, IP addresses, form contents or sensitive data.
- Dashboard's "active visitors" is an estimate based on a visitor event in the
  last five minutes; it is not a guaranteed live-presence connection.

TROUBLESHOOTING
---------------
- No data: verify consent was accepted, Supabase URL/key are set in both JS files,
  and the SQL script ran successfully.
- Dashboard cannot load events: verify the admin UID in the SELECT policy matches
  the signed-in Supabase Auth user's UID.
- Login fails: verify the user exists, email is confirmed if required, and the
  redirect/site URLs are configured.
- If the Supabase credentials are not configured, the website remains usable but
  analytics will not be sent.
