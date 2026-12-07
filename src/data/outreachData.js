export const OUTREACH_SEGMENTS = [
  { id: 'developer', label: 'Застройщик / ЖК' },
  { id: 'warehouse', label: 'Склад / Промпарк' },
  { id: 'factory', label: 'Производство / Цех' },
  { id: 'partner', label: 'Подрядчик (полы / витражи)' },
];

export const OUTREACH_TEMPLATES = {
  developer: {
    subject: 'Предсдаточный клининг ЖК и МОПов — бригады 15–40 чел. за 24 ч (НДС, ЭДО)',
    emailBody: `Здравствуйте, коллеги из {{company}}!

Направляем краткое предложение по срочной предсдаточной уборке квартир, МОПов и витражного остекления перед выдачей ключей дольщикам.

ООО «Благоустройство» (бренд «Арбайтен Клининг», работаем с 2010 года, 0 судебных споров по ущербу за 10+ лет):
• Выводим усиленную бригаду 15–40 человек за 24 часа, работаем в 2 смены 24/7 (15–30 квартир/сутки).
• Моем панорамное остекление и витражи зимой до −20 °C спецсоставами и твёрдой резиной без разводов.
• Снимаем цементную пыль, затирку, скотч и краску без риска для профиля и чистовой отделки (набор из 66 позиций профинвентаря).
• Договор с юрлицом, НДС, безнал, ЭДО, полная материальная ответственность.

Кейсы, расчёт и перечень техники: https://arbeiten-cleaning-ru.vercel.app

Если в ближайшие 1–2 месяца планируется сдача секции или коммерческих площадей, пришлите ведомость площадей или видеообзор — подготовим твёрдую смету с НДС за 15 минут.

С уважением,
Арбайтен Клининг (ООО «Благоустройство»)
Тел.: +7 (843) 216-47-27 | +7 (904) 662-57-35 (WhatsApp / Telegram)
Казань, ул. Гассара, 14 · работаем по РТ, Москве, Екб и Краснодару`,
    messengerBody: `Здравствуйте! Пишу в {{company}} по поводу предсдаточного клининга ЖК, квартир и МОПов.
Мы — Арбайтен Клининг (ООО «Благоустройство», опыт с 2010 г., 0 судов, НДС/ЭДО). Выводим 15–40 человек за 24 часа, моем остекление даже зимой до −20 °C.
Кейсы и расчёт: https://arbeiten-cleaning-ru.vercel.app
Подскажите, с кем из ПТО или снабжения можно связаться по ближайшей сдаче объектов?`,
  },
  warehouse: {
    subject: 'Промышленная размывка полов и обеспыливание складов от 61 ₽/м² с НДС',
    emailBody: `Здравствуйте, коллеги из {{company}}!

Предлагаем услуги промышленного клининга складских комплексов, логистических терминалов и производственных площадей.

ООО «Благоустройство» (бренд «Арбайтен Клининг», на рынке с 2010 года, 0 судов по ущербу):
• Последние объекты: склады «Комус», «Аптека.ру», «Нэфис Косметик», АО «УЗГА», комплекс 3 000 м² в с. Столбище.
• Пример расчёта с НДС: склад 1 300 м² (машинная размывка полов с кислотным раствором + ручная мойка за опорными столбами) — 79 300 ₽ с НДС (61 ₽/м²).
• Обеспыливаем конструкции, стеллажи и вентиляцию на ножничных подъёмниках, работаем в ночные смены без остановки отгрузки.
• Договор, НДС, ЭДО, соблюдение СанПиН, ГОСТ и охраны труда.

Примеры работ и быстрый расчёт: https://arbeiten-cleaning-ru.vercel.app

Готовы направить технолога на бесплатный осмотр объекта или рассчитать смету по фото/видео за 15 минут.

С уважением,
Арбайтен Клининг (ООО «Благоустройство»)
Тел.: +7 (843) 216-47-27 | +7 (904) 662-57-35 (WhatsApp / Telegram)`,
    messengerBody: `Здравствуйте! Пишу в {{company}} по промышленному клинингу складов и территорий (Арбайтен Клининг, ООО «Благоустройство», с 2010 г., НДС/ЭДО).
Делали склады Комус, Аптека.ру, Нэфис и комплекс 3 000 м² в Столбище — размывка полов от 61 ₽/м² с НДС без остановки логистики.
Сайт и расчёт: https://arbeiten-cleaning-ru.vercel.app
Актуально ли получить смету или контакты на случай плановой/послестроительной уборки?`,
  },
  factory: {
    subject: 'Обеспыливание цехов на высоте и размывка промполов без остановки производства (НДС)',
    emailBody: `Здравствуйте, коллеги из {{company}}!

Выполняем промышленный клининг производственных цехов: высотное обеспыливание ферм, стен, коммуникаций и вентиляции, а также глубокую размывку полов от масел, краски и стружки.

ООО «Благоустройство» (Арбайтен Клининг, опыт с 2010 года, 0 судов по ущербу):
• Работаем без остановки действующего оборудования (в ночные смены и выходные).
• Свой парк поломоечных и роторных машин, пылесосы класса M/HEPA, допуски к работе на ножничных подъёмниках.
• Крупные объекты: «Нэфис Косметик», АО «УЗГА», спиртзавод «Усады», производственный цех 1 700 м² в Столбище.
• Работа строго по договору с НДС, ЭДО, соблюдение норм СанПиН, ГОСТ и охраны труда.

Подробнее и расчёт: https://arbeiten-cleaning-ru.vercel.app

Пришлите площадь или краткое описание задачи — дадим точную смету с НДС в день обращения.

С уважением,
Арбайтен Клининг (ООО «Благоустройство»)
Тел.: +7 (843) 216-47-27 | +7 (904) 662-57-35 (WhatsApp / Telegram)`,
    messengerBody: `Здравствуйте! Арбайтен Клининг (ООО «Благоустройство», работаем с 2010 г., НДС/ЭДО).
Делаем обеспыливание цехов и вентиляции на подъёмниках + размывку промполов от масел и строительной пыли без остановки производства (Нэфис, АО УЗГА, Столбище).
Сайт: https://arbeiten-cleaning-ru.vercel.app
Подскажите контакт главного инженера или АХО для направления КП?`,
  },
  partner: {
    subject: 'Партнёрство по финишному клинингу объектов перед сдачей заказчику (НДС, 24 часа)',
    emailBody: `Здравствуйте, коллеги из {{company}}!

Вы сдаёте объекты после устройства промполов, строительства складов или монтажа остекления — мы берём на себя срочный послестроительный клининг перед приёмкой заказчиком.

ООО «Благоустройство» (Арбайтен Клининг, с 2010 года, 0 судов по ущербу):
• Опыт совместной сдачи витражей и промышленных объектов (в т.ч. спиртзавод «Усады» с «Центром Окон», склады «Комус», «Аптека.ру», комплекс 3 000 м² в Столбище).
• Выход бригады до 40 человек со своей техникой за 24 часа, работа с НДС и ЭДО.
• Предлагаем партнёрские условия (спецтариф для субподряда или агентское вознаграждение 7–10% по договору).

Наш сайт с кейсами: https://arbeiten-cleaning-ru.vercel.app

Если интересно закрывать финишную уборку на ваших объектах одним надёжным подрядчиком — напишите ответным письмом или в WhatsApp/Telegram.

С уважением,
Арбайтен Клининг (ООО «Благоустройство»)
Тел.: +7 (843) 216-47-27 | +7 (904) 662-57-35`,
    messengerBody: `Здравствуйте! Пишу в {{company}} по партнёрству. Мы — Арбайтен Клининг (ООО «Благоустройство», с 2010 г., НДС/ЭДО).
Берём финишную размывку промполов и послестроительную уборку перед сдачей ваших объектов заказчику за 24 часа (даём спецтариф или 7–10% партнёрских).
Кейсы: https://arbeiten-cleaning-ru.vercel.app
Удобно обсудить сотрудничество?`,
  },
};

export function renderOutreachText(templateStr, companyName) {
  return String(templateStr || '').replaceAll('{{company}}', companyName || 'вашей компании');
}

// Verified publicly listed B2B target companies in Kazan & Tatarstan
export const INITIAL_B2B_TARGETS = [
  {
    id: 'b2b_akbars',
    company: 'Ак Барс Дом (ГК Ак Барс Девелопмент)',
    segment: 'developer',
    city: 'Казань',
    phone: '+7 (843) 295-77-77',
    email: 'info@abdev.ru',
    website: 'akbars-dom.ru',
    status: 'pending',
    notes: 'Крупнейший застройщик Казани, регулярная сдача ЖК и МОПов',
  },
  {
    id: 'b2b_smu88',
    company: 'ГК СМУ-88',
    segment: 'developer',
    city: 'Казань',
    phone: '+7 (843) 207-22-38',
    email: 'info@smu88.group',
    website: 'smu88.group',
    status: 'pending',
    notes: 'Активные ЖК бизнес- и комфорт-класса, панорамное остекление',
  },
  {
    id: 'b2b_tsi',
    company: 'СЗ ТСИ',
    segment: 'developer',
    city: 'Казань',
    phone: '+7 (843) 227-10-41',
    email: 'info@tsirt.ru',
    website: 'tsirt.ru',
    status: 'pending',
    notes: 'Крупные жилые кварталы в Казани',
  },
  {
    id: 'b2b_kamastroy',
    company: 'КамаСтройИнвест',
    segment: 'developer',
    city: 'Казань',
    phone: '+7 (843) 567-39-93',
    email: 'info@kamastroyinvest.ru',
    website: 'kamastroyinvest.ru',
    status: 'pending',
    notes: 'Жилые и коммерческие проекты бизнес-класса',
  },
  {
    id: 'b2b_unistroy',
    company: 'Унистрой',
    segment: 'developer',
    city: 'Казань',
    phone: '+7 (843) 202-33-34',
    email: 'marketing@unistroyrf.ru',
    website: 'unistroy.ru',
    status: 'pending',
    notes: 'Федеральный застройщик (Казань, Екатеринбург и др.)',
  },
  {
    id: 'b2b_briz',
    company: 'СК Бриз',
    segment: 'developer',
    city: 'Казань',
    phone: '+7 (966) 250-05-04',
    email: 'breez_k@mail.ru',
    website: 'briz-kzn.ru',
    status: 'pending',
    notes: 'Есть мобильный номер — удобно писать напрямую в WhatsApp/Telegram',
  },
  {
    id: 'b2b_gran',
    company: 'СК Грань',
    segment: 'developer',
    city: 'Казань',
    phone: '+7 (843) 267-93-22',
    email: 'reception@gran-kazan.ru',
    website: 'gran-kazan.ru',
    status: 'pending',
    notes: 'Застройщик и генподрядчик в Казани',
  },
  {
    id: 'b2b_himgrad',
    company: 'Технополис Химград',
    segment: 'warehouse',
    city: 'Казань',
    phone: '+7 (843) 227-41-40',
    email: 'info@himgrad.ru',
    website: 'himgrad.ru',
    status: 'pending',
    notes: 'Индустриальный парк, сотни резидентов-производств и складов',
  },
  {
    id: 'b2b_m7park',
    company: 'Индустриальный парк М-7',
    segment: 'warehouse',
    city: 'Казань',
    phone: '+7 (843) 203-95-34',
    email: 'info@m7park.ru',
    website: 'm7development.ru',
    status: 'pending',
    notes: 'Промпарк и производственные боксы под Казанью',
  },
  {
    id: 'b2b_gt_biektau',
    company: 'ГК GT (Логопарк Биек Тау)',
    segment: 'warehouse',
    city: 'Казань',
    phone: '+7 (843) 570-07-07',
    email: 'sklad.gt@mail.ru',
    website: 'gt-tech.ru',
    status: 'pending',
    notes: 'Складские комплексы класса A в Казани',
  },
  {
    id: 'b2b_tpidea',
    company: 'Технопарк Идея',
    segment: 'warehouse',
    city: 'Казань',
    phone: '+7 (843) 570-68-50',
    email: 'info@tpidea.ru',
    website: 'tpidea.ru',
    status: 'pending',
    notes: 'Инновационно-производственный технопарк, офисные и лабораторные площади',
  },
  {
    id: 'b2b_kipmaster',
    company: 'АО КИП Мастер',
    segment: 'factory',
    city: 'Казань',
    phone: '+7 (903) 319-80-07',
    email: 'kip-master@kamaz.ru',
    website: 'kipmaster.ru',
    status: 'pending',
    notes: 'Крупнейший промпарк РТ, есть мобильный контакт',
  },
  {
    id: 'b2b_prompol',
    company: 'Промпол Мастер (Казань)',
    segment: 'partner',
    city: 'Казань',
    phone: '8 (800) 800-80-80',
    email: 'zakaz@kazan.prompol-master.ru',
    website: 'kazan.prompol-master.ru',
    status: 'pending',
    notes: 'Подрядчик по топпинговым/эпоксидным промполам — сильный партнёр',
  },
  {
    id: 'b2b_vakila',
    company: 'СК Вакила (промполы)',
    segment: 'partner',
    city: 'Казань',
    phone: '',
    email: 'vakila-kazan@ya.ru',
    website: 'vakila.ru',
    status: 'pending',
    notes: 'Подрядчик по бетонным и промышленным полам в Казани',
  },
  {
    id: 'b2b_novastroy',
    company: 'ГК Новастрой (NovaStroy)',
    segment: 'developer',
    city: 'Казань',
    phone: '+7 (843) 205-19-20',
    email: 'info@novastroyrt.ru',
    website: 'novastroyrt.ru',
    status: 'pending',
    notes: 'Застройщик в Казани (ул. Московская, 2а)',
  },
  {
    id: 'b2b_zhik',
    company: 'ГК ЖИК Казани',
    segment: 'developer',
    city: 'Казань',
    phone: '+7 (843) 558-70-35',
    email: 'gkgik.reception@mail.ru',
    website: 'gk-zhik.ru',
    status: 'pending',
    notes: 'Застройщик и УК в Казани, регулярная сдача ЖК и МОПов',
  },
  {
    id: 'b2b_domkor',
    company: 'ООО СЗ ДОМКОР',
    segment: 'developer',
    city: 'Казань',
    phone: '+7 (8552) 74-58-30',
    email: 'domkor@domkor.com',
    website: 'domkor.com',
    status: 'pending',
    notes: 'Крупный застройщик Татарстана',
  },
  {
    id: 'b2b_sadovoe',
    company: 'ГК Садовое кольцо (ЖК Savin City)',
    segment: 'developer',
    city: 'Казань',
    phone: '+7 (495) 781-31-71',
    email: 'info@sk-gc.ru',
    website: 'sadovoe-kolco.ru',
    status: 'pending',
    notes: 'Федеральный девелопер, бизнес-класс в Казани и Москве',
  },
  {
    id: 'b2b_gefest',
    company: 'Гефест (витражное остекление)',
    segment: 'partner',
    city: 'Казань',
    phone: '+7 (843) 525-57-71',
    email: 'ooo.gefest@bk.ru',
    website: 'gefest-trade.ru',
    status: 'pending',
    notes: 'Алюминиевые витражи и фасадное остекление — сильный партнёр на финишную мойку',
  },
  {
    id: 'b2b_afk',
    company: 'АФК Премиум (алюминиевые фасады)',
    segment: 'partner',
    city: 'Казань',
    phone: '+7 (843) 570-96-21',
    email: 'zakaz@afkrf.ru',
    website: 'kazan.afkrf.ru',
    status: 'pending',
    notes: 'Структурное остекление и витражи Schüco в Казани',
  },
  {
    id: 'b2b_eurostroy',
    company: 'Еврострой-Казань (фасады и витражи)',
    segment: 'partner',
    city: 'Казань',
    phone: '+7 (950) 946-86-28',
    email: '',
    website: 'eurostroy-kazan.ru',
    status: 'pending',
    notes: 'Прямой WhatsApp — светопрозрачные алюминиевые фасады',
  },
  {
    id: 'b2b_amet',
    company: 'Амет Групп (фасадное остекление)',
    segment: 'partner',
    city: 'Казань',
    phone: '+7 (905) 319-77-88',
    email: '89053197788@mail.ru',
    website: 'амет-групп-рт.рф',
    status: 'pending',
    notes: 'Мобильный WhatsApp + email, производство и монтаж витражей',
  },
  {
    id: 'b2b_angar116',
    company: 'ООО Сталь-Конструкция (Ангары 116)',
    segment: 'partner',
    city: 'Казань',
    phone: '+7 (927) 249-16-50',
    email: '2581652@mail.ru',
    website: 'angar116.ru',
    status: 'pending',
    notes: 'Строительство складов и ангаров под ключ, мобильный WA + email',
  },
  {
    id: 'b2b_msp',
    company: 'МеталлСтройПроект (МСП Казань)',
    segment: 'partner',
    city: 'Казань',
    phone: '+7 (966) 260-53-53',
    email: 'msp-snab@mail.ru',
    website: 'msp-kazan.ru',
    status: 'pending',
    notes: 'Отдел снабжения + мобильный WA, строительство складов и ангаров',
  },
  {
    id: 'b2b_spm',
    company: 'ЗМК СПМ-Казань (ангары и склады)',
    segment: 'partner',
    city: 'Казань',
    phone: '+7 (958) 578-86-67',
    email: 'kzna@zavod-metall-construction.ru',
    website: 'zavod-metall-construction.ru',
    status: 'pending',
    notes: 'Промышленные ангары и склады из металлоконструкций, WA + email',
  },
  {
    id: 'b2b_zavodeco',
    company: 'ЗМК ЭКО (быстровозводимые склады)',
    segment: 'partner',
    city: 'Казань',
    phone: '+7 (987) 181-33-43',
    email: '',
    website: 'zavod-eco.ru',
    status: 'pending',
    notes: 'Мобильный контакт отдела заказов ангаров и складов',
  },
  {
    id: 'b2b_smartbeton',
    company: 'СмартБетон (промышленные полы)',
    segment: 'partner',
    city: 'Казань',
    phone: '+7 (927) 414-31-85',
    email: 'smartbeton@mail.ru',
    website: 'smartbeton.ru',
    status: 'pending',
    notes: 'Топпинги и полимерные полы в Казани, мобильный WA + email',
  },
  {
    id: 'b2b_aksioma',
    company: 'Аксиома (промышленные полы)',
    segment: 'partner',
    city: 'Казань',
    phone: '+7 (960) 055-30-58',
    email: 'info@aks-prompol.ru',
    website: 'aks-prompol.ru',
    status: 'pending',
    notes: 'Бетонные и полимерные полы для складов/ТЦ, мобильный WA + email',
  },
  {
    id: 'b2b_teohim',
    company: 'ТэоХим-Поволжье (полимерные полы)',
    segment: 'partner',
    city: 'Казань',
    phone: '+7 (927) 240-62-80',
    email: 'im.rutatarstan@teoh.im',
    website: 'teohim.ru',
    status: 'pending',
    notes: 'Наливные полы Элакор по Татарстану, мобильный WA + email',
  },
  {
    id: 'b2b_altair',
    company: 'АльтаирСтрой (ремонт коммерции)',
    segment: 'partner',
    city: 'Казань',
    phone: '+7 (843) 514-60-00',
    email: 'stroyaltair@yandex.ru',
    website: 'altair-kzn.ru',
    status: 'pending',
    notes: 'Ремонт офисов и торговых помещений под ключ в Казани',
  },
  {
    id: 'b2b_arteb',
    company: 'ArtebDesign (ремонт коммерции)',
    segment: 'partner',
    city: 'Казань',
    phone: '+7 (999) 157-78-62',
    email: 'support@arteb-design.ru',
    website: 'arteb-design.com',
    status: 'pending',
    notes: 'Капитальный ремонт коммерческой недвижимости, WA + email',
  },
  {
    id: 'b2b_blizko',
    company: 'БлизкоРемонт (отделка офисов)',
    segment: 'partner',
    city: 'Казань',
    phone: '+7 (843) 239-30-46',
    email: 'info@blizkoremont.ru',
    website: 'blizkoremont.ru',
    status: 'pending',
    notes: 'Коммерческий ремонт и отделка офисов в Казани',
  },
  {
    id: 'b2b_myde',
    company: 'Студия МАЙД (коммерческий ремонт)',
    segment: 'partner',
    city: 'Казань',
    phone: '+7 (843) 500-48-80',
    email: 'info@myde.ru',
    website: 'myde.ru',
    status: 'pending',
    notes: 'Премиальный ремонт офисов и коммерческих площадей',
  },
  {
    id: 'b2b_hleb3',
    company: 'АО Казанский хлебозавод №3',
    segment: 'factory',
    city: 'Казань',
    phone: '+7 (843) 238-02-81',
    email: 'secretar@kazanhleb3.ru',
    website: 'kazanhleb3.ru',
    status: 'pending',
    notes: 'Пищевое производство, высокие требования СанПиН и обеспыливания',
  },
  {
    id: 'b2b_kmez',
    company: 'АО Казанский жировой комбинат (КМЭЗ, Усады)',
    segment: 'factory',
    city: 'Казань',
    phone: '+7 (843) 221-59-59',
    email: 'mez@kazanmez.ru',
    website: 'kazanmez.ru',
    status: 'pending',
    notes: 'Рядом с объектами Столбище/Усады — сильный локальный кейс',
  },
  {
    id: 'b2b_kmpo',
    company: 'АО КМПО (моторостроение)',
    segment: 'factory',
    city: 'Казань',
    phone: '+7 (843) 221-26-96',
    email: 'kmpo@kmpo.ru',
    website: 'kmpo.ru',
    status: 'pending',
    notes: 'Крупный машиностроительный завод, департамент закупок',
  },
  {
    id: 'b2b_kemz',
    company: 'ООО КЭМЗ (электромеханический завод)',
    segment: 'factory',
    city: 'Казань',
    phone: '+7 (843) 564-31-50',
    email: 'kemz-mts@mail.ru',
    website: 'kazanemz.ru',
    status: 'pending',
    notes: 'Прямая почта отдела снабжения (МТС) завода',
  },
  {
    id: 'b2b_kzem',
    company: 'АО КЗЭМ (энергетическое машиностроение)',
    segment: 'factory',
    city: 'Казань',
    phone: '+7 (843) 273-09-55',
    email: 'marketing@kzem.com',
    website: 'kazanenergomash.ru',
    status: 'pending',
    notes: 'Крупные производственные цеха в Казани',
  },
  {
    id: 'b2b_elk_ural',
    company: 'СК Северный / Уральский (ЕЛК Урал)',
    segment: 'warehouse',
    city: 'Екатеринбург',
    phone: '+7 (343) 389-15-61',
    email: 'Info@elk-ural.com',
    website: 'elk-ural.ru',
    status: 'pending',
    notes: 'Склады класса A в Екатеринбурге / Верхней Пышме',
  },
  {
    id: 'b2b_umto_ekb',
    company: 'Складской комплекс Екатеринбург (1470 УМТО)',
    segment: 'warehouse',
    city: 'Екатеринбург',
    phone: '+7 (343) 322-97-37',
    email: 'ekb@1470umto.ru',
    website: 'sklad-ekb.ru',
    status: 'pending',
    notes: 'Крупный складской терминал в Екатеринбурге',
  },
  {
    id: 'b2b_abl_krd',
    company: 'ЛК ABL (склады класса A)',
    segment: 'warehouse',
    city: 'Краснодар',
    phone: '+7 (861) 202-50-34',
    email: 'sale@ablcompany.ru',
    website: 'ablcompany.ru',
    status: 'pending',
    notes: 'Складской оператор класса A в Краснодаре',
  },
  {
    id: 'b2b_opora_msk',
    company: 'СК ОПОРА (склады и промполы)',
    segment: 'partner',
    city: 'Москва',
    phone: '+7 (495) 798-85-15',
    email: 'info@sikopora.ru',
    website: 'sikopora.ru',
    status: 'pending',
    notes: 'Строительство складов и промполов в Москве и МО',
  },
  {
    id: 'b2b_aviostroi_msk',
    company: 'АВИО-СТРОЙ (промышленные полы)',
    segment: 'partner',
    city: 'Москва',
    phone: '+7 (495) 222-06-55',
    email: 'info@aviostroi.ru',
    website: 'aviostroi.ru',
    status: 'pending',
    notes: 'Наливные и топпинговые полы для складов в Москве/МО',
  },
];
