import { h } from './dom.js';
import { questions } from './content.js';

export function buyerHelp() {
  return h(
    'section',
    { class: 'buyer-help' },
    h('h2', null, 'Перед заказом'),
    questions.map(([q, a]) => h('details', null, h('summary', null, q), h('p', null, a))),
  );
}

export function requestDraft(machine = '', reference = '', purpose = 'Запрос на подбор') {
  const engineBrand = ['Cummins', 'Deutz'].includes(machine);
  const fields = [
    ['Техника', 'Марка и модель машины', engineBrand ? '' : machine],
    ['Двигатель', 'Модель двигателя', engineBrand ? machine : ''],
    ['Серийный номер', 'С таблички на двигателе', ''],
    ['Деталь', 'Название или артикул', reference],
  ].map(([label, placeholder, value]) => ({
    label,
    input: h('input', { placeholder, value, maxLength: 120, autocomplete: 'off' }),
  }));
  const draftKey = 'asp.draft:' + JSON.stringify([machine, reference]);
  try {
    const values = JSON.parse(sessionStorage.getItem(draftKey));
    if (Array.isArray(values))
      fields.forEach((f, i) => {
        if (typeof values[i] === 'string') f.input.value = values[i];
      });
  } catch {}
  const message = () => {
    const details = fields
      .filter((f) => f.input.value.trim())
      .map((f) => f.label + ': ' + f.input.value.trim())
      .join('\n');
    return details ? purpose + '\n' + details : '';
  };
  const status = h('p', { role: 'status', class: 'draft-status' });
  const fallback = h('textarea', { readOnly: true, hidden: true, rows: 5, 'aria-label': 'Текст запроса' });
  async function copy() {
    const lines = fields.filter((f) => f.input.value.trim()).map((f) => f.label + ': ' + f.input.value.trim());
    if (!lines.length) {
      status.textContent = 'Укажите модель техники или нужную деталь.';
      fields[0].input.focus();
      return;
    }
    const text = ['Здравствуйте! ' + purpose, ...lines].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Запрос скопирован. Вставьте его в переписку со специалистом.';
    } catch {
      fallback.hidden = false;
      fallback.value = text;
      fallback.select();
      status.textContent = 'Скопируйте выделенный текст в переписку со специалистом.';
    }
  }
  return h(
    'section',
    {
      class: 'request-draft',
      onInput: () => {
        try {
          sessionStorage.setItem(draftKey, JSON.stringify(fields.map((f) => f.input.value)));
        } catch {}
        status.textContent = '';
        fallback.hidden = true;
      },
    },
    h(
      'div',
      null,
      h('h2', null, purpose),
      h('p', null, 'Заполните то, что знаете о машине и детали. Откройте черновик и отправьте его из своей почты. К письму можно приложить фото детали.'),
      h(
        'aside',
        { class: 'draft-tip' },
        h('strong', null, 'Где найти номер?'),
        h(
          'p',
          null,
          'На заводской табличке ищите S/N или Serial No. Если двигатель заменили, укажите номер установленного двигателя.',
        ),
      ),
    ),
    h(
      'div',
      null,
      h('h3', null, 'Техника и деталь'),
      h(
        'div',
        { class: 'draft-fields' },
        fields.map((f) => h('label', null, f.label, f.input)),
      ),
      h('a', {
        class: 'btn btn--primary',
        href: 'mailto:office@asp-motors.ru',
        onClick: (event) => {
          event.currentTarget.href = 'mailto:office@asp-motors.ru?subject=' + encodeURIComponent(purpose)
            + '&body=' + encodeURIComponent(message());
        },
      }, 'Открыть письмо'),
      h('p', null, 'Адрес для заявок — ', h('a', {href:'mailto:office@asp-motors.ru'}, 'office@asp-motors.ru')),
      h('button', { type: 'button', class: 'link-btn', onClick: copy }, 'Скопировать текст для переписки'),
      status,
      fallback,
    ),
  );
}
