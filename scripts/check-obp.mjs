// Checks that your Open Bank Project sandbox login works.
// Run from the repo folder: node scripts/check-obp.mjs

import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const envPath = join(dirname(fileURLToPath(import.meta.url)), '..', '.env');
const portal = 'https://apisandbox-portal.openbankproject.com';
const names = ['OBP_USERNAME', 'OBP_PASSWORD', 'OBP_CONSUMER_KEY'];

function fail(first, ...rest) {
  console.error(`Not working: ${first}`);
  for (const line of rest) console.error(`  ${line}`);
  process.exit(1);
}

if (typeof process.loadEnvFile !== 'function') {
  fail(`Node 20.12 or newer is needed. You have ${process.version}.`);
}
if (!existsSync(envPath)) {
  fail('no .env file yet.', 'Copy .env.example to .env and fill in the OBP lines.');
}
process.loadEnvFile(envPath);

const missing = names.filter((name) => !process.env[name]);
if (missing.length > 0) {
  fail(
    `missing in .env: ${missing.join(', ')}`,
    `Username and password: the ones you signed up with at ${portal}/register`,
    `Consumer key: log in, then register an app at ${portal}/consumers/register`,
  );
}

// OBP splits the DirectLogin header on commas and strips quote marks at the ends.
const unreadable = names.filter((name) => /,|^"|"$/.test(process.env[name]));
if (unreadable.length > 0) {
  fail(
    `${unreadable.join(', ')} has a comma, or a quote mark at the start or end.`,
    'OBP login cannot read these. Change it, then update .env.',
  );
}

const baseUrl = (process.env.OBP_BASE_URL || 'https://apisandbox.openbankproject.com').replace(/\/+$/, '');

async function call(path, directLogin, method = 'GET') {
  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', DirectLogin: directLogin },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    fail(`could not reach ${baseUrl}`, 'Check your internet and OBP_BASE_URL in .env.');
  }
  const body = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, body };
}

const { OBP_USERNAME: username, OBP_PASSWORD: password, OBP_CONSUMER_KEY: consumerKey } = process.env;

const login = await call(
  '/obp/v6.0.0/my/logins/direct',
  `username=${username}, password=${password}, consumer_key=${consumerKey}`,
  'POST',
);
if (!login.ok || !login.body.token) {
  fail(
    `login failed (${login.body.message || `HTTP ${login.status}`})`,
    'Check OBP_USERNAME, OBP_PASSWORD and OBP_CONSUMER_KEY in .env.',
    'New account? Click the link in the confirmation email first.',
  );
}

const me = await call('/obp/v6.0.0/users/current', `token=${login.body.token}`);
if (!me.ok) {
  fail(`logged in, but reading your user failed (${me.body.message || `HTTP ${me.status}`})`);
}

console.log(`OK: logged in to the OBP sandbox as ${me.body.username || username}`);
