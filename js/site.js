/* Evolve & Attract — shared behaviour (v2)
   No dependencies. Every feature is guarded so this one file runs safely on every page. */

// EmailJS configuration variables
// IMPORTANT: Please replace these placeholder values with your actual EmailJS credentials
const EMAILJS_PUBLIC_KEY = 'Fvt_tQ_i-rFfIx3I3';
const EMAILJS_SERVICE_ID = 'service_9yredde';
const EMAILJS_TEMPLATE_ID = 'template_o4kqonn';

/* Mark the document as script-enabled so reveal animations only hide content
   when JavaScript is genuinely available to bring it back. */
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  /* ---------- Hash smooth scroll on page load ---------- */
  if (window.location.hash === '#lead-form') {
    const target = document.getElementById('lead-form');
    if (target) {
      window.setTimeout(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }

  /* ---------- Mobile navigation ---------- */
  const menuButton = document.querySelector('[data-menu-button]');
  const menuPanel = document.querySelector('[data-menu-panel]');

  if (menuButton && menuPanel) {
    const setMenu = (open) => {
      menuPanel.classList.toggle('is-open', open);
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.style.overflow = open ? 'hidden' : '';
    };
    const isOpen = () => menuPanel.classList.contains('is-open');

    menuButton.addEventListener('click', () => setMenu(!isOpen()));

    menuPanel.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) {
        setMenu(false);
        menuButton.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (!isOpen()) return;
      if (menuPanel.contains(event.target) || menuButton.contains(event.target)) return;
      setMenu(false);
    });
  }

  /* ---------- Scroll reveal (fires once, then stops observing) ---------- */
  const revealTargets = document.querySelectorAll('.reveal');
  if (revealTargets.length) {
    if ('IntersectionObserver' in window) {
      let hasFired = false;
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          hasFired = true;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      revealTargets.forEach((el) => observer.observe(el));

      /* Safety net: if the observer never reports anything (broken environment,
         unusual rendering context), show everything rather than hide content. */
      window.setTimeout(() => {
        if (hasFired) return;
        revealTargets.forEach((el) => el.classList.add('is-visible'));
      }, 2500);
    } else {
      revealTargets.forEach((el) => el.classList.add('is-visible'));
    }
  }

  /* ---------- Accordions (single-open, fully labelled) ---------- */
  document.querySelectorAll('.faq-item').forEach((item) => {
    const trigger = item.querySelector('button');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      const group = trigger.closest('[data-accordion]') || document;

      group.querySelectorAll('.faq-item.is-open').forEach((openItem) => {
        openItem.classList.remove('is-open');
        const openTrigger = openItem.querySelector('button');
        if (openTrigger) openTrigger.setAttribute('aria-expanded', 'false');
      });

      item.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
    });
  });

  /* ---------- Marquee pause control (WCAG 2.2.2) ---------- */
  document.querySelectorAll('[data-marquee]').forEach((marquee) => {
    const toggle = marquee.querySelector('[data-marquee-toggle]');
    if (!toggle) return;
    toggle.addEventListener('click', () => {
      const paused = marquee.getAttribute('data-paused') === 'true';
      marquee.setAttribute('data-paused', String(!paused));
      toggle.setAttribute('aria-pressed', String(!paused));
      toggle.setAttribute('aria-label', paused ? 'Pause scrolling text' : 'Resume scrolling text');
      toggle.textContent = paused ? 'Pause' : 'Play';
    });
  });

  /* ---------- Current year ---------- */
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Enquiry form: inline validation + accessible submission ---------- */
  const form = document.getElementById('lead-form');
  if (!form) return;

  // Dynamically load EmailJS browser SDK if not already present
  const formPublicKey = form.getAttribute('data-emailjs-public-key') || EMAILJS_PUBLIC_KEY;
  if (!window.emailjs) {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';
    script.onload = () => {
      if (window.emailjs) {
        window.emailjs.init({ publicKey: formPublicKey });
      }
    };
    document.head.appendChild(script);
  }

  const status = document.getElementById('lead-form-status');
  const submit = form.querySelector('[type="submit"]');
  const submitLabel = submit ? submit.querySelector('[data-label]') : null;

  const showError = (input, message) => {
    const holder = input.closest('[data-field]');
    const error = holder ? holder.querySelector('.field-error') : null;
    input.setAttribute('aria-invalid', 'true');
    if (error) {
      error.textContent = message;
      error.classList.add('is-shown');
    }
  };

  const clearError = (input) => {
    const holder = input.closest('[data-field]');
    const error = holder ? holder.querySelector('.field-error') : null;
    input.setAttribute('aria-invalid', 'false');
    if (error) error.classList.remove('is-shown');
  };

  const validate = (input) => {
    if (!input.required && !input.value) { clearError(input); return true; }
    if (!input.value.trim()) {
      showError(input, 'This field is required so we can reply to you.');
      return false;
    }
    if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())) {
      showError(input, 'Please enter a valid email address, e.g. name@business.com');
      return false;
    }
    clearError(input);
    return true;
  };

  const fields = Array.from(form.querySelectorAll('.field'));
  fields.forEach((input) => {
    input.addEventListener('blur', () => validate(input));
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') validate(input);
    });
  });

  const setStatus = (message, kind) => {
    if (!status) return;
    status.hidden = false;
    status.textContent = message;
    status.className = 'status-panel mt-6 ' + (kind === 'error' ? 'status-err' : 'status-ok');
  };

  const setLoading = (loading) => {
    if (!submit) return;
    submit.disabled = loading;
    if (submitLabel) submitLabel.textContent = loading ? 'Sending…' : 'Request my free consultation';
    submit.querySelectorAll('[data-idle]').forEach((el) => { el.hidden = loading; });
    submit.querySelectorAll('[data-busy]').forEach((el) => { el.hidden = !loading; });
  };

  form.setAttribute('novalidate', '');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const invalid = fields.filter((input) => !validate(input));
    if (invalid.length) {
      setStatus('Please check the highlighted fields — a couple of details are still missing.', 'error');
      invalid[0].focus();
      return;
    }

    setLoading(true);
    try {
      const pubKey = form.getAttribute('data-emailjs-public-key') || EMAILJS_PUBLIC_KEY;
      const serviceId = form.getAttribute('data-emailjs-service-id') || EMAILJS_SERVICE_ID;
      const templateId = form.getAttribute('data-emailjs-template-id') || EMAILJS_TEMPLATE_ID;

      if (pubKey === 'YOUR_PUBLIC_KEY' || pubKey === 'YOUR_EMAILJS_PUBLIC_KEY' || !pubKey ||
          serviceId === 'YOUR_SERVICE_ID' || serviceId === 'YOUR_EMAILJS_SERVICE_ID' || !serviceId ||
          templateId === 'YOUR_TEMPLATE_ID' || templateId === 'YOUR_EMAILJS_TEMPLATE_ID' || !templateId) {
        console.warn('EmailJS is not fully configured. Please set your credentials in HTML attributes or site.js.');
        throw new Error('EmailJS credentials not configured');
      }

      // Collect selected services from checkboxes
      const services = Array.from(form.querySelectorAll('input[name="service"]:checked'))
        .map(el => el.value)
        .join(', ') || 'None selected';

      // Format professional email template parameters
      const templateParams = {
        to_email: 'evolveattract@gmail.com',
        from_name: form.name.value.trim(),
        from_email: form.email.value.trim(),
        business_name: form.business.value.trim() || 'Not provided',
        phone_number: form.phone.value.trim() || 'Not provided',
        selected_services: services,
        project_description: form.message.value.trim(),
        timestamp: new Date().toLocaleString('en-IN', { timeZoneName: 'short' }),
      };

      if (!window.emailjs) {
        throw new Error('EmailJS SDK not loaded yet');
      }

      const response = await window.emailjs.send(serviceId, templateId, templateParams);
      if (response.status !== 200) {
        throw new Error('EmailJS response error: ' + response.text);
      }

      form.reset();
      fields.forEach(clearError);
      
      // Hide form on success
      form.style.display = 'none';

      // Display professional success message with WhatsApp CTA
      if (status) {
        status.hidden = false;
        status.className = 'status-panel mt-6 status-ok';
        status.innerHTML = `
          <div class="space-y-4 text-left">
            <p class="font-semibold text-base mb-1">Thank you.</p>
            <p class="mb-4">Your consultation request has been received. We'll get back to you within one business day.</p>
            <a href="https://wa.me/919618992372?text=Hi%20Evolve%20%26%20Attract%2C%20I%27ve%20just%20submitted%20a%20consultation%20request%20for%20my%20business%20and%20would%20like%20to%20discuss%20my%20project." target="_blank" rel="noopener" class="btn btn-blue inline-flex items-center justify-center text-center gap-2 mt-2 w-full sm:w-auto">
              Continue on WhatsApp
            </a>
          </div>
        `;
      }
    } catch (error) {
      console.error('Submission error:', error);
      setStatus('Something went wrong sending your message. Please try again, or reach us directly on WhatsApp or by email.', 'error');
    } finally {
      setLoading(false);
    }
  });
});
