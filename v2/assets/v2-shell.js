/* Loaded after the public site's routing and localization have initialized. */
function initV2Shell() {
  if (document.getElementById('v2-header')) return;

  const oldHeader = document.querySelector('body > header');
  const oldFooter = document.querySelector('body > footer');
  const languages = [...oldHeader.querySelectorAll('[data-language]')];
  const privacy = oldFooter.querySelector('[data-privacy]');
  const theme = oldHeader.querySelector('[data-theme-open]');
  const accountUrl = 'https://app.migrantmost.ru/cabinet/';
  const i18n = window.SAF_I18N;
  const icon = (path, extra = '') => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" ' + extra + '>' + path + '</svg>';
  const external = icon('<path d="M6 18 18 6M8 6h10v10"/>');
  const person = icon('<circle cx="12" cy="8" r="3.5"/><path d="M4.5 20c.6-4 3.4-6.3 7.5-6.3s6.9 2.3 7.5 6.3"/>', 'class="v2-account-person"');
  const down = icon('<path d="m6 9 6 6 6-6"/>');
  const menuIcon = icon('<path d="M4 7h16M4 12h16M4 17h16"/>', 'class="v2-menu-lines"');
  const closeIcon = icon('<path d="m5 5 14 14M19 5 5 19"/>', 'class="v2-menu-close"');
  const brand = '<a class="v2-site-brand" href="#home"><img src="assets/logo-mark.webp" alt="" width="42" height="42"><span>Мост поддержки</span></a>';
  const link = ([url, label]) => '<a href="' + url + '">' + label + '</a>';
  const mainLinks = [['#help', 'Нужна помощь'], ['#guides', 'Памятки'], ['#about', 'О программе']];
  const workerLinks = [['#help','Подобрать помощь'], mainLinks[1], ['#prearrival', 'Помощь до приезда'], ['#contacts', 'Помощь и полезные контакты']];
  const partnerLinks = [['#partners', 'Партнёрам'], ['#employers', 'Работодателям'], ['#staffing', 'Кадровым агентствам'], ['#cooperate/ngo', 'Организациям помощи'], ['#cooperate/fund/legal', 'Поддержать бесплатную помощь']];
  const menuGroup = (title, items) => '<div class="v2-shell-group"><p>' + title + '</p>' + items.map(link).join('') + '</div>';
  const accountLink = (className, detailed = false) => '<a class="' + className + '" href="' + accountUrl + '" title="app.migrantmost.ru" aria-label="Личный кабинет" aria-description="app.migrantmost.ru" target="_blank" rel="noopener">' + (detailed ? '' : person) + '<span>Личный кабинет</span>' + external + (detailed ? '<small data-i18n-skip>app.migrantmost.ru</small>' : '') + '</a>';

  const header = document.createElement('header');
  header.id = 'v2-header';
  header.className = 'v2-site-header';
  header.innerHTML = '<div class="v2-shell-wrap v2-header-bar">' + brand +
    '<nav class="v2-header-links" aria-label="Главное меню">' + mainLinks.map(link).join('') + '</nav>' +
    '<div class="v2-header-tools">' +
    '<div class="v2-language"><button type="button" class="v2-shell-control v2-language-toggle" aria-controls="v2-languages" aria-expanded="false" data-i18n-skip><span class="v2-flag" aria-hidden="true"></span>' + down + '</button>' +
    '<div id="v2-languages" class="v2-language-panel" role="group" aria-label="Язык сайта" hidden></div></div>' +
    accountLink('v2-header-account') +
    '<button type="button" class="v2-shell-control v2-menu-toggle" aria-label="Меню" aria-controls="navigation" aria-expanded="false">' + menuIcon + closeIcon + '<span>Меню</span></button></div></div>' +
    '<nav class="v2-site-menu" id="navigation" aria-label="Меню" hidden><div class="v2-shell-wrap v2-menu-content">' +
    menuGroup('Нужна помощь', workerLinks) +
    menuGroup('Сотрудничество', partnerLinks) +
    '<div class="v2-shell-group"><p>О программе</p>' + link(['#about', 'О программе и организаторах']) + accountLink('v2-panel-account', true) + '</div></div></nav>';

  // Moving the original buttons preserves the site's language, consent and theme behavior.
  const langPanel = header.querySelector('#v2-languages');
  for (const button of languages) {
    button.className = 'v2-language-option';
    button.querySelector('span').className = 'v2-flag';
    langPanel.append(button);
  }
  if (theme) {
    theme.classList.add('v2-shell-theme');
    header.querySelector('.v2-shell-group:last-child').append(theme);
  }
  document.querySelector('body > .launch-note')?.remove();
  oldHeader.replaceWith(header);

  const footer = document.createElement('footer');
  footer.className = 'v2-site-footer';
  footer.innerHTML = '<div class="v2-shell-wrap"><div class="v2-footer-grid"><div class="v2-footer-identity">' +
    brand + '<p>Поддержка работников и их семей</p><a href="#about">Среднеазиатский Фонд Социально-Правовой Поддержки</a><a class="v2-institute-link" href="https://ieaeu.ru/" target="_blank" rel="noopener"><span>Институт ЕАЭС</span>' + external + '</a></div>' +
    menuGroup('Нужна помощь', workerLinks) +
    menuGroup('Сотрудничество', partnerLinks) +
    '</div><div class="v2-footer-base"><small>© 2026 ОФ «САФСПП»</small></div></div>';
  privacy.className = 'v2-privacy';
  footer.querySelector('.v2-footer-base').append(privacy);
  oldFooter.replaceWith(footer);
  i18n.translateTree(header);
  i18n.translateTree(footer);

  const menuButton = header.querySelector('.v2-menu-toggle');
  const menu = header.querySelector('.v2-site-menu');
  const langButton = header.querySelector('.v2-language-toggle');
  const disclosures = [{button: langButton, panel: langPanel}, {button: menuButton, panel: menu}];
  function setOpen(item, open) {
    item.button.setAttribute('aria-expanded', String(open));
    item.panel.hidden = !open;
  }
  for (const item of disclosures) {
    item.button.addEventListener('click', () => {
      const open = item.panel.hidden;
      disclosures.forEach(other => setOpen(other, other === item && open));
    });
  }
  function syncLanguage() {
    const selected = languages.find(option => option.dataset.language === i18n.language);
    if (!selected) return;
    langButton.querySelector('.v2-flag').textContent = selected.textContent.trim();
    const accessibleName = i18n.t('Язык сайта') + ' — ' + selected.title;
    langButton.setAttribute('aria-label', accessibleName);
    langButton.title = accessibleName;
  }
  function syncLinks() {
    const route = (location.hash || '#home').split('/')[0];
    const current = {'#issue':'#help', '#guide':'#guides'}[route] || route;
    header.querySelectorAll('a[href^="#"]').forEach(a => {
      a.removeAttribute('aria-current');
      if (a.hash === (route === '#cooperate' ? location.hash : current)) a.setAttribute('aria-current', a.hash === location.hash || (!location.hash && current === '#home') ? 'page' : 'location');
    });
  }
  langPanel.addEventListener('click', event => {
    if (!event.target.closest('[data-language]')) return;
    syncLanguage();
    syncLinks();
    setOpen(disclosures[0], false);
    langButton.focus();
  });
  menu.addEventListener('click', event => {
    const a = event.target.closest('a');
    if (!a || a.target === '_blank') return;
    setOpen(disclosures[1], false);
    if (a.hash === location.hash) document.getElementById('main')?.focus();
  });
  for (const type of ['pointerdown','focusin']) {
    document.addEventListener(type, event => {
      for (const item of disclosures) {
        if (!item.panel.hidden && !item.panel.contains(event.target) && !item.button.contains(event.target)) setOpen(item, false);
      }
    });
  }
  document.addEventListener('keydown', event => {
    const open = disclosures.find(item => !item.panel.hidden);
    if (event.key === 'Escape' && open) {
      setOpen(open, false);
      open.button.focus();
      event.preventDefault();
    }
    if (event.key === 'ArrowDown' && event.target === langButton) {
      disclosures.forEach(item => setOpen(item, item.panel === langPanel));
      langPanel.querySelector('[aria-pressed="true"]')?.focus();
      event.preventDefault();
    }
  });
  langPanel.addEventListener('keydown', event => {
    const index = languages.indexOf(event.target);
    if (index < 0) return;
    const columns = getComputedStyle(langPanel).gridTemplateColumns.split(' ').length;
    const count = languages.length;
    const target = {ArrowDown: (index + columns) % count, ArrowUp: (index + count - columns) % count,
      ArrowRight: (index + 1) % count, ArrowLeft: (index + count - 1) % count, Home: 0, End: count - 1}[event.key];
    if (target !== undefined) {event.preventDefault(); languages[target].focus();}
  });
  window.addEventListener('hashchange', () => {
    disclosures.forEach(item => setOpen(item, false));
    syncLinks();
  });
  syncLanguage();
  syncLinks();
}
