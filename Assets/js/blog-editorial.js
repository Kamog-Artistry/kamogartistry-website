(() => {
  'use strict';

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const simplify = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim();

  function featured(section) {
    const stories = Array.from(section.querySelectorAll('[data-slide]'));
    const controls = section.querySelector('[data-controls]');
    if (stories.length < 2 || !controls) return;

    const play = controls.querySelector('[data-play]');
    const position = controls.querySelector('[data-position]');
    let index = 0;
    let timer = 0;

    function show(next) {
      index = (next + stories.length) % stories.length;
      stories.forEach((story, i) => { story.hidden = i !== index; });
      position.textContent = (index + 1) + ' / ' + stories.length;
    }

    function stop() {
      window.clearInterval(timer);
      timer = 0;
      play.textContent = 'Play';
      play.setAttribute('aria-label', 'Play featured stories');
      position.setAttribute('aria-live', 'polite');
    }

    function step(by) {
      stop();
      show(index + by);
    }

    function motionChanged() {
      stop();
      play.hidden = motion.matches;
    }

    controls.querySelector('[data-prev]').addEventListener('click', () => step(-1));
    controls.querySelector('[data-next]').addEventListener('click', () => step(1));
    play.addEventListener('click', () => {
      if (timer || motion.matches) { stop(); return; }
      play.textContent = 'Pause';
      play.setAttribute('aria-label', 'Pause featured stories');
      position.setAttribute('aria-live', 'off');
      timer = window.setInterval(() => show(index + 1), 8000);
    });
    controls.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    });
    section.addEventListener('focusin', event => { if (event.target !== play) stop(); });
    section.addEventListener('pointerenter', stop);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
    motion.addEventListener('change', motionChanged);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); }).observe(section);
    }
    show(0);
    motionChanged();
    controls.hidden = false;
    section.dataset.enhanced = '';
  }

  function catalogue(archive) {
    const input = archive.querySelector('#story-search');
    const clear = archive.querySelector('[data-reset]');
    const topics = Array.from(archive.querySelectorAll('[data-topic]'));
    const groups = Array.from(archive.querySelectorAll('[data-group]'), group => ({
      node: group,
      entries: Array.from(group.querySelectorAll('[data-entry]'), node => ({
        node, text: simplify(group.querySelector('h2').textContent + ' ' + node.textContent)
      }))
    }));
    const count = archive.querySelector('[data-count]');
    const empty = archive.querySelector('[data-empty]');
    let topic = 'all';

    function filter() {
      const terms = simplify(input.value).split(/\s+/).filter(Boolean);
      let matches = 0;
      for (const group of groups) {
        const allowed = topic === 'all' || topic === group.node.dataset.group;
        let groupCount = 0;
        for (const item of group.entries) {
          const found = allowed && terms.every(term => item.text.includes(term));
          item.node.hidden = !found;
          if (found) groupCount++;
        }
        group.node.hidden = groupCount === 0;
        matches += groupCount;
      }
      for (const link of topics) {
        if (link.dataset.topic === topic) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
      count.textContent = matches + (matches === 1 ? ' article' : ' articles');
      empty.hidden = matches !== 0;
      clear.hidden = !terms.length && topic === 'all';
    }

    function restore() {
      const location = new URL(window.location.href);
      const selected = location.hash.replace('#topic-', '');
      topic = topics.some(link => link.dataset.topic === selected) ? selected : 'all';
      input.value = location.searchParams.get('q') || '';
      filter();
    }

    function save(push) {
      const location = new URL(window.location.href);
      if (input.value.trim()) location.searchParams.set('q', input.value.trim());
      else location.searchParams.delete('q');
      location.hash = topic === 'all' ? 'archive' : 'topic-' + topic;
      window.history[push ? 'pushState' : 'replaceState'](null, '', location);
    }

    for (const link of topics) link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      topic = link.dataset.topic;
      filter();
      save(true);
    });
    input.addEventListener('input', () => { filter(); save(false); });
    clear.addEventListener('click', () => {
      topic = 'all';
      input.value = '';
      filter();
      save(true);
      input.focus();
    });
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    archive.querySelector('[data-search-tools]').hidden = false;
    restore();
  }

  function contents(box) {
    const nav = box.querySelector('nav');
    if (window.matchMedia('(min-width: 781px)').matches) box.open = true;
    if (!('IntersectionObserver' in window)) return;
    const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
    const items = links.map(link => ({ link, heading: document.getElementById(link.hash.slice(1)) }))
      .filter(item => item.heading);
    if (!items.length) return;
    let active;
    const observer = new IntersectionObserver(() => {
      const threshold = window.innerHeight * .43;
      const current = items.filter(item => item.heading.getBoundingClientRect().top <= threshold).pop();
      if (current === active) return;
      if (active) active.link.removeAttribute('aria-current');
      if (current) current.link.setAttribute('aria-current', 'location');
      active = current;
    }, { rootMargin: '0px 0px -55% 0px' });
    for (const item of items) observer.observe(item.heading);
  }

  function sharing(panel) {
    const url = document.querySelector('link[rel="canonical"]').href;
    const native = panel.querySelector('[data-native]');
    const status = panel.querySelector('[role="status"]');
    const copy = panel.querySelector('[data-copy]');
    panel.hidden = false;

    function selectLink() {
      let field = panel.querySelector('input');
      if (!field) {
        field = document.createElement('input');
        field.readOnly = true;
        field.type = 'url';
        field.setAttribute('aria-label', 'Article link');
        panel.append(field);
      }
      field.value = url;
      field.focus();
      field.select();
      status.textContent = 'Article link selected. Use your device’s Copy command.';
    }

    copy.addEventListener('click', async () => {
      try {
        if (!navigator.clipboard?.writeText) { selectLink(); return; }
        await navigator.clipboard.writeText(url);
        status.textContent = 'Article link copied.';
      } catch { selectLink(); }
    });
    if (typeof navigator.share === 'function') {
      native.hidden = false;
      native.addEventListener('click', async () => {
        try { await navigator.share({ title: document.querySelector('h1').textContent, url }); }
        catch (error) { if (error.name !== 'AbortError') selectLink(); }
      });
    }
  }

  document.querySelectorAll('[data-carousel]').forEach(featured);
  const archive = document.querySelector('#archive');
  if (archive) catalogue(archive);
  document.querySelectorAll('.ed-toc').forEach(contents);
  document.querySelectorAll('[data-share]').forEach(sharing);
})();

