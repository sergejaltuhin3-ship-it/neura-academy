// План Сергея (txt) -> данные уровня для сайта (level1.json). Тексты плана не меняются.
const fs=require('fs');const t=fs.readFileSync(process.argv[2],'utf8').split(/\r?\n/);
const L={title:'',goal:'',format:'',tests:'',modules:[]};let m=null;
for(const s of t){let r;
 if(r=s.match(/^УРОВЕНЬ\s+(\d+)\.\s*(.+)/))L.title='Уровень '+r[1]+'. '+r[2],L.n=+r[1];
 else if(r=s.match(/^Цель уровня:\s*(.+)/))L.goal=r[1];
 else if(r=s.match(/^ФОРМАТ:\s*(.+)/))L.format=r[1];
 else if(r=s.match(/^ТЕСТЫ:\s*(.+)/))L.tests=r[1];
 else if(r=s.match(/^МОДУЛЬ\s+([\d.]+)\.\s*(.+)/))L.modules.push(m={id:r[1],title:r[2],lessons:[]});
 else if(r=s.match(/^(\d+)\.\s*(.+)$/)){const p=r[2].split('|').map(x=>x.trim());const g=k=>(p.find(x=>x.startsWith(k))||'').replace(k,'').trim();
  m.lessons.push({n:+r[1],id:'l'+r[1],title:p[0],model:g('модель:'),tasks:g('з:').split(' / ').map(x=>x.trim()),artifact:g('артефакт:'),source:g('источник:')});}}
fs.writeFileSync(process.argv[3],JSON.stringify(L,null,1));
console.log(L.title,'| модулей',L.modules.length,'| уроков',L.modules.reduce((s,m)=>s+m.lessons.length,0),'| задач у всех по 3:',L.modules.every(m=>m.lessons.every(l=>l.tasks.length===3)));
