// Вариант make_shop.cjs для версии школы на 165 уроков (другая строка карточки курса).
// Сборка «платной» версии школы из готовых копий. Живые файлы не трогает.
// node make_shop.cjs <папка pvz-otmetki>
// Берёт: otmetki-bot/worker_school.js, otmetki-site-school/school/*, school-shop/*
// Пишет: otmetki-bot/worker_shop.js и otmetki-site-shop/school/{courses.js,courses2.js,index.html}
// (папку otmetki-site-shop предварительно скопировать из otmetki-site-school)
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = process.argv[2];
const P = (...a) => path.join(ROOT, ...a);
const cfg = JSON.parse(fs.readFileSync(P('school-shop', 'shop_courses.json'), 'utf8'));
const paidIds = cfg.courses.filter(c => c.paid).map(c => c.id);

// 1. уроки школы
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['courses.js', 'courses2.js']) vm.runInContext(fs.readFileSync(P('otmetki-site-school', 'school', f), 'utf8'), ctx);
const DATA = ctx.window.COURSE_DATA;
const missing = cfg.courses.filter(c => !DATA.some(d => d.id === c.id)).map(c => c.id);
if (missing.length) throw new Error('Нет на сайте курсов: ' + missing.join(', '));
const CONTENT = {};
const siteData = DATA.map(c => {
  if (!paidIds.includes(c.id)) return c;
  CONTENT[c.id] = c.lessons;
  return { ...c, lessons: c.lessons.map((l, i) => i === 0 ? l : { id: l.id, title: l.title, min: l.min, goal: l.goal, locked: 1 }) };
});

// 2. сайт
const SD = P('otmetki-site-shop', 'school');
if (!fs.existsSync(SD)) throw new Error('Сначала скопируйте otmetki-site-school в otmetki-site-shop');
fs.writeFileSync(path.join(SD, 'courses.js'), '/* Данные курсов школы. Собрано make_shop.cjs: у платных курсов здесь только 1-й урок,\n   остальные уроки сайт получает от бота после входа через Telegram и покупки. */\nwindow.COURSE_DATA = ' + JSON.stringify(siteData) + ';\n');
fs.writeFileSync(path.join(SD, 'courses2.js'), '/* Все курсы теперь в courses.js (сборка make_shop.cjs). */\n');
let html = fs.readFileSync(P('otmetki-site-school', 'school', 'index.html'), 'utf8');
const rep = (a, b) => { const n = html.split(a).length - 1; if (n !== 1) throw new Error('index.html: ' + n + ' совпадений для ' + a.slice(0, 60)); html = html.replace(a, b); };
rep("function unlocked(c, i){ return S.author", "function unlocked(c, i){ if (i > 0 && c.lessons[i] && c.lessons[i].locked) return false; return S.author");
rep("(d===t?'пройден ✓':(can?'открыт · бесплатно'", "(window.NA_pill && can ? NA_pill(c,d,t) : (d===t?'пройден ✓':(can?'открыт · бесплатно'");
rep("'закрыт · завершите прошлый уровень'))", "'закрыт · завершите прошлый уровень')))");
rep("'</ol><p class=\"m\">Итог курса: '", "'</ol>'+(window.NA_buyHTML ? NA_buyHTML(c) : '')+'<p class=\"m\">Итог курса: '");
rep("(nx ? 'Открыт урок '", "(nx && nx.locked ? 'Следующие уроки курса открываются после покупки.' : nx ? 'Открыт урок '");
rep("(nx ? '<button class=\"btn\" data-go=", "(nx && nx.locked ? (window.NA_buyBtn ? NA_buyBtn(c) : '') : nx ? '<button class=\"btn\" data-go=");
rep("window.NA_go = go;", "window.NA_go = go; window.NA_rerender = rerender;");
rep('<a class="btn g" href="https://t.me/otmetki_app_bot?start=school" target="_blank" rel="noopener">Войти через Telegram-бота ↗</a>',
    '<a class="btn" id="tgLogin" href="https://t.me/otmetki_app_bot?start=school" target="_blank" rel="noopener">Войти через Telegram ↗</a><p class="hint" id="tgState" hidden></p><button class="btn g" id="tgOut" type="button" hidden>Выйти</button>');
// тексты страницы: курсы теперь платные, первый урок бесплатный
const txt = (a, b) => { if (html.includes(a)) html = html.split(a).join(b); else console.log('нет текста (пропускаю):', a.slice(0, 50)); };
txt('5 бесплатных пилотных курсов', '5 курсов, первый урок каждого бесплатно,');
txt(', все бесплатно в пилотном режиме.', ': первый урок каждого курса бесплатный, остальные после покупки.');
txt('<h3>Бесплатно в пилоте</h3><p>Все открытые курсы бесплатны. Без регистрации: прогресс хранится в вашем браузере.</p>', '<h3>Первый урок бесплатно</h3><p>Попробуйте любой курс без оплаты и регистрации. Купленные курсы открываются после входа через Telegram.</p>');
txt('Бесплатно, для новичков.', 'Для новичков, первый урок бесплатно.');
const shopJs = fs.readFileSync(P('school-shop', 'shop_site.js'), 'utf8');
const bi = html.lastIndexOf('</body>');
html = html.slice(0, bi) + shopJs + html.slice(bi);
fs.writeFileSync(path.join(SD, 'index.html'), html);

// 3. бот
let w = fs.readFileSync(P('otmetki-bot', 'worker_school.js'), 'utf8');
const wrep = (a, b) => { const n = w.split(a).length - 1; if (n !== 1) throw new Error('worker: ' + n + ' совпадений для ' + a.slice(0, 60)); w = w.replace(a, b); };
wrep('    const d = q.data || "";\n', '    const d = q.data || "";\n    if (d.startsWith("SH:")) return shopCallback(env, q, d, chat);\n');
wrep('  if (text.startsWith("/school") || /^\\/start\\s+(school|g_)/i.test(text)) return send(env, chat, SCHOOL_TEXT, SCHOOL_KB);',
     '  if (await shopMessage(env, chat, from, text)) return;\n  if (text.startsWith("/school") || /^\\/start\\s+(school|g_)/i.test(text)) return send(env, chat, SCHOOL_TEXT, SCHOOL_KB);');
wrep('    if (url.pathname === "/school/practice") return schoolPractice(request, env);\n',
     '    if (url.pathname === "/school/practice") return schoolPractice(request, env);\n    if (url.pathname === "/tribute") return shopTribute(request, env);\n    if (/^\\/school\\/(login\\/start|login\\/check|logout|me|content)$/.test(url.pathname)) return shopApi(request, env, url);\n');
wrep('{ command: "school", description: "Школа ИИ: бесплатные курсы" },', '{ command: "school", description: "Школа ИИ: курсы" },\n          { command: "mycourses", description: "Мои курсы школы" },');
const pub = { courses: cfg.courses.map(({ id, title, paid, price_text, tribute_product_id, buy_link, chat_id }) => ({ id, title, paid, price_text, tribute_product_id: String(tribute_product_id || ''), buy_link, chat_id: String(chat_id || '') })) };
w += '\nconst SHOP_CFG = ' + JSON.stringify(pub) + ';\nconst SHOP_CONTENT = ' + JSON.stringify(CONTENT) + ';\n' + fs.readFileSync(P('school-shop', 'shop_module.js'), 'utf8');
fs.writeFileSync(P('otmetki-bot', 'worker_shop.js'), w);
console.log('ok: платные', paidIds.join(','), '| уроков в боте', Object.values(CONTENT).reduce((s, l) => s + l.length, 0), '| worker', Math.round(w.length / 1024) + ' КБ', '| index', Math.round(html.length / 1024) + ' КБ');
