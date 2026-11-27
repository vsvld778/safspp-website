(() => {
  const labels = {
    ru: ['Личный кабинет', 'Скоро'],
    en: ['My account', 'Soon'],
    tg: ['Ҳисоби шахсӣ', 'Ба наздикӣ'],
    uz: ['Shaxsiy kabinet', 'Tez kunda'],
    kk: ['Жеке кабинет', 'Жақында'],
    ky: ['Жеке кабинет', 'Жакында'],
    be: ['Асабісты кабінет', 'Хутка'],
    hi: ['मेरा खाता', 'जल्द ही']
  };
  for (const [language, [account, soon]] of Object.entries(labels)) {
    const catalogue = window.SAF_LOCALES[language];
    catalogue.portalCabinet = account;
    catalogue.portalCabinetSoon = soon;
  }
})();
