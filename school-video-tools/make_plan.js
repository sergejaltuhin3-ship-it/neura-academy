// Шаг 1: собрать список фраз для озвучки и план кадров из файла курсов.
// Запуск: node make_plan.js ..\otmetki-site-school\school\courses2.js
const fs = require('fs'), path = require('path');
global.window = {}; require(path.resolve(process.argv[2]));
const D = window.COURSE_DATA, items = [], plan = [];
const split = t => t.match(/[^.!?…]+[.!?…]+[»"]?|[^.!?…]+$/g).map(x => x.trim()).filter(Boolean);
for (const c of D) for (const l of c.lessons) {
  const lp = {course: c.id, ctitle: c.title, lesson: l.id, title: l.title, goal: l.goal, idx: c.lessons.indexOf(l), slides: []};
  l.slides.forEach((s, si) => lp.slides.push({h: s.h, p: s.p, sents: split(s.say).map((t, k) => { const f = l.id + '_' + si + '_' + k + '.wav'; items.push({file: f, text: t.replace(/GigaChat/g, 'ГигаЧат').replace(/YouTube/g, 'Ютуб')}); return {t, f}; })}));
  plan.push(lp);
}
fs.mkdirSync(path.join(__dirname, 'audio'), {recursive: true}); fs.mkdirSync(path.join(__dirname, 'frames'), {recursive: true}); fs.mkdirSync(path.join(__dirname, 'out'), {recursive: true});
fs.writeFileSync(path.join(__dirname, 'tts_items.json'), JSON.stringify(items));
fs.writeFileSync(path.join(__dirname, 'plan.json'), JSON.stringify(plan));
console.log(items.length, 'фраз');
