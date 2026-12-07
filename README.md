# Before They Crash website v2 (draft, not deployed)

Rebuild only with:

    python3 /workspace/btc-website-tools/build_v2.py

That writes into `/workspace/btc-website-v2/` only. Do not run `build.py` (that targets `/workspace/btc-website/`). Do not upload or deploy until Rory reviews.

## Adding a new free PDF

1. After Rory RN-approves the card, add a new dict to the `FREE` list in `/workspace/btc-website-tools/data.py`.
2. Leave `featured` off unless Rory wants the card on the home page. Set `new=True` on this week’s featured card only (and remove it from the previous one).
3. Put the card preview WebP at `assets/cards/<file>.webp` (same `file` stem as the PDF, without `.pdf`).
4. Rebuild with `build_v2.py`.
5. Insert a matching row in the Supabase `pdfs` table (`slug`, `title`, `drive_url`, `in_weekly_pool=true`) so the download gate can return the Drive URL.

The home page shows only items with `featured=True`. Free PDFs and resources live only on beforetheycrash.com. Set `featured=True` when Rory wants a card on the home page (including the weekly featured card).

## Pages

- `index.html` — skippable nurse intro, a prominent **Sign up free** button (swaps to “Signed in as &lt;first name&gt;” plus Log out), Follow along (Instagram + TikTok), featured free cards (including this week’s newest), a big **See all free PDFs** button, books, another **See all free PDFs** button above the footer.
- `free/index.html` — All Free PDFs: every card in `data.py` with a **Download** button (gated) and a **Details** link, plus the weekly counter / Unlimited badge, a Coming soon **Go unlimited, $4.99/mo** button, and Follow buttons.
- `free/<slug>.html` — one page per card, with a gated download.
- `terms.html` — Terms and Conditions (version 2026-11-28.2), including the Before They Crash Unlimited subscription section. Also linked from the footer and the signup form.
- `unsubscribe.html` — handles `?token=` from a future weekly email. Weekly emails are scaffolded but disabled; nothing is sent.

## Free PDF signup and weekly limit

Visitors must create a free account (first name, last name, email, password they choose) and agree to the Terms before a PDF will download. There is no payment to sign up. A returning visitor stays signed in on that browser (`persistSession` + `autoRefreshToken` in localStorage). The form also has a newsletter box, checked by default; unchecking it does not block the download.

Free accounts may download **2 PDFs per week**. The count resets Monday 00:00 America/Los_Angeles. The limit is enforced in a Supabase function (`request_pdf_download`), not only in the browser. Paid membership (`membership = 'paid'`) bypasses the limit; checkout for **Before They Crash Unlimited ($4.99/month)** is not live yet (Stripe needs to be reconnected), so the site button stays **Coming soon**.

## Supabase project

Accounts live in a **separate free-tier** project used only for this website:

- Project name: `btc-website-signups`
- Ref: `aukrpzgmprmuqlehrmwq`
- URL: https://aukrpzgmprmuqlehrmwq.supabase.co
- Dashboard: https://supabase.com/dashboard/project/aukrpzgmprmuqlehrmwq
- Signups table editor: https://supabase.com/dashboard/project/aukrpzgmprmuqlehrmwq/editor
- Confirm email setting: https://supabase.com/dashboard/project/aukrpzgmprmuqlehrmwq/auth/providers

The study-app project `before-they-crash-nclex` is not used by this site. Do not add website tables or triggers there.

Passwords are hashed by Supabase Auth and are never stored in the `signups` table (and must never be readable to the site owner). That table holds first name, last name, email, newsletter opt-in, `opted_in_at`, `terms_accepted_at`, `terms_version`, and membership fields, and is viewable in the dashboard. The site uses only the publishable (anon) key in `assets/supabase-config.js`. Row Level Security lets a visitor insert or read only their own signup row. Downloads go through `request_pdf_download`; the Drive URL is returned only after the function allows it.

Email confirmation is **intentionally on**, so a signup with a random or fake inbox cannot download. After signup, the site shows “Check your inbox to confirm your email” and a Resend confirmation button. Downloads unlock only after the address is confirmed and the visitor is signed in. A database trigger (`handle_confirmed_website_signup`) writes the `signups` row when confirmation happens; the site also upserts the row on first confirmed login as a fallback.

Set the Auth Site URL and Redirect URLs allow-list to the live site:

- Live site: https://beforetheycrash-sketch.github.io/beforetheycrash-site/
- Dashboard: https://supabase.com/dashboard/project/aukrpzgmprmuqlehrmwq/auth/url-configuration

There is no connector tool to write those Auth URLs. The site already sends `emailRedirectTo` to that live URL.

Built-in Supabase SMTP only delivers confirmation mail to members of the Supabase org, at a low hourly cap. Custom SMTP through Resend can send to real students, but it needs a domain Rory owns, with DNS (SPF/DKIM, and usually DMARC) verified in Resend. A github.io address cannot be verified as a sending domain. Domains cost money and need his approval. Do not buy one without that. Auth SMTP settings: https://supabase.com/dashboard/project/aukrpzgmprmuqlehrmwq/auth/providers (Authentication settings / SMTP). Weekly PDF emails are handled by the `weekly-pdf-email` Edge Function; the schedule is off and member sends stay blocked until `WEEKLY_EMAIL_ENABLED=true`.

The Terms page is a plain-English template for this site, not legal advice.

Recommended later hosting: GitHub Pages under the `beforetheycrash-sketch` account, same pattern as the teleprompter. Relative paths are already used.
