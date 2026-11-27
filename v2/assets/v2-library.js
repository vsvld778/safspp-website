// The public catalogue supplies the wording, material and source links in eight languages.
(() => {
  const labels = {
    ru: ['Подготовить черновик для консультации', 'Сохраните описание в текстовый файл. Оно останется у вас. Закрытие или обновление страницы удалит введённый текст.', 'Дополнительные сведения'],
    en: ['Prepare a consultation draft', 'Save your description as a text file for yourself. Closing or refreshing this page clears what you entered.', 'Optional details'],
    tg: ['Омода кардани сиёҳнавис барои машварат', 'Тавсифро дар файли матнӣ барои худ нигоҳ доред. Ҳангоми бастан ё нав кардани саҳифа матни воридшуда пок мешавад.', 'Маълумоти иловагӣ'],
    uz: ['Maslahat uchun qoralama tayyorlash', 'Tavsifni matnli fayl sifatida o‘zingiz uchun saqlang. Sahifani yopsangiz yoki yangilasangiz, kiritilgan matn o‘chadi.', 'Qo‘shimcha ma’lumotlar'],
    kk: ['Кеңеске арналған жазба дайындау', 'Сипаттаманы өзіңіз үшін мәтіндік файлға сақтаңыз. Бетті жапқанда немесе жаңартқанда енгізілген мәтін өшеді.', 'Қосымша мәліметтер'],
    ky: ['Кеңеш алуу үчүн каралама даярдоо', 'Сүрөттөмөнү өзүңүз үчүн текст файлына сактаңыз. Баракты жапканда же жаңыртканда жазганыңыз өчөт.', 'Кошумча маалымат'],
    be: ['Падрыхтаваць чарнавік для кансультацыі', 'Захавайце апісанне ў тэкставы файл для сябе. Калі закрыць або абнавіць старонку, уведзены тэкст знікне.', 'Дадатковыя звесткі'],
    hi: ['परामर्श के लिए मसौदा तैयार करें', 'अपना विवरण टेक्स्ट फ़ाइल में अपने पास सहेजें। पेज बंद या रीफ़्रेश करने पर लिखा हुआ टेक्स्ट मिट जाएगा।', 'अतिरिक्त जानकारी']
  };
  const label = index => labels[I18N.language][index];
  const tr = source => esc(t(source));
  const heading = (title, summary) => `<div class="v2-heading"><div class="v2-width"><a class="v2-back" href="#home">${tr('Главная')}</a><h1>${esc(title)}</h1><p>${esc(summary)}</p></div></div>`;

  guides = () => heading(t('Памятки для работника'), t('Короткие объяснения, подготовка к консультации и ссылки на официальные источники.')) +
    `<section class="v2-directory v2-width"><div class="v2-search"><label for="guide-search">${tr('Поиск по памяткам')}</label><div><input id="guide-search" type="search" placeholder="${tr('Документы, семья, зарплата…')}"><button id="reset-search" class="button button-outline">${tr('Показать все')}</button></div></div><p id="guide-count" role="status" aria-live="polite">${tr('Найдено памяток:')} ${content.guides.length}</p><div id="guide-results" class="v2-index">${content.guides.map(guideCard).join('')}</div></section>`;

  help = () => heading(t('С чем нужна помощь?'),t('Выберите ситуацию. Внутри — первые шаги и список того, что стоит подготовить.')) +
    `<section class="v2-directory v2-width"><div class="v2-search"><label for="issue-search">${tr('Найти свою ситуацию')}</label><input type="search" id="issue-search" placeholder="${tr('Например, зарплата или договор')}"></div><div id="issue-results" class="v2-index">${content.issues.map(issueCard).join('')}</div><p class="v2-other"><a href="#request">${esc(label(0))}</a></p><details class="v2-disclosure"><summary>${tr('Ваше гражданство')}</summary><div><label><span class="field-label">${tr('Гражданство')}</span><select id="citizenship">${options(countryOptions,'Не указано')}</select></label><div id="citizen-note" class="context-note" role="status" hidden></div></div></details></section>`;

  const oldForm = formHTML;
  formHTML = () => {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = oldForm();
    const form = wrapper.querySelector('form');
    const fields = form.querySelector('.fields');
    const topic = form.elements.topic.closest('label');
    const text = form.elements.text.closest('label');
    const extra = document.createElement('details');
    extra.className = 'v2-disclosure v2-extras';
    const summary = document.createElement('summary');
    summary.textContent = label(2);
    const secondary = document.createElement('div');
    secondary.className = 'fields';
    for (const control of ['country','region','language','stage']) secondary.append(form.elements[control].closest('label'));
    extra.append(summary,secondary);
    fields.replaceChildren(topic,text);
    fields.after(extra);
    return form.outerHTML;
  };
  requestPage = () => heading(requestReview?t('Ваш черновик'):label(0),label(1))+
    `<section class="v2-width v2-draft"><div class="v2-draft-inner" id="request-panel">${requestReview?reviewHTML():formHTML()}</div></section>`;
})();
