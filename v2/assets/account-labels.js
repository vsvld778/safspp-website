(() => {
  const names = {
    ru: 'Личный кабинет',
    en: 'My account',
    tg: 'Ҳисоби шахсӣ',
    uz: 'Shaxsiy kabinet',
    kk: 'Жеке кабинет',
    ky: 'Жеке кабинет',
    be: 'Асабісты кабінет',
    hi: 'मेरा खाता'
  };
  for (const [language, name] of Object.entries(names)) {
    window.SAF_LOCALES[language].portalCabinet = name;
  }
})();
