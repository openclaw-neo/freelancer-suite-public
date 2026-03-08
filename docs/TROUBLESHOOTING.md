# Troubleshooting Guide

Common errors and their fixes for the Freelancer Automation Suite.

---

## Installation Issues

### Error: `installer.sh: line X: cp: cannot stat 'skills/*/': No such file or directory`

**Cause:** You're running the installer from the wrong directory or the skills folder is missing.

**Fix:** Ensure you're in the extracted bundle root (where `installer.sh` and `skills/` folder reside). Run `ls` to verify `skills/` exists.

---

### Error: `Node.js not found`

**Cause:** Node.js 18+ is not installed or not in PATH.

**Fix:** Install Node.js from https://nodejs.org or use a version manager like nvm. Verify with `node -v`.

---

### Error: `Permission denied` when running `installer.sh`

**Cause:** Script not executable.

**Fix:** Run `chmod +x installer.sh` and try again.

---

## OpenClaw Configuration

### Error: `Skill "scope-creep-guard" failed to load: Skill manifest invalid`

**Cause:** `skill.json` missing required fields or malformed JSON.

**Fix:** Check the skill's `skill.json` for syntax errors. Run `jq . skill.json` to validate. Ensure it has `"id"`, `"name"`, `"description"`, `"version"`, `"triggers"`.

---

### Error: `Module not found: openclaw` in skill code

**Cause:** Skill is trying to `require('openclaw')` but the module is not available in the skill's runtime.

**Fix:** OpenClaw skills use a built‑in API; do not `require('openclaw')`. Instead, use the global `agent` object and exported functions. See existing skill examples. Remove any `require('openclaw')` statements.

---

### Skill not appearing in agent

**Cause:** Skill not enabled in `openclaw.json` or placed in wrong directory.

**Fix:**
1. Verify skill folder exists in `<workspace>/skills/<skill-name>/`
2. Ensure `openclaw.json` has entry: `"skills": { "entries": { "<skill-id>": { "enabled": true } } }`
3. Restart OpenClaw agent: `openclaw gateway restart` or send `/restart`

---

## Google Integrations

### Error: `Error: invalid_grant: Invalid email or grant`

**Cause:** Gmail API credentials invalid or not authorized.

**Fix:** Re‑create OAuth2 credentials or service account key. For service accounts, ensure domain‑wide delegation is enabled and the user has granted access. Test with a simple Gmail read script first.

---

### Error: `Google API error: 403: The caller does not have permission`

**Cause:** Service account email not shared on the Google Sheet.

**Fix:** Open your Google Sheet, share it with the service account email (e.g., `my‑service‑account@project.iam.gserviceaccount.com`) with Editor rights.

---

### Error: `Google API error: 404: File not found`

**Cause:** Sheet ID is wrong or the service account lacks access.

**Fix:** Verify the sheet ID from the URL (`https://docs.google.com/spreadsheets/d/<ID>/edit`). Ensure the sheet is shared with the service account.

---

## Stripe Integrations

### Error: `No such token: sk_test_xxxxx`

**Cause:** Stripe secret key is invalid or not set.

**Fix:** Check `STRIPE_SECRET_KEY` environment variable. Use correct key from Stripe Dashboard → Developers → API keys. Use test keys for testing.

---

### Error: `Invalid API Key provided: sk_live_xxxxx`

**Cause:** Using live keys in test mode or vice versa.

**Fix:** Ensure consistency: if your Checkout session uses test mode, use test keys. If live, use live keys. Also ensure the webhook secret matches the endpoint.

---

### Invoice Chaser not finding invoices

**Cause:** The skill queries Stripe for `status='open'` invoices. Your invoices may be marked `paid` or `void`.

**Fix:** Ensure invoices are in "Open" (unpaid) status. The skill skips paid ones. Also ensure you're querying the correct customer (some freelancers have many clients; the skill should filter by client email if configured).

---

## Email Delivery

### Error: `SMTP connection error`

**Cause:** SMTP credentials wrong or blocked.

**Fix:** Verify `SMTP_USER` and `SMTP_PASS`. For Resend, use API key as both. Check that your domain is verified in Resend. For Gmail, use App Passwords if 2FA enabled.

---

### Email not arriving (but server says "sent")

**Cause:** Spam filtering or using a "from" address not authorized.

**Fix:** Check spam folder. Ensure `DEFAULT_SENDER_EMAIL` is a domain you've authenticated with your SMTP provider. For Resend, verify the sender domain.

---

## Dashboard Issues

### Dashboard shows skill status as "unknown"

**Cause:** The dashboard reads from `.state/*.json` files. If those don't exist, status is unknown.

**Fix:** Run the skills at least once to generate state files. Or manually create `{}` in the state file.

---

### Config changes not reflecting

**Cause:** OpenClaw agent caches config; you need to restart.

**Fix:** Restart your OpenClaw agent after changing config: `openclaw gateway restart` or send `/restart`.

---

## Server Issues (Vercel)

### Error: `Error: Cannot find module 'express'`

**Cause:** Dependencies not installed during build.

**Fix:** Ensure `package.json` exists and lists `express`, `sqlite3`, `nodemailer`, `stripe`. Vercel runs `npm install` automatically. Check build logs for errors.

---

### Database not persisting across deploys

**Cause:** Vercel's file system is read‑only except `/tmp`. SQLite DB created at runtime is ephemeral.

**Fix:** For production, switch to a managed DB (Supabase, Neon, Railway PostgreSQL). Update `server.js` to use `pg` or `mysql2`. For low‑volume testing, accept occasional DB loss; you can re‑initialize on each deploy.

---

### Download returns "Bundle not found"

**Cause:** The `freelancer-suite.zip` file is not present in the expected location on the server.

**Fix:** Ensure the zip is in the project root (same level as `server.js`). The `vercel-build` script should copy it to the output. Check that the file is included in your deployment (not in `.gitignore`). The code tries multiple paths; if still failing, check Vercel's file system during build.

---

## Skill‑Specific

### Time Tracker Reminder: Telegram bot not responding

**Cause:** OpenClaw Telegram integration not configured or bot token missing.

**Fix:** Ensure your OpenClaw agent has Telegram plugin set up with a bot token. The skill sends prompts via the agent's messaging system; if Telegram isn't connected, you won't receive messages.

---

### Invoice Payment Logger not recording

**Cause:** Stripe webhook not reaching server or webhook secret mismatch.

**Fix:**
1. In Stripe Dashboard, ensure webhook endpoint URL is correct and event `invoice.paid` is selected.
2. Verify `STRIPE_WEBHOOK_SECRET` matches the webhook's signing secret.
3. Check server logs for webhook requests.
4. If using the bundled server, the `/webhook` route handles it.

---

### Review Solicitor: Review links are generic

**Cause:** You haven't configured platform‑specific URLs with placeholders.

**Fix:** In the skill config, set `platformUrls` (or similar) with your actual review page links. Some platforms (Google, Yelp) allow deep links with business ID. Research "direct review links" for each platform.

---

### Auto‑Proposal Generator: PDF is blank or malformed

**Cause:** PDF generation library not available or template variables missing.

**Fix:** The skill uses a placeholder PDF generator. For production, replace with a real library like `pdfkit` or `puppeteer`. Ensure all template variables are provided in the config (your name, rates, terms).

---

## Performance

### Skills are slow / time out

**Cause:** LLM calls or API requests taking too long.

**Fix:** Increase the skill's `timeout` in OpenClaw config. Optimize LLM prompts to be shorter. Cache results where possible.

---

### High token usage from thinking blocks

**Cause:** Skills may be using excessive `agent.think()` calls.

**Fix:** Review skill code. Remove unnecessary thinking blocks. Keep only high‑value reasoning. Use simple logic flows for deterministic tasks.

---

## Getting Help

If you're stuck:

1. Check the setup guide (`SETUP.md`) and skill reference (`SKILLS.md`)
2. Search this troubleshooting guide
3. Open an issue on GitHub (include logs, config snippets, error messages)
4. Contact support: support@yourdomain.com (include your license key)

---

*Last updated: 2026‑03‑07*