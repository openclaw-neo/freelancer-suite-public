// FAQ toggle
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    item.classList.toggle('active');
    btn.querySelector('.faq-toggle').textContent = item.classList.contains('active') ? '−' : '+';
  });
});

// Stripe Checkout
document.getElementById('buy-button').addEventListener('click', async () => {
  const email = prompt('Enter your email for delivery:');
  if (!email) return;

  // Create checkout session
  const res = await fetch('/api/create-checkout-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  const data = await res.json();

  if (data.sessionId) {
    // Redirect to Stripe Checkout
    stripe.redirectToCheckout({ sessionId: data.sessionId });
  } else {
    alert('Error: ' + (data.error || 'Unknown'));
  }
});

// Load Stripe.js
const script = document.createElement('script');
script.src = 'https://js.stripe.com/v3/';
script.onload = () => { window.stripe = Stripe('pk_test_YOUR_PUBLISHABLE_KEY'); };
document.head.appendChild(script);