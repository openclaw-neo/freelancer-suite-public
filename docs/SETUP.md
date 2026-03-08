# Setup Guide – Freelancer Automation Suite

Follow these steps to get all 10 skills running on your OpenClaw instance.

## Before You Start

You should have:
- OpenClaw installed and running (test with `openclaw status`)
- A working OpenClaw agent (default or custom)
- Node.js 18+ if you want to modify skills (optional)

## Installation Steps

### 1. Extract the Bundle

The download you received is `freelancer-suite.zip`. Extract it to a folder, e.g.:

```bash
unzip freelancer-suite.zip -d ~/freelancer-suite
cd ~/freelancer-suite
```

### 2. Run the Installer

The installer copies all 10 skills to your OpenClaw workspace and creates config files:

```bash
chmod +x installer.sh
./installer.sh
```

What it does:
- Copies each skill to `~/openclaw-workspace/skills/` (or your `OPENCLAW_WORKDIR`)
- Creates `.env.freelancer-suite.example` with all required environment variables
- Generates `openclaw-freelancer-suite-config.json` with sensible defaults
- Copies the dashboard HTML to your workspace
- Creates `outputs/` directory for generated files

### 3. Set Up Environment Variables

Copy the example env file and fill in your actual credentials:

```bash
cp .env.freelancer-suite.example .env
```

Edit `.env` with your favorite editor. Required variables:

| Variable | Description | How to get |
|----------|-------------|------------|
| `GOOGLE_SHEETS_CREDENTIALS` | Path to Google service account JSON key | Google Cloud Console → IAM → Service Accounts |
| `GMAIL_CREDENTIALS` | Path to Gmail OAuth2 token or service account | Gmail API setup |
| `STRIPE_SECRET_KEY` | Stripe secret key (for Invoice Chaser, Payment Logger) | Stripe Dashboard → Developers → API keys |
| `DEFAULT_SENDER_EMAIL` | Your email address for sending | Any email you own |
| `DEFAULT_SENDER_NAME` | Your name or business name | — |

Optional (if you use them):
- `NOTION_TOKEN`
- `TRELLO_API_KEY` + `TRELLO_TOKEN`
- `ASANA_PERSONAL_TOKEN`
- `CALENDLY_API_KEY`

### 4. Configure OpenClaw

Merge the generated `openclaw-freelancer-suite-config.json` into your OpenClaw configuration file (usually `~/.openclaw/openclaw.json`):

```bash
# If you use jq (recommended):
jq -s '.[0] * .[1]' ~/.openclaw/openclaw.json openclaw-freelancer-suite-config.json > tmp.json && mv tmp.json ~/.openclaw/openclaw.json
```

Or manually copy the `"skills": { "entries": { ... } }` section into your config.

### 5. Enable the Skills

In your OpenClaw agent config, ensure each skill is marked `"enabled": true`. You can toggle them individually.

Then restart your OpenClaw agent:

```bash
openclaw gateway restart
```

Or send a `/restart` command in your Telegram chat if you use that integration.

### 6. Verify Installation

Open the dashboard:

```bash
open freelancer-dashboard.html
```

Or navigate to the file in your file manager. You should see all 10 skills listed with status "stopped" initially.

### 7. Test a Skill

Start with the simplest: **Time Tracker Reminder**.

In your OpenClaw config, set `time-tracker-reminder.enabled = true`. Then either:
- Wait for the daily cron (default 6pm PT)
- Or manually trigger: `/skill time-tracker-reminder run`

You should receive a Telegram prompt asking what you worked on. Reply, and it logs to your Google Sheet.

### 8. Configure Each Skill

Each skill has its own `config-schema.json` in its folder, defining all available options. The dashboard will eventually let you edit these; for now, edit `openclaw-freelancer-suite-config.json` directly.

Common configuration patterns:

- **Target email addresses** (for Scope Creep Guard, Invoice Chaser)
- **Sheet IDs** (for Time Tracker, Payment Logger)
- **PM tool selection** (Notion/Trello/Asana) and corresponding tokens
- **Calendly link** (for Client Onboarding)

See individual skill documentation in `docs/SKILLS.md` for details.

## Uninstallation

Remove all skills from your OpenClaw workspace:

```bash
rm -rf ~/openclaw-workspace/skills/{scope-creep-guard,invoice-chaser,client-onboarding,review-solicitor,auto-proposal-generator,time-tracker-reminder,portfolio-auto-updater,content-repurposing,client-check-in-automator,invoice-payment-logger}
```

Then remove the config entries from `~/.openclaw/openclaw.json`.

## Need Help?

- Check `TROUBLESHOOTING.md` for common issues
- See `FAQ.md` for frequently asked questions
- Full skill reference: `SKILLS.md`

---

That's it! You should now be fully automated. 🎉