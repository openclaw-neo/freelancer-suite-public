#!/bin/bash
set -e

# Freelancer Automation Suite - Unified Installer
# This script installs all 10 skills to your OpenClaw workspace

# Configuration
WORKDIR="${OPENCLAW_WORKDIR:-$(pwd)}"
SKILLS_SOURCE="$(cd "$(dirname "$0")" && pwd)/skills"
SKILLS_TARGET="$WORKDIR/skills"
MANIFEST="$(cd "$(dirname "$0")" && pwd)/bundle-manifest.json"

echo "=== Freelancer Automation Suite Installer ==="
echo ""
echo "Workspace: $WORKDIR"
echo "Skills source: $SKILLS_SOURCE"
echo "Skills target: $SKILLS_TARGET"
echo ""

# Check prerequisites
echo "[1/6] Checking prerequisites..."
if ! command -v node &> /dev/null; then
  echo "ERROR: Node.js is required. Install from https://nodejs.org"
  exit 1
fi

if [ ! -d "$SKILLS_SOURCE" ]; then
  echo "ERROR: Skills directory not found at $SKILLS_SOURCE"
  exit 1
fi

# Create target skills directory
mkdir -p "$SKILLS_TARGET"

# Copy each skill
echo "[2/6] Installing 10 skills..."
for skill_dir in "$SKILLS_SOURCE"/*/; do
  skill_name=$(basename "$skill_dir")
  echo "  - $skill_name"
  rm -rf "$SKILLS_TARGET/$skill_name"
  cp -R "$skill_dir" "$SKILLS_TARGET/"
done

# Create .env.example
echo "[3/6] Creating .env.example..."
cat > "$WORKDIR/.env.freelancer-suite.example" << 'EOF'
# Freelancer Automation Suite Configuration
# Copy to .env and fill in your credentials

# Google Sheets API credentials (service account JSON key path)
GOOGLE_SHEETS_CREDENTIALS=/path/to/your/google-sheets-key.json

# Gmail API credentials (OAuth2 token or service account)
GMAIL_CREDENTIALS=/path/to/your/gmail-key.json

# Stripe
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx

# Notion (optional)
NOTION_TOKEN=secret_xxxxx

# Trello (optional)
TRELLO_API_KEY=xxxxx
TRELLO_TOKEN=xxxxx

# Asana (optional)
ASANA_PERSONAL_TOKEN=xxxxx

# Calendly (optional)
CALENDLY_API_KEY=xxxxx
CALENDLY_ORG=your-org

# Default email sender
DEFAULT_SENDER_EMAIL=you@yourdomain.com
DEFAULT_SENDER_NAME=Your Name

# Output directory for generated files
OUTPUT_DIR=$WORKDIR/outputs
EOF

# Create openclaw config snippet
echo "[4/6] Generating OpenClaw config snippet..."
cat > "$WORKDIR/openclaw-freelancer-suite-config.json" << EOF
{
  "skills": {
    "entries": {
      "scope-creep-guard": {
        "enabled": true,
        "config": {
          "monitoredEmail": "you@yourdomain.com",
          "rejectionTone": "professional"
        }
      },
      "invoice-chaser": {
        "enabled": true,
        "config": {
          "defaultRetentionDays": 90,
          "reminderSchedule": [7, 14, 21],
          "toneProgression": ["friendly", "firm", "escalated"]
        }
      },
      "client-onboarding": {
        "enabled": true,
        "config": {
          "welcomeTemplate": "default",
          "pmtools": ["notion", "trello", "asana"],
          "sendQuestionnaire": true,
          "calendlyLink": "https://calendly.com/your-link"
        }
      },
      "review-solicitor": {
        "enabled": true,
        "config": {
          "platforms": ["google", "yelp", "zillow", "realtor"],
          "followUpDelayDays": 3,
          "trackInSheets": true
        }
      },
      "auto-proposal-generator": {
        "enabled": true,
        "config": {
          "template": "default",
          "includeRates": true,
          "generatePDF": true
        }
      },
      "time-tracker-reminder": {
        "enabled": true,
        "config": {
          "reminderTime": "18:00",
          "sheetId": "YOUR_GOOGLE_SHEET_ID"
        }
      },
      "portfolio-auto-updater": {
        "enabled": true,
        "config": {
          "autoPostToLinkedIn": false,
          "autoPostToTwitter": false,
          "caseStudyTemplate": "default"
        }
      },
      "content-repurposing": {
        "enabled": true,
        "config": {
          "rssFeedUrl": "https://yourblog.com/feed",
          "platforms": ["twitter", "linkedin", "instagram"],
          "scheduleDays": 14
        }
      },
      "client-check-in-automator": {
        "enabled": true,
        "config": {
          "quarterlyMonths": [1,4,7,10],
          "template": "warm",
          "maxClientsPerRun": 50
        }
      },
      "invoice-payment-logger": {
        "enabled": true,
        "config": {
          "sheetId": "YOUR_GOOGLE_SHEET_ID",
          "logColumns": ["date", "client", "amount", "invoice_id"]
        }
      }
    }
  }
}
EOF

# Create outputs directory
mkdir -p "$WORKDIR/outputs"

echo "[5/6] Setting up dashboard..."
# Copy dashboard to workspace
cp "$(dirname "$0")/dashboard/freelancer-dashboard.html" "$WORKDIR/" 2>/dev/null || true

echo "[6/6] Installation complete!"
echo ""
echo "Next steps:"
echo "1. Copy $WORKDIR/.env.freelancer-suite.example to $WORKDIR/.env and fill in your credentials"
echo "2. Review and merge $WORKDIR/openclaw-freelancer-suite-config.json into your ~/.openclaw/openclaw.json"
echo "3. Enable skills in your OpenClaw agent configuration"
echo "4. Open $WORKDIR/freelancer-dashboard.html to monitor skill activity"
echo ""
echo "Documentation: see README.md in this bundle"
echo ""

# Print skill list
echo "Installed skills:"
jq -r '.skills[].name' "$MANIFEST" 2>/dev/null || echo "  (see manifest for full list)"