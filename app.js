import { h, render } from './dom.js';
import { route, start, setTitle, notFound } from './router.js';
import { homeView, selectionView, contactsView, brandView } from './home.js';

function catalog(main) {
  setTitle('Каталог запчастей');
  render(main,
    h('nav', {class:'breadcrumbs'}, h('a', {href:'/', 'data-link':true}, 'Главная'), ' / Каталог'),
    h('section', {class:'service-page'},
      h('h1', null, 'Каталог временно недоступен'),
      h('p', {class:'intro-text'}, 'Подберём запчасти по артикулу или модели техники. Уточним наличие, цену и срок поставки.'),
      h('div', {class:'contact-callout'},
        h('a', {href:'/selection', 'data-link':true, class:'btn btn--primary'}, 'Составить заявку'),
        h('a', {href:'tel:+79675203495'}, '+7 (967) 520-34-95'))));
}

route('/', homeView);
route('/index.html', homeView);
route('/selection', selectionView);
route('/contacts', contactsView);
route('/brands/:slug', brandView);
for (const path of ['/catalog','/catalog/:category','/catalog/:category/:group','/goods/:brand/:article','/search','/cart','/checkout']) {
  route(path, catalog);
}
notFound(main => {
  setTitle('Страница не найдена');
  render(main, h('h1', null, 'Страница не найдена'), h('a', {href:'/', 'data-link':true}, 'На главную'));
});

function syncNavigation() {
  const section = location.pathname.split('/')[1];
  for (const link of document.querySelectorAll('.subnav__link')) {
    if (link.pathname === '/' + (section === 'brands' ? 'selection' : section)) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
}
if (['#contacts','#catalog','#selection'].includes(location.hash)) {
  history.replaceState(null, '', '/' + location.hash.slice(1));
}
const main = document.querySelector('main');
new MutationObserver(syncNavigation).observe(main, {childList:true});
start(main);
