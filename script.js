// Keep the mobile navigation and its accessible state in sync.
const menu = document.querySelector('.menu-button');
const navigation = document.querySelector('#navigation');

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
}

menu.addEventListener('click', event => {
  const open = !navigation.classList.contains('open');
  toggleMenu(open);
  if (open && event.detail === 0) navigation.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.querySelector('header').addEventListener('focusout', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) toggleMenu(false);
});

// Highlight the portfolio link while the projects are in view.
const work = document.querySelector('#work');
if (work) {
  const homeLink = navigation.querySelector('a[href="index.html"]');
  const workLink = navigation.querySelector('a[href="#work"]');
  function updateCurrentLink() {
    const bounds = work.getBoundingClientRect();
    const inWork = bounds.top <= 130 && bounds.bottom > 100;
    homeLink.removeAttribute('aria-current');
    workLink.removeAttribute('aria-current');
    if (inWork) workLink.setAttribute('aria-current', 'location');
    else homeLink.setAttribute('aria-current', 'page');
  }
  updateCurrentLink();
  window.addEventListener('scroll', updateCurrentLink, { passive: true });
  window.addEventListener('resize', updateCurrentLink);
}

// Preselect services and job titles when visitors follow a specific link.
const service = document.querySelector('select[name="Partner Type"]');
if (service) {
  const type = new URLSearchParams(location.search).get('type');
  if (type === 'business') service.value = 'IT Services - Business';
  if (type === 'college') service.value = 'College Training';
}

document.querySelectorAll('[data-position]').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelector('select[name="Applied Position"]').value = link.dataset.position;
  });
});

// Both forms use the existing Formspree endpoints in the HTML.
const form = document.querySelector('form');
if (form) {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = form.querySelector('button');
    const status = form.querySelector('.status');
    submit.disabled = true;
    status.classList.remove('error');
    status.textContent = 'Sending…';
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) throw new Error('Submission failed');
      form.reset();
      status.textContent = service
        ? 'Thank you. We received your enquiry and will be in touch.'
        : 'Thank you for applying. Your application has been received.';
    } catch {
      status.classList.add('error');
      status.textContent = 'We couldn’t send your details. Please try again or email info@arakathir.com.';
    } finally {
      submit.disabled = false;
    }
  });
}
