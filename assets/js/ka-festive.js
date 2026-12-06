/* Kamog Artistry (U) Ltd — festive ornaments V4.
 * Runs from the existing V3 global seasonal loaders after window load.
 * Existing SVG logos, page styles, assistants, links and layout are unchanged.
 */
(() => {
  'use strict';
  if (window.__kaFestiveControllerStarted) return;
  window.__kaFestiveControllerStarted = true;

  const preview = new URLSearchParams(location.search).get('ka-festive');
  if (preview === 'off') return;
  const path = location.pathname;
  if (/^\/(?:admin|api|payments|checkout|track-order)(?:\/|$)/.test(path) ||
      /^\/marketplace\/(?:checkout|cart|orders|payment)(?:\/|$)/.test(path)) return;

  if (preview !== 'on' && preview !== 'all') {
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Kampala', month: 'numeric', day: 'numeric'
      }).formatToParts(new Date());
      const month = Number(parts.find(part => part.type === 'month')?.value);
      const day = Number(parts.find(part => part.type === 'day')?.value);
      if (!(month === 12 || (month === 1 && day <= 5))) return;
    } catch (_) { return; }
  }

  const make = className => {
    const element = document.createElement('span');
    element.className = className;
    element.setAttribute('aria-hidden', 'true');
    return element;
  };

  function decorate(host, kind) {
    if (!host || !host.isConnected || host.classList.contains('ka-festive-decorated')) return;
    host.classList.add('ka-festive-decorated', 'ka-festive-host--' + kind);
    const ornament = document.createDocumentFragment();
    ornament.appendChild(make('ka-festive-cap'));
    if (kind !== 'launcher' && kind !== 'avatar') {
      const ribbon = make('ka-festive-ribbon');
      ribbon.append(make('ka-festive-ribbon-runner'), make('ka-festive-ribbon-glint'));
      ornament.appendChild(ribbon);
    }
    const sparkleCount = kind === 'launcher' || kind === 'avatar' ? 2 : 3;
    for (let i = 1; i <= sparkleCount; i++) {
      ornament.appendChild(make('ka-festive-spark ka-festive-spark--' + i));
    }
    host.appendChild(ornament);
  }

  function decorateAll() {
    // Modern dual-SVG logo or legacy single-image logo. Keep both originals intact.
    const brand = document.querySelector('#global-header a.brand');
    if (brand) decorate(brand, 'modern');
    else {
      const legacyBrand = Array.from(document.querySelectorAll('header.header nav a'))
        .find(anchor => anchor.querySelector('img.logo'));
      decorate(legacyBrand, 'legacy');
    }

    // The stacked footer company mark. No footer markup edits required.
    const footerMark = document.querySelector('.brand-footer .footer-brand-mark');
    if (footerMark?.querySelector('img.footer-logo')) decorate(footerMark, 'footer');

    // K Assistant's full logotype, which the existing assistant builds dynamically.
    const assistantHeading = document.querySelector('#project-assistant #assistant-title');
    if (assistantHeading?.querySelector('img.ka-assistant-logo')) {
      decorate(assistantHeading, 'assistant');
    }

    // Compact floating Ask K icon. Never decorate the message/send controls.
    const launcher = document.getElementById('assistant-open');
    if (launcher?.querySelector('img.ka-assistant-icon')) decorate(launcher, 'launcher');

    // Incoming assistant messages: a restrained tiny cap + glint on the avatar.
    const chat = document.querySelector('#project-assistant .ka-chat-log');
    if (chat) {
      for (const row of chat.querySelectorAll('.ka-message-row')) {
        if (row.querySelector(':scope > img.ka-assistant-icon')) decorate(row, 'avatar');
      }
    }
  }

  const onVisibility = () => {
    document.documentElement.classList.toggle('ka-festive-paused', document.hidden);
  };
  document.addEventListener('visibilitychange', onVisibility, { passive: true });
  onVisibility();

  const existing = document.getElementById('ka-festive-css');
  if (existing) {
    // Replace the stylesheet URL only when upgrading an earlier festive version.
    // Preserves the link node, prevents duplicate stylesheets.
    const desired = '/assets/css/ka-festive.css?v=4';
    if (new URL(existing.href, location.href).searchParams.get('v') !== '4') {
      existing.addEventListener('load', decorateAll, { once: true });
      existing.href = desired;
    } else if (existing.sheet) {
      decorateAll();
    } else {
      existing.addEventListener('load', decorateAll, { once: true });
    }
  } else {
    const sheet = document.createElement('link');
    sheet.id = 'ka-festive-css';
    sheet.rel = 'stylesheet';
    sheet.href = '/assets/css/ka-festive.css?v=4';
    sheet.addEventListener('load', decorateAll, { once: true });
    document.head.appendChild(sheet);
  }

  // The assistant can create chat rows after first paint. Observe only its log.
  const chatLog = document.querySelector('#project-assistant .ka-chat-log');
  if (chatLog && 'MutationObserver' in window) {
    const observer = new MutationObserver(records => {
      if (records.some(record => record.addedNodes.length > 0)) decorateAll();
    });
    observer.observe(chatLog, { childList: true, subtree: true });
  }
  document.getElementById('assistant-open')?.addEventListener('click', decorateAll, { passive: true });
  document.getElementById('project-assistant')?.addEventListener('toggle', decorateAll);
  if (document.readyState !== 'complete') {
    window.addEventListener('load', decorateAll, { once: true });
  }
})();
