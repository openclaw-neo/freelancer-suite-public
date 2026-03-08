# Skills Reference

Complete documentation for all 10 skills in the Freelancer Automation Suite.

---

## 1. Scope Creep Guard

**Purpose:** Automatically classify client requests as in‑scope or out‑of‑scope and reply with estimates or polite declines.

**Trigger:** `email.received` (monitors a designated inbox)

**Inputs:**
- Email message (from, subject, body)
- Context: current project contracts (from your data source)

**Outputs:**
- Draft email response (sent automatically or saved as draft based on config)
- Log entry with classification and confidence

**Configuration (`config-schema.json`):**

```json
{
  "monitoredEmail": "you@yourdomain.com",
  "rejectionTone": "professional", // "friendly", "professional", "firm"
  "autoSend": false, // if true, sends automatically; false = draft only
  "confidenceThreshold": 0.8
}
```

**How it works:**
1. Email arrives in monitored inbox
2. LLM analyzes body for new work requests
3. Compares against active project scopes (you provide a list or connect to your CRM)
4. Generates reply: "This is in scope, I'll start tomorrow" OR "This is out of scope. Estimated cost: $X"
5. If `autoSend: false`, saves draft for your review

**Setup needed:**
- Provide a list of active projects and their scopes (in config or external file)
- Set up email monitoring (Gmail API credentials)

---

## 2. Intelligent Invoice Chaser

**Purpose:** Send automated payment reminders that escalate in tone based on how overdue an invoice is.

**Trigger:** Daily cron (default 9am PT)

**Inputs:**
- Invoice data from Stripe (or QuickBooks, or CSV)
- Client contact info
- Payment status (paid/unpaid)

**Outputs:**
- Emails sent to clients
- Log updates in Google Sheets (optional)
- Status changes in Stripe metadata

**Configuration:**

```json
{
  "defaultRetentionDays": 90,
  "reminderSchedule": [7, 14, 21],
  "toneProgression": ["friendly", "firm", "escalated"],
  "sheetId": "optional-google-sheet-id",
  "template": "default"
}
```

**Tone progression example:**
- Day 7: "Just checking in on invoice #123"
- Day 14: "Second notice: please remit payment"
- Day 21: "Final notice before collection"

**Setup needed:**
- Stripe API key (read invoices)
- Gmail credentials to send
- Optional: Google Sheets ID to log reminders

---

## 3. Client Onboarding Suite

**Purpose:** When a contract is signed, automatically welcome the client, create a project workspace, send a questionnaire, and offer a kickoff call.

**Trigger:** `contract.signed` (manual trigger or webhook from your e‑signature tool)

**Inputs:**
- Client name, email, project name
- Contract details

**Outputs:**
- Welcome email sent
- Project created in Notion/Trello/Asana (if configured)
- Questionnaire email with Google Form link
- Calendly scheduling link included

**Configuration:**

```json
{
  "welcomeTemplate": "default",
  "pmtools": ["notion"], // choose one or more
  "sendQuestionnaire": true,
  "calendlyLink": "https://calendly.com/you/kickoff",
  "questionnaireUrl": "https://forms.google.com/..."
}
```

**Setup needed:**
- Notion token and database ID OR Trello API key/board ID OR Asana token/project ID
- Calendly link (optional)
- Questionnaire form URL (Google Forms recommended)

---

## 4. Review Solicitation Engine

**Purpose:** Send review requests at the optimal time after project completion, track responses, and follow up.

**Trigger:** `project.completed` (manual or from your task manager)

**Inputs:**
- Client email, name
- Project details
- List of review platforms you want (Google, Yelp, etc.)

**Outputs:**
- Email sent with direct review links (UTM‑tracked)
- Follow‑up scheduled if no response
- Log of who reviewed in Google Sheets

**Configuration:**

```json
{
  "platforms": ["google", "yelp", "zillow"],
  "followUpDelayDays": 3,
  "trackInSheets": true,
  "sheetId": "your-sheet-id",
  "template": "warm"
}
```

**Setup needed:**
- Your review URLs for each platform (pre‑filled if possible)
- Google Sheets for tracking (optional)

---

## 5. Auto‑Proposal Generator

**Purpose:** Turn a simple form submission into a professional PDF proposal with your rates, timeline, and terms.

**Trigger:** `form.submitted` (from a webhook or file drop)

**Inputs:**
- Form fields: client name, project type, budget, timeline, requirements

**Outputs:**
- PDF file (saved to `outputs/proposals/`)
- Optionally: email sent to client
- Record in proposals log

**Configuration:**

```json
{
  "template": "default",
  "includeRates": true,
  "generatePDF": true,
  "autoEmail": false,
  "yourName": "Your Name",
  "yourTitle": "Freelancer",
  "defaultRate": 150,
  "terms": "50% upfront, 50% on completion"
}
```

**Setup needed:**
- PDF generation template (included)
- Your branding (name, title, rate defaults)

---

## 6. Time Tracker Reminder

**Purpose:** Daily Telegram prompt asking what you worked on, then logs to Google Sheets for easy invoicing.

**Trigger:** Daily cron (default 6pm PT)

**Inputs:** None (prompts you)

**Outputs:**
- Telegram message: "What did you work on today?" → you reply
- Parses your reply (hours, project, description)
- Appends row to Google Sheet

**Configuration:**

```json
{
  "reminderTime": "18:00",
  "sheetId": "YOUR_GOOGLE_SHEET_ID",
  "sheetName": "Time Log",
  "columns": ["date", "project", "hours", "description"]
}
```

**Setup needed:**
- Google Sheets created with headers
- Service account credentials with edit access

---

## 7. Portfolio Auto‑Updater

**Purpose:** When a project completes, automatically generate a case study and post to your portfolio site and social media.

**Trigger:** `project.completed`

**Inputs:**
- Project notes, client name, outcomes, metrics

**Outputs:**
- Case study markdown/html file
- Commit to GitHub Pages/WordPress (if configured)
- Social media posts (LinkedIn/Twitter) scheduled

**Configuration:**

```json
{
  "autoPostToLinkedIn": false,
  "autoPostToTwitter": false,
  "caseStudyTemplate": "default",
  "portfolioPath": "~/portfolio/_projects/",
  "githubToken": "optional",
  "repo": "username/portfolio"
}
```

**Setup needed:**
- Portfolio site location (static site or CMS)
- GitHub token if auto‑committing

---

## 8. Content Repurposing

**Purpose:** Take your blog's RSS feed and generate 10 social posts, scheduled over 2 weeks.

**Trigger:** RSS update (poll every 6 hours)

**Inputs:**
- Blog article (title, excerpt, content)
- Your preferred platforms

**Outputs:**
- Google Sheet with post calendar (date, platform, content)
- Optionally: auto‑post via Buffer/Hootsuite API (future)

**Configuration:**

```json
{
  "rssFeedUrl": "https://yourblog.com/feed",
  "platforms": ["twitter", "linkedin"],
  "scheduleDays": 14,
  "postsPerArticle": 10,
  "sheetId": "content-calendar-sheet-id"
}
```

**Setup needed:**
- RSS feed URL
- Google Sheet for calendar

---

## 9. Client Check‑In Automator

**Purpose:** Quarterly, automatically email past clients you haven't contacted in 90 days to stay top‑of‑mind.

**Trigger:** Quarterly cron (runs Jan/Apr/Jul/Oct)

**Inputs:**
- Client list from Google Sheet or CRM
- Last contact date

**Outputs:**
- Personalized emails sent
- Log of contacts sent

**Configuration:**

```json
{
  "quarterlyMonths": [1, 4, 7, 10],
  "template": "warm",
  "maxClientsPerRun": 50,
  "sheetId": "clients-sheet-id",
  "minDaysSinceLastContact": 90
}
```

**Setup needed:**
- Google Sheet with client contacts and `last_contacted` date column

---

## 10. Invoice Payment Logger

**Purpose:** When a Stripe payment succeeds, automatically log it to Google Sheets with date, client, amount, and invoice ID.

**Trigger:** Stripe `invoice.paid` webhook

**Inputs:**
- Stripe event payload

**Outputs:**
- Row appended to Google Sheet

**Configuration:**

```json
{
  "sheetId": "incomes-sheet-id",
  "sheetName": "Payments",
  "logColumns": ["date", "client", "amount", "currency", "invoice_id", "memo"]
}
```

**Setup needed:**
- Google Sheets with matching headers
- Stripe webhook endpoint configured to point to your server (if self‑hosted)
- If using the bundled server, webhook is already handled

---

## Common Setup Patterns

1. **Google Sheets**: Create a new sheet, share it with your service account email, copy the sheet ID from the URL.
2. **Gmail**: Use a service account with domain‑wide delegation or OAuth2 tokens. See Google's API docs.
3. **Notion**: Create an integration, get the internal database ID.
4. **Trello**: Generate API key and token from Trello account settings.
5. **Asana**: Generate personal access token from Asana account settings.

All skills are designed to be **idempotent** – running them twice won't duplicate data. They store state in `.state/*.json` files in your workspace.

For detailed installation steps, see `SETUP.md`.