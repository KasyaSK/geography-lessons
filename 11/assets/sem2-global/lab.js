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
 widget.querySelector('.mapcheck').addEventListener('click',()=>{if(D.n===40){status.textContent='Позначок збережено: '+Object.keys(mark).length+'. Перевіряє вчитель.';return;}let marks=Object.entries(mark),ok=marks.filter(([k,p])=>Math.hypot(p[0]-pts[k][0],p[1]-pts[k][1])<= (key==='eu'?19:30)).length;status.textContent='Близько до навчальних орієнтирів: '+ok+' із '+marks.length+'. Це оглядова перевірка; коригуйте за еталонною картою. Для малих держав точне попадання не обов’язкове.';});redraw();
}

const f=(v,d=1)=>Number.isFinite(v)?fmt(v,d):'н.д.',num=(c,k)=>dat(c,k),safe=(n)=>Number.isFinite(n)?n:0,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function chart(rows){
 const max=u=>Math.max(1,...rows.filter(x=>x[2]===u).map(x=>Math.abs(safe(x[1]))));
 $('#modelGraph').innerHTML=rows.map(([name,value,unit])=>'<div class="metricRow"><span>'+esc(name)+'</span><i style="width:'+Math.min(100,Math.abs(safe(value))*100/max(unit))+'%;background:'+(value<0?'#c46c59':'#518baf')+'"></i><em>'+esc(f(value,2)+' '+unit)+'</em></div>').join('');
}
function calc(){
 const c=sv('country'),other=sv('other'),x=v('p1'),y=v('p2'),k=sv('metric');
 $('#p1val').textContent=x;$('#p2val').textContent=y;
 let title='',rows=[],out='';
 if(D.model==='trade'){
  const base=co=>[num(co,'GDP')*num(co,'export')/100/1e9,num(co,'GDP')*num(co,'import')/100/1e9];
  for(const co of [c,other]){let [a,b]=base(co),ex=a*(1+x/100),im=b*(1+y/100);rows.push([country(co)+' X баз.',a,'млрд $'],[country(co)+' M баз.',b,'млрд $'],[country(co)+' сальдо баз.',a-b,'млрд $'],[country(co)+' сальдо сцен.',ex-im,'млрд $']);}
  title='Сальдо: експорт мінус імпорт';out='Експорт '+x+'%, імпорт '+y+'%; GDP WDI-2023 фіксований для розрахунку бази. Це сценарій зміни валових потоків, не прогноз ВВП чи зовнішніх рахунків.';
 }else if(D.model==='market'){
  let s=num(c,k),t=num(other,k),price=(1+x/100),qty=(1+y/100),factor=price*qty;
  for(const [co,sh] of [[c,s],[other,t]]){rows.push([country(co)+' група, база',sh,'%'],[country(co)+' експорт, база',100,'індекс'],[country(co)+' експорт, сцен.',Number.isFinite(sh)?100-sh+sh*factor:null,'індекс']);}
  title='Шок однієї товарної групи';out='Група: '+D.ind[k].label+'; ціна '+x+'%, фізичний обсяг '+y+'%; індекс виручки групи '+f(factor*100,2)+'. Інші групи умовно незмінні; база: товарний експорт 100, WDI-2022.';
 }else if(D.model==='gvc'){
  for(const co of [c,other]){const q=num(co,'tiva');rows.push([country(co)+' зовн. попит',q,'од./100'],[country(co)+' внутр. попит',100-q,'од./100'],[country(co)+' сценарій A',100-q+q*(1+x/100),'індекс'],[country(co)+' сценарій B',100-q+q*(1+y/100),'індекс']);}
  title='Чутливість до зовнішнього кінцевого попиту';out='OECD TiVA 2023, дані 2020: початкова внутрішня додана вартість = 100; змінено зовнішньо зумовлену частину на '+x+'% і '+y+'%; внутрішній попит та коефіцієнти незмінні. Не прогноз і не імпортний вміст експорту.';
 }else if(D.model==='shipping'){
  const z=D.maritime,base=z.tons_million,work=z.ton_miles_billion,dist=1000*work/base;
  const volume=base*(1+x/100),distance=dist*(1+y/100),w=volume*distance/1000;
  title='Транспортна робота = маса × дистанція';rows=[['Базовий обсяг',base,'млн т'],['Сценарний обсяг',volume,'млн т'],['Базова середня дистанція',dist,'миль'],['Сценарна дистанція',distance,'миль'],['Базова робота',work,'млрд т·миль'],['Сценарна робота',w,'млрд т·миль']];out='Зміна тонно-миль: '+f((w/work-1)*100,2)+'%. UNCTAD 2023; маса '+x+'%, середня дистанція '+y+'%. Не оцінка вартості, маршруту чи стану інфраструктури.';
 }else if(D.model==='al'){
  let demand=x,secondary=demand*y/100,primary=demand-secondary;
  title='Матеріальний баланс навчальної партії';rows=[['Увесь метал',demand,'т'],['Вторинний метал',secondary,'т'],['Первинний метал',primary,'т'],['Глинозем',2*primary,'т'],['Сухий боксит',4*primary,'т']];
  out='USGS орієнтир 4:2:1. Попит '+demand+' т, вторинна частка '+y+'%. Умовно без втрат повторного перероблення; не виробничий рецепт і не фактичний маршрут.';
 }else if(D.model==='politics'){
  const vote=D.vote,yes=vote.yes+x,no=vote.no+y,ab=vote.abstain-x-y;const base=yes+no;
  if(yes<0||no<0||ab<0){title='Сценарій неможливий';out='Зміни перевищують наявні групи. Вибери інші параметри.';}
  else{title='Історичне голосування і математична чутливість';rows=[['За (історично)',vote.yes,'гол.'],['Проти',vote.no,'гол.'],['Утримались',vote.abstain,'гол.'],['Не голосували',vote.nonvoting,'гол.'],['Сценарій: за',yes,'гол.'],['Сценарій: проти',no,'гол.'],['Сценарій: утримались',ab,'гол.']];out='Історичні 141/193='+f(vote.yes/vote.members*100,2)+'% від усіх; 141/(141+5)='+f(vote.yes/(vote.yes+vote.no)*100,2)+'% від за/проти. У сценарії частки '+f(yes/vote.members*100,2)+'% і '+f(yes/base*100,2)+'%. Це математична перестановка без прив’язки до реальних держав чи політичної рекомендації.';}
 }else{
  const a=num(c,'GDP')*num(c,'export')/100/1e9,b=num(c,'GDP')*num(c,'import')/100/1e9,p=num(c,'pop'),u=num(c,'urb'),uu=clamp(u+y,0,100);
  title='Порівняння умовних сценаріїв';rows=[['Сальдо, сценарій',a*(1+x/100)-b,'млрд $'],['Городяни, сценарій',p*uu/100/1e6,'млн']];
  out='Зміна експорту '+x+'%, міської частки '+y+' п.п. Імпорт, населення й базовий ВВП фіксовані. Для альтернативного сценарію зміни параметри та зроби власні обчислення; автоматичної оцінки немає.';
 }
 chart(rows);$('#modelTitle').textContent=title;$('#modelResult').innerHTML='<b>'+esc(title)+'</b><br>'+esc(out);
 return title+' | '+rows.map(r=>r[0]+': '+f(r[1],2)+' '+r[2]).join('; ')+' | '+out;
}
$('#modelForm').addEventListener('input',calc);$('#modelForm').addEventListener('change',calc);calc();
let chainRecords=[];
if(D.model==='al'){
 const stages=['bauxite','alumina','aluminum','consumption'],labels=['Боксит','Глинозем','Первинний Al','Споживання'],palette=['#a55b35','#ddb343','#3175ae','#498657'],points=D.chainPoints;
 const render=()=>{
  const overlay=$('#chainOverlay');let s='<defs><marker id="arrowA" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#ad4b36"/></marker><marker id="arrowB" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#2b6db0"/></marker></defs>';
  chainRecords.forEach((r,i)=>{
   const pts=r.codes.map(c=>points[c]),col=i===0?'#ad4b36':'#2b6db0',arrow=i===0?'arrowA':'arrowB';
   for(let j=0;j<3;j++){let a=pts[j],b=pts[j+1];if(a&&b&&r.codes[j]!==r.codes[j+1])s+='<path d="M'+a[0]+','+(a[1]+i*5)+' L'+b[0]+','+(b[1]+i*5)+'" stroke="'+col+'" stroke-width="2.5" stroke-dasharray="'+(i===0?'none':'6 4')+'" fill="none" marker-end="url(#'+arrow+')"/>';}
   pts.forEach((p,j)=>{if(p)s+='<circle cx="'+(p[0]+i*4)+'" cy="'+(p[1]+i*5)+'" r="7" fill="'+palette[j]+'" stroke="white"/><text x="'+(p[0]+8+i*5)+'" y="'+(p[1]-8-i*10)+'" font-size="10" font-weight="bold" fill="#173848" stroke="white" stroke-width="2.5" paint-order="stroke">'+(i+1)+'.'+(j+1)+' '+esc(country(r.codes[j]))+'</text>';});
  });
  overlay.innerHTML=s;$('#chainList').innerHTML=chainRecords.map((r,i)=>'<li>Варіант '+(i+1)+': '+r.codes.map((c,j)=>labels[j]+' — '+esc(country(c))+' ('+f(num(c,stages[j])/1000,2)+' млн т)').join(' → ')+'</li>').join('');
 };
 $('#chainAdd').addEventListener('click',()=>{if(chainRecords.length>=2){$('#chainStatus').textContent='Уже є 2 варіанти, очистіть для заміни.';return;}
  const codes=stages.map(k=>sv('stage-'+k));
  if(codes.some((c,i)=>!points[c]||!Number.isFinite(num(c,stages[i]))||num(c,stages[i])<=0)){$('#chainStatus').textContent='Вибери країну з позитивним задокументованим показником відповідної стадії.';return;}
  chainRecords.push({codes});render();$('#chainStatus').textContent='Варіант додано. Стрілки навчальні, не фактичні маршрути.';
 });
 $('#chainReset').addEventListener('click',()=>{chainRecords=[];render();$('#chainStatus').textContent='Очищено.'});render();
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
 const txt=['Географія 11 клас • Урок '+D.n+' • '+D.title,'ПІБ: '+$('#studentName').value.trim(),'Клас: '+$('#studentClass').value,'Дата/час: '+new Date().toLocaleString('uk-UA'),'','Контурні карти:'];
 Object.entries(markData).forEach(([k,m])=>{txt.push(k+':');Object.entries(m).forEach(([label,p])=>txt.push(label+' — X/Y '+p.map(i=>Math.round(i)).join('/')))});
 if(D.model==='al')txt.push('','Схеми алюмінієвих ланцюгів:',...chainRecords.map((r,i)=>'Варіант '+(i+1)+': '+r.codes.map(country).join(' → ')));
 txt.push('','Протокол моделі:',...trials,'','Відповіді:',...$$('[data-export]').map(e=>e.dataset.export+': '+e.value));
 if(D.quiz)txt.push('','Самоперевірка: '+(quizScore===null?'не виконана':quizScore+'/10'),quizAnswers?'Варіанти: '+quizAnswers.map(x=>x+1).join(', '):'');
 download(txt.join('\n'),'geography-11-'+D.n+'-report.txt');$('#exportStatus').textContent='Протокол сформовано. Прикріпіть його та за потреби знімок карт і графіків у Classroom.';});
})();
