# Freelancer Automation Suite – Server Setup Guide

This server handles sales, payment processing, and bundle delivery.

## Architecture

- **Express** server with SQLite DB for purchases and license keys
- **Stripe Checkout** for payments ($24.99 one-time)
- **Nodemailer** for email delivery (Resend recommended)
- **Static landing page** + API endpoints

## Deployment on Vercel

### Prerequisites

- Vercel account
- Stripe account (test mode for testing)
- Resend account (or any SMTP provider)
- Domain (optional, Vercel provides a subdomain)

### Environment Variables

Set these in your Vercel project settings (Production & Preview):

#### Required

```
STRIPE_SECRET_KEY=sk_test_xxxxx or sk_live_xxxxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx or pk_live_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
SMTP_USER=re_xxxxx (Resend API key)
SMTP_PASS=your-resend-api-key
DEFAULT_SENDER_EMAIL=support@yourdomain.com
DEFAULT_SENDER_NAME=Freelancer Suite
```

#### Optional

```
SMTP_HOST=smtp.resend.com (default)
SMTP_PORT=587 (default)
```

### Steps

1. **Install Vercel CLI** (if not already):
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy** from project root:
   ```bash
   cd /path/to/freelancer-suite
   vercel --prod
   ```

   This will:
   - Upload the project
   - Build (install dependencies)
   - Deploy to your Vercel account
   - Output a production URL

4. **Set environment variables** in the Vercel dashboard:
   - Go to your project → Settings → Environment Variables
   - Add all required keys
   - Redeploy for changes to take effect

5. **Create Stripe webhook** (optional but recommended):
   - In Stripe Dashboard → Developers → Webhooks
   - Add endpoint: `https://your-domain.vercel.app/webhook`
   - Select event: `checkout.session.completed`
   - Copy the webhook signing secret to `STRIPE_WEBHOOK_SECRET`
   - This ensures email delivery even if user closes browser after payment

6. **Test**:
   - Visit your live URL
   - Enter email → Click "Buy Now"
   - Use Stripe test card: `4242 4242 4242 4242`, any future date, any CVC
   - Confirm you receive download email within minutes

## Rotating Stripe Keys

### When to Rotate

- Every 6–12 months as a security best practice
- Immediately if you suspect key compromise
- When switching from test to live mode

### How to Rotate

1. **Generate new keys** in Stripe Dashboard → Developers → API keys
   - Create new secret key and publishable key
   - Copy webhook signing secret from existing webhook endpoint (or recreate webhook)

2. **Update Vercel environment variables**:
   - Replace `STRIPE_SECRET_KEY` with new secret
   - Replace `STRIPE_PUBLISHABLE_KEY` with new publishable
   - Replace `STRIPE_WEBHOOK_SECRET` if you recreated webhook

3. **Redeploy** your Vercel project (or use Vercel's "Redeploy" button)

4. **Test** a purchase to ensure new keys work

5. **Revoke old keys** in Stripe (optional but recommended)

**Note:** The database (`purchases.db`) uses license keys, not Stripe keys directly. No data migration needed.

## Email Configuration

We recommend **Resend** (resend.com) for transactional email:

1. Sign up at resend.com
2. Add your domain (or use `@resend.dev` for testing)
3. Get API key → set `SMTP_USER` (API key) and `SMTP_PASS` (same key)
4. Set `DEFAULT_SENDER_EMAIL` to a verified sender on your domain

Alternative: any SMTP provider (Gmail, SendGrid, Mailgun) works; adjust `SMTP_HOST` and `SMTP_PORT` accordingly.

## Monitoring

- **Logs**: View in Vercel dashboard → Functions → logs
- **Database**: SQLite file `purchases.db` is ephemeral on Vercel. For production, consider:
  - Using Vercel's Postgres/MySQL (update code to use external DB)
  - Or switch to a server with persistent storage (Railway, Render, Fly.io)

For a simple launch, SQLite on Vercel is fine as long as you don't need to persist data across deployments (you'll lose purchase records on redeploy). To persist:
- Mount a volume (Vercel doesn't support persistent volumes on serverless)
- Better: Use a managed DB (Supabase, Neon, etc.) and update `server.js` to use `pg` or `mysql2`

## Troubleshooting

**Error: "Bundle not found on server"**
- Ensure `freelancer-suite.zip` is in the project root (it is)
- On Vercel serverless, file system is read-only except `/tmp`. The zip is packaged with the build, so it's accessible.

**Email not sending**
- Check SMTP credentials
- Verify Resend domain is verified
- Check Vercel function logs for errors

**Stripe payment fails**
- Use test mode keys for testing
- Ensure webhook secret matches
- Check Stripe dashboard for error details

**Download link invalid**
- License key stored in DB; if DB resets, license is lost. For production, use persistent DB.

## Cost Estimate

- Vercel Hobby: $0 (sufficient for low traffic)
- Resend: 100 emails/mo free, then $0.02/email
- Stripe: 2.9% + $0.30 per transaction

At 100 sales/month: ~$30 in Stripe fees + negligible email cost.

---

Ready to go live? Add your keys and redeploy.