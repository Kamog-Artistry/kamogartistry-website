import { projectUrl, publishableKey, visitorService } from './config.js';

const marker = document.querySelector('[data-ex-visit]');
const book = document.querySelector('[data-book]');
const active = Boolean(visitorService && projectUrl && publishableKey);
const slug = marker?.dataset.exVisit;
const storageKey = 'kamog.exhibition.visit.' + slug;
let visit;
try { visit = JSON.parse(sessionStorage.getItem(storageKey)); } catch {}
const signals = new Map();
let sending = false;

async function call(action, payload) {
  const url = projectUrl.replace(/\/$/, '') + '/functions/v1/exhibition-visitors';
  const response = await fetch(url, { method: 'POST', headers: { apikey: publishableKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, show: slug, ...payload }), credentials: 'omit', keepalive: action === 'metrics' });
  if (!response.ok) throw Error(response.status === 429 ? 'Please try again later.' : 'The visitor service could not be reached.');
  return response.json();
}
async function flush() {
  if (!active || !visit || sending || !signals.size) return;
  sending = true;
  const batch = Array.from(signals).slice(0, 32);
  let saved = false;
  try {
    await call('metrics', { visit, events: batch.map(([, event]) => event) });
    for (const [key] of batch) signals.delete(key);
    saved = true;
  } catch {} finally { sending = false; }
  if (saved && signals.size) void flush();
}
function record(event, target = '') {
  if (!active || !slug) return;
  const key = event + '/' + target;
  if (signals.size < 180) signals.set(key, { event, target });
  if (visit) void flush();
}
if (active && slug) {
  record(marker.dataset.exArt ? 'artwork_page' : 'show_page', marker.dataset.exArt);
  document.addEventListener('exhibition-visit', e => record(e.detail.event, e.detail.target));
  document.addEventListener('click', e => {
    const link = e.target.closest?.('a[href]');
    if (link && link.href.includes('wa.me/') && /enquire/i.test(link.textContent))
      record('enquiry_click', marker.dataset.exArt || link.dataset.workId || '');
  });
  const control = document.querySelector('[data-stats-control]');
  if (control) {
    control.hidden = false;
    const input = control.querySelector('input');
    input.checked = Boolean(visit);
    input.addEventListener('change', () => {
      visit = input.checked ? crypto.randomUUID() : null;
      try { if (visit) sessionStorage.setItem(storageKey, JSON.stringify(visit)); else sessionStorage.removeItem(storageKey); } catch {}
      if (visit) void flush(); else signals.clear();
    });
  }
}
if (book) {
  const form = book.querySelector('[data-book-form]');
  const status = book.querySelector('[data-book-status]');
  const fallback = book.querySelector('[data-email-book]');
  const feed = book.querySelector('[data-book-public]');
  const publicButton = form.querySelector('[value="public"]');
  const privateButton = form.querySelector('[value="private"]');
  let revision = 0;
  let posting = false;
  let pending;

  function render(entries) {
    const list = document.createDocumentFragment();
    for (const entry of entries) {
      const quote = document.createElement('blockquote');
      if (entry.comment) {
        const body = document.createElement('p');
        body.textContent = entry.comment;
        quote.append(body);
      }
      const by = document.createElement('cite');
      by.textContent = entry.credit;
      quote.append(by);
      list.append(quote);
    }
    feed.replaceChildren(list);
  }

  async function refresh() {
    if (posting) return;
    const request = ++revision;
    try {
      const entries = await call('public', {});
      if (request === revision) render(entries);
    } catch { /* Keep the last successfully loaded entries. */ }
  }

  form.hidden = false;
  publicButton.hidden = !active;
  publicButton.disabled = !active;
  fallback.hidden = true;
  book.querySelector('[data-book-info]').textContent = active
    ? 'A public entry appears here immediately with your name or initials. A private entry goes only to the gallery.'
    : 'Online posting is unavailable. You can send a private message to the gallery by email.';
  if (!active) privateButton.textContent = 'Send privately by email';

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (posting) return;
    const name = form.elements.name.value.trim();
    const comment = form.elements.comment.value.trim();
    const work = form.elements.work.value;
    if (!name) { status.textContent = 'Enter your name or initials.'; return; }
    if (!active) {
      const artwork = form.elements.work.selectedOptions[0].textContent;
      const body = [name, artwork, comment, 'Please keep this message private.'].filter(Boolean).join('\n\n');
      location.href = fallback.href + '&body=' + encodeURIComponent(body);
      status.textContent = 'Send the draft from your email app to contact the gallery.';
      fallback.hidden = false;
      return;
    }

    const share = event.submitter === publicButton;
    const fingerprint = JSON.stringify([name, comment, work, share]);
    if (pending?.fingerprint !== fingerprint) pending = { fingerprint, id: crypto.randomUUID() };
    posting = true;
    ++revision;
    const controls = Array.from(form.elements);
    for (const control of controls) control.disabled = true;
    status.textContent = share ? 'Posting…' : 'Sending…';
    try {
      const result = await call('sign', { id: pending.id, name, comment, work, share });
      if (!result.ok || (share && result.visibility === 'public' && !Array.isArray(result.entries))) {
        throw Error('Your entry could not be confirmed. Please retry.');
      }
      if (share && result.visibility === 'public') {
        render(result.entries);
        status.textContent = 'Your entry is public.';
      } else if (!share && result.visibility === 'private') {
        status.textContent = 'Thank you for signing privately.';
      } else if (result.visibility === 'hidden' || result.visibility === 'pending') {
        status.textContent = 'Your entry was received and is currently private.';
      } else {
        status.textContent = 'Your entry was received. Its publication status could not be confirmed.';
      }
      pending = undefined;
      form.reset();
    } catch (error) {
      status.textContent = error.message;
      fallback.hidden = false;
    } finally {
      posting = false;
      for (const control of controls) control.disabled = false;
    }
  });

  if (active) {
    let inView = false;
    let timer;
    function watch() {
      clearInterval(timer);
      if (!inView || document.hidden) return;
      void refresh();
      timer = setInterval(refresh, 30000);
    }
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        watch();
      });
      observer.observe(book);
    } else {
      inView = true;
      watch();
    }
    document.addEventListener('visibilitychange', watch);
  }
}
