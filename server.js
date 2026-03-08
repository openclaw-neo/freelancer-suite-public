const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const nodemailer = require('nodemailer');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Database setup
const db = new sqlite3.Database('purchases.db');
db.run(`CREATE TABLE IF NOT EXISTS purchases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT,
  license_key TEXT UNIQUE,
  stripe_payment_intent_id TEXT UNIQUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// License key generation
function generateLicenseKey() {
  return crypto.randomBytes(16).toString('hex');
}

// Email transporter (configure in .env)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.resend.com',
  port: parseInt(process.env.SMTP_PORT) || 587,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Route: Serve landing page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Route: Create Stripe Checkout session
app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const { email } = req.body;
    const licenseKey = generateLicenseKey();

    // Store pending license (pre-create)
    db.run(
      'INSERT OR IGNORE INTO purchases (email, license_key) VALUES (?, ?)',
      [email, licenseKey],
      function(err) {
        if (err) {
          console.error('DB error:', err);
          return res.status(500).json({ error: 'Database error' });
        }

        const session = stripe.checkout.sessions.create({
          payment_method_types: ['card'],
          line_items: [{
            price_data: {
              currency: 'usd',
              product_data: {
                name: 'Freelancer Automation Suite',
                description: '10 OpenClaw skills to automate freelancer workflows'
              },
              unit_amount: 2499
            },
            quantity: 1
          }],
          mode: 'payment',
          success_url: `${req.headers.origin}/success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${req.headers.origin}/cancel`,
          customer_email: email,
          metadata: {
            license_key: licenseKey
          }
        });

        res.json({ sessionId: session.id, publicKey: process.env.STRIPE_PUBLISHABLE_KEY });
      }
    );
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create session' });
  }
});

// Route: Checkout success page (verify and deliver)
app.get('/success', async (req, res) => {
  const { session_id } = req.query;
  if (!session_id) {
    return res.status(400).send('Missing session ID');
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(session_id);
    const paymentIntentId = session.payment_intent;

    // Verify payment succeeded
    if (session.payment_status !== 'paid') {
      return res.status(400).send('Payment not completed');
    }

    // Get license key
    db.get(
      'SELECT license_key FROM purchases WHERE stripe_payment_intent_id = ?',
      [paymentIntentId],
      (err, row) => {
        if (err || !row) {
          return res.status(404).send('License not found');
        }

        // Mark as completed if not already
        db.run(
          'UPDATE purchases SET stripe_payment_intent_id = ? WHERE license_key = ? AND stripe_payment_intent_id IS NULL',
          [paymentIntentId, row.license_key],
          function() {
            // Send email with download
            const downloadUrl = `${req.headers.origin}/download/${row.license_key}`;
            const emailHtml = `
              <h1>Thanks for your purchase!</h1>
              <p>Your Freelancer Automation Suite is ready.</p>
              <p><strong>License Key:</strong> ${row.license_key}</p>
              <p><a href="${downloadUrl}">Download Now</a></p>
              <p>Install by running: <code>./installer.sh</code> inside the extracted folder.</p>
              <hr>
              <p>Need help? Check the included README or open an issue on GitHub.</p>
            `;

            transporter.sendMail({
              from: '"Freelancer Suite" <support@yourdomain.com>',
              to: session.customer_details.email,
              subject: 'Your Freelancer Automation Suite Download',
              html: emailHtml
            }, (mailErr) => {
              if (mailErr) console.error('Mail error:', mailErr);
            });

            res.send(`
              <h1>Payment Successful!</h1>
              <p>Your download will be sent to ${session.customer_details.email} shortly.</p>
              <p>If you don't receive it within 5 minutes, contact support.</p>
            `);
          }
        );
      }
    );
  } catch (e) {
    console.error(e);
    res.status(500).send('Error verifying payment');
  }
});

// Route: Download bundle (license protected)
app.get('/download/:license', (req, res) => {
  const { license } = req.params;
  db.get(
    'SELECT email FROM purchases WHERE license_key = ?',
    [license],
    (err, row) => {
      if (err || !row) {
        return res.status(404).send('Invalid license');
      }

      // Look for zip in several possible locations
      const possiblePaths = [
        path.join(__dirname, 'freelancer-suite.zip'),
        path.join(__dirname, '../freelancer-suite.zip'),
        path.join(process.cwd(), 'freelancer-suite.zip'),
        '/Users/morpheus/.openclaw/workspace/freelancer-suite.zip'
      ];

      let bundlePath;
      for (const p of possiblePaths) {
        if (fs.existsSync(p)) {
          bundlePath = p;
          break;
        }
      }

      if (!bundlePath) {
        console.error('Bundle not found in any of:', possiblePaths.join(', '));
        return res.status(500).send('Bundle not found on server');
      }

      res.download(bundlePath, 'freelancer-suite.zip');
    }
  );
});

// Stripe webhook endpoint (optional, for async delivery)
app.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return res.status(400).send('Webhook signature verification failed');
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const licenseKey = session.metadata.license_key;
    const email = session.customer_details.email;

    // Send email (same logic as success route)
    const downloadUrl = `${req.headers.origin}/download/${licenseKey}`;
    const emailHtml = `
      <h1>Thanks for your purchase!</h1>
      <p>Your Freelancer Automation Suite is ready.</p>
      <p><strong>License Key:</strong> ${licenseKey}</p>
      <p><a href="${downloadUrl}">Download Now</a></p>
      <p>Install by running: <code>./installer.sh</code> inside the extracted folder.</p>
    `;

    transporter.sendMail({
      from: '"Freelancer Suite" <support@yourdomain.com>',
      to: email,
      subject: 'Your Freelancer Automation Suite Download',
      html: emailHtml
    }, (mailErr) => {
      if (mailErr) console.error('Mail error:', mailErr);
    });
  }

  res.json({ received: true });
});

app.listen(PORT, () => {
  console.log(`Freelancer Suite server running on port ${PORT}`);
});