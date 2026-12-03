# IMPACT UNISEX GYM

Public website and owner desk for IMPACT UNISEX GYM, Sindewahi.

## What the owner can do

Sign in from **Owner** in the footer. The first account becomes the owner. Google, X, or email can be used. Later sign-ins do not get the desk unless they are that owner.

From the desk the owner can:

- Read, update, and delete membership and contact enquiries
- Review self-registered accounts, verify the person, and activate gym membership; pause or reactivate members and view their streaks
- Review each member's date-by-date attendance calendar and monthly attendance rate
- Publish or hide training programs and membership plans
- Change homepage lines, about sections, hours, phone, address, and search text
- Upload gym photographs and approve real member quotes

Nothing on the public site is a payment. Forms only create an enquiry.

Anyone can explore the public website. From **Member Check-in**, a visitor can
create an account with an email and password or sign in with Google or X. New
accounts do not receive gym-member access automatically: the owner must verify
and activate the account before its user can check in or appear on the
leaderboard. Check-ins are available Monday through Saturday, once per
India-local calendar day. Sundays do not break a streak; missing another open
day resets it, and the next check-in starts a new streak. The signed-in
leaderboard shows active members' current streaks and monthly check-ins.

## What is published at first

Verified details only: name, address, phone, Monday–Saturday hours, map, and the approved homepage lines. Sunday hours stay marked as not verified. Suggested programs exist as drafts and stay off the site until published. No prices or testimonials are invented.

## Data

The site stores content and enquiries in Postgres. On publish, the database is provisioned with the app. Photographs uploaded in the desk are stored with that data.

This build uses the app platform’s Postgres and sign-in rather than a separate Supabase project, so the forms and owner desk work without extra keys.

## Environment

The hosted app platform provisions the production database and authentication
variables. Local development works without a `.env` file and uses the
workspace's preview authentication and embedded database. Optional
self-hosting overrides are documented in [.env.example](./.env.example); keep
real credentials in your local ignored `.env` file or deployment environment,
never in source control.
