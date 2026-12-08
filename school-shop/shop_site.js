<script>
/* ---------- платные курсы: вход через Telegram, доступ к купленным урокам (09.12.2026) ---------- */
(() => {
 const API = 'https://otmetki-bot.sergejaltuhin3.workers.dev';
 const $ = id => document.getElementById(id);
 const DATA = window.COURSE_DATA || [];
 const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let sid = ''; try { sid = localStorage.getItem('na2_tg') || ''; } catch(e) {}
 let ME = {logged_in:false, owned:[], paid:{}};
 const hdr = () => sid ? {Authorization: 'Bearer ' + sid} : {};
 const isPaid = c => !!ME.paid[c.id], owns = c => ME.owned.includes(c.id);
 const hasLocked = c => c.lessons.some(l => l.locked);
 // подписи и кнопки, которые вызывает код школы
 window.NA_pill = (c, d, t) => { if (d === t) return 'пройден ✓'; if (!isPaid(c) && !hasLocked(c)) return 'открыт · бесплатно'; if (owns(c) && !hasLocked(c)) return 'куплен · открыт'; return '1-й урок бесплатно · ' + esc((ME.paid[c.id] || {}).price_text || 'платный'); };
 window.NA_buyBtn = c => { const p = ME.paid[c.id]; if (!p && !hasLocked(c)) return '';
  if (ME.logged_in && owns(c)) return '<button class="btn" type="button" onclick="NA_reload()">Обновить доступ</button>';
  return '<a class="btn" href="' + esc((p && p.buy_url) || 'https://t.me/otmetki_app_bot?start=buy_' + c.id) + '" target="_blank" rel="noopener">Купить курс' + (p ? ' · ' + esc(p.price_text) : '') + ' ↗</a>' +
   (ME.logged_in ? '' : '<button class="btn g" type="button" onclick="NA_login()">Уже купили? Войти через Telegram</button>'); };
 window.NA_buyHTML = c => { if (!hasLocked(c)) return '';
  return '<div class="buybox"><b>🔒 Уроки 2–' + c.lessons.length + ' после покупки</b><p class="m">Оплата в Telegram через Tribute. После оплаты бот пришлёт доступ и ссылку в закрытый чат курса.</p>' + window.NA_buyBtn(c) + '</div>'; };
 const st = document.createElement('style');
 st.textContent = '.buybox{margin:14px 0;padding:14px;border-radius:14px;border:1px solid rgba(167,139,250,.35);background:rgba(139,92,246,.1);display:flex;flex-direction:column;gap:8px}.buybox .btn{justify-content:center}.win .btn+.btn{margin-left:8px}';
 document.head.appendChild(st);
 // загрузка купленных уроков
 async function loadContent(){
  for (const c of DATA) if (hasLocked(c) && owns(c)) {
   try { const r = await fetch(API + '/school/content?c=' + c.id, {headers: hdr()}); if (r.ok){ const j = await r.json(); if (Array.isArray(j.lessons) && j.lessons.length) c.lessons = j.lessons; } } catch(e) {}
  }
 }
 async function refresh(){
  try { const r = await fetch(API + '/school/me', {headers: hdr()}); if (r.ok) ME = await r.json(); } catch(e) {}
  if (sid && !ME.logged_in){ sid = ''; try { localStorage.removeItem('na2_tg'); } catch(e) {} }
  await loadContent();
  const b = $('loginBtn'); if (b) b.textContent = ME.logged_in ? (ME.name ? esc(ME.name).slice(0, 18) : 'Мои курсы') : 'Вход';
  if (window.NA_rerender) NA_rerender();
 }
 window.NA_reload = refresh;
 // вход: сайт → Telegram (подтвердить кнопкой) → сайт обновляется сам
 let poll = null, tok = '', tokUrl = '';
 async function newToken(){
  try { const r = await fetch(API + '/school/login/start', {method:'POST', headers: hdr()}); if (!r.ok) return false; const j = await r.json(); tok = j.token; tokUrl = j.url; } catch(e) { return false; }
  const a = $('tgLogin'); if (a) a.href = tokUrl; return true;
 }
 function state(t){ const s = $('tgState'); if (s){ s.hidden = !t; s.textContent = t || ''; } }
 function startPoll(){
  clearInterval(poll); let n = 0; state('Подтвердите вход в Telegram, потом вернитесь сюда.');
  poll = setInterval(async () => {
   if (++n > 300){ clearInterval(poll); state('Время вышло. Нажмите «Войти через Telegram» ещё раз.'); newToken(); return; }
   try { const r = await fetch(API + '/school/login/check?token=' + tok); const j = await r.json();
    if (j.ok){ clearInterval(poll); sid = j.sid; try { localStorage.setItem('na2_tg', sid); } catch(e) {} state('Готово, вы вошли.'); await refresh(); setTimeout(() => { const d = $('loginDlg'); if (d && d.open) d.close(); }, 900); }
    else if (j.expired){ clearInterval(poll); state('Ссылка устарела. Нажмите «Войти через Telegram» ещё раз.'); newToken(); }
   } catch(e) {}
  }, 2000);
 }
 window.NA_login = () => { const b = $('loginBtn'); if (b) b.click(); };
 const lb = $('loginBtn');
 if (lb) lb.addEventListener('click', () => {
  state('');
  const a = $('tgLogin'), out = $('tgOut');
  if (ME.logged_in){
   if (a) a.hidden = true; if (out) out.hidden = false;
   const mine = DATA.filter(c => isPaid(c) && owns(c)).map(c => '«' + c.title + '»');
   $('dlgText').textContent = 'Вы вошли через Telegram' + (ME.name ? ' как ' + ME.name : '') + '. ' + (mine.length ? 'Открытые курсы: ' + mine.join(', ') + '.' : 'Купленных курсов пока нет: первый урок каждого курса бесплатный.');
  } else { if (a) a.hidden = false; if (out) out.hidden = true; newToken(); }
 });
 const a = $('tgLogin');
 if (a) a.addEventListener('click', e => { if (!tok){ e.preventDefault(); newToken().then(ok => { if (ok) location.href = tokUrl; }); } startPoll(); });
 const out = $('tgOut');
 if (out) out.addEventListener('click', async () => { try { await fetch(API + '/school/logout', {method:'POST', headers: hdr()}); } catch(e) {} sid = ''; try { localStorage.removeItem('na2_tg'); } catch(e) {} ME.logged_in = false; ME.owned = []; location.reload(); });
 refresh();
})();
</script>
