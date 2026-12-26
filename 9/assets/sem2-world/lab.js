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
const unit=k=>ind[k]?.unit||'';
function val(code,key,scale=true){let x=dat(code,key);if(!Number.isFinite(x))return 'н.д.';
 if(scale&&key==='GDP')return fmt(x/1e9,2)+' млрд дол.';
 if(scale&&key==='pop')return fmt(x/1e6,2)+' млн осіб';
 return fmt(x,key==='GDPpc'?0:1)+' '+unit(key);}
function metric(which,codeList){let a=codeList.map(c=>({code:c,x:dat(c,which)})),max=Math.max(1,...a.map(z=>z.x??0));let title=ind[which]?.label||which;
 return '<div class="metric"><b>'+esc(title)+'</b>'+a.map(z=>'<div class="metricRow"><span>'+esc(country(z.code))+'</span><div><i style="width:'+Math.max(0,(z.x??0)/max*100)+'%"></i></div><em>'+esc(val(z.code,which))+'</em></div>').join('')+'</div>'; }
function sectors(code){let xs=['ag','industry','service'].map(k=>dat(code,k));if(xs.some(x=>!Number.isFinite(x)))return '<div class="panel"><b>'+esc(country(code))+'</b><p>Для частини показників немає даних; не підміняємо нулем.</p></div>';
 let s=xs.reduce((a,b)=>a+b,0),res=100-s,scale=Math.max(s,100);return '<div class="panel"><h3>'+esc(country(code))+'</h3><div class="sectorbar" role="img" aria-label="Структура доданої вартості">'+xs.map((n,i)=>'<span class="'+['ag','industry','service'][i]+'" title="'+fmt(n)+'%" style="width:'+n/scale*100+'%">'+(n>8?fmt(n)+'%':'')+'</span>').join('')+(res>0?'<span class="other" style="width:'+res+'%"></span>':'')+'</div><p>Сільське/лісове/рибне: '+fmt(xs[0])+'%; промисловість із видобутком і будівництвом: '+fmt(xs[1])+'%; послуги: '+fmt(xs[2])+'%; статистична різниця: '+fmt(res)+' в.п.</p></div>'}
function calc(){
 $$('#model input[type=range]').forEach(e=>{let t=$('#'+e.id+'Val');if(t)t.textContent=e.value+(e.dataset.unit||'')});
 let m=D.model,out='',graph='',pct=0;
 if(m==='share'){
  const group=sv('mgroup'),arr=D.groups[group],cc=$('#mcountry'),old=cc.value;
  if([...cc.options].map(o=>o.value).join('|')!==arr.join('|')){
   cc.innerHTML=arr.map(x=>'<option value="'+x+'">'+esc(country(x))+'</option>').join('');if(arr.includes(old))cc.value=old;
  }
  let code=cc.value,total=arr.reduce((a,x)=>a+dat(x,'GDP'),0),share=dat(code,'GDP')/total*100;
  out=country(code)+': '+fmt(share,2)+'% від суми ВВП '+arr.length+' вибраних країн, 2023. Сума групи '+fmt(total/1e9,1)+' млрд дол. НЕ частка світового ВВП.';pct=share;graph=metric('GDP',arr);
 }else if(m==='commodity'){
  let code=sv('mcountry'),g=sv('mgroup'),x=D.af[g]?.[code];if(g==='foodraw')x=Number.isFinite(D.af.food[code])&&Number.isFinite(D.af.rawag[code])?D.af.food[code]+D.af.rawag[code]:null;
  let price=v('mprice'),change=Number.isFinite(x)?x*price/100:null;
  if(change===null){out='Немає даних для цієї групи; оберіть іншу країну/категорію.';pct=0}else{out=country(code)+': частка '+fmt(x,2)+'% товарного експорту (2022). За умовної зміни ціни '+price+'% нова виручка становитиме '+fmt(100+change,2)+'% базової (зміна '+fmt(change,2)+'%). Обсяг та інші ціни фіксовані.';pct=100+change}
  let vals=['fuel','ore','food','rawag','manufacture'].map(k=>({label:D.afLabels[k],x:D.af[k]?.[code]}));graph='<div class="metric"><b>Товарний експорт, 2022</b>'+vals.map(z=>'<div class="metricRow"><span>'+esc(z.label)+'</span><div><i style="width:'+Math.max(0,z.x??0)+'%"></i></div><em>'+fmt(z.x)+'%</em></div>').join('')+'</div>';
 }else if(m==='ukraine'){
  let ix=100,rr=[];for(let yr of ['2022','2023','2024']){let r=D.growth[yr];ix*=1+r/100;rr.push({yr,r,ix});}
  let scenario=v('mscenario'),hyp=ix*(1+scenario/100),needed=(100/ix-1)*100;
  out='2021 = 100; 2024 = '+fmt(ix,2)+'. Умовний наступний рік при '+scenario+'% = '+fmt(hyp,2)+'. Для повернення індексу до 100 після 2024 математично потрібно '+fmt(needed,2)+'% зростання. Це умовна задача, не прогноз.';pct=hyp;graph='<div class="metric"><b>Реальний індекс ВВП України</b>'+[{yr:'2021',ix:100,r:0},...rr,{yr:'сценарій',ix:hyp,r:scenario}].map(z=>'<div class="metricRow"><span>'+z.yr+'</span><div><i style="width:'+Math.min(z.ix/1.2,100)+'%"></i></div><em>'+fmt(z.ix,2)+'</em></div>').join('')+'</div><p>Реальні темпи World Bank: '+rr.map(z=>z.yr+': '+fmt(z.r,2)+'%').join(' · ')+'</p>';
 }else if(m==='asia'){
  let k=sv('mmetric'),codes=['CHN','JPN','IND','KOR'];graph=metric(k,codes)+codes.map(sectors).join('');
  let a=sv('mcountry'),b=sv('mcountry2'),x=dat(a,k),y=dat(b,k);
  out=country(a)+' — '+val(a,k)+'; '+country(b)+' — '+val(b,k)+'. Співвідношення A/B: '+(Number.isFinite(x)&&Number.isFinite(y)&&y!==0?fmt(x/y,2):'н.д.')+'. Порівняно за одним показником 2023.';pct=Number.isFinite(x)&&Number.isFinite(y)?Math.min(x/y*20,100):0;
 }else if(m==='oceania'){
  let a=sv('mcountry'),b=sv('mcountry2'),delta=v('mchange'),x=dat(a,'trade'),y=dat(b,'trade');graph=metric('GDPpc',[a,b])+metric('trade',[a,b])+sectors(a)+sectors(b);
  if(Number.isFinite(x)){let newx=x*(1+delta/100);out=country(a)+': trade/ВВП '+fmt(x,2)+'% → '+fmt(newx,2)+'% за умовної зміни торговельного потоку '+delta+'%, ВВП фіксований. '+country(b)+': '+fmt(y,2)+'%. Це сценарій. Значення >100% допустимо.';pct=newx/2}
  else {out='Торгівельний показник для країни А відсутній; не підміняйте нулем. Виберіть іншу країну.';pct=0}
 }else{
  let a=sv('mcountry'),b=sv('mcountry2'),k=sv('mmetric'),x=dat(a,k),y=dat(b,k);
  graph=metric('GDP',[a,b])+metric('GDPpc',[a,b])+sectors(a)+sectors(b)+metric(k,[a,b]);
  let isPercent=['ag','industry','service','trade','export','urb','internet'].includes(k);
  if(Number.isFinite(x)&&Number.isFinite(y)&&y!==0){let diff=x-y,rel=diff/y*100;out=country(a)+' — '+val(a,k)+'; '+country(b)+' — '+val(b,k)+'. '+(isPercent?'A−B = '+fmt(diff,2)+' в.п.':'A/B = '+fmt(x/y,2)+' раза')+'; відносна різниця від B: '+fmt(rel,2)+'%. 2023.';pct=Math.min(Math.abs(rel),100)}
  else{out='Для обраної пари відсутній зіставний показник; змініть країну/показник.';pct=0}
 }
 $('#modelResult').textContent=out;$('#modelGraphic').innerHTML=graph;$('#meterFill').style.width=Math.max(0,Math.min(100,pct))+'%';return out;
}
$$('#model select,#model input').forEach(e=>{e.addEventListener('input',calc);e.addEventListener('change',calc)});calc();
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
 const txt=['Географія 9 клас • Урок '+D.n+' • '+D.title,'ПІБ: '+$('#studentName').value.trim(),'Клас: '+$('#studentClass').value,'Дата/час: '+new Date().toLocaleString('uk-UA'),'','Контурні карти:'];
 Object.entries(markData).forEach(([k,m])=>{txt.push(k+':');Object.entries(m).forEach(([label,p])=>txt.push(label+' — X/Y '+p.map(i=>Math.round(i)).join('/')))});
 txt.push('','Протокол моделі:',...trials,'','Відповіді:',...$$('[data-export]').map(e=>e.dataset.export+': '+e.value));
 if(D.quiz)txt.push('','Самоперевірка: '+(quizScore===null?'не виконана':quizScore+'/10'),quizAnswers?'Варіанти: '+quizAnswers.map(x=>x+1).join(', '):'');
 download(txt.join('\n'),'geography-9-'+D.n+'-report.txt');$('#exportStatus').textContent='Протокол сформовано. Прикріпіть його та за потреби знімок карт і графіків у Classroom.';});
})();
