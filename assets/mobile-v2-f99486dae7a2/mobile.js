'use strict';

(() => {
 const catalogs=window.SAF_LOCALES;
  for(const [code,label] of Object.entries({"ru": "Личный кабинет", "en": "My account", "tg": "Ҳисоби шахсӣ", "uz": "Shaxsiy kabinet", "kk": "Жеке кабинет", "ky": "Жеке кабинет", "be": "Асабісты кабінет", "hi": "मेरा खाता"}))catalogs[code].portalCabinet=label;
 const supported=['ru','en','tg','uz','kk','ky','be','hi'];
 const storageKey='safspp-language';
 const lookup=new Map(Object.entries(catalogs.ru).map(([key,text])=>[text,key]));
 const brandSource=catalogs.ru.s008+' '+catalogs.ru.s009;
 lookup.set(brandSource,'brand-name');
 const originalText=new WeakMap(),originalAttributes=new WeakMap();
 let language='ru';
 try{const saved=localStorage.getItem(storageKey);if(supported.includes(saved))language=saved}catch(_){}
 function t(source){if(source==='Подготовить обращение' && window.v2DraftLabel)return window.v2DraftLabel();if(source===brandSource)return catalogs[language].s008+' '+catalogs[language].s009;const key=lookup.get(source);return key?(catalogs[language]?.[key]??source):source}
 function translateTree(root){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
  while((node=walker.nextNode())){
   const parent=node.parentElement;
   if(!parent||parent.closest('script,style,noscript,textarea,[data-i18n-skip]'))continue;
   if(!originalText.has(node))originalText.set(node,node.nodeValue);
   const source=originalText.get(node),core=source.trim();
   if(lookup.has(core))node.nodeValue=source.replace(core,t(core));
  }
  const elements=[...(root.nodeType===1?[root]:[]),...root.querySelectorAll('*')];
  for(const element of elements){
   if(element.matches('script,style,noscript')||element.closest('[data-i18n-skip]'))continue;
   let originals=originalAttributes.get(element);if(!originals){originals={};originalAttributes.set(element,originals)}
   for(const attr of ['alt','title','placeholder','aria-label']){
    if(!element.hasAttribute(attr))continue;
    if(!(attr in originals))originals[attr]=element.getAttribute(attr);
    element.setAttribute(attr,t(originals[attr]));
   }
  }
 }
 function localizeData(value){
  if(typeof value==='string')return t(value);
  if(Array.isArray(value))return value.map(localizeData);
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,localizeData(item)]));
  return value;
 }
 const brandLines={"ru":["Среднеазиатский Фонд","Социально-Правовой","Поддержки"],"en":["Central Asian Foundation","for Social and Legal","Support"],"tg":["Фонди Осиёи Марказии","дастгирии иҷтимоӣ","ва ҳуқуқӣ"],"uz":["O‘rta Osiyo","ijtimoiy-huquqiy","qo‘llab-quvvatlash fondi"],"kk":["Орта Азиялық","Әлеуметтік-Құқықтық","Қолдау Қоры"],"ky":["Орто Азиялык","Социалдык-Укуктук","Колдоо Фонду"],"be":["Сярэднеазіяцкі фонд","сацыяльна-прававой","падтрымкі"],"hi":["मध्य एशियाई","सामाजिक एवं कानूनी","सहायता फाउंडेशन"]};
 function renderBrand(){for(const element of document.querySelectorAll(".brand-name")){element.replaceChildren();brandLines[language].forEach((line,index)=>{if(index)element.append(document.createTextNode("\n"));const span=document.createElement("span");span.className="brand-line";span.textContent=line;element.append(span)})}}
 function initialize(onChange){
  const buttons=[...document.querySelectorAll('.language-flag')];
  const description=document.querySelector('meta[name="description"]'),descriptionSource=description?.content;
  const apply=()=>{document.documentElement.lang=language;for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.language===language));translateTree(document.body);renderBrand();if(description)description.content=t(descriptionSource)};
  const setLanguage=(next,trigger)=>{if(!supported.includes(next))return;if(next===language){trigger?.focus();return}language=next;try{localStorage.setItem(storageKey,language)}catch(_){}apply();onChange();trigger?.focus()};
  for(const button of buttons)button.addEventListener('click',()=>setLanguage(button.dataset.language,button));
  apply();
 }
 window.SAF_I18N={t,translateTree,localizeData,initialize,get language(){return language}};
})();

'use strict';
const I18N=window.SAF_I18N;
const t=I18N.t;
let content=I18N.localizeData(window.SAF_CONTENT);
const main=document.getElementById('main');
const dialog=document.getElementById('detail-dialog');
const dialogContent=document.getElementById('dialog-content');
const esc=(v)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg=(body)=>`<svg class="issue-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const icons={salary:'<rect x="3" y="7" width="26" height="19" rx="3"/><path d="M3 12h26M21 19h4M8 7V4h15v3"/>',contract:'<path d="M8 3h12l6 6v20H8zM20 3v7h6M12 15h10M12 20h7M12 25h4"/>',documents:'<rect x="5" y="3" width="22" height="26" rx="3"/><circle cx="16" cy="12" r="4"/><path d="M10 22c0-6 12-6 12 0M12 26h8"/>',dismissal:'<path d="M5 29V4h14v25M19 8h7v21M2 29h28M14 17h1"/>',injury:'<rect x="4" y="8" width="24" height="21" rx="3"/><path d="M11 8V3h10v5M16 13v10M11 18h10"/>',family:'<circle cx="10" cy="8" r="4"/><circle cx="23" cy="8" r="4"/><circle cx="16" cy="19" r="3"/><path d="M3 26v-8c0-6 10-6 10 0M20 18c0-6 9-6 9 0v8M10 29v-3c0-6 12-6 12 0v3"/>'};
const countryOptions=['Не указано','Кыргызстан','Узбекистан','Таджикистан','Казахстан','Армения','Беларусь','Азербайджан','Россия','Другая страна'];
const options=(items,selected)=>items.map(x=>`<option value="${esc(x)}"${x===selected?' selected':''}>${esc(x)}</option>`).join('');
const issueCard=x=>`<a class="issue-card" href="#issue/${esc(x.id)}">${svg(icons[x.id])}<h3>${esc(x.title)}</h3><p>${esc(x.summary)}</p></a>`;
const guideCard=x=>`<a class="guide-card" href="#guide/${esc(x.id)}"><span class="type">Памятка для работника</span><h3>${esc(x.title)}</h3><p>${esc(x.summary)}</p><span class="read">Читать памятку</span></a>`;
const pageHeader=(title,desc)=>`<section class="page-header"><div class="shell"><div class="breadcrumb"><a href="#home">Главная</a> / ${esc(t(title))}</div><h1>${esc(title)}</h1><p>${esc(desc)}</p></div></section>`;
const faqBlock=()=>`<div class="faq">${content.faqs.map(f=>`<details><summary>${esc(f.question)}</summary><p>${esc(f.answer)}${f.source?` <a href="${esc(f.source.url)}" target="_blank" rel="noopener">Официальный источник</a>`:''}</p></details>`).join('')}</div>`;
const process=()=>`<ol class="steps"><li><div><h3>Расскажите о ситуации</h3><p>Укажите тему, регион и удобный язык. Для первого описания достаточно основных обстоятельств.</p></div></li><li><div><h3>Вместе определим следующий шаг</h3><p>На консультации уточняем вопрос, разбираем обстоятельства и определяем подходящий формат помощи.</p></div></li><li><div><h3>Получите понятный план действий</h3><p>Разъяснение, подготовка документов или направление к профильному специалисту — по условиям программы.</p></div></li></ol>`;
function jointOrganizations(withRoles=false){return `<div class="joint-organizations" aria-label="Организаторы программы"><article class="organization-card"><div class="organization-identity"><img class="organization-logo foundation-mark" src="/assets/mobile-v2-f99486dae7a2/logo-mark.webp" alt="Логотип Среднеазиатского фонда социально-правовой поддержки" width="1254" height="1254"><h3>${esc(t('Среднеазиатский Фонд Социально-Правовой Поддержки'))}</h3></div><p class="organization-role">Практическая помощь</p>${withRoles?`<ul class="organization-tasks"><li>Работа с обращениями и сопровождение людей.</li><li>Взаимодействие с диаспорами и сообществами.</li><li>Организация консультаций и социальной поддержки.</li></ul>`:`<p>Работа с обращениями, организация консультаций и связь с сообществами трудовых мигрантов.</p>`}</article><article class="organization-card"><a class="organization-identity institute-identity" href="https://ieaeu.ru/" target="_blank" rel="noopener noreferrer"><img class="organization-logo" src="/assets/mobile-v2-f99486dae7a2/institute-eaeu.webp" alt="Логотип Института ЕАЭС" width="1570" height="1002"><h3>Институт ЕАЭС</h3></a><p class="organization-role">Экспертиза, исследования и обучение</p>${withRoles?`<ul class="organization-tasks"><li>Экспертиза и подготовка информационных материалов.</li><li>Обучение координаторов и специалистов.</li><li>Исследования трудовой миграции и предложения по развитию программы.</li></ul>`:`<p>Подготовка проверенных материалов, обучение специалистов и изучение практики трудовой миграции.</p>`}<a class="institute-site-link" href="https://ieaeu.ru/" target="_blank" rel="noopener noreferrer"><span>Сайт Института ЕАЭС</span></a></article></div>`}
function jointHome(){return `<section class="joint-home"><div class="shell"><div class="joint-heading"><div><p class="joint-eyebrow">Совместная программа «Мост поддержки»</p><h2>Объединяем помощь людям и евразийскую экспертизу</h2></div><div><p>Среднеазиатский Фонд Социально-Правовой Поддержки и Институт ЕАЭС объединяют усилия для поддержки трудовых мигрантов в России. Фонд организует практическую помощь, институт обеспечивает экспертную, исследовательскую и образовательную составляющую программы.</p><a class="joint-detail" href="#about">О программе</a></div></div>${jointOrganizations()}</div></section>`}
function home(){}
function help(){}
function guides(){}
function about(){return pageHeader('О программе «Мост поддержки»','Международная программа социально-правовой поддержки и адаптации мигрантов в Российской Федерации')+`<section class="page-section"><div class="shell joint-about-intro"><p class="programme-introduction">«Мост поддержки» — название совместной программы Среднеазиатского фонда социально-правовой поддержки и Института ЕАЭС.</p><h2>Роли организаций</h2>${jointOrganizations(true)}</div><div class="shell about-body"><div class="prose"><h2>Почему «Мост поддержки»</h2><p>Соединяем человека с понятной информацией, профессиональной помощью и сообществом. От первого вопроса о работе или документах — к понятному плану действий и более уверенной жизни в России.</p><h2>Наша задача</h2><p>Помогаем трудовым мигрантам в России и их семьям разобраться в своей ситуации, подготовить документы и найти законный способ решения проблемы.</p><p>Приоритет — граждане стран Центральной Азии и государств ЕАЭС, СНГ, ШОС и БРИКС, работающие в России. Юридические условия всегда рассматриваются с учётом гражданства и индивидуального статуса.</p><h2>Как устроена программа</h2><p>Программа фонда и Института ЕАЭС соединяет практическую помощь людям, экспертную работу и обучение.</p><ul><li>Консультации по трудовым вопросам и документам.</li><li>Подготовка к обращению в профильные учреждения.</li><li>Социальная адаптация работников и поддержка семей.</li><li>Обучение специалистов и представителей сообществ.</li><li>Аналитика на основе обезличенной практики.</li></ul><h2>Наши принципы</h2><p><strong>Уважение и ясность.</strong> Объяснять понятным языком и заранее обозначать объём возможной помощи.</p><p><strong>Независимость.</strong> Сотрудничество с работодателями не должно влиять на рассмотрение обращений работников.</p><p><strong>Ответственность.</strong> Публиковать подтверждённые сведения, условия программ и отчётность. Не обещать результат, который зависит от обстоятельств и решений других лиц.</p><h2>О фонде — участнике программы</h2><p>Общественный фонд «Среднеазиатский Фонд Социально-Правовой Поддержки» — ОФ «САФСПП».</p><p>Каждая организация выполняет свою роль в программе. Формат сопровождения и участие других партнёров определяются условиями программы и отдельными соглашениями.</p><h2>Открытость и ответственность</h2><p>Заранее объясняем формат помощи и её границы. Участие партнёров определяется соглашениями, а документы и персональные сведения запрашиваются только по конкретной задаче и согласованному порядку.</p>${prearrivalHelpBlock()}${partnerAboutBlock()}</div><aside class="aside-box"><span class="status">Совместная программа</span><h3 style="margin-top:24px">Концепция программы</h3><p>Цели, направления, роли партнёров и этапы развития.</p><a class="v2-concept" href="concept.pdf" target="_blank" rel="noopener"><img loading="lazy" width="566" height="800" alt="" src="/assets/mobile-v2-f99486dae7a2/programme-cover.webp"><span>Открыть концепцию · PDF на русском</span></a><a href="#partners">Для партнёров</a><a href="#contacts">Помощь и полезные контакты</a></aside></div></section>`}

function contacts(){return pageHeader('Помощь и полезные контакты','Выберите свою ситуацию, подготовьте вопрос для консультации или воспользуйтесь официальными информационными сервисами.')+`<section class="page-section"><div class="shell"><div class="contact-stack"><article><span class="status">Подготовка к консультации</span><h2 style="font-size:30px;margin-top:24px">Обращение в САФСПП</h2><p>Изучите памятки и подготовьте описание ситуации. Форма поможет сохранить вопрос в текстовый файл; она не отправляет заявление в фонд. Прямые каналы связи с фондом на сайте не указаны.</p><a href="#request" class="button">Подготовить описание</a></article><article><h2 style="font-size:30px">Официальная информация</h2><p>Проверить сведения и найти государственные сервисы можно напрямую:</p><ul><li><a href="https://xn--80akibcicpdbetz7e2g.xn--p1ai/" target="_blank" rel="noopener">Онлайнинспекция.рф — трудовые вопросы</a></li><li><a href="https://eec.eaeunion.org/special_project/eaeu/" target="_blank" rel="noopener">ЕЭК — работа и права граждан ЕАЭС</a></li><li><a href="https://www.migrant.kg/ru/" target="_blank" rel="noopener">Migrant.kg — информация для граждан Кыргызстана</a></li></ul><small>Внешние сайты работают по собственным правилам. САФСПП не принимает обращения от их имени.</small></article>${partnerContactBlock()}</div></div></section>`}
let draft={topic:'',country:'Не указано',region:'',language:'Русский',stage:'Уже работаю в России',text:''};
let requestReview=false;
function requestPage(){}
function formHTML(){return `<h2>Расскажите о вопросе</h2><form id="draft-form"><div class="fields"><label class="field-full"><span class="field-label">Тема вопроса *</span><select name="topic" required><option value="">Выберите тему</option>${content.issues.map(x=>`<option value="${x.id}"${draft.topic===x.id?' selected':''}>${esc(x.title)}</option>`).join('')}<option value="other"${draft.topic==='other'?' selected':''}>Другая ситуация</option></select></label><label><span class="field-label">Гражданство</span><select name="country">${options(countryOptions,draft.country)}</select></label><label><span class="field-label">Регион России</span><input name="region" maxlength="100" placeholder="Например, Московская область" value="${esc(draft.region)}"></label><label><span class="field-label">Удобный язык</span><select name="language">${options(['Русский','Английский','Таджикский','Узбекский','Казахский','Кыргызский','Белорусский','Хинди','Армянский','Другой'],draft.language)}</select><span class="field-hint">Укажите язык, на котором вам удобнее обсудить вопрос.</span></label><label><span class="field-label">Ваша ситуация</span><select name="stage">${options(['Уже работаю в России','Готовлюсь приехать','Ищу работу в России','Завершаю работу и возвращаюсь','Вопрос о члене семьи'],draft.stage)}</select></label><label class="field-full"><span class="field-label">Краткое описание *</span><textarea name="text" maxlength="2000" minlength="15" required placeholder="Что произошло и какой вопрос вы хотите задать? Без ФИО, номеров документов и других чувствительных сведений.">${esc(draft.text)}</textarea><span class="field-hint">От 15 до 2 000 символов. Необязательно указывать работодателя по имени.</span></label></div><div class="form-actions"><button class="button" type="submit">Посмотреть черновик</button></div><p class="form-note">Нажатие кнопки не отправляет обращение. Вы перейдёте к просмотру своего текста.</p></form>`}
function reviewHTML(){const issue=content.issues.find(x=>x.id===draft.topic);return `<h2>Ваш черновик</h2><div class="success-panel"><h3>Описание подготовлено</h3><p>Оно осталось только в этой вкладке. Для сохранения скачайте текстовый файл.</p></div><dl>${[['Тема',issue?.title||'Другая ситуация'],['Гражданство',draft.country],['Регион',draft.region||t('Не указан'),true],['Язык',draft.language],['Ситуация',draft.stage],['Описание',draft.text,true]].map(([k,v,userText])=>`<div class="review-item"><dt>${k}</dt><dd${userText?' data-i18n-skip':''}>${esc(v)}</dd></div>`).join('')}</dl><div class="form-actions"><button class="button" id="download-draft">Сохранить файл</button><button class="button button-outline" id="edit-draft">Изменить текст</button></div><p class="form-note" id="download-note" aria-live="polite">Это личный черновик. Он не отправлен в фонд; сохраните файл для консультации.</p>`}
function sourceBlock(x){return `<div class="dialog-source"><a href="${esc(x.source.url)}" target="_blank" rel="noopener">${esc(x.source.label)}</a><p class="notice-inline">Общая информация, подготовленная 15.11.2026. Индивидуальные действия зависят от обстоятельств и актуальных требований.</p></div>`}
function renderIssue(id){}
function renderGuide(id){}
window.PARTNER_RU={"p_title":"Партнёрам программы «Мост поддержки»","p_intro":"Объединяем усилия организаций, которые поддерживают трудовых мигрантов в России.","p_eyebrow":"Сотрудничество с понятной задачей","p_open_title":"Ваш опыт. Наши общие возможности.","p_open_text":"Консультации, адаптация, обучение и бесплатная помощь. Выберите направление, в котором мы можем работать вместе.","p_propose":"Подготовить предложение","p_employers_link":"Работодателям","p_staffing_link":"Кадровым компаниям","p_audience_title":"Найдите свой формат участия","p_together":"Совместная работа","p_value":"Польза для партнёра","p_choose":"Выбрать направление","p_more":"Подробнее","p_employer_title":"Работодатели","p_employer_work":"Адаптация работников, консультационные дни и разъяснения для кадровых служб.","p_employer_value":"Понятный порядок решения вопросов сотрудников и профилактика трудовых конфликтов.","p_fund_title":"Фонды и корпоративные доноры","p_fund_work":"Целевая поддержка бесплатных консультаций, сопровождения, переводов и выездных приёмов.","p_fund_value":"Конкретный проект с бюджетом, ответственными исполнителями и отчётом.","p_ngo_title":"АНО и центры помощи","p_ngo_work":"Взаимное направление обращений, совместная работа специалистов и обмен материалами.","p_ngo_value":"Дополнительные компетенции и поддержка перегруженных направлений.","p_embassy_title":"Посольства и консульства","p_embassy_work":"Информирование граждан, тематические встречи и согласованный порядок направления вопросов.","p_embassy_value":"Подготовленные обращения и обратная связь о повторяющихся трудностях.","p_diaspora_title":"Диаспоры и национальные объединения","p_diaspora_work":"Обучение координаторов, встречи в сообществах и материалы на родном языке.","p_diaspora_value":"Понятный путь к специалистам для людей, которым вы помогаете.","p_representation_title":"Представительства и миграционные организации","p_representation_work":"Подготовка людей до выезда и продолжение поддержки после приезда в Россию.","p_representation_value":"Связь между организациями в стране происхождения и месте работы человека.","p_staffing_title":"Кадровые и аутстаффинговые компании","p_staffing_work":"Информирование до трудоустройства, адаптация и консультации на протяжении работы.","p_staffing_value":"Согласованные действия агентства, работодателя, принимающей стороны и специалистов.","p_ngo_heading":"Вы уже помогаете мигрантам?","p_ngo_intro":"Подключайте недостающие возможности, сохраняя самостоятельность вашей организации и связь с получателями помощи.","p_ngo_point1":"Направляйте вопросы за пределами своей специализации.","p_ngo_point2":"Проводите совместные приёмы и готовьте заявки на финансирование.","p_ngo_point3":"Участвуйте работой специалистов, переводами или площадкой для встреч.","p_referral_title":"Обращение должно дойти до специалиста","p_referral_text":"Согласуем ответственных и подтверждение приёма. Передача сведений о человеке происходит с надлежащим основанием; общая база получателей помощи не требуется.","p_ngo_cta":"Подготовить предложение о совместной помощи","p_projects_title":"Проекты, которые можно поддержать","p_projects_intro":"Согласуем территорию, объём работы, бюджет и результат. Участие возможно деньгами, услугами или временем специалистов.","p_project_legal_title":"Бесплатное сопровождение","p_project_legal_text":"Работа юристов и переводчиков по обращениям, отобранным по социальным критериям программы.","p_project_legal_result":"Отчёт: объём помощи, выполненные действия и результаты завершённых дел.","p_project_mobile_title":"Выездная приёмная","p_project_mobile_text":"Консультационный день в сообществе, на предприятии или на площадке регионального партнёра.","p_project_mobile_result":"Отчёт: проведённые приёмы, вопросы заявителей и дальнейшее сопровождение.","p_project_coordinator_title":"Координатор сообщества","p_project_coordinator_text":"Подготовка представителей диаспор и НКО к информированию людей и направлению к специалистам.","p_project_coordinator_result":"Отчёт: подготовленные координаторы и принятые специалистами обращения.","p_project_cta":"Выбрать проект","p_start_title":"От знакомства к совместной работе","p_step1_title":"Предложение","p_step1_text":"Расскажите о вашей организации, регионе и интересующей задаче.","p_step2_title":"Согласование","p_step2_text":"Определяем роли, объём помощи, ресурсы и порядок взаимодействия.","p_step3_title":"Совместный проект","p_step3_text":"Назначаем координаторов, выполняем согласованную работу и оцениваем результат.","p_principles_title":"Основа сотрудничества","p_principle1":"Самостоятельность организаций и уважение к их опыту.","p_principle2":"Конфиденциальность обращений и независимость помощи работнику.","p_principle3":"Прозрачные условия финансирования и согласованная отчётность.","p_principle4":"Публичное упоминание партнёра и его вклада — по согласованию.","p_institute_title":"Экспертиза для общей работы","p_institute_text":"Институт ЕАЭС участвует в проверке материалов, подготовке координаторов и исследовании обезличенной практики. Фонд организует практическую помощь и взаимодействие с сообществами.","p_about":"О программе и организаторах","p_final_title":"Начнём с одной конкретной задачи","p_final_text":"Консультационный день, адаптация работников или поддержка сложных обращений — выберите подходящий первый проект.","e_title":"Работодателям","e_intro":"Помогаем выстроить адаптацию иностранных работников и понятное взаимодействие с сотрудниками.","e_open_title":"Поддержка людей в ежедневной работе","e_open_text":"Выберите отдельное мероприятие или регулярную программу. Задачи, состав специалистов и стоимость для организации согласуются заранее.","e_cta":"Выбрать формат для сотрудников","e_formats_title":"Три формата сотрудничества","e_first_title":"Первые 30 дней","e_first_text":"Вводная встреча, памятки на понятном языке, разъяснение условий труда и консультация после начала работы.","e_day_title":"Консультационный день","e_day_text":"Отдельные встречи с работниками и кадровой службой. По итогам — обезличенный обзор типовых вопросов.","e_regular_title":"Регулярная поддержка","e_regular_text":"Информационные встречи и консультации в согласованном объёме, поддержка адаптации и профилактика конфликтов.","e_inputs_title":"Что согласуем с работодателем","e_input1":"Регион, языки работников, темы и состав участников.","e_input2":"Площадку, время встреч и ответственного координатора.","e_input3":"Объём услуг, финансирование и форму отчёта.","e_outputs_title":"Что получает организация","e_output1":"План адаптации и информационные материалы.","e_output2":"Согласованный порядок направления вопросов специалистам.","e_output3":"Обезличенные выводы и рекомендации по повторяющимся проблемам.","e_independence_title":"Помощь работнику остаётся независимой","e_independence_text":"Финансирование программы не даёт доступа к индивидуальным жалобам сотрудников и не влияет на их рассмотрение. Участие в программе не является сертификатом добросовестности работодателя.","s_title":"Кадровым и аутстаффинговым компаниям","s_intro":"Совместная поддержка иностранных работников: от подготовки к трудоустройству до адаптации на рабочем месте.","s_open_title":"Понятные роли на каждом этапе","s_open_text":"Согласуем взаимодействие агентства, работодателя, принимающей стороны и специалистов программы с учётом реальной модели работы компании.","s_cta":"Подготовить предложение от агентства","s_models_title":"Учитываем формат вашей деятельности","s_recruitment_title":"Подбор персонала","s_recruitment_text":"Совместное информирование кандидатов, разъяснение условий будущей работы и подготовка к обращению за помощью.","s_provision_title":"Предоставление персонала","s_provision_text":"Координация консультаций с работодателем и принимающей стороной, понятные контакты и порядок решения вопросов работников.","s_legal_note":"Для предоставления персонала проверяется правовое основание деятельности; для частного агентства занятости — действующая аккредитация. Участие в программе не заменяет аккредитацию.","s_stages_title":"Где мы можем работать вместе","s_before_title":"До начала работы","s_before_text":"Информационные встречи, памятки и разъяснение ролей участников трудоустройства.","s_onboarding_title":"При выходе на работу","s_onboarding_text":"Адаптация, языковая поддержка и знакомство с порядком обращения за консультацией.","s_support_title":"Во время работы","s_support_text":"Консультационные дни, направление сложных вопросов и обезличенная обратная связь.","s_agree_title":"Что определяем перед началом сотрудничества","s_agree1":"Фактическую роль компании и участников трудовых отношений.","s_agree2":"Географию, языки, объём помощи и ответственных лиц.","s_agree3":"Условия финансирования, обращения работников и обмена информацией.","s_independence_text":"Работник сохраняет возможность обратиться самостоятельно. Передача персональных сведений и доступ партнёров к обращениям определяются отдельно.","p_all_partners":"Все направления партнёрства","s_legal_link":"Правила предоставления персонала · ТК РФ"};
// The catalogue is prepended to partnership.js. pc(key) is supplied by the site.
function ptxt(key){return esc(pc(key));}
function pbutton(key,href,outline=false){return `<a class="button${outline?' button-outline':''}" href="${esc(href)}">${ptxt(key)}</a>`;}
function plist(keys){return `<ul class="p-list">${keys.map(key=>`<li>${ptxt(key)}</li>`).join('')}</ul>`;}
function pformat(number,title,text,href){return `<article class="p-format"><span class="p-number" aria-hidden="true">${number}</span><div><h3>${ptxt(title)}</h3><p>${ptxt(text)}</p><a class="p-text-link" href="${esc(href)}">${ptxt('p_choose')}</a></div></article>`;}
function pclosing(type){return `<section class="p-closing"><div><h2>${ptxt('p_final_title')}</h2><p>${ptxt('p_final_text')}</p></div>${pbutton('p_propose',type?'#cooperate/'+type:'#cooperate')}</section>`;}

function partners(){
 const audiences=[
  ['employer','p_employer_title','p_employer_work','p_employer_value','#employers'],
  ['fund','p_fund_title','p_fund_work','p_fund_value'],
  ['ngo','p_ngo_title','p_ngo_work','p_ngo_value'],
  ['embassy','p_embassy_title','p_embassy_work','p_embassy_value'],
  ['diaspora','p_diaspora_title','p_diaspora_work','p_diaspora_value'],
  ['representation','p_representation_title','p_representation_work','p_representation_value'],
  ['staffing','p_staffing_title','p_staffing_work','p_staffing_value','#staffing']
 ];
 const projects=[
  ['legal','p_project_legal_title','p_project_legal_text','p_project_legal_result','fund'],
  ['mobile','p_project_mobile_title','p_project_mobile_text','p_project_mobile_result','ngo'],
  ['coordinator','p_project_coordinator_title','p_project_coordinator_text','p_project_coordinator_result','ngo']
 ];
 return pageHeader(pc('p_title'),pc('p_intro'))+`<div class="partner-page"><div class="shell">
  <section class="p-opening"><div><p class="p-eyebrow">${ptxt('p_eyebrow')}</p><h2>${ptxt('p_open_title')}</h2><p class="p-lead">${ptxt('p_open_text')}</p><div class="p-actions">${pbutton('p_propose','#cooperate')}${pbutton('p_employers_link','#employers',true)}</div></div><div class="p-arch-symbol" aria-hidden="true"><i></i><i></i><i></i><span></span></div></section>
  <section class="p-section"><div class="p-section-heading"><h2>${ptxt('p_audience_title')}</h2></div><div class="p-audiences">${audiences.map(([id,title,work,value,detail],i)=>`<article class="p-audience"><div class="p-audience-name"><span class="p-index" aria-hidden="true">${String(i+1).padStart(2,'0')}</span><h3>${ptxt(title)}</h3></div><div><span class="p-label">${ptxt('p_together')}</span><p>${ptxt(work)}</p></div><div><span class="p-label">${ptxt('p_value')}</span><p>${ptxt(value)}</p><div class="p-inline-links"><a class="p-text-link" href="#cooperate/${id}">${ptxt('p_choose')}</a>${detail?`<a href="${detail}">${ptxt('p_more')}</a>`:''}</div></div></article>`).join('')}</div></section>
  <section class="p-ngo-panel"><div><p class="p-eyebrow">${ptxt('p_ngo_title')}</p><h2>${ptxt('p_ngo_heading')}</h2><p>${ptxt('p_ngo_intro')}</p>${plist(['p_ngo_point1','p_ngo_point2','p_ngo_point3'])}${pbutton('p_ngo_cta','#cooperate/ngo')}</div><aside class="p-referral"><h3>${ptxt('p_referral_title')}</h3><p>${ptxt('p_referral_text')}</p></aside></section>
  <section class="p-section"><div class="p-section-heading"><h2>${ptxt('p_projects_title')}</h2><p>${ptxt('p_projects_intro')}</p></div><div class="p-project-grid">${projects.map(([id,title,text,result,type],i)=>`<article class="p-project p-project-${id}"><span class="p-index" aria-hidden="true">${String(i+1).padStart(2,'0')}</span><h3>${ptxt(title)}</h3><p>${ptxt(text)}</p><p class="p-project-result">${ptxt(result)}</p><a class="p-text-link" href="#cooperate/${type}/${id}">${ptxt('p_project_cta')}</a></article>`).join('')}</div></section>
  <section class="p-section p-process-section"><h2>${ptxt('p_start_title')}</h2><ol class="p-process">${[1,2,3].map(n=>`<li><span aria-hidden="true">0${n}</span><div><h3>${ptxt('p_step'+n+'_title')}</h3><p>${ptxt('p_step'+n+'_text')}</p></div></li>`).join('')}</ol></section>
  <section class="p-expertise"><div><p class="p-eyebrow">${ptxt('p_about')}</p><h2>${ptxt('p_institute_title')}</h2></div><div><p>${ptxt('p_institute_text')}</p><a class="p-text-link" href="#about">${ptxt('p_about')}</a></div><div class="p-organizers">${jointOrganizations()}</div></section>
  <section class="p-section p-principles"><h2>${ptxt('p_principles_title')}</h2>${plist(['p_principle1','p_principle2','p_principle3','p_principle4'])}</section>
  ${pclosing('')}
 </div></div>`;
}

function employers(){return pageHeader(pc('e_title'),pc('e_intro'))+`<div class="partner-page"><div class="shell">
 <section class="p-opening p-opening-compact"><div><p class="p-eyebrow">${ptxt('p_eyebrow')}</p><h2>${ptxt('e_open_title')}</h2><p class="p-lead">${ptxt('e_open_text')}</p><div class="p-actions">${pbutton('e_cta','#cooperate/employer')}<a class="p-text-link" href="#staffing">${ptxt('p_staffing_link')}</a></div></div><div class="p-arch-symbol" aria-hidden="true"><i></i><i></i><i></i><span></span></div></section>
 <section class="p-section"><h2>${ptxt('e_formats_title')}</h2><div class="p-formats">${pformat('01','e_first_title','e_first_text','#cooperate/employer/first30')}${pformat('02','e_day_title','e_day_text','#cooperate/employer/workplace')}${pformat('03','e_regular_title','e_regular_text','#cooperate/employer/regular')}</div></section>
 <section class="p-exchange"><div><h2>${ptxt('e_inputs_title')}</h2>${plist(['e_input1','e_input2','e_input3'])}</div><div><h2>${ptxt('e_outputs_title')}</h2>${plist(['e_output1','e_output2','e_output3'])}</div></section>
 <aside class="p-independence"><h3>${ptxt('e_independence_title')}</h3><p>${ptxt('e_independence_text')}</p></aside>
 ${prearrivalPartnerBlock()}
 ${pclosing('employer')}
 <p class="p-back"><a href="#partners">${ptxt('p_all_partners')}</a></p>
 </div></div>`;}

function staffing(){return pageHeader(pc('s_title'),pc('s_intro')).replace('class="page-header"','class="page-header staffing-header"')+`<div class="partner-page"><div class="shell">
 <section class="p-opening p-opening-compact"><div><p class="p-eyebrow">${ptxt('p_eyebrow')}</p><h2>${ptxt('s_open_title')}</h2><p class="p-lead">${ptxt('s_open_text')}</p><div class="p-actions">${pbutton('s_cta','#cooperate/staffing')}${pbutton('p_employers_link','#employers',true)}</div></div><div class="p-arch-symbol" aria-hidden="true"><i></i><i></i><i></i><span></span></div></section>
 <section class="p-section"><h2>${ptxt('s_models_title')}</h2><div class="p-models"><article><span class="p-index" aria-hidden="true">01</span><h3>${ptxt('s_recruitment_title')}</h3><p>${ptxt('s_recruitment_text')}</p></article><article><span class="p-index" aria-hidden="true">02</span><h3>${ptxt('s_provision_title')}</h3><p>${ptxt('s_provision_text')}</p></article></div><p class="p-legal-note">${ptxt('s_legal_note')} <a href="https://www.consultant.ru/document/cons_doc_LAW_34683/0ce23ae34ac4eef3a99753386b6acbcad713eb0b/" target="_blank" rel="noopener noreferrer">${ptxt('s_legal_link')}</a></p></section>
 <section class="p-section"><h2>${ptxt('s_stages_title')}</h2><div class="p-formats">${pformat('01','s_before_title','s_before_text','#cooperate/staffing/staffing')}${pformat('02','s_onboarding_title','s_onboarding_text','#cooperate/staffing/staffing')}${pformat('03','s_support_title','s_support_text','#cooperate/staffing/staffing')}</div></section>
 <section class="p-exchange p-exchange-staffing"><div><h2>${ptxt('s_agree_title')}</h2>${plist(['s_agree1','s_agree2','s_agree3'])}</div><div><h3>${ptxt('e_independence_title')}</h3><p>${ptxt('s_independence_text')}</p></div></section>
 ${prearrivalPartnerBlock()}
 ${pclosing('staffing')}
 <p class="p-back"><a href="#partners">${ptxt('p_all_partners')}</a></p>
 </div></div>`;}

Object.assign(window.PARTNER_RU,{"x_home_title":"Вместе можем помочь большему числу людей","x_home_text":"Объединяем работодателей, фонды, центры помощи и сообщества вокруг конкретных задач: консультаций, адаптации работников и бесплатного сопровождения.","x_home_link":"Выбрать формат партнёрства","x_employers":"Работодателям","x_staffing":"Кадровым агентствам","x_ngo":"Организациям помощи","x_support":"Поддержать бесплатную помощь","x_cooperate":"Подготовить предложение","x_about_title":"Как объединяем усилия","x_about_text":"Для совместного проекта согласуем задачу, объём помощи, ресурсы и ответственных координаторов. Организации сохраняют самостоятельность, а человек понимает, кто сопровождает его вопрос.","x_about_link":"Совместные проекты и условия участия","x_guides_title":"Работаете с трудовыми мигрантами?","x_guides_text":"Используйте памятки для первичного информирования работников. Для кадровых служб и координаторов предусмотрены отдельные форматы консультаций, адаптации и совместных приёмов.","x_contact_title":"Сотрудничество и поддержка программы","x_contact_text":"Выберите совместный проект и подготовьте предложение от вашей организации. Его можно сохранить для обсуждения с представителем программы. Онлайн-отправка предложений пока не подключена.","x_form_title":"Предложение о сотрудничестве","x_form_intro":"Опишите задачу, возможности вашей организации и желаемый результат. Получится краткое предложение для предметного обсуждения.","x_draft_title":"Личный черновик предложения","x_draft_note":"Форма не отправляет данные в программу и не сохраняет их на сервере. После обновления или закрытия страницы введённые сведения исчезнут. Сохраните текстовый файл, чтобы продолжить обсуждение позже.","x_data_note":"Укажите только рабочую информацию. Не добавляйте документы, персональные сведения работников и описания индивидуальных дел.","x_org":"Название организации","x_type":"Тип организации","x_region":"Регион или страна работы","x_contact":"Рабочий контакт для ответа","x_contact_hint":"Необязательно: email, телефон или другой рабочий контакт.","x_format":"Формат сотрудничества","x_description":"Задача и предлагаемый вклад","x_description_hint":"Например: регион работы, языки, специалисты, площадка, финансирование и ожидаемый результат. От 20 до 2 000 символов.","x_required":"Обязательное поле","x_choose":"Выберите вариант","x_type_employer":"Работодатель","x_type_fund":"Фонд или донор","x_type_ngo":"АНО, НКО или центр помощи","x_type_embassy":"Посольство или консульство","x_type_diaspora":"Диаспора или национальное объединение","x_type_representation":"Представительство или миграционная организация","x_type_staffing":"Кадровая компания или частное агентство занятости","x_type_other":"Другая организация","x_format_joint":"Совместный проект","x_format_referrals":"Взаимное направление обращений","x_format_legal":"Финансирование бесплатного сопровождения","x_format_mobile":"Выездная приёмная","x_format_coordinator":"Подготовка координаторов","x_format_first30":"Первые 30 дней работы","x_format_workplace":"Консультационный день на предприятии","x_format_regular":"Регулярная поддержка адаптации","x_format_staffing":"Поддержка работников кадровых компаний","x_format_materials":"Материалы, переводы и экспертиза","x_preview":"Посмотреть предложение","x_preview_title":"Ваше предложение","x_preview_note":"Текст подготовлен, но не отправлен. Скачайте файл или скопируйте его для самостоятельной передачи.","x_download":"Сохранить файл","x_copy":"Скопировать текст","x_edit":"Изменить предложение","x_copied":"Текст скопирован. Предложение не отправлено.","x_copy_failed":"Не удалось скопировать текст. Сохраните предложение в файл.","x_downloaded":"Файл подготовлен для скачивания. Предложение не отправлено.","x_unspecified":"Не указан","x_back":"Вернуться к форматам сотрудничества","x_from_site":"Подготовлено на сайте программы «Мост поддержки». Личный черновик, не отправленный в программу.","x_step_1":"Выберите формат","x_step_2":"Опишите вклад и задачу","x_step_3":"Сохраните предложение","a_title":"Помощь до приезда в Россию","a_intro":"Консультируем и помогаем подготовить документы трудовым мигрантам, которые только планируют приехать в Россию.","a_home_title":"Планируете приехать на работу?","a_home_text":"Подготовку можно начать ещё в своей стране. Разберём вашу ситуацию, поможем с документами и составим план первых действий в России.","a_more":"Помощь до приезда","a_cta":"Подготовить вопрос до приезда","a_services_title":"С чем помогаем до поездки","a_consult_title":"Консультация до въезда","a_consult_text":"Учитываем гражданство, цель поездки, семейную ситуацию и предполагаемый регион работы. Объясняем, какие вопросы необходимо решить заранее.","a_documents_title":"Проверка и подготовка документов","a_documents_text":"Определяем необходимый комплект, проверяем предоставленные сведения и помогаем подготовить заявления и другие документы в пределах согласованной задачи.","a_work_title":"Подготовка к трудоустройству","a_work_text":"Помогаем разобраться в предложении работодателя и условиях договора, подготовить вопросы о работе, оплате и проживании.","a_plan_title":"Первые шаги после приезда","a_plan_text":"Составляем индивидуальный план действий после въезда: какие процедуры уточнить, куда обращаться и какие сроки учитывать в вашей ситуации.","a_steps_title":"Как выстроена подготовка","a_step1":"Вы описываете планы: гражданство, регион, предполагаемую работу и вопросы, которые хотите решить.","a_step2":"Специалист уточняет обстоятельства и согласует объём консультации и подготовки документов.","a_step3":"Вы получаете разъяснения, согласованные документы и план дальнейших действий.","a_note":"Подготовка документов не гарантирует въезд, выдачу разрешений или трудоустройство. Решения по вопросам въезда и правового статуса принимают уполномоченные государственные органы.","a_partner_text":"Для работодателей, кадровых компаний и организаций в странах происхождения проводим подготовку будущих работников до выезда: консультации, помощь с документами и согласование первых шагов после приезда.","a_partner_cta":"Обсудить подготовку работников"});
function pc(key){return t(window.PARTNER_RU[key] || key);}
function partnerHomeBlock(){return `<section class="partner-invitation"><div class="shell"><div><p class="joint-eyebrow">${esc(t('Сотрудничество'))}</p><h2>${esc(pc('x_home_title'))}</h2><p>${esc(pc('x_home_text'))}</p></div><div class="partner-invitation-actions"><a class="button" href="#partners">${esc(pc('x_home_link'))}</a><a class="partner-inline-link" href="#employers">${esc(pc('x_employers'))}</a><a class="partner-inline-link" href="#staffing">${esc(pc('x_staffing'))}</a></div></div></section>`;}
function partnerAboutBlock(){return `<section class="partner-crosslink"><h2>${esc(pc('x_about_title'))}</h2><p>${esc(pc('x_about_text'))}</p><a href="#partners">${esc(pc('x_about_link'))}</a></section>`;}
function partnerGuidesBlock(){return `<section class="partner-crosslink"><h2>${esc(pc('x_guides_title'))}</h2><p>${esc(pc('x_guides_text'))}</p><div class="partner-text-links"><a href="#employers">${esc(pc('x_employers'))}</a><a href="#staffing">${esc(pc('x_staffing'))}</a><a href="#cooperate/ngo/coordinator">${esc(pc('x_ngo'))}</a></div></section>`;}
function partnerContactBlock(){return `<article class="partner-contact"><p class="joint-eyebrow">${esc(t('Сотрудничество'))}</p><h2>${esc(pc('x_contact_title'))}</h2><p>${esc(pc('x_contact_text'))}</p><a class="button" href="#cooperate">${esc(pc('x_cooperate'))}</a><a class="partner-inline-link" href="#partners">${esc(pc('x_home_link'))}</a></article>`;}

const cooperationTypes=['employer','fund','ngo','embassy','diaspora','representation','staffing','other'];
const cooperationFormats=['joint','referrals','legal','mobile','coordinator','first30','workplace','regular','staffing','materials'];
let cooperationDraft={org:'',type:'',region:'',contact:'',format:'joint',description:''};
let cooperationReview=false,cooperationContext=null;
function cooperationOptions(values,prefix,selected){return values.map(value=>`<option value="${value}"${value===selected?' selected':''}>${esc(pc(prefix+value))}</option>`).join('');}
function cooperationPage(type='',format=''){
 const context=type+'/'+format;
 if(context!==cooperationContext){
  if(cooperationTypes.includes(type))cooperationDraft.type=type;
  cooperationDraft.format=cooperationFormats.includes(format)?format:'joint';
  cooperationContext=context;cooperationReview=false;
 }
 return pageHeader(pc('x_form_title'),pc('x_form_intro'))+`<section class="page-section"><div class="shell form-layout cooperation-layout"><div class="form-panel" id="cooperation-panel">${cooperationReview?cooperationReviewHTML():cooperationFormHTML()}</div><aside class="aside-box cooperation-aside"><span class="status">${esc(pc('x_draft_title'))}</span><p>${esc(pc('x_draft_note'))}</p><p>${esc(pc('x_data_note'))}</p><ol class="cooperation-mini-steps"><li>${esc(pc('x_step_1'))}</li><li>${esc(pc('x_step_2'))}</li><li>${esc(pc('x_step_3'))}</li></ol><a href="#partners">${esc(pc('x_back'))}</a></aside></div></section>`;
}
function cooperationFormHTML(){return `<h2>${esc(pc('x_cooperate'))}</h2><form id="cooperation-form"><div class="fields"><label class="field-full"><span class="field-label">${esc(pc('x_org'))} *</span><input id="cooperation-org" name="org" maxlength="160" required value="${esc(cooperationDraft.org)}" autocomplete="organization"></label><label><span class="field-label">${esc(pc('x_type'))} *</span><select name="type" required><option value="">${esc(pc('x_choose'))}</option>${cooperationOptions(cooperationTypes,'x_type_',cooperationDraft.type)}</select></label><label><span class="field-label">${esc(pc('x_region'))} *</span><input name="region" maxlength="160" required value="${esc(cooperationDraft.region)}"></label><label class="field-full"><span class="field-label">${esc(pc('x_format'))}</span><select name="format">${cooperationOptions(cooperationFormats,'x_format_',cooperationDraft.format)}</select></label><label class="field-full"><span class="field-label">${esc(pc('x_contact'))}</span><input name="contact" maxlength="200" value="${esc(cooperationDraft.contact)}" aria-describedby="cooperation-contact-hint"><span class="field-hint" id="cooperation-contact-hint">${esc(pc('x_contact_hint'))}</span></label><label class="field-full"><span class="field-label">${esc(pc('x_description'))} *</span><textarea name="description" required minlength="20" maxlength="2000" aria-describedby="cooperation-description-hint">${esc(cooperationDraft.description)}</textarea><span class="field-hint" id="cooperation-description-hint">${esc(pc('x_description_hint'))}</span></label></div><div class="form-actions"><button class="button" type="submit">${esc(pc('x_preview'))}</button></div><p class="form-note">* ${esc(pc('x_required'))}. ${esc(pc('x_draft_note'))}</p></form>`;}
function cooperationFields(){return [['x_org',cooperationDraft.org],['x_type',pc('x_type_'+cooperationDraft.type)],['x_region',cooperationDraft.region],['x_contact',cooperationDraft.contact||pc('x_unspecified')],['x_format',pc('x_format_'+cooperationDraft.format)],['x_description',cooperationDraft.description]];}
function cooperationReviewHTML(){return `<h2>${esc(pc('x_preview_title'))}</h2><div class="success-panel"><p>${esc(pc('x_preview_note'))}</p></div><dl>${cooperationFields().map(([key,value])=>`<div class="review-item"><dt>${esc(pc(key))}</dt><dd data-i18n-skip>${esc(value)}</dd></div>`).join('')}</dl><div class="form-actions"><button class="button" id="cooperation-download">${esc(pc('x_download'))}</button><button class="button button-outline" id="cooperation-copy">${esc(pc('x_copy'))}</button><button class="text-button" id="cooperation-edit">${esc(pc('x_edit'))}</button></div><p class="form-note" id="cooperation-status" role="status">${esc(pc('x_preview_note'))}</p>`;}
function cooperationText(){return [pc('x_form_title'),t('Мост поддержки'),pc('x_from_site'),'',...cooperationFields().map(([key,value])=>pc(key)+': '+value)].join('\n');}
function refreshCooperation(){main.innerHTML=cooperationPage(...location.hash.slice(1).split('/').slice(1,3));I18N.translateTree(main);bindPage();}
function bindPartnerForm(){
 const form=document.getElementById('cooperation-form');
 if(form){
  form.addEventListener('input',()=>{cooperationDraft=Object.fromEntries(new FormData(form));});
  form.addEventListener('change',()=>{cooperationDraft=Object.fromEntries(new FormData(form));});
  form.addEventListener('submit',event=>{event.preventDefault();if(!form.reportValidity())return;cooperationDraft=Object.fromEntries(new FormData(form));cooperationReview=true;refreshCooperation();main.focus();});
 }
 document.getElementById('cooperation-edit')?.addEventListener('click',()=>{cooperationReview=false;refreshCooperation();document.getElementById('cooperation-org')?.focus();});
 document.getElementById('cooperation-download')?.addEventListener('click',()=>{
  const url=URL.createObjectURL(new Blob(['\uFEFF'+cooperationText()],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='Most-podderzhki-partnership.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  document.getElementById('cooperation-status').textContent=pc('x_downloaded');
 });
 document.getElementById('cooperation-copy')?.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(cooperationText());document.getElementById('cooperation-status').textContent=pc('x_copied');}
  catch(_){document.getElementById('cooperation-status').textContent=pc('x_copy_failed');}
 });
}

// Uses the shared translated catalogue, layout helpers and local request draft.
function prearrivalButton(){return `<button class="button" type="button" data-prearrival-start>${ptxt('a_cta')}</button>`;}
function prearrivalHomeBlock(){return `<section class="partner-invitation"><div class="shell"><div><p class="joint-eyebrow">${ptxt('a_more')}</p><h2>${ptxt('a_home_title')}</h2><p>${ptxt('a_home_text')}</p></div><div class="partner-invitation-actions"><a class="button" href="#prearrival">${ptxt('a_more')}</a></div></div></section>`;}
function prearrivalHelpBlock(){return `<section class="partner-crosslink"><h2>${ptxt('a_home_title')}</h2><p>${ptxt('a_home_text')}</p><a class="p-text-link" href="#prearrival">${ptxt('a_more')}</a></section>`;}
function prearrivalPartnerBlock(){return `<section class="partner-crosslink"><h2>${ptxt('a_title')}</h2><p>${ptxt('a_partner_text')}</p><div class="partner-text-links"><a class="p-text-link" href="#prearrival">${ptxt('a_more')}</a><a class="p-text-link" href="#cooperate">${ptxt('a_partner_cta')}</a></div></section>`;}
function prearrival(){
 const services=['consult','documents','work','plan'];
 return pageHeader(pc('a_title'),pc('a_intro'))+`<div class="partner-page"><div class="shell">
  <section class="p-opening p-opening-compact"><div><h2>${ptxt('a_home_title')}</h2><p class="p-lead">${ptxt('a_home_text')}</p><div class="p-actions">${prearrivalButton()}</div></div><div class="p-arch-symbol" aria-hidden="true"><i></i><i></i><i></i><span></span></div></section>
  <section class="p-section"><h2>${ptxt('a_services_title')}</h2><div class="p-models">${services.map((key,i)=>`<article><span class="p-index" aria-hidden="true">0${i+1}</span><h3>${ptxt('a_'+key+'_title')}</h3><p>${ptxt('a_'+key+'_text')}</p></article>`).join('')}</div></section>
  <section class="p-section p-process-section"><h2>${ptxt('a_steps_title')}</h2><ol class="p-process">${[1,2,3].map(n=>`<li><span aria-hidden="true">0${n}</span><p>${ptxt('a_step'+n)}</p></li>`).join('')}</ol></section>
  <aside class="p-independence"><p>${ptxt('a_note')}</p></aside>
  <section class="p-closing"><div><h2>${ptxt('a_more')}</h2><p>${ptxt('a_intro')}</p></div>${prearrivalButton()}</section>
  <section class="partner-crosslink"><h2>${esc(t('Сотрудничество'))}</h2><p>${ptxt('a_partner_text')}</p><a class="p-text-link" href="#cooperate">${ptxt('a_partner_cta')}</a></section>
 </div></div>`;
}
function bindPrearrival(){document.querySelectorAll('[data-prearrival-start]').forEach(button=>button.addEventListener('click',()=>{draft.topic='documents';draft.stage='Готовлюсь приехать';requestReview=false;location.hash='request';}));}

let lastRoute='';
function route(){const hash=(location.hash.slice(1)||'home');const [page,id,format]=hash.split('/');document.querySelectorAll('nav a').forEach(a=>{a.removeAttribute('aria-current');if(a.hash==='#'+(['staffing','cooperate'].includes(page)?'partners':page==='prearrival'?'help':page))a.setAttribute('aria-current','page')});if(page==='issue')renderIssue(id);else if(page==='guide')renderGuide(id);else{const pages={home,help,guides,about,partners,employers,staffing,prearrival,contacts,request:requestPage,cooperate:()=>cooperationPage(id,format)};main.innerHTML=(pages[page]||home)()}I18N.translateTree(main);bindPage();document.title=(page==='home'?t('Мост поддержки')+' — '+t('Поддержка трудовых мигрантов'):(main.querySelector('h1')?.textContent||t('Мост поддержки'))+(['about','partners'].includes(page)?'':' — '+t('Мост поддержки')))+' — '+t('САФСПП');if(lastRoute&&lastRoute!==hash){window.scrollTo({top:0,behavior:'instant'});main.focus({preventScroll:true})}lastRoute=hash;}
function bindPage(){bindPartnerForm();bindPrearrival();const issueSearch=document.getElementById('issue-search');if(issueSearch)issueSearch.addEventListener('input',()=>{const q=issueSearch.value.trim().toLocaleLowerCase(I18N.language);const found=content.issues.filter(x=>(x.title+' '+x.summary+' '+x.steps.join(' ')).toLocaleLowerCase(I18N.language).includes(q));document.getElementById('issue-results').innerHTML=found.length?found.map(issueCard).join(''):`<div class="empty-state"><h3>Не нашли совпадений</h3><p>Попробуйте слово «зарплата», «договор» или <a href="#request">подготовьте описание вопроса</a>.</p></div>`;I18N.translateTree(document.getElementById('issue-results'))});const citizen=document.getElementById('citizenship');if(citizen)citizen.addEventListener('change',()=>{const note=document.getElementById('citizen-note');note.hidden=citizen.value==='Не указано';note.textContent=['Кыргызстан','Казахстан','Армения','Беларусь'].includes(citizen.value)?'Вы выбрали государство ЕАЭС. Для его граждан предусмотрены особенности трудоустройства в России. Другие требования зависят от статуса и ситуации; см. памятку о гражданстве.':citizen.value==='Россия'?'Для граждан России применяются российские правила трудоустройства. Подходящий формат помощи определяется темой вопроса и условиями программы.':'Требования зависят от гражданства и основания пребывания. Участие страны в СНГ, ШОС или БРИКС само по себе не определяет порядок трудоустройства.';I18N.translateTree(note)});const gs=document.getElementById('guide-search');if(gs){const filter=()=>{const q=gs.value.trim().toLocaleLowerCase(I18N.language);const found=content.guides.filter(x=>(x.title+' '+x.summary+' '+x.body).toLocaleLowerCase(I18N.language).includes(q));document.getElementById('guide-count').textContent=t('Найдено памяток:')+' '+found.length;document.getElementById('guide-results').innerHTML=found.length?found.map(guideCard).join(''):'<div class="empty-state"><h3>По этому запросу памяток нет</h3><p>Измените запрос или нажмите «Показать все».</p></div>';I18N.translateTree(document.getElementById('guide-results'))};gs.addEventListener('input',filter);document.getElementById('reset-search').addEventListener('click',()=>{gs.value='';filter();gs.focus()})}document.querySelectorAll('[data-start]').forEach(b=>b.addEventListener('click',()=>{draft.topic=b.dataset.start;requestReview=false;location.hash='request'}));const form=document.getElementById('draft-form');if(form){form.addEventListener('input',()=>{draft=Object.fromEntries(new FormData(form))});form.addEventListener('submit',e=>{e.preventDefault();draft=Object.fromEntries(new FormData(form));requestReview=true;main.innerHTML=requestPage();I18N.translateTree(main);bindPage();main.focus();window.scrollTo({top:0,behavior:'instant'})})}document.getElementById('edit-draft')?.addEventListener('click',()=>{requestReview=false;main.innerHTML=requestPage();I18N.translateTree(main);bindPage();document.querySelector('[name="topic"]').focus()});document.getElementById('download-draft')?.addEventListener('click',downloadDraft);}
function downloadDraft(){const issue=content.issues.find(x=>x.id===draft.topic);const text=[t('Черновик обращения для консультации'),t('ОФ «САФСПП»'),t('Этот файл — личный черновик. Он не отправлен в фонд.'),'',`${t('Тема')}: ${issue?.title||t('Другая ситуация')}`,`${t('Гражданство')}: ${t(draft.country)}`,`${t('Регион')}: ${draft.region||t('Не указан')}`,`${t('Язык')}: ${t(draft.language)}`,`${t('Ситуация')}: ${t(draft.stage)}`,'',t('Описание')+':',draft.text,'',t('Подготовлено на сайте САФСПП. Храните файл так, чтобы его не могли прочитать посторонние.')].join('\n');const url=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='SAFSPP-draft.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);document.getElementById('download-note').textContent=t('Файл подготовлен для скачивания. Обращение не отправлено в фонд.')}
document.querySelector('[data-privacy]').addEventListener('click',()=>{dialogContent.innerHTML='<div class="dialog-content"><h2 id="dialog-title">О данных и конфиденциальности</h2><p>Форма подготовки создаёт личный черновик в памяти вашей вкладки: введённый текст не отправляется на сервер и не сохраняется после обновления страницы.</p><p>Если вы нажмёте «Сохранить файл», черновик будет скачан на ваше устройство. Не вводите паспортные данные, медицинские сведения, номера документов и другие чувствительные подробности.</p><p>Черновик не передаётся специалистам автоматически. Сайт не использует рекламные счётчики.</p></div>';I18N.translateTree(dialogContent);dialog.showModal()});document.querySelector('.close-button').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();main.focus();main.scrollIntoView({block:'start'})});

;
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

;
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

;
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
          <img class="v2-home__bridge" src="/assets/mobile-v2-f99486dae7a2/bridge.webp"
            srcset="/assets/mobile-v2-f99486dae7a2/bridge-small.webp 640w, /assets/mobile-v2-f99486dae7a2/bridge.webp 1120w"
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

;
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
  const brand = '<a class="v2-site-brand" href="#home"><img src="/assets/mobile-v2-f99486dae7a2/logo-mark.webp" alt="" width="42" height="42"><span>Мост поддержки</span></a>';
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

;
I18N.initialize(()=>{const form=document.getElementById('draft-form');if(form)draft=Object.fromEntries(new FormData(form));content=I18N.localizeData(window.SAF_CONTENT);route()});
initV2Shell();
window.addEventListener('hashchange',route);
route();
