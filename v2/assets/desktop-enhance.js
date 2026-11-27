/* Desktop expands the existing topic list. Restoring the narrow layout puts
   the same links back into their original disclosure, preserving its state. */
(() => {
  const main = document.getElementById('main');
  if (!main) return;

  function refresh() {
    const opening = main.querySelector('.v2-home__opening');
    if (!opening) return;
    const wide = getComputedStyle(opening).getPropertyValue('--concept-wide').trim() === '1';
    if (wide === opening.hasAttribute('data-desktop-concept-ready')) return;

    const firstList = opening.querySelector('.v2-home__questions > .v2-home__issues');
    const otherList = opening.querySelector('.v2-home__expand .v2-home__issues');
    if (!firstList || !otherList) return;
    const active = document.activeElement;
    let focusAfter = null;
    if (wide) {
      if (otherList.contains(active)) focusAfter = active;
      if (opening.querySelector('.v2-home__expand summary') === active) {
        focusAfter = otherList.querySelector('a');
      }
      for (const item of Array.from(otherList.children)) {
        item.dataset.conceptExtra = '';
        firstList.append(item);
      }
    } else {
      if (active?.closest('[data-concept-extra]')) {
        otherList.closest('details').open = true;
        focusAfter = active;
      }
      for (const item of firstList.querySelectorAll(':scope > [data-concept-extra]')) {
        item.removeAttribute('data-concept-extra');
        otherList.append(item);
      }
    }
    opening.toggleAttribute('data-desktop-concept-ready', wide);
    focusAfter?.focus({preventScroll: true});
  }

  new MutationObserver(refresh).observe(main, {childList: true});
  const watchStyles = new MutationObserver(refresh);
  watchStyles.observe(document.head, {childList: true, attributes: true, subtree: true});
  watchStyles.observe(document.documentElement, {attributes: true});
  watchStyles.observe(document.body, {attributes: true});
  document.addEventListener('load', event => {
    if (event.target.matches?.('link[rel~="stylesheet"]')) refresh();
  }, true);
  matchMedia('(min-width: 900px)').addEventListener('change', refresh);
  window.refreshDesktopConcept = refresh;
  refresh();
})();
