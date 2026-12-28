/**
 * Построение DOM без innerHTML: все данные попадают в страницу только как текст,
 * поэтому XSS через названия деталей, комментарии и т. п. невозможен.
 */

/**
 * h('a', { href: '/x', class: 'link', onClick: fn }, 'текст', otherNode)
 * @param {string} tag
 * @param {Record<string, unknown> | null} [props]
 * @param {...(Node | string | number | null | undefined | false | Array<unknown>)} children
 */
export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') el.className = String(value);
    else if (key === 'dataset') Object.assign(el.dataset, value);
    else if (key.startsWith('on') && typeof value === 'function') {
      el.addEventListener(key.slice(2).toLowerCase(), /** @type {EventListener} */ (value));
    } else if (key in el && typeof value !== 'string') {
      // Свойства вроде checked, disabled, value.
      /** @type {any} */ (el)[key] = value;
    } else {
      el.setAttribute(key, value === true ? '' : String(value));
    }
  }
  append(el, children);
  return el;
}

/** @param {Node} parent @param {unknown[]} children */
function append(parent, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) append(parent, child);
    else if (child instanceof Node) parent.appendChild(child);
    else parent.appendChild(document.createTextNode(String(child)));
  }
}

/** @param {Element} el @param {...unknown} children */
export function render(el, ...children) {
  el.replaceChildren();
  append(el, children);
}

const rub = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });
/** @param {number} kop */
export const money = (kop) => rub.format(Math.round(kop / 100));

const dayMonth = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', weekday: 'short' });
const fullDate = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeStyle: 'short' });

/** «чт, 13 ноября» из YYYY-MM-DD (без сдвига часового пояса). */
export function deliveryDate(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  return dayMonth.format(new Date(y, m - 1, d));
}

export const dateTime = (iso) => fullDate.format(new Date(iso));

/** plural(5, ['день', 'дня', 'дней']) → «дней» */
export function plural(n, [one, few, many]) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

/** @param {number} days */
export function deliveryLabel(days) {
  if (days === 0) return 'Сегодня';
  if (days === 1) return 'Завтра';
  return `${days} ${plural(days, ['день', 'дня', 'дней'])}`;
}

export const pieces = (n) => `${n} шт.`;

/** Ссылка на страницу детали. */
export const partUrl = (brandSlug, article) =>
  `/goods/${encodeURIComponent(brandSlug)}/${encodeURIComponent(article)}`;

export function spinner(text = 'Загружаем…') {
  return h('div', { class: 'loading', role: 'status' }, h('span', {class:'visually-hidden'},text), [1,2,3].map(()=>h('div',{class:'skeleton-row','aria-hidden':'true'})));
}

export function copyArticle(article) {
  return h('button',{type:'button',class:'copy-code',title:'Скопировать артикул','aria-label':'Скопировать артикул '+article,onClick:async e=>{
    const button=e.currentTarget;
    try {
      await navigator.clipboard.writeText(article);
      button.textContent='Скопировано';
      setTimeout(()=>button.textContent='',1800);
    } catch {
      const field=h('input',{value:article,readOnly:true,'aria-label':'Выделенный артикул',onBlur:()=>field.remove()});
      button.after(field);field.select();
    }
  }});
}
