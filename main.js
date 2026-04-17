/* ============================================
   SWEET CUPS — MAIN JAVASCRIPT
   ============================================ */

// ── NAV: Scroll shadow + mobile toggle ──────────────────────────
const navbar   = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  if (window.scrollY > 30) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

hamburger?.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  const spans = hamburger.querySelectorAll('span');
  hamburger.classList.toggle('active');
  if (hamburger.classList.contains('active')) {
    spans[0].style.transform = 'rotate(45deg) translate(5px, 6px)';
    spans[1].style.opacity   = '0';
    spans[2].style.transform = 'rotate(-45deg) translate(5px, -6px)';
  } else {
    spans[0].style.transform = '';
    spans[1].style.opacity   = '';
    spans[2].style.transform = '';
  }
});

// Close nav on link click
navLinks?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger?.classList.remove('active');
    hamburger?.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  });
});

// ── MENU PAGE: Filter tabs ───────────────────────────────────────
const filterBtns = document.querySelectorAll('.filter-btn');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;
    const categories = document.querySelectorAll('.menu-category');

    if (filter === 'all') {
      categories.forEach(cat => cat.classList.remove('hidden-cat'));
    } else {
      categories.forEach(cat => {
        if (cat.id === filter) {
          cat.classList.remove('hidden-cat');
        } else {
          cat.classList.add('hidden-cat');
        }
      });
    }
  });
});

// ── ORDER FORM: Build email body & send via mailto ───────────────
const orderForm = document.getElementById('orderForm');
const formSuccess = document.getElementById('form-success');

orderForm?.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Gather data
  const data = {
    firstName:   document.getElementById('firstName')?.value.trim(),
    lastName:    document.getElementById('lastName')?.value.trim(),
    email:       document.getElementById('email')?.value.trim(),
    phone:       document.getElementById('phone')?.value.trim(),
    pickupDate:  document.getElementById('pickupDate')?.value,
    pickupTime:  document.getElementById('pickupTime')?.value,
    notes:       document.getElementById('notes')?.value.trim(),
    allergies:   document.getElementById('allergies')?.value.trim(),
    drinks:      [...document.querySelectorAll('input[name="drinks"]:checked')].map(i => i.value),
    food:        [...document.querySelectorAll('input[name="food"]:checked')].map(i => i.value),
  };

  // Validation
  if (!data.firstName || !data.lastName || !data.email || !data.pickupDate || !data.pickupTime) {
    showError('Please fill in all required fields (name, email, date & time).');
    return;
  }

  if (data.drinks.length === 0 && data.food.length === 0) {
    showError('Please select at least one item from the menu.');
    return;
  }

  // Build email body
  const subject = encodeURIComponent(`🍵 Sweet Cups Order — ${data.firstName} ${data.lastName} @ ${data.pickupTime}`);

  const drinksList = data.drinks.length > 0 ? data.drinks.map(d => `  • ${d}`).join('\n') : '  None';
  const foodList   = data.food.length > 0   ? data.food.map(f => `  • ${f}`).join('\n')   : '  None';

  const body = encodeURIComponent(
`🍵 NEW TAKEAWAY ORDER — Sweet Cups
=========================================

CUSTOMER DETAILS
Name:  ${data.firstName} ${data.lastName}
Email: ${data.email}
Phone: ${data.phone || 'Not provided'}

PICK-UP
Date:  ${data.pickupDate}
Time:  ${data.pickupTime}

ORDER ITEMS
Drinks:
${drinksList}

Food & Treats:
${foodList}

SPECIAL REQUESTS
${data.notes || 'None'}

ALLERGIES / DIETARY
${data.allergies || 'None stated'}

=========================================
Order submitted via sweetcups.pt
`
  );

  // Open mailto link — in production replace with a backend/EmailJS integration
  const mailtoLink = `mailto:sweetcups@gmail.com?subject=${subject}&body=${body}`;
  window.location.href = mailtoLink;

  // Show success after short delay
  setTimeout(() => {
    orderForm.classList.add('hidden');
    formSuccess.classList.remove('hidden');
    formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 800);
});

function showError(msg) {
  // Remove any existing error
  const existing = document.querySelector('.form-error-msg');
  if (existing) existing.remove();

  const err = document.createElement('div');
  err.className = 'form-error-msg';
  err.style.cssText = `
    background: #fff0f4;
    border: 2px solid #ff05e4;
    color: #c400ae;
    padding: .9rem 1.3rem;
    border-radius: .75rem;
    font-weight: 700;
    font-size: .93rem;
    margin-bottom: 1rem;
    animation: fadeUp .3s ease;
  `;
  err.textContent = '⚠️ ' + msg;
  orderForm.prepend(err);
  err.scrollIntoView({ behavior: 'smooth', block: 'center' });

  setTimeout(() => err.remove(), 5000);
}

function resetForm() {
  orderForm?.reset();
  orderForm?.classList.remove('hidden');
  formSuccess?.classList.add('hidden');
  updateAllChips();
  window.scrollTo({ top: orderForm.offsetTop - 120, behavior: 'smooth' });
}

// ── ITEM PICKER MODALS ───────────────────────────────────────────
function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.remove('open');
  document.body.style.overflow = '';
  updateAllChips();
}

function updateAllChips() {
  updateChips('drinks', 'drinks-chips', 'drinks-open-btn', 'Browse Drinks ☕', 'drinks-modal-count');
  updateChips('food',   'food-chips',   'food-open-btn',   'Browse Treats 🍪', 'food-modal-count');
}

function updateChips(name, chipsId, btnId, defaultLabel, countId) {
  const checked   = [...document.querySelectorAll(`input[name="${name}"]:checked`)];
  const container = document.getElementById(chipsId);
  const btn       = document.getElementById(btnId);
  const countEl   = document.getElementById(countId);
  if (!container || !btn) return;

  container.innerHTML = '';

  if (checked.length === 0) {
    const empty = document.createElement('span');
    empty.className   = 'picker-empty';
    empty.textContent = 'Nothing selected yet';
    container.appendChild(empty);
    btn.innerHTML = defaultLabel;
  } else {
    checked.forEach(cb => {
      const chip = document.createElement('span');
      chip.className   = 'picker-chip';
      chip.textContent = cb.value.replace(/ \(€[\d.]+\)$/, '');
      chip.title       = 'Click to remove';
      chip.addEventListener('click', () => { cb.checked = false; updateAllChips(); });
      container.appendChild(chip);
    });
    const n = checked.length;
    btn.textContent = `Edit selection (${n} item${n > 1 ? 's' : ''})`;
  }

  if (countEl) {
    countEl.textContent = checked.length > 0
      ? `${checked.length} item${checked.length > 1 ? 's' : ''} selected`
      : '';
  }
}

// Close modal on backdrop click
document.querySelectorAll('.item-modal-backdrop').forEach(backdrop => {
  backdrop.addEventListener('click', () => {
    const modal = backdrop.closest('.item-modal');
    if (modal) closeModal(modal.id);
  });
});

// Close modal on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.item-modal.open').forEach(m => closeModal(m.id));
  }
});

// Live-update chips as user ticks/unticks inside modals
document.querySelectorAll('.item-modal input[type="checkbox"]').forEach(cb => {
  cb.addEventListener('change', updateAllChips);
});

// ── Set min date on order form ───────────────────────────────────
const pickupDate = document.getElementById('pickupDate');
if (pickupDate) {
  const today = new Date();
  const yyyy  = today.getFullYear();
  const mm    = String(today.getMonth() + 1).padStart(2, '0');
  const dd    = String(today.getDate()).padStart(2, '0');
  pickupDate.min = `${yyyy}-${mm}-${dd}`;
  pickupDate.value = `${yyyy}-${mm}-${dd}`;
}

// ── Scroll-reveal animation ──────────────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity    = '1';
      entry.target.style.transform  = 'translateY(0)';
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.why-card, .feat-card, .value-card, .menu-card, .timeline-item').forEach(el => {
  el.style.opacity   = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = 'opacity .5s ease, transform .5s ease';
  revealObserver.observe(el);
});
