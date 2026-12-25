/* One section at a time; existing section and artwork URLs remain usable. */
(() => {
  const nav = document.querySelector('.art-navigation');
  if (!nav) return;
  const tabs = [...nav.querySelectorAll('a')];
  const panels = tabs.map(tab => document.querySelector(tab.getAttribute('href')));
  const copy = {
    tr: {heading:'DASE’de sanat.',intro:'Beyza’nın suluboyaları, İrem’in mozaikleri.',works:'Eserler',host:'Workshop yap',commission:'Özel eser'},
    en: {heading:'Art at DASE.',intro:'Watercolours by Beyza, mosaics by İrem.',works:'Artworks',host:'Host a workshop',commission:'Custom artwork'}
  };
  function translate() {
    const text = copy[document.documentElement.lang] || copy.tr;
    document.querySelectorAll('[data-tabcopy]').forEach(node => { node.textContent = text[node.dataset.tabcopy]; });
  }
  function show(target, updateUrl = false) {
    const panel = panels.find(panel => panel === target || panel.contains(target));
    if (!panel) return false;
    panels.forEach((item,index) => {
      const active = item === panel;
      item.hidden = !active;
      tabs[index].setAttribute('aria-selected', String(active));
      tabs[index].tabIndex = active ? 0 : -1;
    });
    if (updateUrl && location.hash !== '#' + panel.id) history.pushState(null, '', '#' + panel.id);
    return true;
  }
  window.daseShowArtSection = target => show(target);
  nav.setAttribute('role', 'tablist');
  tabs.forEach((tab,index) => {
    tab.id ||= 'art-tab-' + panels[index].id;
    tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls',panels[index].id);
    panels[index].setAttribute('role','tabpanel');
    panels[index].setAttribute('aria-labelledby',tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener('keydown',event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { event.preventDefault(); tabs[next].click(); tabs[next].focus(); }
    });
  });
  document.addEventListener('click',event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target || !show(target, true)) return;
    event.preventDefault();
    if (nav.contains(link)) {
      // Keep the controls in place instead of jumping down a long page.
      const header = document.querySelector('.site-header').getBoundingClientRect().height;
      if (nav.getBoundingClientRect().top < header) window.scrollTo({top:nav.offsetTop-header,behavior:'instant'});
    } else target.scrollIntoView({block:'start',behavior:'instant'});
  });
  function fromUrl() {
    let id; try { id = decodeURIComponent(location.hash.slice(1)); } catch { id = ''; }
    show(document.getElementById(id) || document.getElementById('koleksiyon'));
  }
  window.addEventListener('hashchange',fromUrl);
  window.addEventListener('popstate',fromUrl);
  document.addEventListener('dase-language-change',translate);
  fromUrl(); translate();
})();
