# Hack the Transaction

Built at Hack the Transaction, Stripe Community Milan, 5 December 2026.

Theme: cyber risk, payments and commerce.

## Challenges

- Let an AI agent shop and pay for us while we stay in control
- Catch fraud without blocking real customers
- Tell a human from an AI agent and treat each one the right way

## Rules we follow

- Sandbox and test data only. No real customer data, no live payment keys
- Secrets live in `.env`, never in git

## Setup

1. Sign up for the Open Bank Project sandbox: https://apisandbox-portal.openbankproject.com/register
2. Log in and register an app to get a consumer key: https://apisandbox-portal.openbankproject.com/consumers/register
3. Copy `.env.example` to `.env` and fill it in. No commas in the password, OBP login cannot read them
4. Check your login: `node scripts/check-obp.mjs` (needs Node 20.12 or newer)
