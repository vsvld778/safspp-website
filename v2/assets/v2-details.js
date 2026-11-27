// Detailed reading views share the portal's routes, draft and translated content.
(() => {
  const guideForIssue = {
    salary: 'salary_record',
    contract: 'read_contract',
    documents: 'eaeu_work',
    dismissal: 'read_contract',
    injury: 'workplace_safety',
    family: 'family_preparation'
  };
  const issueForGuide = {
    salary_record: 'salary', read_contract: 'contract', before_departure: 'documents',
    eaeu_work: 'documents', workplace_safety: 'injury', family_preparation: 'family'
  };
  const languageCopy = {
    ru: {
      draftLabel: 'Подготовить черновик для консультации',
      date: 'Материал от', demo: 'Учебный пример', contract: 'Трудовой договор',
      prompt: 'Откройте строку, чтобы посмотреть, что она означает. Данные в примере вымышлены.',
      employer: ['Работодатель', 'Компания «Пример»', 'Здесь написано, с какой организацией вы заключаете договор. Вы обсуждали работу именно с этой компанией?'],
      hours: ['График', 'С понедельника по пятницу', 'В этой строке перечислены рабочие дни. Совпадают ли они с вашей договорённостью?'],
      money: ['Оплата', '60 000 ₽ в месяц', 'Здесь указаны сумма и период, за который её рассчитывают. Такие ли условия вам предложили?']
    },
    en: {
      draftLabel: 'Prepare a draft for your consultation',
      date: 'Published', demo: 'Learning example', contract: 'Employment contract',
      prompt: 'Open a line to see what it means. The details in this example are fictional.',
      employer: ['Employer', 'Example Company', 'This line names the organisation you are signing with. Is it the company you discussed the job with?'],
      hours: ['Schedule', 'Monday to Friday', 'This line lists working days. Do they match what you agreed?'],
      money: ['Pay', '60,000 ₽ per month', 'This line gives the amount and the period it covers. Is this what you were offered?']
    },
    tg: {
      draftLabel: 'Омода кардани пешнавис барои машварат',
      date: 'Санаи нашр', demo: 'Мисоли омӯзишӣ', contract: 'Шартномаи меҳнатӣ',
      prompt: 'Барои фаҳмидани маънои ҳар сатр онро кушоед. Маълумоти мисол сохта аст.',
      employer: ['Корфармо', 'Ширкати «Намуна»', 'Дар ин ҷо номи ташкилоте навишта шудааст, ки бо он шартнома мебандед. Шумо дар бораи кор бо ҳамин ширкат суҳбат кардед?'],
      hours: ['Ҷадвали кор', 'Аз душанбе то ҷумъа', 'Дар ин сатр рӯзҳои корӣ оварда шудаанд. Оё онҳо ба созиши шумо мувофиқанд?'],
      money: ['Музди меҳнат', '60 000 ₽ дар як моҳ', 'Дар ин ҷо маблағ ва давраи ҳисоб нишон дода шудааст. Оё ба шумо ҳамин шартҳоро пешниҳод карданд?']
    },
    uz: {
      draftLabel: 'Maslahat uchun qoralama tayyorlash',
      date: 'Nashr sanasi', demo: 'O‘quv namunasi', contract: 'Mehnat shartnomasi',
      prompt: 'Ma’nosini ko‘rish uchun satrni oching. Namunadagi ma’lumotlar to‘qima.',
      employer: ['Ish beruvchi', '«Namuna» kompaniyasi', 'Bu yerda shartnoma tuzayotgan tashkilotning nomi yozilgan. Siz ish haqida aynan shu kompaniya bilan gaplashganmisiz?'],
      hours: ['Ish jadvali', 'Dushanbadan jumagacha', 'Bu satrda ish kunlari ko‘rsatilgan. Ular kelishuvingizga mos keladimi?'],
      money: ['Ish haqi', 'Oyiga 60 000 ₽', 'Bu yerda summa va u qaysi muddat uchun hisoblanishi ko‘rsatilgan. Sizga shu shartlar taklif qilinganmi?']
    },
    kk: {
      draftLabel: 'Кеңеске арналған жоба дайындау',
      date: 'Жарияланған күні', demo: 'Оқу үлгісі', contract: 'Еңбек шарты',
      prompt: 'Мағынасын көру үшін жолды ашыңыз. Үлгідегі деректер ойдан алынған.',
      employer: ['Жұмыс беруші', '«Үлгі» компаниясы', 'Мұнда шарт жасасатын ұйымның атауы көрсетілген. Жұмыс туралы осы компаниямен сөйлестіңіз бе?'],
      hours: ['Жұмыс кестесі', 'Дүйсенбіден жұмаға дейін', 'Бұл жолда жұмыс күндері көрсетілген. Олар сіздің келісіміңізге сәйкес келе ме?'],
      money: ['Жалақы', 'Айына 60 000 ₽', 'Мұнда сома және оның қай кезеңге есептелетіні жазылған. Сізге осындай шарттар ұсынылды ма?']
    },
    ky: {
      draftLabel: 'Кеңеш алуу үчүн чийме текст даярдоо',
      date: 'Жарыяланган күнү', demo: 'Окуу үчүн мисал', contract: 'Эмгек келишими',
      prompt: 'Маанисин көрүү үчүн сапты ачыңыз. Мисалдагы маалыматтар ойдон чыгарылган.',
      employer: ['Иш берүүчү', '«Үлгү» компаниясы', 'Бул жерде келишим түзө турган уюмдун аты жазылган. Жумуш тууралуу дал ушул компания менен сүйлөштүңүз беле?'],
      hours: ['Иш тартиби', 'Дүйшөмбүдөн жумага чейин', 'Бул сапта иш күндөрү жазылган. Алар макулдашкан күндөргө туура келеби?'],
      money: ['Эмгек акы', 'Айына 60 000 ₽', 'Бул жерде сумма жана ал кайсы мезгил үчүн эсептелери көрсөтүлгөн. Сизге ушундай шарттар сунушталды беле?']
    },
    be: {
      draftLabel: 'Падрыхтаваць чарнавік для кансультацыі',
      date: 'Дата публікацыі', demo: 'Навучальны прыклад', contract: 'Працоўны дагавор',
      prompt: 'Адкрыйце радок, каб даведацца, што ён азначае. Звесткі ў прыкладзе выдуманыя.',
      employer: ['Наймальнік', 'Кампанія «Прыклад»', 'Тут напісана, з якой арганізацыяй вы заключаеце дагавор. Вы абмяркоўвалі працу менавіта з гэтай кампаніяй?'],
      hours: ['Графік', 'З панядзелка па пятніцу', 'У гэтым радку пералічаныя працоўныя дні. Ці супадаюць яны з вашай дамоўленасцю?'],
      money: ['Аплата', '60 000 ₽ у месяц', 'Тут пазначаныя сума і перыяд, за які яе разлічваюць. Ці такія ўмовы вам прапанавалі?']
    },
    hi: {
      draftLabel: 'परामर्श के लिए मसौदा तैयार करें',
      date: 'प्रकाशन तिथि', demo: 'समझने के लिए उदाहरण', contract: 'रोज़गार अनुबंध',
      prompt: 'किसी पंक्ति का मतलब जानने के लिए उसे खोलें। इस उदाहरण की जानकारी काल्पनिक है।',
      employer: ['नियोक्ता', 'उदाहरण कंपनी', 'यहाँ उस संस्था का नाम है जिसके साथ आप अनुबंध कर रहे हैं। क्या आपने इसी कंपनी से काम की बात की थी?'],
      hours: ['काम के दिन', 'सोमवार से शुक्रवार', 'इस पंक्ति में काम के दिन दिए हैं। क्या यही दिन तय हुए थे?'],
      money: ['वेतन', '60,000 ₽ प्रति माह', 'यहाँ रकम और वह अवधि लिखी है जिसके लिए यह रकम मिलती है। क्या आपको यही शर्तें बताई गई थीं?']
    }
  };
  const copy = () => languageCopy[I18N.language] || languageCopy.ru;
  window.v2DraftLabel = () => copy().draftLabel;
  const label = (value) => esc(t(value));

  function detailHeader(item, isGuide) {
    const back = isGuide ? ['guides', 'Памятки'] : ['help', 'Все ситуации'];
    return `<header class="v2-detail-intro">
      <a class="v2-detail-back" href="#${back[0]}"><span aria-hidden="true">←</span> ${label(back[1])}</a>
      <h1>${esc(item.title)}</h1>
      <p class="v2-detail-summary">${esc(item.summary)}</p>
      <p class="v2-detail-date">${esc(copy().date)} <time datetime="2026-11-15">15.11.2026</time></p>
    </header>`;
  }

  function source(item) {
    return `<section class="v2-detail-source">
      <h2>${label('Официальный источник')}</h2>
      <a href="${esc(item.source.url)}" target="_blank" rel="noopener noreferrer">${esc(item.source.label)} <span aria-hidden="true">↗</span></a>
      <p>${label('Материалы носят общий информационный характер. Мы не определяем ваш правовой статус автоматически.')}</p>
    </section>`;
  }

  function contractExample() {
    const {demo, contract, prompt, employer, hours, money} = copy();
    return `<section class="v2-contract-example" aria-labelledby="v2-contract-title" data-i18n-skip>
      <div class="v2-contract-sheet">
        <p class="v2-contract-label">${esc(demo)}</p>
        <h3 id="v2-contract-title">${esc(contract)}</h3>
        <p class="v2-contract-prompt">${esc(prompt)}</p>
        <div class="v2-contract-lines">
          ${[employer, money, hours].map(([name, value, explanation]) => `
            <details name="v2-contract-section">
              <summary><span><strong>${esc(name)}</strong><span class="v2-contract-value">${esc(value)}</span></span><i aria-hidden="true"></i></summary>
              <p>${esc(explanation)}</p>
            </details>`).join('')}
        </div>
      </div>
    </section>`;
  }

  function nextStep(issueId, relatedGuide) {
    return `<aside class="v2-detail-next" aria-labelledby="v2-next-title">
      <h2 id="v2-next-title">${label('Нужен следующий шаг?')}</h2>
      <p>${label('Подготовьте короткое описание и сохраните его для консультации. Ваш черновик остаётся у вас.')}</p>
      <button class="button" type="button" data-start="${esc(issueId)}">${esc(window.v2DraftLabel())}</button>
      ${relatedGuide ? `<div class="v2-detail-related"><span>${label('Памятка для работника')}</span><a href="#guide/${esc(relatedGuide.id)}">${esc(relatedGuide.title)} <span aria-hidden="true">→</span></a></div>` : ''}
    </aside>`;
  }

  renderIssue = function v2RenderIssue(id) {
    const item = content.issues.find(issue => issue.id === id);
    if (!item) { location.hash = 'help'; return; }
    const relatedGuide = content.guides.find(guide => guide.id === guideForIssue[id]);
    main.innerHTML = `<div class="shell v2-detail">${detailHeader(item, false)}
      <div class="v2-detail-layout">
        <article class="v2-detail-prose">
          <section><h2>${label('С чего начать')}</h2>
            <ol class="v2-detail-steps">${item.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol>
          </section>
          <section><h2>${label('Что подготовить')}</h2><ul class="v2-detail-materials">${item.prepare.map(text => `<li>${esc(text)}</li>`).join('')}</ul></section>
          ${source(item)}
        </article>
        ${nextStep(id, relatedGuide)}
      </div>
    </div>`;
  };

  renderGuide = function v2RenderGuide(id) {
    const item = content.guides.find(guide => guide.id === id);
    if (!item) { location.hash = 'guides'; return; }
    main.innerHTML = `<div class="shell v2-detail">${detailHeader(item, true)}
      <div class="v2-detail-layout"><article class="v2-detail-prose">
        <section><h2>${label('На что обратить внимание')}</h2><p>${esc(item.body)}</p></section>
        ${id === 'read_contract' ? contractExample() : ''}
        ${source(item)}
      </article>${nextStep(issueForGuide[id])}</div>
    </div>`;
  };

})();
