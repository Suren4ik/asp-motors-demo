/**
 * Минимальный роутер на History API. Ссылки с атрибутом data-link перехватываются,
 * остальные работают как обычно.
 */

/** @typedef {{ params: Record<string, string>, query: URLSearchParams, signal: AbortSignal }} RouteContext */
/** @typedef {(main: HTMLElement, ctx: RouteContext) => (void | Promise<void>)} View */

/** @type {{ pattern: RegExp, keys: string[], view: View }[]} */
const routes = [];
/** @type {View | null} */
let fallback = null;
const entry = location.pathname + location.search;
const initialTitle = document.title;
/** @type {AbortController | null} */
let current = null;
let mainEl = /** @type {HTMLElement | null} */ (null);

/** @param {string} path шаблон вида /goods/:brand/:article @param {View} view */
export function route(path, view) {
  const keys = [];
  const pattern = new RegExp(
    `^${path.replace(/\//g, '\\/').replace(/:(\w+)/g, (_, k) => (keys.push(k), '([^/]+)'))}\\/?$`,
  );
  routes.push({ pattern, keys, view });
}

export function notFound(view) {
  fallback = view;
}

export function navigate(url, { replace = false } = {}) {
  if (!replace) history.replaceState({ top: window.scrollY }, '');
  if (replace) history.replaceState(null, '', url);
  else history.pushState(null, '', url);
  void resolve();
}

async function resolve(restore = false) {
  const top = restore && history.state?.top;
  if (!mainEl) return;
  // Отменяем загрузку предыдущей страницы, чтобы её ответ не перерисовал новую.
  if (current && location.pathname + location.search !== entry) {
    document.querySelectorAll('[data-seo],meta[name="description"]').forEach(n => n.remove());
  }
  current?.abort();
  current = new AbortController();
  const { signal } = current;

  const { pathname, searchParams } = new URL(location.href);
  for (const r of routes) {
    const match = r.pattern.exec(pathname);
    if (!match) continue;
    const params = Object.fromEntries(r.keys.map((k, i) => [k, safeDecode(match[i + 1])]));
    await r.view(mainEl, { params, query: searchParams, signal });
    if (!signal.aborted && top) window.scrollTo(0, top);
    return;
  }
  await fallback?.(mainEl, { params: {}, query: searchParams, signal });
}

function safeDecode(s) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/** @param {HTMLElement} main */
export function start(main) {
  history.scrollRestoration = 'manual';
  mainEl = main;
  document.addEventListener('click', (e) => {
    const link = /** @type {HTMLElement} */ (e.target).closest?.('a[data-link]');
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const href = link.getAttribute('href');
    if (!href || !href.startsWith('/')) return;
    e.preventDefault();
    navigate(href);
  });
  window.addEventListener('popstate', () => void resolve(true));
  void resolve();
}

/** Заголовок вкладки и фокус для экранных дикторов после перехода. */
export function setTitle(title) {
  document.title = document.querySelector('[data-seo]') && location.pathname + location.search === entry ? initialTitle : title ? `${title} — АСП` : 'ASP Motors — автозапчасти по артикулу';
  window.scrollTo({ top: 0 });
  mainEl?.focus({ preventScroll: true });
}
