/* The router calls home() again whenever visitors change their language. */
(() => {
  const copy = {
    ru: {
      intro: 'Работаете в России или собираетесь приехать? Выберите свою ситуацию.',
      art: 'Иллюстрация. Из окна поезда виден мост. У окна стоит сумка с бумагами.',
      more: 'Ещё три ситуации', less: 'Свернуть список',
      before: 'Какие документы взять и что узнать о работе до выезда.',
      trust: 'Первичная консультация бесплатна.',
      terms: 'Условия дальнейшей помощи зависят от ситуации и возможностей программы.',
      organizers: 'О программе и организаторах', prepare: 'Подготовить черновик',
      partners: 'Для организаций', guides: 'Памятки для работников'
    },
    en: {
      intro: 'Working in Russia or planning to come? Choose the situation that fits.',
      art: 'Illustration of a bridge seen through a train window, with a bag of papers beside the window.',
      more: 'Three more situations', less: 'Show fewer situations',
      before: 'Which documents to take and what to ask about the job before you leave.',
      trust: 'The first consultation is free.',
      terms: 'Further support depends on your situation and the programme’s resources.',
      organizers: 'About the programme and its organisers', prepare: 'Prepare a draft',
      partners: 'For organisations', guides: 'Guides for workers'
    },
    tg: {
      intro: 'Дар Русия кор мекунед ё нияти омадан доред? Вазъияти худро интихоб кунед.',
      art: 'Тасвир. Аз тирезаи қатор пул намоён аст. Дар назди тиреза халтаи пур аз коғазҳо истодааст.',
      more: 'Се ҳолати дигар', less: 'Пӯшидани рӯйхат',
      before: 'Кадом ҳуҷҷатҳоро бо худ гиред ва пеш аз сафар дар бораи кор чиро пурсед.',
      trust: 'Машварати аввал ройгон аст.',
      terms: 'Кумаки минбаъда ба вазъияти шумо ва имкониятҳои барнома вобаста аст.',
      organizers: 'Дар бораи барнома ва ташкилкунандагон', prepare: 'Омода кардани пешнавис',
      partners: 'Барои ташкилотҳо', guides: 'Роҳнамо барои кормандон'
    },
    uz: {
      intro: 'Rossiyada ishlayapsizmi yoki kelishni rejalashtiryapsizmi? Vaziyatingizni tanlang.',
      art: 'Rasm. Poyezd derazasidan ko‘prik ko‘rinadi. Deraza yonida qog‘ozlar solingan sumka turibdi.',
      more: 'Yana uchta holat', less: 'Ro‘yxatni yig‘ish',
      before: 'Yo‘lga chiqishdan oldin qaysi hujjatlarni olish va ish haqida nimalarni so‘rash kerak.',
      trust: 'Birinchi maslahat bepul.',
      terms: 'Keyingi yordam vaziyatingiz va dastur imkoniyatlariga bog‘liq.',
      organizers: 'Dastur va uning tashkilotchilari haqida', prepare: 'Qoralama tayyorlash',
      partners: 'Tashkilotlar uchun', guides: 'Xodimlar uchun qo‘llanmalar'
    },
    kk: {
      intro: 'Ресейде жұмыс істейсіз бе әлде келуді жоспарлап жүрсіз бе? Өз жағдайыңызды таңдаңыз.',
      art: 'Сурет. Пойыз терезесінен көпір көрінеді. Терезе жанында қағаз салынған сөмке тұр.',
      more: 'Тағы үш жағдай', less: 'Тізімді жию',
      before: 'Қандай құжаттар алу керек және жолға шықпас бұрын жұмыс туралы не сұраған жөн.',
      trust: 'Алғашқы кеңес тегін.',
      terms: 'Одан кейінгі көмек сіздің жағдайыңызға және бағдарламаның мүмкіндігіне байланысты.',
      organizers: 'Бағдарлама мен ұйымдастырушылар туралы', prepare: 'Өтініштің жобасын дайындау',
      partners: 'Ұйымдарға', guides: 'Қызметкерлерге арналған жадынамалар'
    },
    ky: {
      intro: 'Россияда иштейсизби же келүүнү пландап жатасызбы? Өз жагдайыңызды тандаңыз.',
      art: 'Сүрөт. Поезддин терезесинен көпүрө көрүнүп турат. Терезенин жанында кагаздар салынган баштык бар.',
      more: 'Дагы үч жагдай', less: 'Тизмени жыйноо',
      before: 'Кайсы документтерди алып кетүү жана жолго чыгардан мурда жумуш жөнүндө эмнени суроо керек.',
      trust: 'Биринчи кеңеш акысыз.',
      terms: 'Кийинки жардам сиздин жагдайыңызга жана программанын мүмкүнчүлүктөрүнө жараша болот.',
      organizers: 'Программа жана уюштуруучулар жөнүндө', prepare: 'Кайрылуунун долбоорун даярдоо',
      partners: 'Уюмдар үчүн', guides: 'Кызматкерлер үчүн колдонмолор'
    },
    be: {
      intro: 'Працуеце ў Расіі ці плануеце прыехаць? Выберыце сваю сітуацыю.',
      art: 'Ілюстрацыя. З акна цягніка відаць мост. Каля акна стаіць сумка з паперамі.',
      more: 'Яшчэ тры сітуацыі', less: 'Згарнуць спіс',
      before: 'Якія дакументы ўзяць і што спытаць пра працу перад ад’ездам.',
      trust: 'Першая кансультацыя бясплатная.',
      terms: 'Далейшая дапамога залежыць ад вашай сітуацыі і магчымасцей праграмы.',
      organizers: 'Пра праграму і арганізатараў', prepare: 'Падрыхтаваць чарнавік',
      partners: 'Для арганізацый', guides: 'Памяткі для работнікаў'
    },
    hi: {
      intro: 'रूस में काम कर रहे हैं या आने की योजना बना रहे हैं? अपनी स्थिति चुनें।',
      art: 'चित्र। ट्रेन की खिड़की से एक पुल दिख रहा है। खिड़की के पास कागज़ों से भरा एक बैग है।',
      more: 'तीन और स्थितियाँ देखें', less: 'सूची छोटी करें',
      before: 'जाने से पहले कौन से दस्तावेज़ साथ लें और नौकरी के बारे में क्या पूछें।',
      trust: 'पहला परामर्श मुफ़्त है।',
      terms: 'आगे की सहायता आपकी स्थिति और कार्यक्रम के संसाधनों पर निर्भर करती है।',
      organizers: 'कार्यक्रम और आयोजकों के बारे में', prepare: 'मसौदा तैयार करें',
      partners: 'संगठनों के लिए', guides: 'कर्मचारियों के लिए मार्गदर्शिकाएँ'
    }
  };

  const translated = (source) => esc(t(source));
  const chevron = '<span class="v2-home__chevron" aria-hidden="true"></span>';

  function issueRow(issue) {
    return `<li><a class="v2-home__issue" href="#issue/${esc(issue.id)}">
      ${svg(icons[issue.id])}<span>${esc(issue.title)}</span>${chevron}
    </a></li>`;
  }

  function guideRow(guide) {
    return `<li><a class="v2-home__guide" href="#guide/${esc(guide.id)}">
      <div><h3>${esc(guide.title)}</h3><p>${esc(guide.summary)}</p></div>${chevron}
    </a></li>`;
  }

  home = function renderHomeV2() {
    const local = copy[I18N.language] || copy.ru;
    const guideIds = ['before_departure', 'read_contract', 'salary_record'];
    const guides = guideIds.map(id => content.guides.find(guide => guide.id === id)).filter(Boolean);
    return `<div class="v2-home">
      <section class="v2-home__wrap v2-home__opening" aria-labelledby="v2-home-title">
        <div class="v2-home__questions">
          <h1 id="v2-home-title">${translated('С чем нужна помощь?')}</h1>
          <p class="v2-home__intro">${esc(local.intro)}</p>
          <ul class="v2-home__issues">${content.issues.slice(0, 3).map(issueRow).join('')}</ul>
          <details class="v2-home__expand">
            <summary><span class="v2-home__plus" aria-hidden="true"></span><span class="v2-home__more">${esc(local.more)}</span><span class="v2-home__less">${esc(local.less)}</span></summary>
            <ul class="v2-home__issues">${content.issues.slice(3).map(issueRow).join('')}</ul>
          </details>
        </div>
        <a class="v2-home__departure" href="#prearrival">
          <img class="v2-home__bridge" src="assets/bridge.webp"
            srcset="assets/bridge-small.webp 640w, assets/bridge.webp 1120w"
            sizes="(min-width: 1272px) 540px, (min-width: 760px) 43vw, 92vw"
            alt="${esc(local.art)}" width="1120" height="840" fetchpriority="high">
          <div class="v2-home__caption">
            <div><h2>${ptxt('a_more')}</h2><p>${esc(local.before)}</p></div>
            <span class="v2-home__round" aria-hidden="true">${chevron}</span>
          </div>
        </a>
      </section>
      <section class="v2-home__library" aria-labelledby="v2-home-guides">
        <div class="v2-home__wrap v2-home__library-inner">
          <div class="v2-home__library-heading">
            <h2 id="v2-home-guides">${esc(local.guides)}</h2>
            <a class="v2-home__textlink" href="#guides">${translated('Все памятки')}</a>
          </div>
          <ul class="v2-home__guides">${guides.map(guideRow).join('')}</ul>
        </div>
      </section>
      <section class="v2-home__wrap v2-home__info" aria-labelledby="v2-home-about">
        <div class="v2-home__programme">
          <h2 id="v2-home-about">${translated('Мост поддержки')}</h2>
          <p>${translated('Программа фонда и Института ЕАЭС соединяет практическую помощь людям, экспертную работу и обучение.')}</p>
          <p class="v2-home__conditions"><strong>${esc(local.trust)}</strong> ${esc(local.terms)}</p>
          <a class="v2-home__textlink" href="#about">${esc(local.organizers)}</a>
        </div>
        <div class="v2-home__resources">
          <h3>${translated('Нужна помощь')}</h3>
          <div class="v2-home__inline-links"><a href="#request">${esc(local.prepare)}</a><a href="#contacts">${translated('Помощь и полезные контакты')}</a></div>
          <h3>${esc(local.partners)}</h3>
          <div class="v2-home__inline-links"><a href="#employers">${translated('Работодателям')}</a><a href="#partners">${translated('Партнёрам')}</a><a href="#staffing">${translated('Кадровым агентствам')}</a></div>
        </div>
        <details class="v2-home__faq"><summary>${translated('Вопросы о помощи')}</summary>${faqBlock()}</details>
      </section>
    </div>`;
  };
})();
