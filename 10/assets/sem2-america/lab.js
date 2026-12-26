(()=>{
'use strict';
const D=JSON.parse(document.getElementById('lesson-data').textContent),$=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const fmt=(n,d=1)=>Number.isFinite(n)?Number(n).toLocaleString('uk-UA',{minimumFractionDigits:d,maximumFractionDigits:d}):'н.д.';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const v=id=>Number($('#'+id).value),sv=id=>$('#'+id).value,wb=D.wb,N=D.names,ind=D.ind,dat=(code,key)=>wb[key]?.[code]??null,available=(code,key)=>Number.isFinite(dat(code,key)),country=c=>N[c]||c;
let markData={},trials=[],quizScore=null,quizAnswers=null;
for(const widget of $$('.mapwidget')){
 const key=widget.dataset.map,pts=D.points[key],mark={},sel=widget.querySelector('.mapchoice'),mx=widget.querySelector('.mx'),my=widget.querySelector('.my'),overlay=widget.querySelector('.mapmarks'),img=widget.querySelector('.mapimage'),status=widget.querySelector('.mapresult'),items=widget.querySelector('.markerlist'),count=widget.querySelector('.mapcount');
 markData[key]=mark;
 const redraw=()=>{overlay.innerHTML=Object.entries(mark).map(([k,p])=>'<g><circle cx="'+p[0]+'" cy="'+p[1]+'" r="6.5" fill="#d1405c" stroke="#fff" stroke-width="1.8"/><text x="'+(p[0]+6)+'" y="'+(p[1]-6)+'" font-size="12" fill="#21313d" stroke="#fff" stroke-width="2.5" paint-order="stroke">'+esc(k)+'</text></g>').join('');items.innerHTML=Object.keys(mark).map(x=>'<span>'+esc(x)+'</span>').join('')||'Поки немає позначок';count.textContent=Object.keys(mark).length+'/'+Object.keys(pts).length};
 const set=(x,y)=>{if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>900||y<0||y>500){status.textContent='Координати мають бути в межах 0–900×0–500.';return}
 let name=sel.value;mark[name]=[x,y];mx.value=Math.round(x);my.value=Math.round(y);redraw();status.textContent='Нанесено: '+name;let next=Object.keys(pts).find(x=>!(x in mark));if(next)sel.value=next;};
 img.addEventListener('pointerdown',e=>{let r=img.getBoundingClientRect();if(r.width&&r.height)set(900*(e.clientX-r.left)/r.width,500*(e.clientY-r.top)/r.height)});
 widget.querySelector('.mapadd').addEventListener('click',()=>set(Number(mx.value),Number(my.value)));
 widget.querySelector('.mapclear').addEventListener('click',()=>{Object.keys(mark).forEach(k=>delete mark[k]);redraw();status.textContent='Позначки очищено.'});
 widget.querySelector('.mapcheck').addEventListener('click',()=>{let marks=Object.entries(mark),ok=marks.filter(([k,p])=>Math.hypot(p[0]-pts[k][0],p[1]-pts[k][1])<= (key==='eu'?19:30)).length;status.textContent='Близько до навчальних орієнтирів: '+ok+' із '+marks.length+'. Це оглядова перевірка; коригуйте за еталонною картою. Для малих держав точне попадання не обов’язкове.';});redraw();
}

const safe=(v)=>Number.isFinite(v)?v:0,group=(v)=>!Number.isFinite(v)?'н.д.':v<=1145?'низький':v<=4515?'нижчий середній':v<=14005?'вищий середній':'високий';
const val=(c,k)=>dat(c,k),fn=(v,d=1)=>Number.isFinite(v)?fmt(v,d):'н.д.';
function bars(rows){
 const maxFor=u=>Math.max(1,...rows.filter(x=>x[2]===u).map(x=>Math.abs(safe(x[1]))));
 $('#modelGraph').innerHTML=rows.map(([name,value,unit])=>'<div class="metricRow"><span>'+esc(name)+'</span><i style="width:'+Math.min(100,100*Math.abs(safe(value))/maxFor(unit))+'%"></i><em>'+esc(fn(value,2)+' '+unit)+'</em></div>').join('');
}
function calc(){
 const c=sv('country'),other=sv('other'),x=v('p1'),y=v('p2'),k=sv('metric');
 $('#p1val').textContent=x;$('#p2val').textContent=y;
 let title='',rows=[],out='';
 const g=(c,k)=>val(c,k);
 if(D.model==='integration'){
  const a=g(c,'GDP')*g(c,'trade')/100/1e9,b=g(other,'GDP')*g(other,'trade')/100/1e9;
  title='Торгові обороти: експорт + імпорт';rows=[[country(c)+' база',a,'млрд $'],[country(c)+' сценарій',a*(1+x/100),'млрд $'],[country(other)+' база',b,'млрд $'],[country(other)+' сценарій',b*(1+y/100),'млрд $']];out='Умовна зміна обороту '+country(c)+' '+x+'%, '+country(other)+' '+y+'%. База WDI-2023, GDP×trade/100; це не двостороння торгівля.';
 }else if(D.model==='harvest'){
  const a=g(c,'yield')/1000,b=g(other,'yield')/1000;
  title='Збір зернових на умовній площі '+x+' га';rows=[[country(c)+' базово',a*x,'т'],[country(c)+' при стресі',a*x*(1-y/100),'т'],[country(other)+' базово',b*x,'т'],[country(other)+' при стресі',b*x*(1-y/100),'т']];out='Площа '+x+' га, умовне зниження урожайності '+y+'%. Врожайність WDI/FAO-2023; площа і стрес сценарні.';
 }else if(D.model==='income'){
  const a=g(c,'gni'),b=g(other,'gni');const ap=Number.isFinite(a)?a*(1+x/100):null,bp=Number.isFinite(b)?b*(1+y/100):null;
  title='Відтворені доходні групи (FY2025)';rows=[[country(c)+' '+group(a),a,'$'],[country(c)+' '+group(ap),ap,'$'],[country(other)+' '+group(b),b,'$'],[country(other)+' '+group(bp),bp,'$']];out='Умовна зміна ВНД на особу '+x+'% / '+y+'%. '+country(c)+': '+group(a)+' → '+group(ap)+'; '+country(other)+': '+group(b)+' → '+group(bp)+'. Навчальне відтворення за порогами FY2025, не нова офіційна класифікація.';
 }else if(D.model==='vehicles'){
  const a=g(c,'vehicles'),b=g(other,'vehicles'),a23=g(c,'vehicles23'),b23=g(other,'vehicles23');
  if(k==='rate'){rows=[[country(c),100*(a/a23-1),'%'],[country(other),100*(b/b23-1),'%']];title='Фактична зміна 2024 до 2023';}
  else if(k==='percap'){rows=[[country(c),a/g(c,'pop')*1000,'/1000'],[country(other),b/g(other,'pop')*1000,'/1000']];title='Випуск 2024 на 1000 жителів (населення 2023)';}
  else{rows=[[country(c)+' 2023',a23/1e6,'млн'],[country(c)+' 2024',a/1e6,'млн'],[country(other)+' 2023',b23/1e6,'млн'],[country(other)+' 2024',b/1e6,'млн']];title='Фактичний випуск транспортних засобів';}
  rows.push([country(c)+' сценарій',a*(1+x/100)/1e6,'млн'],[country(other)+' сценарій',b*(1+y/100)/1e6,'млн']);
  out='OICA, випуск моторного транспорту 2023–24; зміни обсягу '+x+'% / '+y+'% умовні, не прогноз. Сценарні випуски в млн од. наведені окремою метрикою.';
 }else if(D.model==='urban'){
  const a=g(c,'urb'),b=g(other,'urb'),p=g(c,'pop'),q=g(other,'pop');const aa=Math.max(0,Math.min(100,a+x)),bb=Math.max(0,Math.min(100,b+y));
  title='Чисельність міських жителів за незмінного населення';rows=[[country(c)+' база',p*a/100/1e6,'млн'],[country(c)+' сценарій',p*aa/100/1e6,'млн'],[country(other)+' база',q*b/100/1e6,'млн'],[country(other)+' сценарій',q*bb/100/1e6,'млн']];out='Міська частка: '+fn(a,1)+'% → '+fn(aa,1)+'%; '+fn(b,1)+'% → '+fn(bb,1)+'%. Зміни у відсоткових пунктах; національні дефініції міського населення різняться.';
 }else if(D.model==='sectors'){
  const a=g(c,k),b=g(other,k),p=g(c,'GDP'),q=g(other,'GDP');const aa=Math.min(100,Math.max(0,a+x)),bb=Math.min(100,Math.max(0,b+y));
  title=D.ind[k].label+' – умовна додана вартість';rows=[[country(c)+' база',p*a/100/1e9,'млрд $'],[country(c)+' сценарій',p*aa/100/1e9,'млрд $'],[country(other)+' база',q*b/100/1e9,'млрд $'],[country(other)+' сценарій',q*bb/100/1e9,'млрд $']];out='Частки '+fn(a,1)+' → '+fn(aa,1)+'%; '+fn(b,1)+' → '+fn(bb,1)+'%. ВВП фіксований; інші сектори мають балансувати зміну. Це сценарій, а не прогноз.';
 }else if(D.model==='canada'){
  const a=g(c,'forest'),b=g(other,'forest'),p=g(c,'area'),q=g(other,'area');const aa=Math.max(0,Math.min(100,a+x)),bb=Math.max(0,Math.min(100,b+y));
  title='Площа лісів (сценарій)';rows=[[country(c)+' база',p*a/100/1000,'тис. км²'],[country(c)+' сценарій',p*aa/100/1000,'тис. км²'],[country(other)+' база',q*b/100/1000,'тис. км²'],[country(other)+' сценарій',q*bb/100/1000,'тис. км²']];out='Лісистість '+fn(a,1)+' → '+fn(aa,1)+'%; '+fn(b,1)+' → '+fn(bb,1)+'%. Площа суші незмінна, сценарій не визначає площі конкретної екосистеми.';
 }else{
  const a=g(c,'forest'),ar=g(c,'area'),ag=g(c,'yield')/1000,aa=Math.max(0,Math.min(100,a+x));const comparison=g(other,'yield')/1000;
  title='Лісистість і зернова врожайність (окремі індикатори)';rows=[[country(c)+' лісистість',a,'%'],[country(c)+' сценарій',aa,'%'],[country(c)+' урожайність',ag,'т/га'],[country(c)+' сценарій',ag*(1+y/100),'т/га'],[country(other)+' урожайність',comparison,'т/га']];out='Умовна зміна площі лісів: '+fn(ar*(aa-a)/100,0)+' км²; зміна зернової врожайності '+fn(ag*y/100,2)+' т/га. Незалежні сценарії, модель не встановлює причинність, не прогнозує вирубку.';
 }
 bars(rows);$('#modelTitle').textContent=title;$('#modelResult').innerHTML='<b>'+esc(title)+'</b><br>'+esc(out);return title+' | '+rows.map(r=>r[0]+': '+fn(r[1],2)+' '+r[2]).join('; ')+' | '+out;
}
$('#modelForm').addEventListener('input',calc);$('#modelForm').addEventListener('change',calc);calc();
let types={};
if(D.model==='income'){
 const palette={'низький':'#d8eaf0','нижчий середній':'#afd6dc','вищий середній':'#70adbf','високий':'#277ba8','н.д.':'#d8dce1'};
 for(const e of $$('[data-type]'))e.addEventListener('change',()=>{
  let c=e.dataset.type;types[c]=e.value;const poly=$('#typeMap [data-code="'+c+'"]');if(poly)poly.setAttribute('fill',palette[e.value]||'#f6f2e9');
 });
 $('#typeCheck').addEventListener('click',()=>{const a=Object.entries(types).filter(([c,v])=>v);$('#typeResult').textContent='Правильно визначено: '+a.filter(([c,v])=>group(dat(c,'gni'))===v).length+' із '+a.length+' внесених. Перевір легенду, країни та джерело.';});
 $('#typeReset').addEventListener('click',()=>{$$('[data-type]').forEach(e=>e.value='');$('#typeMap').querySelectorAll('[data-code]').forEach(p=>p.setAttribute('fill','#f6f2e9'));types={};$('#typeResult').textContent='Очищено.';});
}
$('#trial').addEventListener('click',()=>{if(trials.length>=8){$('#trialStatus').textContent='До 8 спроб у протоколі. Збережіть або скиньте.';return}
 trials.push(calc());$('#trialList').innerHTML=trials.map(t=>'<li>'+esc(t)+'</li>').join('');$('#trialStatus').textContent='Додано дослід №'+trials.length;});
$('#modelReset').addEventListener('click',()=>{$('#modelForm').reset();trials=[];$('#trialList').innerHTML='';$('#trialStatus').textContent='Скинуто.';calc()});
function progress(){let a=$$('.done');$('#prog').max=a.length;$('#prog').value=a.filter(x=>x.checked).length;$('#progText').textContent=$('#prog').value+'/'+a.length}$$('.done').forEach(x=>x.addEventListener('change',progress));progress();
function valid(){if($('#studentName').value.trim().length<3||!$('#studentClass').value){$('#exportStatus').textContent='Заповніть ПІБ і клас.';$('#studentName').focus();return false}return true}
if(D.quiz){
 $('#quizSubmit').addEventListener('click',()=>{if(!valid())return;let as=$$('.q').map(q=>q.querySelector('input:checked'));if(as.some(a=>!a)){$('#quizResult').textContent='Оберіть відповіді на всі 10 завдань.';return}quizAnswers=as.map(a=>Number(a.value));quizScore=quizAnswers.filter((a,i)=>a===Number(D.quiz[i])).length;$('#quizResult').textContent='Результат '+quizScore+'/10 ('+(quizScore*10)+'%). '+new Date().toLocaleString('uk-UA')+'. Збережіть протокол або знімок екрана.';});
}
function download(t,filename){const b=new Blob([t],{type:'text/plain;charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('#export').addEventListener('click',()=>{if(!valid())return;
 const txt=['Географія 10 клас • Урок '+D.n+' • '+D.title,'ПІБ: '+$('#studentName').value.trim(),'Клас: '+$('#studentClass').value,'Дата/час: '+new Date().toLocaleString('uk-UA'),'','Контурні карти:'];
 Object.entries(markData).forEach(([k,m])=>{txt.push(k+':');Object.entries(m).forEach(([label,p])=>txt.push(label+' — X/Y '+p.map(i=>Math.round(i)).join('/')))});
 if(D.model==='income')txt.push('','Картосхема доходних груп:',...Object.entries(types).map(([c,g])=>country(c)+': '+g));
 txt.push('','Протокол моделі:',...trials,'','Відповіді:',...$$('[data-export]').map(e=>e.dataset.export+': '+e.value));
 if(D.quiz)txt.push('','Самоперевірка: '+(quizScore===null?'не виконана':quizScore+'/10'),quizAnswers?'Варіанти: '+quizAnswers.map(x=>x+1).join(', '):'');
 download(txt.join('\n'),'geography-10-'+D.n+'-report.txt');$('#exportStatus').textContent='Протокол сформовано. Прикріпіть його та за потреби знімок карт і графіків у Classroom.';});
})();
