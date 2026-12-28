import { buyerHelp, requestDraft } from './buyer.js';
import { h, render } from './dom.js';
import { setTitle } from './router.js';

import { brands, heading, lead } from './content.js';
const catalogLink = (text, href = '/catalog') => h('a', { href, 'data-link': true }, text);

/** @type {import('../router.js').View} */
export function homeView(main) {
  setTitle(heading);
  render(
    main,
    h(
      'section',
      { class: 'parts-finder' },
      h(
        'div',
        { class: 'parts-finder__heading' },
        h('h1', null, heading),
        h('p', { class: 'finder-lead' }, lead),
        h(
          'div',
          { class: 'finder-links' },
          catalogLink('Открыть каталог'),
          catalogLink('Подбор по модели техники', '/selection'),
        ),
      ),
      h(
        'aside',
        { class: 'finder-contact' },
        h('strong', null, 'Отдел запчастей'),
        h('p', null, 'Поможем проверить совместимость перед заказом.'),
        h('a', { href: 'tel:+79675203495' }, '+7 (967) 520-34-95'),
      ),
    ),
    h(
      'section',
      { class: 'brand-section' },
      h('div', { class: 'section-heading' }, h('div', null, h('h2', null, 'Марки двигателей и техники'))),
      h(
        'div',
        { class: 'manufacturer-line' },
        brands.map(([name]) => h('span', null, catalogLink(name, '/brands/' + name.toLowerCase()))),
      ),
      h(
        'p',
        { class: 'muted brand-note' },
        'Выберите марку, чтобы подготовить запрос. ',
        catalogLink('Другие марки', '/selection'),
      ),
    ),
    h(
      'section',
      { class: 'company-panel' },
      h('div', null, h('h2', null, 'О компании АСП')),
      h(
        'div',
        null,
        h(
          'p',
          null,
          'ООО «АСП» поставляет комплектующие для ремонта и обслуживания спецтехники. Помогаем выбрать оригинальную деталь или подходящий аналог с учётом модели и условий эксплуатации.',
        ),
        h(
          'p',
          { class: 'muted' },
          'Работаем с Federal Mogul, IPD, CTP, KHD, BLUMAQ, USCO-ITR и другими производителями.',
        ),
        catalogLink('О компании и контакты', '/contacts'),
      ),
    ),
    buyerHelp(),
  );
}

export function selectionView(main, { query }) {
  setTitle('Подбор запчастей');
  const reference = [query.get('brand'), query.get('article')].filter(Boolean).join(' ');
  render(
    main,
    h('nav', { class: 'breadcrumbs' }, catalogLink('Главная', '/'), ' / Подбор запчастей'),
    h(
      'section',
      { class: 'service-page' },

      h('h1', null, 'Подбор запчастей по модели техники'),
      h(
        'p',
        { class: 'intro-text' },
        'Укажите артикул или данные с заводской таблички. По ним специалист проверит совместимость детали.',
      ),
      requestDraft(
        '',
        reference,
        new Map([
          ['fit', 'Проверка совместимости'],
          ['price', 'Запрос цены'],
          ['delivery', 'Уточнение срока поставки'],
        ]).get(query.get('purpose')),
      ),
      h(
        'div',
        { class: 'preparation-grid' },
        h(
          'article',
          null,
          h('h2', null, 'Есть артикул'),
          h(
            'p',
            null,
            'Сообщите полный номер и производителя детали. По возможности подготовьте номер старой запчасти.',
          ),
        ),
        h(
          'article',
          null,
          h('h2', null, 'Нужен подбор'),
          h(
            'p',
            null,
            'Подготовьте марку и модель техники, модель и серийный номер двигателя. Фото шильдика поможет уточнить модификацию.',
          ),
        ),
      ),

      h(
        'div',
        { class: 'contact-callout' },
        h(
          'div',
          null,
          h('strong', null, 'Отдел запчастей'),
          reference ? h('p', null, 'Для проверки назовите артикул ', h('strong', null, reference)) : null,
        ),
        h('a', { class: 'btn btn--primary', href: 'tel:+79675203495' }, '+7 (967) 520-34-95'),
      ),
    ),
  );
}

export function contactsView(main) {
  setTitle('О компании и контакты');
  render(
    main,
    h('nav', { class: 'breadcrumbs' }, catalogLink('Главная', '/'), ' / О компании и контакты'),
    h(
      'section',
      { class: 'service-page' },

      h('h1', null, 'Контакты ООО «АСП»'),
      h(
        'p',
        { class: 'intro-text' },
        'Подбор и поставка запчастей для спецтехники и грузовых автомобилей в Санкт-Петербурге.',
      ),
      h(
        'div',
        { class: 'preparation-grid' },
        h(
          'article',
          null,
          h('h2', null, 'Отдел запчастей'),
          h(
            'p',
            null,
            'Для проверки наличия назовите артикул и количество. Если артикула нет, подготовьте модель техники.',
          ),
          h('p', null, h('a', { href: 'mailto:office@asp-motors.ru' }, 'office@asp-motors.ru')),
          h('a', { class: 'contact-number', href: 'tel:+79675203495' }, '+7 (967) 520-34-95'),
        ),
        h(
          'article',
          null,
          h('h2', null, 'Реквизиты ООО «АСП»'),
          h('p', null, 'ИНН 7838053243 · КПП 781001001'),
          h('p', null, 'Юридический адрес — 196006, г. Санкт-Петербург, ул. Парковая, д. 3, литера А, помещ. 2-Н'),
          h('p', null, 'Согласуйте адрес и время визита с отделом запчастей по телефону.'),
          h(
            'a',
            {
              download: 'ASP.vcf',
              href:
                'data:text/vcard;charset=utf-8,' +
                encodeURIComponent(
                  [
                    'BEGIN:VCARD',
                    'VERSION:3.0',
                    'FN:ООО АСП — отдел запчастей',
                    'N:АСП;;;;',
                    'ORG:ООО АСП',
                    'TEL;TYPE=WORK,VOICE:+79675203495',
                    'NOTE:ИНН 7838053243 КПП 781001001',
                    'END:VCARD',
                    '',
                  ].join('\r\n'),
                ),
            },
            'Сохранить контакт',
          ),
        ),
      ),
      h(
        'div',
        { class: 'contact-callout' },
        h('strong', null, 'Нужна помощь с совместимостью?'),
        catalogLink('Подготовить запрос на подбор', '/selection'),
      ),
      buyerHelp(),
    ),
  );
}

export function brandView(main, { params }) {
  const item = brands.find(([name]) => name.toLowerCase() === params.slug);
  if (!item) {
    setTitle('Марка не найдена');
    render(main, h('h1', null, 'Марка не найдена'), catalogLink('На главную', '/'));
    return;
  }
  const [name, hint] = item;
  const title = 'Подбор запчастей ' + name;
  setTitle(title);
  render(
    main,
    h('nav', { class: 'breadcrumbs' }, catalogLink('Главная', '/'), ' / ', name),
    h(
      'section',
      { class: 'service-page' },
      h('h1', null, title),
      h('p', { class: 'intro-text' }, hint),
      requestDraft(name),
      h(
        'div',
        { class: 'contact-callout' },
        h('strong', null, 'Проверить совместимость с ' + name),
        h('a', { class: 'btn btn--primary', href: 'tel:+79675203495' }, '+7 (967) 520-34-95'),
      ),
      h(
        'nav',
        { class: 'brand-nav', 'aria-label': 'Другие марки' },
        catalogLink('Каталог запчастей'),
        brands.filter(([n]) => n !== name).map(([n]) => catalogLink(n, '/brands/' + n.toLowerCase())),
      ),
    ),
  );
}
