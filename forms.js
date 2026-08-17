(function () {
  'use strict';

  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  var STORAGE_KEY = 'qm_utm_params';

  function captureUtmParams() {
    var params = new URLSearchParams(window.location.search);
    var hasUtm = UTM_KEYS.some(function (key) { return params.has(key); });
    if (!hasUtm) return;

    var stored = {};
    UTM_KEYS.forEach(function (key) {
      if (params.has(key)) stored[key] = params.get(key);
    });

    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch (e) {
      /* sessionStorage unavailable (private mode); UTM attribution is skipped */
    }
  }

  function getStoredUtmSource() {
    try {
      var raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return '';
      var stored = JSON.parse(raw);
      return stored.utm_source || '';
    } catch (e) {
      return '';
    }
  }

  function setFormState(form, state, message) {
    var button = form.querySelector('button[type="submit"]');
    var existingMessage = form.querySelector('.form-status');

    if (existingMessage) existingMessage.remove();

    if (state === 'submitting') {
      if (button) {
        button.disabled = true;
        button.dataset.originalText = button.dataset.originalText || button.textContent;
        button.textContent = 'Submitting…';
      }
      return;
    }

    if (button) {
      button.disabled = false;
      button.textContent = button.dataset.originalText || button.textContent;
    }

    if (message) {
      var statusEl = document.createElement('p');
      statusEl.className = 'form-status';
      statusEl.setAttribute('role', 'status');
      statusEl.style.marginTop = '10px';
      statusEl.style.fontSize = '0.85rem';
      statusEl.style.color = state === 'success' ? '#1a7a3a' : '#b3261e';
      statusEl.textContent = message;
      form.appendChild(statusEl);
    }
  }

  function handleSubmit(event) {
    var form = event.target;
    if (!form.classList.contains('quote-request-form')) return;

    event.preventDefault();

    var formData = new FormData(form);
    var payload = {
      name: formData.get('name'),
      company: formData.get('company'),
      phone: formData.get('phone'),
      zip: formData.get('zip'),
      sqft: formData.get('sqft'),
      service: formData.get('service'),
      page: window.location.pathname,
      utm_source: getStoredUtmSource(),
    };

    setFormState(form, 'submitting');

    fetch('/api/submit-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(function (response) {
        return response.json().then(function (data) {
          return { ok: response.ok, data: data };
        });
      })
      .then(function (result) {
        if (!result.ok) {
          throw new Error((result.data && result.data.error) || 'Submission failed');
        }
        form.reset();
        setFormState(form, 'success', 'Thank you — your request was received. We’ll call you back within one business day.');
      })
      .catch(function () {
        setFormState(form, 'error', 'Something went wrong submitting your request. Please call us at (866) 958-8773 or try again.');
      });
  }

  captureUtmParams();
  document.addEventListener('submit', handleSubmit);
})();
