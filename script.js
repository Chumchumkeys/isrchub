// ====== script.js (SPA) ======

// -- Helpers & state
const preloader = document.getElementById('preloader');
const menuToggle = document.getElementById('menu-toggle');
const navLinks = document.getElementById('nav-links');
const themeToggle = document.getElementById('theme-toggle');
const subscribeButtons = document.querySelectorAll('.subscribe-btn');
const modal = document.getElementById('subscribe-modal');
const closeModalBtn = document.getElementById('close-modal');
const cancelSubBtn = document.getElementById('cancel-sub');
const subscribeForm = document.getElementById('subscribe-form');
const statusArea = document.getElementById('status-area');
const statusText = document.getElementById('status-text');
const statusLoader = document.getElementById('status-loader');
const cancelProcessingBtn = document.getElementById('cancel-processing');
const successArea = document.getElementById('success-area');
const yearSpan = document.getElementById('year');

let processingTimer = null;

// set year
if (yearSpan) yearSpan.textContent = new Date().getFullYear();

// PRELOADER - hide after 2s on load
window.addEventListener('load', () => {
  setTimeout(() => {
    preloader && (preloader.style.display = 'none');
  }, 2000);
});

// MOBILE MENU toggle
menuToggle && menuToggle.addEventListener('click', () => {
  navLinks.classList.toggle('mobile-open');
  menuToggle.setAttribute('aria-expanded', navLinks.classList.contains('mobile-open'));
});

// Close mobile nav when link clicked
document.querySelectorAll('.nav-link').forEach(a => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    const id = a.getAttribute('data-id');
    const target = document.getElementById(id);
    if (target) {
      const offset = 90; // sticky navbar offset
      const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
    navLinks.classList.remove('mobile-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  });
});

// THEME toggle (persist in localStorage)
(function initTheme() {
  const saved = localStorage.getItem('isrchub_theme') || 'dark';
  if (saved === 'dark') document.body.classList.add('dark-mode');
  else document.body.classList.remove('dark-mode');
  updateThemeToggle();
})();
function updateThemeToggle() {
  if (!themeToggle) return;
  const isDark = document.body.classList.contains('dark-mode');
  themeToggle.textContent = isDark ? '☀️' : '🌙';
}
themeToggle && themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  localStorage.setItem('isrchub_theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
  updateThemeToggle();
});

// OPEN subscribe modal (all subscribe buttons)
subscribeButtons.forEach(btn => {
  btn.addEventListener('click', () => openModal());
});

function openModal() {
  if (!modal) return;
  modal.classList.add('show');
  modal.setAttribute('aria-hidden','false');
  // reset state
  subscribeForm && subscribeForm.reset();
  statusArea && statusArea.classList.add('hidden');
  successArea && successArea.classList.add('hidden');
  if (processingTimer) { clearTimeout(processingTimer); processingTimer = null; }
}

// CLOSE modal (X)
closeModalBtn && closeModalBtn.addEventListener('click', () => {
  if (processingTimer) {
    const ok = confirm('A transaction is being processed. Cancel and close?');
    if (!ok) return;
    clearTimeout(processingTimer);
    processingTimer = null;
  }
  closeModal();
});

function closeModal() {
  if (!modal) return;
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden','true');
}

// Cancel (button)
cancelSubBtn && cancelSubBtn.addEventListener('click', () => {
  if (processingTimer) {
    const ok = confirm('A transaction is being processed. Cancel?');
    if (!ok) return;
    clearTimeout(processingTimer);
    processingTimer = null;
  }
  closeModal();
});

// Cancel during processing
cancelProcessingBtn && cancelProcessingBtn.addEventListener('click', () => {
  const ok = confirm('Cancel the subscription process?');
  if (!ok) return;
  if (processingTimer) {
    clearTimeout(processingTimer);
    processingTimer = null;
  }
  // reset UI
  statusArea.classList.add('hidden');
  subscribeForm.classList.remove('hidden');
  alert('Subscription canceled.');
  closeModal();
});

// Subscribe form submit -> validate -> confirm -> processing (5 minutes)
subscribeForm && subscribeForm.addEventListener('submit', (e) => {
  e.preventDefault();

  // validation
  const requiredIds = ['sub-name','sub-email','sub-phone','sub-country','sub-artist','sub-distributor'];
  for (const id of requiredIds) {
    const el = document.getElementById(id);
    if (!el || !el.value || !el.value.trim()) {
      alert('Please fill in all required fields.');
      el && el.focus();
      return;
    }
  }
  // simple email check
  const emailVal = document.getElementById('sub-email').value.trim();
  if (!/^\S+@\S+\.\S+$/.test(emailVal)) {
    alert('Please enter a valid email address.');
    document.getElementById('sub-email').focus();
    return;
  }

  const ok = confirm('Confirm subscription for ₦115,000 / year?');
  if (!ok) return;

  // Begin processing UI
  subscribeForm.classList.add('hidden');
  statusArea.classList.remove('hidden');
  statusText.textContent = 'Processing transaction... (demo will complete in 5 minutes)';
  statusLoader && statusLoader.setAttribute('aria-hidden','false');

  // Start 5-minute timer
  processingTimer = setTimeout(() => {
    processingTimer = null;
    statusText.textContent = '✅ Transaction successful (demo).';
    statusLoader && statusLoader.setAttribute('aria-hidden','true');
    successArea && successArea.classList.remove('hidden');

    // auto-close a moment later
    setTimeout(() => {
      subscribeForm.classList.remove('hidden');
      statusArea.classList.add('hidden');
      successArea && successArea.classList.add('hidden');
      closeModal();
    }, 2500);
  }, 300000); // 5 minutes
});

// ESC to close modal (and confirm if processing)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal && modal.classList.contains('show')) {
    if (processingTimer) {
      const ok = confirm('A transaction is being processed. Cancel and close?');
      if (!ok) return;
      clearTimeout(processingTimer);
      processingTimer = null;
    }
    closeModal();
  }
});

// Smooth scroll on page load if url has hash
if (location.hash) {
  const id = location.hash.replace('#','');
  const el = document.getElementById(id);
  if (el) {
    setTimeout(() => {
      const offset = 90;
      const top = el.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top, behavior:'smooth' });
    }, 300);
  }
}
