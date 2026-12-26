(() => {
'use strict';
const $=id=>document.getElementById(id), q=(s)=>[...document.querySelectorAll(s)];
const n=id=>Number($(id).value), yes=id=>$(id).checked, f=(v,d=0)=>Number(v).toLocaleString('uk-UA',{minimumFractionDigits:d,maximumFractionDigits:d});
const model=document.body.dataset.model, lesson=document.body.dataset.lesson, controls=$('model-controls'), output=$('model-output');
let summary='';
const specs={
 access:[['r','budget','Бюджет, грн',0,30000,1000,15000],['c','entrance','Адаптація входу, 9 000 грн',true],['c','text','Текстовий канал співбесіди, 1 000 грн',true],['c','digital','Адаптація форми для клавіатури/читача екрана, 5 000 грн',false],['c','schedule','Адаптація графіка та консультація, 2 000 грн',false]],
 rights:[['s','age','Вік вигаданого кандидата',['13','14','15','16','17','18'],'14'],['c','consent','Є згода одного з батьків (або особи, що їх замінює)',true],['c','student','Навчальний статус і легка робота поза уроками, без шкоди здоров’ю',true],['c','night','Пропонують нічну, надурочну або роботу у вихідний день',false],['c','danger','Важка, шкідлива, небезпечна або підземна робота',false],['c','official','Роботодавець підтверджує офіційне оформлення, прозору оплату',true]],
 match:[['r','seek','Шукачі роботи, осіб',0,200,5,80],['r','jobs','Вакансії, місць',0,200,5,60],['r','fit','Шукачі з відповідними навичками, %',0,100,5,50]],
 cycle:[['r','y1','Рік 1: реальна зміна, %',-25,25,1,8],['r','y2','Рік 2: реальна зміна, %',-25,25,1,2],['r','y3','Рік 3: реальна зміна, %',-25,25,1,-12],['r','y4','Рік 4: реальна зміна, %',-25,25,1,6],['r','infl','Річна зміна цін, %',-5,25,1,10]],
 business:[['r','orders','Замовлення за зміну, шт.',20,150,5,80],['r','price','Ціна одиниці, грн',20,75,1,45],['r','cost','Змінні витрати на одиницю, грн',10,65,1,25],['r','pay','Фонд оплати зміни, грн (модель)',500,1500,100,800]],
 historical:[['s','base','Базовий рік (індекс 100)',['2020','2021'],'2021'],['s','target','Рік порівняння',['2022','2023','2024'],'2023']],
 portfolio:[['s','self','Знання себе',['Є доказ','Потрібна практика','Хочу дослідити'],'Потрібна практика'],['s','work','Розуміння світу праці',['Є доказ','Потрібна практика','Хочу дослідити'],'Є доказ'],['s','career','Кар’єрні можливості',['Є доказ','Потрібна практика','Хочу дослідити'],'Хочу дослідити'],['s','priority','Першочергова дія',['Переглянути карту інтересів','Підписати доказ навички','Порівняти 2 професії','Знайти офіційне джерело'],'Підписати доказ навички']],
 tour:[['r','time','Час для віртуального маршруту, хв',8,22,1,18],['c','farm','Агропідприємство: 5 хв',true],['c','bakery','Пекарня: 5 хв',true],['c','library','Бібліотека: 4 хв',false],['c','market','Ринок: 4 хв',false]],
 plan:[['r','available','Вільний добровільний час за тиждень, хв',15,120,5,60],['r','explore','Дослідження професій, хв/тиждень',0,80,5,20],['r','practice','Тренування навички, хв/тиждень',0,80,5,20],['r','evidence','Рефлексія та портфоліо, хв/тиждень',0,80,5,10]]
};
const labels={access:'Адаптації',rights:'Перевірка умов',match:'Зіставлення',cycle:'Економічні індекси',business:'Умовний бюджет зміни',historical:'Історичний індекс',portfolio:'Матриця доказів',tour:'Віртуальні станції',plan:'Розподіл часу'};
const create=(tag,attrs={},txt)=>{const el=document.createElement(tag); for(const [k,v] of Object.entries(attrs)){if(k==='class') el.className=v;else el.setAttribute(k,v);}if(txt!==undefined)el.textContent=txt;return el;};
function controlsInit(){
 (specs[model]||[]).forEach(([type,id,label,...rest])=>{
  const card=create('div',{class:type==='c'?'control check':'control'}), inp=create(type==='s'?'select':'input',{id, ...(type==='r'?{type:'range',min:rest[0],max:rest[1],step:rest[2]}:type==='c'?{type:'checkbox'}:{})});
  let lab=create('label',{for:id},label);
  if(type==='s'){rest[0].forEach(v=>inp.append(create('option',{value:v},v)));inp.value=rest[1];}
  if(type==='r'){inp.value=rest[3];card.append(lab,inp,create('output',{for:id,id:'value-'+id},String(inp.value)));}
  else if(type==='c'){inp.checked=rest[0];card.append(inp,lab);}
  else card.append(lab,inp);
  controls.append(card);
  inp.addEventListener('input',render); inp.addEventListener('change',render);
 });
}
function show(big,parts,series){
 output.replaceChildren(create('p',{class:'big'},big));
 parts.forEach(t=>output.append(create('p',{},t)));summary=big+'\n'+parts.join('\n');
 if(series&&series.length){const bars=create('div',{class:'bars','aria-label':'Порівняння величин'}),max=Math.max(1,...series.map(x=>Math.abs(x[1])));series.forEach(([label,val,unit])=>{let row=create('div',{class:'bar'}),bg=create('div',{class:'bar-bg'}),a=create('span');a.style.width=(Math.abs(val)/max*100)+'%';if(val<0)a.style.background='#b43d39';bg.append(a);row.append(create('span',{},label),bg,create('strong',{},f(val,1)+(unit||'')));bars.append(row)});output.append(bars);}
}
function render(){
 specs[model].filter(x=>x[0]==='r').forEach(x=>{$('value-'+x[1]).textContent=f(n(x[1]));});
 switch(model){
 case 'access':{
  const picks=[['entrance',9000,'Фізичний бар’єр'],['text',1000,'Комунікаційний'],['digital',5000,'Цифровий'],['schedule',2000,'Організаційний']];let cost=picks.filter(x=>yes(x[0])).reduce((a,x)=>a+x[1],0),left=n('budget')-cost;const chosen=picks.filter(x=>yes(x[0])).map(x=>x[2]);show(left>=0?'Залишок бюджету: '+f(left)+' грн':'Нестача бюджету: '+f(-left)+' грн',['Вартість вибраних заходів: '+f(cost)+' грн.','Заплановані рішення: '+(chosen.join(', ')||'Поки немає')+'.','Не охоплені: '+(picks.filter(x=>!yes(x[0])).map(x=>x[2]).join(', ')||'За умовами моделі всі чотири види охоплені')+'. Фактичну доступність треба перевірити з користувачами.'],[['Бюджет',n('budget'),' грн'],['Вартість',cost,' грн']]);break;
 }
 case 'rights':{
  let age=n('age'), risks=[];
  if(age<14)risks.push('Нижче віку, передбаченого загальними винятками ст. 188.');
  if((age===14||age===15)&&!yes('consent'))risks.push('Потрібна згода одного з батьків або особи, що їх замінює.');
  if(age===14&&!yes('student'))risks.push('У 14 років виняток стосується легкої роботи учня поза навчанням.');
  if(age<18&&yes('night'))risks.push('До 18 років такі види робіт заборонені ст. 192.');
  if(age<18&&yes('danger'))risks.push('До 18 років небезпечна або важка робота заборонена ст. 190.');
  if(yes('danger')&&age>=18)risks.push('Потрібна перевірка вимог охорони праці та спеціальних умов.');
  if(!yes('official'))risks.push('Непрозорі умови/оформлення — не погоджуватися без перевірки.');
  show(risks.length?'Є ризики, що потребують перевірки':'Модель не виявила зазначених очевидних ризиків',[...(risks.length?risks:['Це не підтвердження законності. Перевір інші вимоги: тривалість праці, медичний огляд (для неповнолітніх), конкретний договір і спеціальні норми.']),'Порадься з дорослим та офіційною установою до будь-якої реальної дії.']);break;
 }
 case 'match':{
  let fit=Math.round(n('seek')*n('fit')/100),placed=Math.min(fit,n('jobs'));show('Можливі збіги: '+f(placed)+' осіб',['Із відповідними навичками: '+f(fit)+' осіб.','Шукачів без збігу: '+f(n('seek')-placed)+'. Вакансій без збігу: '+f(n('jobs')-placed)+'.','Ліміт: '+(fit<n('jobs')?'відповідність навичок':fit>n('jobs')?'кількість вакансій':'обидва параметри')+'.'],[['Шукачі',n('seek')],['Вакансії',n('jobs')],['Збіги',placed]]);break;
 }
 case 'cycle':{
  let level=100,price=100,series=[['База',100]],nominals=[],detail=[];
  for(let i=1;i<=4;i++){level*=1+n('y'+i)/100;price*=1+n('infl')/100;let nominal=level*price/100;series.push(['Рік '+i,level]);nominals.push(nominal);detail.push('Рік '+i+': реальний '+f(level,1)+', номінальний '+f(nominal,1)+'.');}
  show('Реальний індекс: '+f(level,1)+' (база 100)',[...detail,'Кінцевий індекс цін '+f(price,1)+'. Номінальний індекс '+f(nominals[3],1)+'. Зміни цін не змінюють реального обсягу.'],series);break;
 }
 case 'business':{
  let rev=n('orders')*n('price'),cost=n('orders')*n('cost'),left=rev-cost-500-n('pay');show('Умовний залишок: '+f(left)+' грн',['Виручка '+f(rev)+' грн; змінні витрати '+f(cost)+' грн; постійні 500 грн; фонд оплати '+f(n('pay'))+' грн.','Це спрощений залишок, а не чистий прибуток. Обговори альтернативи та трудові права.'],[['Виручка',rev,' грн'],['Всі витрати',cost+500+n('pay'),' грн'],['Залишок',left,' грн']]);break;
 }
 case 'historical':{
  const rates={2021:1.034,2022:.712,2023:1.055,2024:1.032},base=n('base'),tar=n('target');let x=100,seq=[[String(base),100]];
  for(let y=base+1;y<=tar;y++){x*=rates[y];seq.push([String(y),x]);}
  show('Індекс реального ВВП: '+f(x,2)+' (база '+base+' = 100)',['Рік порівняння '+tar+'. Відхилення від бази '+f(x-100,2)+'%.','Обсяг у поточних цінах чи прогноз на майбутнє цей розрахунок не показує.'],seq);break;
 }
 case 'portfolio':{
  let states=[['Знання себе',$('self').value],['Світ праці',$('work').value],['Кар’єрні можливості',$('career').value]];
  show('Моя наступна дія: '+$('priority').value,[...states.map(x=>x[0]+': '+x[1]+'.'),'Підбери конкретний доказ до кожного стану «Є доказ» і посильну дію до решти. Це не оцінювання особистості.']);break;
 }
 case 'tour':{
  const stations=[['farm','Агропідприємство',5],['bakery','Пекарня',5],['library','Бібліотека',4],['market','Ринок',4]],selected=stations.filter(x=>yes(x[0])),used=selected.reduce((s,x)=>s+x[2],2),left=n('time')-used;
  show(left>=0?'Залишок часу '+f(left)+' хв':'Маршрут перевищує час на '+f(-left)+' хв',['Станції: '+(selected.map(x=>x[1]).join(', ')||'не обрано')+'.','Час зі спостереженнями й 2 хв рефлексії: '+used+' хв. '+(selected.length<2?'Обери не менше двох станцій.':'Підготуй нотатки для кожної станції.')], [['Доступно',n('time'),' хв'],['Заплановано',used,' хв']]);break;
 }
 case 'plan':{
  const used=n('explore')+n('practice')+n('evidence'),left=n('available')-used;show(left>=0?'Запас часу: '+left+' хв/тиждень':'Заплановано на '+(-left)+' хв більше, ніж доступно',['За чотири тижні — '+(used*4)+' хв добровільної роботи; доступно '+(n('available')*4)+' хв.','Зміни одну дію або зменш завдання, якщо час перевищено. Не забирай час у відпочинку й обов’язкового навчання.'],[['Доступно',n('available'),' хв'],['Дослідження',n('explore'),' хв'],['Практика',n('practice'),' хв'],['Портфоліо',n('evidence'),' хв']]);break;
 }
 }
}
const key='career8-sem2-'+lesson;const fields=q('textarea[data-save],input[data-save]');let saved={};
try{saved=JSON.parse(localStorage.getItem(key)||'{}');}catch(e){saved={}}
fields.forEach(el=>{if(Object.prototype.hasOwnProperty.call(saved,el.id)){if(el.type==='checkbox')el.checked=Boolean(saved[el.id]);else el.value=String(saved[el.id]);}});
function progress(){
 const notes=q('textarea[data-task]'),count=notes.filter(e=>e.value.trim()).length;$('progress').value=count;$('progress-text').textContent=count+' із '+notes.length+' записів';
 let checks=q('input[data-criterion]');$('ready').textContent=checks.every(e=>e.checked)&&count===notes.length?'Матеріали зібрано. Передай продукт учителю для формувального оцінювання.':'Доопрацюй записи, яких бракує; перевір критерії.';
 const obj={};fields.forEach(e=>obj[e.id]=e.type==='checkbox'?e.checked:e.value);
 try{localStorage.setItem(key,JSON.stringify(obj));}catch(e){}
}
fields.forEach(e=>{e.addEventListener('input',progress);e.addEventListener('change',progress);});
controlsInit();render();progress();
$('record1').addEventListener('click',()=>{$('trial1').value=labels[model]+':\n'+summary;progress();});
$('record2').addEventListener('click',()=>{$('trial2').value=labels[model]+':\n'+summary;progress();});
$('reset-model').addEventListener('click',()=>{controls.replaceChildren();controlsInit();render();});
$('export').addEventListener('click',()=>{let lines=[document.querySelector('h1').textContent,'ПРОФЕСІЇ · 8 клас · Урок '+lesson,'Навчальний продукт для вчителя (без приватних даних)',''];q('textarea[data-save]').forEach(e=>{let lab=document.querySelector('label[for="'+e.id+'"]');lines.push((lab?.textContent||e.id)+':',e.value||'—','')});lines.push('Самоперевірка:');q('input[data-criterion]').forEach(e=>lines.push((e.checked?'[+] ':'[ ] ')+e.parentElement.textContent.trim()));let a=document.createElement('a'), url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));a.href=url;a.download='profesii-8-urok-'+lesson+'-portfolio.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),300);});
$('clear').addEventListener('click',()=>{if(!window.confirm('Очистити лише локальні записи цього уроку?'))return;fields.forEach(e=>{if(e.type==='checkbox')e.checked=false;else e.value=''});progress();});
})();
