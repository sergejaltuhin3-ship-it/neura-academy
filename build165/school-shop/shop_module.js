
// ===== Платные курсы школы: каталог в боте, оплата Tribute, вход на сайт через Telegram (09.12.2026) =====
// SHOP_CFG и SHOP_CONTENT подставляются сборщиком make_shop.cjs из shop_courses.json и уроков сайта.
const SHOP_SITE = "https://otmetki.app/school/";
const SHOP_BOT = "otmetki_app_bot";
const SHOP_LOGIN_TTL = 600, SHOP_SESSION_TTL = 30 * 24 * 3600;
const shopCourse = (id) => SHOP_CFG.courses.find((c) => c.id === id);
const shopByProduct = (pid) => SHOP_CFG.courses.find((c) => c.tribute_product_id && String(c.tribute_product_id) === String(pid));
const shopUrl = (id) => SHOP_SITE + (id ? "#" + id : "");
const shopRand = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, "0")).join("");

async function shopUser(env, tg) { return kvGet(env, "shop:u:" + tg, { courses: {} }); }
async function shopOwned(env, tg) {
  const u = tg ? await shopUser(env, tg) : { courses: {} };
  return SHOP_CFG.courses.filter((c) => !c.paid || u.courses[c.id]).map((c) => c.id);
}
async function shopGrant(env, tg, cid, info) {
  const u = await shopUser(env, tg);
  u.courses[cid] = { ts: Date.now(), ...(info || {}) };
  await kvPut(env, "shop:u:" + tg, u);
  const idx = await kvGet(env, "shop:buyers", []);
  if (!idx.includes(String(tg))) { idx.unshift(String(tg)); await kvPut(env, "shop:buyers", idx.slice(0, 5000)); }
}
async function shopRevoke(env, tg, cid) {
  const u = await shopUser(env, tg);
  delete u.courses[cid];
  await kvPut(env, "shop:u:" + tg, u);
}
async function shopInvite(env, c, tg) {
  if (!c.chat_id) return null;
  const r = await tg_(env, "createChatInviteLink", { chat_id: c.chat_id, member_limit: 1, name: ("buyer " + tg).slice(0, 32), expire_date: Math.floor(Date.now() / 1000) + 7 * 86400 });
  return r && r.ok ? r.result.invite_link : null;
}
const tg_ = (env, m, b) => tg(env, m, b);

// ---------- бот ----------
function shopMenuKb() {
  const rows = SHOP_CFG.courses.map((c) => [{ text: (c.paid ? "🎓 " : "🎁 ") + c.title + " · " + c.price_text, callback_data: "SH:c:" + c.id }]);
  rows.push([{ text: "📚 Мои курсы", callback_data: "SH:my" }]);
  rows.push([{ text: "🌐 Сайт школы", url: SHOP_SITE }]);
  return { inline_keyboard: rows };
}
const SHOP_MENU_TEXT = "🎓 <b>Школа ИИ OTMETKI.APP</b>\n\nКороткие видеоуроки, задания и оценка от ИИ-наставника. Первый урок каждого курса бесплатный.\n\nВыберите курс 👇";
async function shopCourseCard(env, chat, cid) {
  const c = shopCourse(cid);
  if (!c) return send(env, chat, SHOP_MENU_TEXT, shopMenuKb());
  const owned = (await shopOwned(env, chat)).includes(cid);
  const rows = [];
  let text = "🎓 <b>" + esc(c.title) + "</b>\n";
  if (!c.paid) { text += "\nКурс бесплатный, все уроки открыты на сайте."; rows.push([{ text: "▶️ Начать на сайте", url: shopUrl(cid) }]); }
  else if (owned) {
    text += "\n✅ Курс у вас открыт. На сайте нажмите «Вход» → «Войти через Telegram», и все уроки откроются.";
    rows.push([{ text: "▶️ Открыть курс", url: shopUrl(cid) }]);
    if (c.chat_id) rows.push([{ text: "💬 Ссылка в закрытый чат", callback_data: "SH:chat:" + cid }]);
  } else {
    text += "\nЦена: <b>" + esc(c.price_text) + "</b>. Первый урок можно пройти бесплатно.\nПосле оплаты бот сразу пришлёт доступ к урокам и ссылку в закрытый чат учеников.";
    if (c.buy_link) rows.push([{ text: "💳 Купить · " + c.price_text, url: c.buy_link }]);
    else text += "\n\n⏳ Продажа откроется совсем скоро.";
    rows.push([{ text: "🎁 Бесплатный первый урок", url: shopUrl(cid) }]);
  }
  rows.push([{ text: "⬅️ Все курсы", callback_data: "SH:menu" }]);
  return send(env, chat, text, { inline_keyboard: rows });
}
async function shopMy(env, chat) {
  const u = await shopUser(env, chat);
  const mine = SHOP_CFG.courses.filter((c) => c.paid && u.courses[c.id]);
  if (!mine.length) return send(env, chat, "Купленных курсов пока нет. Бесплатные уроки открыты всем на сайте.", shopMenuKb());
  const rows = [];
  for (const c of mine) {
    rows.push([{ text: "▶️ " + c.title, url: shopUrl(c.id) }]);
    if (c.chat_id) rows.push([{ text: "💬 Чат: " + c.title, callback_data: "SH:chat:" + c.id }]);
  }
  return send(env, chat, "📚 <b>Ваши курсы</b>\nНа сайте нажмите «Вход» → «Войти через Telegram», чтобы уроки открылись.", { inline_keyboard: rows });
}
async function shopCallback(env, q, d, chat) {
  await tg(env, "answerCallbackQuery", { callback_query_id: q.id });
  const from = q.from || { id: chat };
  if (d === "SH:menu") return send(env, chat, SHOP_MENU_TEXT, shopMenuKb());
  if (d === "SH:my") return shopMy(env, chat);
  if (d.startsWith("SH:c:")) return shopCourseCard(env, chat, d.slice(5));
  if (d.startsWith("SH:chat:")) {
    const c = shopCourse(d.slice(8));
    if (!c || !(await shopOwned(env, from.id)).includes(c.id)) return send(env, chat, "Этот курс у вас пока не открыт.");
    const link = await shopInvite(env, c, from.id);
    return send(env, chat, link ? "Ссылка в чат «" + esc(c.title) + "» (одноразовая, 7 дней):\n" + link : "Не получилось создать ссылку. Напишите нам, поможем.");
  }
  if (d.startsWith("SH:login:")) {
    const tok = d.slice(9), k = "shop:lt:" + tok, row = await kvGet(env, k, null);
    if (!row || row.tg) return send(env, chat, "Ссылка входа устарела. Нажмите «Войти через Telegram» на сайте ещё раз.");
    await env.DB.put(k, JSON.stringify({ ...row, tg: String(from.id), name: from.first_name || "", un: from.username || "" }), { expirationTtl: SHOP_LOGIN_TTL });
    return send(env, chat, "✅ Вход подтверждён. Вернитесь во вкладку с сайтом школы: она обновится сама, и ваши курсы откроются.");
  }
}
// возвращает true, если сообщение обработано школой
async function shopMessage(env, chat, from, text) {
  if (from && String(chat).match(/^(wa|mx|vk):/)) return false; // покупки и вход только в Telegram
  if (text.startsWith("/start login_")) {
    const tok = text.slice(13).trim();
    if (!(await kvGet(env, "shop:lt:" + tok, null))) { await send(env, chat, "Ссылка входа устарела. Нажмите «Войти через Telegram» на сайте ещё раз."); return true; }
    await send(env, chat, "Вы входите на сайт школы OTMETKI.APP. Если это вы сейчас нажали «Войти» на сайте, подтвердите:", { inline_keyboard: [[{ text: "✅ Да, это я, войти", callback_data: "SH:login:" + tok }]] });
    return true;
  }
  const buy = text.match(/^\/start\s+buy_([a-z]+)/);
  if (buy) { await shopCourseCard(env, chat, buy[1]); return true; }
  if (text.startsWith("/school") || /^\/start\s+(school|g_)/i.test(text)) { await send(env, chat, SHOP_MENU_TEXT, shopMenuKb()); return true; }
  if (text.startsWith("/mycourses")) { await shopMy(env, chat); return true; }
  if (isAdmin(env, chat) && text.startsWith("/give")) {
    const p = text.split(/\s+/);
    if (p.length === 3 && shopCourse(p[2])) { await shopGrant(env, p[1], p[2], { manual: true }); await send(env, chat, "Готово: курс " + p[2] + " открыт для " + p[1]); }
    else await send(env, chat, "Формат: /give TELEGRAM_ID id_курса\nКурсы: " + SHOP_CFG.courses.map((c) => c.id).join(", "));
    return true;
  }
  if (isAdmin(env, chat) && text.startsWith("/take")) {
    const p = text.split(/\s+/);
    if (p.length === 3) { await shopRevoke(env, p[1], p[2]); await send(env, chat, "Доступ к " + p[2] + " у " + p[1] + " закрыт."); }
    else await send(env, chat, "Формат: /take TELEGRAM_ID id_курса");
    return true;
  }
  if (isAdmin(env, chat) && text.startsWith("/shopstats")) {
    const ids = await kvGet(env, "shop:buyers", []), st = await kvGet(env, "shop:stats", { n: 0, sum: {} });
    await send(env, chat, "🎓 Покупатели курсов: " + ids.length + "\nОплат через Tribute: " + st.n + "\nСумма: " + (Object.entries(st.sum).map(([k, v]) => (v / 100).toFixed(2) + " " + k).join(", ") || "0"));
    return true;
  }
  return false;
}

// ---------- оплата Tribute ----------
async function shopHmacOk(env, body, header) {
  if (!env.TRIBUTE_API_KEY || !header) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.TRIBUTE_API_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body)));
  const hex = [...sig].map((b) => b.toString(16).padStart(2, "0")).join(""), b64 = btoa(String.fromCharCode(...sig));
  const h = header.trim();
  return h.toLowerCase() === hex || h === b64;
}
async function shopTribute(request, env) {
  if (request.method !== "POST") return new Response("ok");
  const body = await request.text();
  const ok = await shopHmacOk(env, body, request.headers.get("trbt-signature") || "");
  if (env.DB) await env.DB.put("shop:wh:" + Date.now() + ":" + shopRand(2), JSON.stringify({ ok, body: body.slice(0, 4000) }), { expirationTtl: 30 * 86400 });
  if (!ok && env.TRIBUTE_CHECK !== "0") return new Response("bad signature", { status: 401 });
  let ev; try { ev = JSON.parse(body || "{}"); } catch (e) { return new Response("bad json", { status: 400 }); }
  const name = ev.name, p = ev.payload || {};
  const tgId = String(p.telegram_user_id || ""), pid = String(p.purchase_id || p.transaction_id || "");
  const c = shopByProduct(p.product_id);
  if (name === "new_digital_product" || name === "newDigitalProduct") {
    if (!tgId || !pid) return Response.json({ ok: true, note: "no user or purchase id" });
    if (await kvGet(env, "shop:p:" + pid, null)) return Response.json({ ok: true, note: "duplicate" });
    await kvPut(env, "shop:p:" + pid, { tg: tgId, course: c ? c.id : null, product: p.product_id, amount: p.amount, currency: p.currency, ts: Date.now() });
    const st = await kvGet(env, "shop:stats", { n: 0, sum: {} });
    st.n++; st.sum[p.currency || "?"] = (st.sum[p.currency || "?"] || 0) + (Number(p.amount) || 0);
    await kvPut(env, "shop:stats", st);
    if (c) {
      await shopGrant(env, tgId, c.id, { pid, amount: p.amount, currency: p.currency });
      const link = await shopInvite(env, c, tgId);
      const rows = [[{ text: "▶️ Открыть курс", url: shopUrl(c.id) }]];
      if (link) rows.push([{ text: "💬 Закрытый чат курса", url: link }]);
      await send(env, tgId, "🎉 Спасибо за покупку!\nКурс «<b>" + esc(c.title) + "</b>» открыт.\n\nНа сайте нажмите «Вход» → «Войти через Telegram», и все уроки откроются.", { inline_keyboard: rows });
    }
    if (env.ADMIN_CHAT_ID) await send(env, env.ADMIN_CHAT_ID, "💰 Покупка курса: " + esc(p.product_name || (c && c.title) || p.product_id) + " · " + ((Number(p.amount) || 0) / 100).toFixed(2) + " " + esc(p.currency || "") + " · " + (p.telegram_username ? "@" + esc(p.telegram_username) : tgId) + (c ? "" : "\n⚠️ Продукт не привязан к курсу в shop_courses.json"));
    return Response.json({ ok: true });
  }
  if (/refund/i.test(name || "")) {
    const rec = await kvGet(env, "shop:p:" + pid, null);
    const cid = (rec && rec.course) || (c && c.id), who = (rec && rec.tg) || tgId;
    if (cid && who) {
      await shopRevoke(env, who, cid);
      const cc = shopCourse(cid);
      if (cc && cc.chat_id) { await tg(env, "banChatMember", { chat_id: cc.chat_id, user_id: Number(who) }); await tg(env, "unbanChatMember", { chat_id: cc.chat_id, user_id: Number(who), only_if_banned: true }); }
    }
    if (rec) await kvPut(env, "shop:p:" + pid, { ...rec, refunded: Date.now() });
    if (env.ADMIN_CHAT_ID) await send(env, env.ADMIN_CHAT_ID, "↩️ Возврат: " + esc(cid || p.product_id) + " · " + who);
    return Response.json({ ok: true });
  }
  return Response.json({ ok: true, note: "ignored " + name });
}

// ---------- сайт: вход через Telegram и доступ к урокам ----------
async function shopApi(request, env, url) {
  const origin = request.headers.get("Origin") || "";
  const allow = SCHOOL_ORIGINS.includes(origin) || /^https:\/\/[a-z0-9-]+\.pages\.dev$/.test(origin) || /^https:\/\/[a-z0-9.-]+\.workers\.dev$/.test(origin);
  const cors = { "Access-Control-Allow-Origin": allow ? origin : SCHOOL_ORIGINS[0], "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "content-type, authorization", "Access-Control-Max-Age": "86400", "Vary": "Origin" };
  const out = (obj, status) => new Response(JSON.stringify(obj), { status: status || 200, headers: { ...cors, "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (!env.DB) return out({ error: "no storage" }, 503);
  const sid = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
  const sess = /^[a-f0-9]{48}$/.test(sid) ? await kvGet(env, "shop:s:" + sid, null) : null;
  const p = url.pathname;
  if (p === "/school/login/start" && request.method === "POST") {
    const ip = request.headers.get("CF-Connecting-IP") || "?", rk = "shop:rl:" + ip + ":" + Math.floor(Date.now() / 600000);
    const n = Number((await env.DB.get(rk)) || 0);
    if (n >= 20) return out({ error: "rate_limited" }, 429);
    await env.DB.put(rk, String(n + 1), { expirationTtl: 700 });
    const tok = shopRand(12);
    await env.DB.put("shop:lt:" + tok, JSON.stringify({ ts: Date.now() }), { expirationTtl: SHOP_LOGIN_TTL });
    return out({ token: tok, url: "https://t.me/" + SHOP_BOT + "?start=login_" + tok });
  }
  if (p === "/school/login/check") {
    const tok = url.searchParams.get("token") || "";
    if (!/^[a-f0-9]{24}$/.test(tok)) return out({ ok: false });
    const row = await kvGet(env, "shop:lt:" + tok, null);
    if (!row) return out({ ok: false, expired: true });
    if (!row.tg) return out({ ok: false });
    await env.DB.delete("shop:lt:" + tok);
    const s = shopRand(24);
    await env.DB.put("shop:s:" + s, JSON.stringify({ tg: row.tg, name: row.name, un: row.un, ts: Date.now() }), { expirationTtl: SHOP_SESSION_TTL });
    return out({ ok: true, sid: s });
  }
  if (p === "/school/logout") { if (sess) await env.DB.delete("shop:s:" + sid); return out({ ok: true }); }
  const owned = await shopOwned(env, sess && sess.tg);
  if (p === "/school/me") {
    const paid = {};
    for (const c of SHOP_CFG.courses) if (c.paid) paid[c.id] = { title: c.title, price_text: c.price_text, buy_url: "https://t.me/" + SHOP_BOT + "?start=buy_" + c.id, on_sale: !!c.buy_link };
    return out({ logged_in: !!sess, name: sess ? sess.name || (sess.un ? "@" + sess.un : "") : "", owned, paid });
  }
  if (p === "/school/content") {
    const cid = url.searchParams.get("c") || "";
    if (!SHOP_CONTENT[cid]) return out({ error: "no such course" }, 404);
    if (!owned.includes(cid)) return out({ error: "not_owned" }, 403);
    return out({ lessons: SHOP_CONTENT[cid] });
  }
  return out({ error: "not found" }, 404);
}
