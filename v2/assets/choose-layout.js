(() => {
  'use strict';
  const variants = {
  "mobile": {
    "styles": [
      "assets/public-pages.css",
      "assets/theme.css",
      "assets/v2-base.css",
      "assets/v2-home.css",
      "assets/v2-details.css",
      "assets/v2-shell.css?v=account-paused"
    ],
    "scripts": [
      "assets/content.js",
      "assets/account-labels.js?v=account-paused",
      "assets/public-pages.js",
      "assets/v2-details.js",
      "assets/v2-library.js",
      "assets/v2-home.js",
      "assets/v2-shell.js?v=account-paused",
      "assets/start.js"
    ]
  },
  "desktop": {
    "styles": [
      "assets/classic-before.css",
      "assets/theme.css",
      "assets/classic-after.css"
    ],
    "scripts": [
      "assets/content.js",
      "assets/account-labels.js?v=account-paused",
      "assets/classic-site.js"
    ]
  }
};
  const override = new URLSearchParams(location.search).get('view');
  const mobile = override === 'mobile' || (override !== 'desktop' && matchMedia("(max-width: 767px), (pointer: coarse) and (orientation: landscape) and (max-height: 540px) and (max-width: 1000px)").matches);
  const mode = mobile ? 'mobile' : 'desktop';
  const selected = variants[mode];
  document.documentElement.dataset.publicLayout = mode;
  for (const href of selected.styles) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.setAttribute('blocking', 'render');
    document.head.append(link);
  }
  // Ordered classic scripts share the original site's global lexical environment.
  document.addEventListener('DOMContentLoaded', () => {
    for (const src of selected.scripts) {
      const script = document.createElement('script');
      script.async = false;
      script.src = src;
      document.body.append(script);
    }
  }, {once:true});
})();
