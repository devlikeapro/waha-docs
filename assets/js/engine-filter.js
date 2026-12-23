// Changelog filter by engine - see layouts/shortcodes/engine-filter.html
const filter = document.querySelector('.engine-filter');

// Engines at the start of the entry: "GOWS, NOWEB - change" or "2025.1.1 - GOWS - change"
function getEngines(entry) {
  const engines = [];
  for (const node of entry.childNodes) {
    const text = node.textContent;
    if (node.classList?.contains('engine')) {
      engines.push(text);
      continue;
    }
    const isVersion = node.nodeName === 'CODE' && /^\d{4}\.\d/.test(text);
    const isSeparator = node.nodeType === Node.TEXT_NODE && /^[\s,-]*$/.test(text);
    // The change itself starts after the engines
    if (!isSeparator && (!isVersion || engines.length > 0)) break;
  }
  return engines;
}

// Lists after the filter, with the title above each: "Fixes" + <ul>
function getSections() {
  const sections = [];
  let element = filter.nextElementSibling;
  while (element) {
    if (element.tagName === 'UL') {
      const title = element.previousElementSibling;
      const entries = [...element.children].map((item) => ({ item, engines: getEngines(item) }));
      sections.push({ list: element, title: title?.tagName === 'P' ? title : null, entries });
    }
    element = element.nextElementSibling;
  }
  return sections;
}

if (filter) {
  const badges = [...filter.querySelectorAll('[data-engine]')];
  const picks = [...filter.querySelectorAll('[data-pick]')];
  const toggle = filter.querySelector('.engine-filter-toggle');
  const all = badges.map((badge) => badge.dataset.engine);
  const sections = getSections();
  // Empty - no filter, show everything
  let selected = [];

  const apply = (engines) => {
    selected = all.filter((engine) => engines.includes(engine));
    const isFiltered = selected.length > 0;

    for (const badge of badges) badge.hidden = !selected.includes(badge.dataset.engine);
    // The check mark in the menu
    for (const pick of picks) pick.setAttribute('aria-pressed', selected.includes(pick.dataset.pick));
    for (const { list, title, entries } of sections) {
      for (const { item, engines: tags } of entries) {
        // No engine on the entry - always show it
        item.hidden = isFiltered && tags.length > 0 && !tags.some((tag) => selected.includes(tag));
      }
      list.hidden = entries.every(({ item }) => item.hidden);
      if (title) title.hidden = list.hidden;
    }
  };

  const updateUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('engine');
    url.search = [url.searchParams.toString(), selected.length ? `engine=${selected.join(',')}` : ''].filter(Boolean).join('&');
    window.history.replaceState(window.history.state, '', url);
  };

  filter.addEventListener('click', (event) => {
    const button = event.target.closest('[data-remove], [data-pick], [data-select], [data-reset]');
    if (!button) return;
    const { remove, pick, select } = button.dataset;
    const engine = remove || pick;
    if (engine) {
      apply(selected.includes(engine) ? selected.filter((other) => other !== engine) : [...selected, engine]);
    } else {
      // "only", a badge in the box, or "Reset"
      apply(select ? [select] : []);
    }
    updateUrl();
    // Keep the menu open to pick more engines
    if (pick) return;
    if (!remove && toggle.getAttribute('aria-expanded') === 'true') toggle.click();
    toggle.focus({ preventScroll: true });
  });

  // Tags in the changelog: click - only this engine, click again - back to everything
  for (const { list } of sections) {
    for (const tag of list.querySelectorAll('.engine')) tag.title = `Filter by ${tag.textContent}`;
    list.addEventListener('click', (event) => {
      const tag = event.target.closest('.engine');
      if (!tag) return;
      const engine = tag.textContent;
      const top = tag.getBoundingClientRect().top;
      apply(selected.length === 1 && selected[0] === engine ? [] : [engine]);
      updateUrl();
      // Entries above are hidden or shown - keep the clicked one in place
      window.scrollBy({ top: tag.getBoundingClientRect().top - top, behavior: 'instant' });
    });
  }

  // ?engine=ALL,GOWS or ?engine=ALL|GOWS
  const query = new URLSearchParams(window.location.search).get('engine') || '';
  apply(query.toUpperCase().split(/[,|\s]+/));
  filter.hidden = false;

  if (selected.length > 0 && window.location.hash) {
    // Hidden entries moved the heading from the link
    document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView();
  }
}
