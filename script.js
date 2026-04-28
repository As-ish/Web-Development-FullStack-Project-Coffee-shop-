/* ── THEME TOGGLE ── */
function initTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  if (!themeToggle) {
    console.error('Theme toggle button not found!');
    return;
  }

  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
  }

  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  });
}
initTheme();

/* ── NAVBAR SCROLL ── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

/* ── MOBILE NAV ── */
const toggle = document.getElementById('nav-toggle');
const mobileNav = document.getElementById('mobile-nav');
toggle.addEventListener('click', () => {
  toggle.classList.toggle('open');
  mobileNav.classList.toggle('open');
  document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
});
document.querySelectorAll('.mobile-nav-link').forEach(link => {
  link.addEventListener('click', () => {
    toggle.classList.remove('open');
    mobileNav.classList.remove('open');
    document.body.style.overflow = '';
  });
});

/* ── MENU FILTERING ── */
const filterBtns = document.querySelectorAll('.filter-btn');
const menuCards = document.querySelectorAll('.menu-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    menuCards.forEach(card => {
      if (filter === 'all' || card.dataset.category === filter) {
        card.classList.remove('hidden');
        card.style.animation = 'none';
        requestAnimationFrame(() => { card.style.animation = ''; });
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

/* ───────────────────────────────────────────────
   CART — with item tracking, drawer & print bill
─────────────────────────────────────────────── */
let cart = {};   // { "Item Name": { price: 3.50, qty: 1 } }
const TAX_RATE = 0.08;   // 8% tax
const cartBtn = document.getElementById('cart-btn');
const cartCountEl = document.getElementById('cart-count');
const toast = document.getElementById('toast');
let toastTimer;

// ── DOM refs for drawer
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const cartCloseBtn = document.getElementById('cart-close');
const cartItemsList = document.getElementById('cart-items-list');
const cartEmpty = document.getElementById('cart-empty');
const cartFooter = document.getElementById('cart-footer');
const cartSubtotal = document.getElementById('cart-subtotal');
const cartTax = document.getElementById('cart-tax');
const cartTotal = document.getElementById('cart-total');
const printBillBtn = document.getElementById('print-bill-btn');
const clearCartBtn = document.getElementById('clear-cart-btn');

function showToast(name) {
  toast.textContent = `${name} added to cart!`;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

function getTotals() {
  const subtotal = Object.values(cart).reduce((sum, i) => sum + i.price * i.qty, 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;
  return { subtotal, tax, total };
}

function renderCart() {
  cartItemsList.innerHTML = '';
  const keys = Object.keys(cart);

  if (keys.length === 0) {
    cartEmpty.style.display = 'flex';
    cartFooter.style.display = 'none';
    return;
  }
  cartEmpty.style.display = 'none';
  cartFooter.style.display = 'block';

  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  printBillBtn.style.display = isLoggedIn ? 'inline-block' : 'none';

  keys.forEach(name => {
    const item = cart[name];
    const li = document.createElement('li');
    li.className = 'cart-item';
    li.innerHTML = `
      <div class="cart-item-info">
        <span class="cart-item-name">${name}</span>
        <span class="cart-item-unit">$${item.price.toFixed(2)} each</span>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn minus" data-name="${name}">−</button>
        <span class="cart-item-qty">${item.qty}</span>
        <button class="qty-btn plus"  data-name="${name}">+</button>
        <span class="cart-item-subtotal">$${(item.price * item.qty).toFixed(2)}</span>
        <button class="remove-item" data-name="${name}" title="Remove">✕</button>
      </div>`;
    cartItemsList.appendChild(li);
  });

  // Attach qty / remove listeners
  document.querySelectorAll('.qty-btn.minus').forEach(b => b.addEventListener('click', () => changeQty(b.dataset.name, -1)));
  document.querySelectorAll('.qty-btn.plus').forEach(b => b.addEventListener('click', () => changeQty(b.dataset.name, 1)));
  document.querySelectorAll('.remove-item').forEach(b => b.addEventListener('click', () => removeItem(b.dataset.name)));

  const { subtotal, tax, total } = getTotals();
  cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
  cartTax.textContent = `$${tax.toFixed(2)}`;
  cartTotal.textContent = `$${total.toFixed(2)}`;
}

function updateBadge() {
  const count = Object.values(cart).reduce((s, i) => s + i.qty, 0);
  cartCountEl.textContent = count;
  cartCountEl.classList.toggle('visible', count > 0);
}

function changeQty(name, delta) {
  cart[name].qty += delta;
  if (cart[name].qty <= 0) delete cart[name];
  updateBadge();
  renderCart();
}

function removeItem(name) {
  delete cart[name];
  updateBadge();
  renderCart();
}

// ── Add to cart
document.querySelectorAll('.add-to-cart').forEach(btn => {
  btn.addEventListener('click', () => {
    const name = btn.dataset.name;
    const price = parseFloat(btn.dataset.price);
    if (cart[name]) {
      cart[name].qty++;
    } else {
      cart[name] = { price, qty: 1 };
    }
    updateBadge();
    showToast(name);
    // Micro-animation on cart button
    cartBtn.style.transform = 'scale(1.25)';
    setTimeout(() => { cartBtn.style.transform = ''; }, 250);
  });
});

// ── Open / Close drawer
function openCart() {
  renderCart();
  cartDrawer.classList.add('open');
  cartOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  cartDrawer.classList.remove('open');
  cartOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

cartBtn.addEventListener('click', openCart);
cartCloseBtn.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

// Close drawer when Browse Menu link is clicked in empty state
document.getElementById('cart-browse-link').addEventListener('click', closeCart);

// ── Clear cart
clearCartBtn.addEventListener('click', () => {
  cart = {};
  updateBadge();
  renderCart();
});

/* ───────────────────────────────────────────────
   PRINT BILL
─────────────────────────────────────────────── */
printBillBtn.addEventListener('click', () => {
  if (localStorage.getItem('isLoggedIn') !== 'true') {
    alert("Please log in to print a bill.");
    return;
  }
  const keys = Object.keys(cart);
  if (keys.length === 0) return;

  const { subtotal, tax, total } = getTotals();
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const orderNo = 'ORD-' + Math.random().toString(36).substr(2, 6).toUpperCase();

  const rows = keys.map(name => {
    const { price, qty } = cart[name];
    return `
      <tr>
        <td>${name}</td>
        <td style="text-align:center">${qty}</td>
        <td style="text-align:right">$${price.toFixed(2)}</td>
        <td style="text-align:right">$${(price * qty).toFixed(2)}</td>
      </tr>`;
  }).join('');

  const billHTML = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8"/>
      <title>Ardor Coffee — Bill #${orderNo}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Jost:wght@300;400;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          font-family: 'Jost', sans-serif;
          background: #faf6f0;
          display: flex;
          justify-content: center;
          padding: 2rem;
          min-height: 100vh;
        }

        .bill {
          background: #fff;
          width: 480px;
          border-radius: 12px;
          box-shadow: 0 8px 48px rgba(26,15,10,0.12);
          overflow: hidden;
          font-size: 0.9rem;
        }

        /* Header */
        .bill-header {
          background: #1a0f0a;
          color: #f5ede0;
          padding: 2rem;
          text-align: center;
        }
        .bill-logo {
          font-family: 'Playfair Display', serif;
          font-size: 2rem;
          font-weight: 700;
          letter-spacing: -0.01em;
        }
        .bill-logo span { color: #c07b3a; font-style: italic; }
        .bill-tagline {
          font-size: 0.68rem;
          letter-spacing: 0.25em;
          text-transform: uppercase;
          color: rgba(245,237,224,0.5);
          margin-top: 0.25rem;
        }
        .bill-divider-dashed {
          border: none;
          border-top: 1.5px dashed rgba(245,237,224,0.2);
          margin: 1.25rem 0;
        }
        .bill-meta {
          display: flex;
          justify-content: space-between;
          font-size: 0.72rem;
          color: rgba(245,237,224,0.6);
        }
        .bill-order-no {
          font-size: 0.8rem;
          font-weight: 600;
          color: #d4a853;
          margin-top: 0.4rem;
          letter-spacing: 0.08em;
        }

        /* Body */
        .bill-body { padding: 1.75rem 2rem; }

        .bill-section-title {
          font-size: 0.62rem;
          font-weight: 600;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #9a7a60;
          margin-bottom: 0.75rem;
        }

        table { width: 100%; border-collapse: collapse; }
        thead th {
          font-size: 0.68rem;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #9a7a60;
          padding-bottom: 0.6rem;
          border-bottom: 1px solid #e8d5bb;
        }
        thead th:first-child  { text-align: left; }
        thead th:nth-child(2) { text-align: center; }
        thead th:last-child, thead th:nth-child(3) { text-align: right; }

        tbody tr td {
          padding: 0.65rem 0;
          border-bottom: 1px solid #f5ede0;
          color: #1a0f0a;
          font-size: 0.88rem;
        }
        tbody tr:last-child td { border-bottom: none; }

        /* Totals */
        .bill-totals { margin-top: 1.25rem; border-top: 1.5px solid #e8d5bb; padding-top: 1rem; }
        .total-row {
          display: flex;
          justify-content: space-between;
          padding: 0.3rem 0;
          font-size: 0.88rem;
          color: #5a3a28;
        }
        .total-row.grand {
          font-family: 'Playfair Display', serif;
          font-size: 1.15rem;
          font-weight: 700;
          color: #1a0f0a;
          padding-top: 0.75rem;
          border-top: 2px solid #1a0f0a;
          margin-top: 0.5rem;
        }
        .total-row .label { color: #9a7a60; font-weight: 500; }
        .total-row.grand .label { color: #1a0f0a; }

        /* Steps */
        .bill-steps { margin-top: 1.75rem; }
        .step {
          display: flex;
          align-items: flex-start;
          gap: 0.85rem;
          margin-bottom: 0.85rem;
        }
        .step-num {
          min-width: 26px;
          height: 26px;
          background: #1a0f0a;
          color: #f5ede0;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.68rem;
          font-weight: 700;
          flex-shrink: 0;
        }
        .step-text strong { display: block; font-size: 0.82rem; color: #1a0f0a; margin-bottom: 0.1rem; }
        .step-text span   { font-size: 0.76rem; color: #9a7a60; }

        /* Footer */
        .bill-footer {
          background: #f5ede0;
          padding: 1.5rem 2rem;
          text-align: center;
        }
        .bill-footer p {
          font-size: 0.78rem;
          color: #9a7a60;
          line-height: 1.7;
        }
        .bill-footer strong { color: #1a0f0a; }
        .bill-footer .thank-you {
          font-family: 'Playfair Display', serif;
          font-size: 1.1rem;
          color: #c07b3a;
          font-style: italic;
          margin-bottom: 0.4rem;
        }

        /* Print btn */
        .print-actions {
          display: flex;
          justify-content: center;
          gap: 1rem;
          margin-top: 2rem;
        }
        .print-btn, .close-btn {
          padding: 0.75rem 2rem;
          border: none;
          border-radius: 4px;
          font-family: 'Jost', sans-serif;
          font-size: 0.78rem;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.2s;
        }
        .print-btn { background: #1a0f0a; color: #f5ede0; }
        .print-btn:hover { background: #6b3a2a; }
        .close-btn { background: #e8d5bb; color: #1a0f0a; }
        .close-btn:hover { background: #d4b896; }

        @media print {
          body { background: white; padding: 0; }
          .bill { box-shadow: none; border-radius: 0; width: 100%; }
          .print-actions { display: none; }
        }
      </style>
    </head>
    <body>
      <div>
        <div class="bill">
          <!-- Header -->
          <div class="bill-header">
            <div class="bill-logo">Ardor<span>.</span></div>
            <div class="bill-tagline">Craft · Cup · Community</div>
            <hr class="bill-divider-dashed"/>
            <div class="bill-meta">
              <span>📅 ${dateStr}</span>
              <span>🕐 ${timeStr}</span>
            </div>
            <div class="bill-order-no">Order #${orderNo}</div>
          </div>

          <!-- Items -->
          <div class="bill-body">
            <div class="bill-section-title">Your Order</div>
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                ${rows}
              </tbody>
            </table>

            <!-- Totals -->
            <div class="bill-totals">
              <div class="total-row">
                <span class="label">Subtotal</span>
                <span>$${subtotal.toFixed(2)}</span>
              </div>
              <div class="total-row">
                <span class="label">Tax (8%)</span>
                <span>$${tax.toFixed(2)}</span>
              </div>
              <div class="total-row grand">
                <span class="label">Grand Total</span>
                <span>$${total.toFixed(2)}</span>
              </div>
            </div>

            <!-- Step-by-step process -->
            <div class="bill-steps">
              <div class="bill-section-title" style="margin-top:1.5rem">What Happens Next</div>
              <div class="step">
                <div class="step-num">1</div>
                <div class="step-text">
                  <strong>Order Confirmed</strong>
                  <span>Your order #${orderNo} has been placed successfully.</span>
                </div>
              </div>
              <div class="step">
                <div class="step-num">2</div>
                <div class="step-text">
                  <strong>Preparation Begins</strong>
                  <span>Our baristas are crafting your drinks with care — approx. 3–5 minutes.</span>
                </div>
              </div>
              <div class="step">
                <div class="step-num">3</div>
                <div class="step-text">
                  <strong>Ready for Pickup</strong>
                  <span>We'll call your name when your order is ready at the counter.</span>
                </div>
              </div>
              <div class="step">
                <div class="step-num">4</div>
                <div class="step-text">
                  <strong>Enjoy!</strong>
                  <span>Sit back, sip slowly, and savour every drop. ☕</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="bill-footer">
            <div class="thank-you">Thank you for visiting Ardor!</div>
            <p>
              <strong>Bareilly, Uttar Pradesh</strong><br>
              hello@ardorcoffee.com &nbsp;·&nbsp; +1 (503) 555-0192<br>
              Mon–Fri 7am–7pm &nbsp;·&nbsp; Sat–Sun 8am–6pm
            </p>
          </div>
        </div>

        <!-- Actions -->
        <div class="print-actions">
          <button class="print-btn" onclick="window.print()">🖨 Print Bill</button>
          <button class="close-btn" onclick="window.close()">✕ Close</button>
        </div>
      </div>
    </body>
    </html>`;

  const billWindow = window.open('', '_blank', 'width=560,height=820');
  billWindow.document.write(billHTML);
  billWindow.document.close();

  // ── SAVE TO HISTORY (if logged in)
  if (localStorage.getItem('isLoggedIn') === 'true') {
    saveOrderToHistory(orderNo, total);
  }
});

function saveOrderToHistory(orderId, total) {
  const username = localStorage.getItem('username');
  if (!username) return;

  const historyKey = `history_${username.toLowerCase()}`;
  const existingHistory = JSON.parse(localStorage.getItem(historyKey) || '[]');

  const items = Object.keys(cart).map(name => ({
    name,
    qty: cart[name].qty,
    price: cart[name].price.toFixed(2)
  }));

  const totalQty = items.reduce((sum, i) => sum + parseInt(i.qty), 0);

  const newOrder = {
    orderId,
    total: total.toFixed(2),
    totalQty,
    date: new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
    items, // Store the full items array
    timestamp: Date.now()
  };

  existingHistory.unshift(newOrder); // Newest first
  localStorage.setItem(historyKey, JSON.stringify(existingHistory.slice(0, 20))); // Keep last 20

  // ── SAVE TO GLOBAL HISTORY (for Admin Reports)
  const globalKey = 'global_sales_history';
  const globalHistory = JSON.parse(localStorage.getItem(globalKey) || '[]');
  globalHistory.unshift(newOrder);
  localStorage.setItem(globalKey, JSON.stringify(globalHistory.slice(0, 500))); // Keep last 500 orders
}

/* ── FORM VALIDATION ── */
const form = document.getElementById('contact-form');
const formSuccess = document.getElementById('form-success');

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function setError(inputId, errorId, show) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);
  if (show) {
    input.classList.add('error');
    error.classList.add('visible');
  } else {
    input.classList.remove('error');
    error.classList.remove('visible');
  }
  return !show;
}

document.getElementById('name').addEventListener('input', function () {
  setError('name', 'name-error', this.value.trim().length < 2);
});
document.getElementById('email').addEventListener('input', function () {
  setError('email', 'email-error', !validateEmail(this.value.trim()));
});
document.getElementById('message').addEventListener('input', function () {
  setError('message', 'message-error', this.value.trim().length < 10);
});
document.getElementById('subject').addEventListener('change', function () {
  setError('subject', 'subject-error', !this.value);
});


form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const subject = document.getElementById('subject').value;
  const message = document.getElementById('message').value.trim();

  const v1 = setError('name', 'name-error', name.length < 2);
  const v2 = setError('email', 'email-error', !validateEmail(email));
  const v3 = setError('subject', 'subject-error', !subject);
  const v4 = setError('message', 'message-error', message.length < 10);

  if (v1 && v2 && v3 && v4) {
    const submitBtn = document.getElementById('form-submit');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');

    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoader.style.display = 'inline-block';

    fetch("https://formsubmit.co/ajax/mcainvu19@gmail.com", {
      method: "POST",
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        name: name,
        email: email,
        subject: subject,
        message: message
      })
    })
      .then(response => response.json())
      .then(data => {
        if (data.success === "false") {
          throw new Error(data.message || "Failed to send message");
        }
        // Show success UI
        form.style.display = 'none';
        formSuccess.classList.add('visible');
        form.reset();
      })
      .catch(error => {
        console.error('Error sending message:', error);
        alert("There was an error sending your message. Please try again later.");
      })
      .finally(() => {
        // Reset button state
        submitBtn.disabled = false;
        btnText.style.display = 'inline-block';
        btnLoader.style.display = 'none';
      });
  }
});

// Reset form for another message
document.getElementById('send-another').addEventListener('click', () => {
  formSuccess.classList.remove('visible');
  form.style.display = 'block';
});


/* ── SCROLL REVEAL ── */
const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
reveals.forEach(el => observer.observe(el));

/* -----------------------------------------------
   AUTH FEATURE � Modal logic & Mock Session
----------------------------------------------- */

function initAuth() {
  const loginBtn = document.getElementById('login-btn');
  const loginOverlay = document.getElementById('login-overlay');
  const loginModal = document.getElementById('login-modal');
  const loginClose = document.getElementById('login-close');
  const loginForm = document.getElementById('login-form');
  const loginText = loginBtn.querySelector('.login-text');
  const userIcon = loginBtn.querySelector('.user-icon');
  const loginView = document.getElementById('login-view');
  const accountView = document.getElementById('account-view');
  const signupView = document.getElementById('signup-view'); // New
  const accountWelcome = document.getElementById('account-welcome');
  const logoutBtn = document.getElementById('logout-btn');
  const historyList = document.getElementById('history-list');
  const salesReportBtn = document.getElementById('sales-report-btn');
  const salesModal = document.getElementById('sales-modal');
  const salesOverlay = document.getElementById('sales-overlay');
  const salesClose = document.getElementById('sales-close');

  // Signup Elements
  const linkToSignup = document.getElementById('link-to-signup');
  const linkToLogin = document.getElementById('link-to-login');
  const signupForm = document.getElementById('signup-form');
  const toggleSignupPassword = document.getElementById('toggle-signup-password');

  // -- Open / Close / Switch Views
  function openLogin() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const username = localStorage.getItem('username');

    if (isLoggedIn) {
      // Show Account View
      loginView.style.display = 'none';
      signupView.style.display = 'none';
      accountView.style.display = 'block';
      accountWelcome.textContent = `Welcome back, ${username}!`;
      renderOrderHistory(username);

      // Show Sales Report button if Admin
      if (username.toLowerCase() === 'ram@gmail.com') {
        salesReportBtn.style.display = 'block';
      } else {
        salesReportBtn.style.display = 'none';
      }
    } else {
      // Show Login View
      loginView.style.display = 'block';
      signupView.style.display = 'none';
      accountView.style.display = 'none';
    }

    loginOverlay.classList.add('open');
    loginModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  // Switch to Signup
  linkToSignup.addEventListener('click', (e) => {
    e.preventDefault();
    loginView.style.display = 'none';
    signupView.style.display = 'block';
  });

  // Switch to Login
  linkToLogin.addEventListener('click', (e) => {
    e.preventDefault();
    signupView.style.display = 'none';
    loginView.style.display = 'block';
  });

  function openSalesReport() {
    const history = JSON.parse(localStorage.getItem('global_sales_history') || '[]');
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;
    const oneWeek = 7 * oneDay;
    const oneMonth = 30 * oneDay;

    const stats = {
      today: { total: 0, count: 0 },
      weekly: { total: 0, count: 0 },
      monthly: { total: 0, count: 0 }
    };

    history.forEach(order => {
      const age = now - order.timestamp;
      const amount = parseFloat(order.total);

      if (age <= oneDay) {
        stats.today.total += amount;
        stats.today.count++;
      }
      if (age <= oneWeek) {
        stats.weekly.total += amount;
        stats.weekly.count++;
      }
      if (age <= oneMonth) {
        stats.monthly.total += amount;
        stats.monthly.count++;
      }
    });

    document.getElementById('today-total').textContent = `$${stats.today.total.toFixed(2)}`;
    document.getElementById('today-count').textContent = stats.today.count;
    document.getElementById('weekly-total').textContent = `$${stats.weekly.total.toFixed(2)}`;
    document.getElementById('weekly-count').textContent = stats.weekly.count;
    document.getElementById('monthly-total').textContent = `$${stats.monthly.total.toFixed(2)}`;
    document.getElementById('monthly-count').textContent = stats.monthly.count;

    // Render detailed transactions list
    const allSalesList = document.getElementById('all-sales-list');
    if (history.length === 0) {
      allSalesList.innerHTML = '<div class="history-empty">No transactions recorded yet.</div>';
    } else {
      allSalesList.innerHTML = history.map(order => `
        <div class="history-item">
          <div class="history-header">
            <span class="history-date">${order.date}</span>
            <span class="history-id">#${order.orderId}</span>
          </div>
          <div class="history-details">
            ${(order.items || []).map(item => `
              <div class="history-detail-row">
                <span class="detail-name">${item.qty}x ${item.name}</span>
                <span class="detail-price">$${(item.qty * item.price).toFixed(2)}</span>
              </div>
            `).join('')}
          </div>
          <div class="history-footer">
            <span class="history-total-label">Total</span>
            <span class="history-total">$${order.total}</span>
          </div>
        </div>
      `).join('');
    }

    salesOverlay.classList.add('open');
    salesModal.classList.add('open');

    // -- Scroll to Top logic
    const scrollBtn = document.getElementById('sales-scroll-top');
    allSalesList.addEventListener('scroll', () => {
      if (allSalesList.scrollTop > 100) {
        scrollBtn.classList.add('visible');
      } else {
        scrollBtn.classList.remove('visible');
      }
    });

    scrollBtn.addEventListener('click', () => {
      allSalesList.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function closeSalesReport() {
    salesOverlay.classList.remove('open');
    salesModal.classList.remove('open');
  }

  function renderOrderHistory(username) {
    const historyKey = `history_${username.toLowerCase()}`;
    const history = JSON.parse(localStorage.getItem(historyKey) || '[]');
    const totalCupsEl = document.getElementById('total-cups');
    const totalSpentEl = document.getElementById('total-spent');

    if (history.length === 0) {
      historyList.innerHTML = '<div class="history-empty">No orders found yet. Time for coffee?</div>';
      totalCupsEl.textContent = '0';
      totalSpentEl.textContent = '$0.00';
      return;
    }

    // Calculate stats
    const totalCups = history.reduce((sum, order) => sum + (order.totalQty || 0), 0);
    const totalSpent = history.reduce((sum, order) => sum + parseFloat(order.total || 0), 0);

    totalCupsEl.textContent = totalCups;
    totalSpentEl.textContent = `$${totalSpent.toFixed(2)}`;

    historyList.innerHTML = history.map(order => `
      <div class="history-item">
        <div class="history-header">
          <span class="history-date">${order.date}</span>
          <span class="history-id">#${order.orderId}</span>
        </div>
        <div class="history-details">
          ${(order.items || []).map(item => `
            <div class="history-detail-row">
              <span class="detail-name">${item.qty}x ${item.name}</span>
              <span class="detail-price">$${(item.qty * item.price).toFixed(2)}</span>
            </div>
          `).join('')}
        </div>
        <div class="history-footer">
          <span class="history-total-label">Total</span>
          <span class="history-total">$${order.total}</span>
        </div>
      </div>
    `).join('');
  }

  function closeLogin() {
    loginOverlay.classList.remove('open');
    loginModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  function logout() {
    if (confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('username');
      updateAuthState();
      closeLogin();
    }
  }

  function updateAuthState() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (isLoggedIn) {
      const username = localStorage.getItem('username');
      loginText.textContent = username;
      userIcon.style.display = 'inline-block';
      loginBtn.title = 'View Account & History';
    } else {
      loginText.textContent = 'Login';
      userIcon.style.display = 'none';
      loginBtn.title = 'Click to login';
    }
  }

  loginBtn.addEventListener('click', openLogin);
  loginClose.addEventListener('click', closeLogin);
  loginOverlay.addEventListener('click', closeLogin);
  logoutBtn.addEventListener('click', logout);
  salesReportBtn.addEventListener('click', openSalesReport);
  salesClose.addEventListener('click', closeSalesReport);
  salesOverlay.addEventListener('click', closeSalesReport);

  // -- Password Toggles
  const togglePassword = document.getElementById('toggle-password');
  const passwordInput = document.getElementById('login-password');
  togglePassword.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    togglePassword.textContent = isPassword ? '🙈' : '👁️';
  });

  const signupPasswordInput = document.getElementById('signup-password');
  toggleSignupPassword.addEventListener('click', () => {
    const isPassword = signupPasswordInput.type === 'password';
    signupPasswordInput.type = isPassword ? 'text' : 'password';
    toggleSignupPassword.textContent = isPassword ? '🙈' : '👁️';
  });

  // -- Form Submit (Login)
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value.trim();
    const rememberMe = document.getElementById('login-remember').checked;

    const registeredUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');

    // Check credentials (Admin override + registered users)
    const isValidAdmin = username.toLowerCase() === 'ram@gmail.com' && password === 'ram123';
    const validRegisteredUser = registeredUsers.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);

    if (isValidAdmin || validRegisteredUser) {
      const submitBtn = loginForm.querySelector('.login-submit');
      const originalText = submitBtn.textContent;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Signing in...';

      setTimeout(() => {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('username', username);
        if (rememberMe) {
          localStorage.setItem('rememberedUser', username);
        } else {
          localStorage.removeItem('rememberedUser');
        }

        updateAuthState();
        closeLogin();

        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        loginForm.reset();

        if (typeof showToast === 'function') {
          const welcomeMsg = isValidAdmin ? 'Welcome back, Administrator!' : 'Welcome back, ' + username + '!';
          showToast(welcomeMsg);
        }
      }, 1000);
    } else {
      alert('Invalid username or password.');
    }
  });

  // -- Form Submit (Signup)
  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('signup-username').value.trim();
    const password = document.getElementById('signup-password').value.trim();

    if (username.toLowerCase() === 'ram@gmail.com') {
      alert('This username is reserved. Please choose another.');
      return;
    }

    const registeredUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
    const userExists = registeredUsers.some(u => u.username.toLowerCase() === username.toLowerCase());

    if (userExists) {
      alert('Username already exists. Please choose another.');
      return;
    }

    const submitBtn = signupForm.querySelector('.login-submit');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Registering...';

    setTimeout(() => {
      // Save new user
      registeredUsers.push({ username, password });
      localStorage.setItem('registered_users', JSON.stringify(registeredUsers));

      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
      signupForm.reset();

      // Switch back to login view with prefilled username
      signupView.style.display = 'none';
      loginView.style.display = 'block';
      document.getElementById('login-username').value = username;
      document.getElementById('login-password').focus();

      if (typeof showToast === 'function') {
        showToast('Registration successful! Please login.');
      } else {
        alert('Registration successful! Please login.');
      }
    }, 1000);
  });

  // Load remembered user
  const rememberedUser = localStorage.getItem('rememberedUser');
  if (rememberedUser) {
    document.getElementById('login-username').value = rememberedUser;
    document.getElementById('login-remember').checked = true;
  }

  // Initial state check
  updateAuthState();
}

initAuth();

