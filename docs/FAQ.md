# Frequently Asked Questions

## General

**Q: What do I need to use these skills?**
A: You need an OpenClaw instance running, plus API credentials for the tools you want to connect (Gmail, Google Sheets, Stripe, and optionally Notion/Trello/Asana/Calendly). Full setup instructions are in `SETUP.md`.

**Q: Is this a subscription?**
A: No. One-time payment of $24.99. No recurring fees. You own the skills forever.

**Q: Can I customize the skills?**
A: Yes. The skills are configured via JSON. You can adjust triggers, timing, and templates. Full configuration reference is in `SKILLS.md`.

**Q: What if I'm not technical?**
A: We include step‑by‑step instructions. If you can copy/paste API keys, you can set this up. Most users are up and running in under 30 minutes.

**Q: Do you offer refunds?**
A: Yes, 30‑day money‑back guarantee. If the skills don't work as described, we'll refund you no questions asked. Contact support@yourdomain.com.

**Q: Are these skills updatable?**
A: Yes. You can modify the JavaScript code if you're comfortable. Future updates (if we release any) will be provided as new skill versions.

**Q: Will these work on my OpenClaw instance?**
A: These skills are built for OpenClaw v2.x. If you're running a recent version, they should work. Check compatibility in `README.md`.

---

## Installation

**Q: Where do I run `./installer.sh`?**
A: In the extracted bundle folder (where `installer.sh` lives). The script copies skills to your OpenClaw workspace. Ensure `OPENCLAW_WORKDIR` is set or run from your workspace root.

**Q: What if I already have a skill with the same name?**
A: The installer will overwrite existing skills with the same slug. Back up any customizations first.

**Q: How do I merge the config?**
A: We provide `openclaw-freelancer-suite-config.json`. Use `jq` to merge: `jq -s '.[0] * .[1]' ~/.openclaw/openclaw.json config.json > tmp && mv tmp ~/.openclaw/openclaw.json`. Or manually copy the `skills.entries` section.

**Q: Do I need to install npm packages for each skill?**
A: No. Skills are pure JavaScript and rely on OpenClaw's built‑in modules plus any external binaries you install (like `ffmpeg` if we add media processing later). The server requires `express`, `sqlite3`, `nodemailer`, `stripe` – those are only for the delivery server, not the skills themselves.

---

## Configuration

**Q: I don't use Notion/Trello/Asana. Can I still use Client Onboarding?**
A: Yes. Disable the PM tool integration in the config (`"pmtools": []`). The skill will still send the welcome email and questionnaire.

**Q: How do I get Google Sheets API credentials?**
A: Create a service account in Google Cloud Console, download the JSON key, and share your sheet with the service account email. Set `GOOGLE_SHEETS_CREDENTIALS` to the path of that key.

**Q: What if I want to use a different email provider?**
A: Update the `nodemailer` transport in the skill code. For now, skills use Gmail API via your `GMAIL_CREDENTIALS`. For high volume, consider Resend (SMTP) or SendGrid.

**Q: Can I change the reminder times?**
A: Yes. Edit each skill's config in `openclaw-freelancer-suite-config.json`. For cron‑based skills, you can adjust the cron expression in the skill's `skill.json` (but that requires code edit).

---

## Troubleshooting

**Q: A skill isn't running. How do I check?**
A: Open `freelancer-dashboard.html` to see status. Check your OpenClaw agent logs for errors. Ensure the skill is `"enabled": true` in your config.

**Q: I'm getting "permission denied" errors on Google Sheets.**
A: Verify the service account email has Editor access to the sheet. Also ensure the credentials file path is correct and readable.

**Q: The Invoice Chaser is sending wrong amounts.**
A: The skill reads amounts from Stripe invoices. Ensure your Stripe invoices have correct amounts and are marked as "Open" (unpaid). The skill only chases unpaid invoices.

**Q: My Time Tracker reminder doesn't fire.**
A: Check that the cron schedule is correct in the skill definition. OpenClaw's cron runs in PT. Ensure your agent is running at that time.

**Q: The landing page shows "Your Stripe publishable key is not set".**
A: You need to replace `pk_test_YOUR_PUBLISHABLE_KEY` in `public/script.js` with your actual Stripe publishable key, then redeploy.

**Q: I paid but didn't receive the download email.**
A: Check spam folder. Verify server logs for email errors. Ensure `SMTP_USER` and `SMTP_PASS` are correct. Contact support for manual delivery.

---

## Skills

**Q: Can I disable just one skill?**
A: Yes. In your OpenClaw config, set that skill's `"enabled": false`. The installer will still copy all skills, but only enabled ones will run.

**Q: Will the skills interfere with each other?**
A: No. Each skill operates independently with its own state file. They can share config values (like your Google Sheet ID) but don't conflict.

**Q: Can I use these skills if I'm not a freelancer?**
A: Some skills are tailored to freelancers (proposals, contracts), but others (Time Tracker, Invoice Logger, Content Repurposing) are useful for any solopreneur.

**Q: What's the difference between Invoice Chaser and Invoice Payment Logger?**
A: Invoice Chaser sends reminders to clients. Invoice Payment Logger records payments when they come in (via Stripe webhook). They complement each other: one chases, the other logs.

---

## Legal & Ethical

**Q: Are these skills compliant with data privacy laws?**
A: The skills process personal data (client emails, project info). You are the data controller. Ensure you have lawful basis to process (usually contract performance). Include this in your privacy policy.

**Q: Can I sell these skills to my clients?**
A: No. The license is for your own use only. You may not redistribute or resell the bundle. See `LICENSE`.

**Q: Do these skills store data on third‑party servers?**
A: Data is stored on your own machine (OpenClaw workspace) and in your Google Sheets/Stripe/Notion accounts. We do not collect or store any of your data.

---

## Technical

**Q: What OpenClaw version is required?**
A: v2.0.0 or later. Skills use OpenClaw's modern skill manifest format (SKILL.md with YAML frontmatter).

**Q: Can I modify the skills?**
A: Yes, MIT licensed. Feel free to adapt. If you improve them, consider contributing back to the community.

**Q: How do I see the logs?**
A: Each skill writes logs to its `.state/*.json` file. The dashboard (`freelancer-dashboard.html`) shows recent activity if enabled in your agent.

**Q: What happens if my Vercel server restarts?**
A: The SQLite DB (`purchases.db`) is ephemeral on serverless platforms. For production use, migrate to a managed DB (Supabase, Neon). For low volume (<100 sales/month), you can accept occasional data loss during deploys. The license keys remain valid; you may need to re‑issue downloads if DB resets.

---

Stuck? Check `TROUBLESHOOTING.md` for error messages and fixes.