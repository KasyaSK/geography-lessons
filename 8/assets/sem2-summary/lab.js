(function(){
'use strict';
const D=JSON.parse(document.querySelector('#lesson-data').textContent),$=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),v=id=>Number($('#'+id).value),sv=id=>$('#'+id).value,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d=1)=>Number(n).toLocaleString('uk-UA',{minimumFractionDigits:d,maximumFractionDigits:d});
const points=D.points,mark={},map=$('#mapImage'),overlay=$('#mapMarks'),diag=!!D.diag;
let trials=[],submitted=false;
function redraw(){
 overlay.innerHTML=Object.entries(mark).map(([name,p],i)=>'<g><circle cx="'+p[0]+'" cy="'+p[1]+'" r="8" fill="#d13b57" stroke="white" stroke-width="2"/><text x="'+(p[0]+9)+'" y="'+(p[1]-7)+'" font-size="13" fill="#102a3a" stroke="white" stroke-width="3" paint-order="stroke">'+esc(name)+'</text></g>').join('');
 $('#markers').innerHTML=Object.entries(mark).map(([name,p])=>'<span>'+esc(name)+' · '+Math.round(p[0])+','+Math.round(p[1])+'</span>').join('')||'Поки немає позначок';
 $('#mapCount').textContent=Object.keys(mark).length+' / '+Object.keys(points).length;
}
function setPoint(x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>900||y<0||y>500){$('#mapResult').textContent='Координати мають бути в межах карти 0–900 та 0–500.';return}
 const name=$('#mapChoice').value; mark[name]=[x,y];$('#mx').value=Math.round(x);$('#my').value=Math.round(y);redraw();
 const options=Object.keys(points),next=options.find(x=>!Object.prototype.hasOwnProperty.call(mark,x));if(next)$('#mapChoice').value=next;
 $('#mapResult').textContent='Позначку збережено: '+name+'.';
}
map.addEventListener('pointerdown',e=>{let r=map.getBoundingClientRect();if(r.width&&r.height)setPoint((e.clientX-r.left)*900/r.width,(e.clientY-r.top)*500/r.height)});
$('#mapAdd').addEventListener('click',()=>setPoint(v('mx'),v('my')));
$('#mapClear').addEventListener('click',()=>{Object.keys(mark).forEach(k=>delete mark[k]);redraw();$('#mapResult').textContent='Позначки очищено.'});
if($('#mapCheck'))$('#mapCheck').addEventListener('click',()=>{let got=Object.entries(mark);let near=got.filter(([n,p])=>Math.hypot(p[0]-points[n][0],p[1]-points[n][1])<= (D.model==='distance'?32:30)).length;$('#mapResult').textContent='Близько до картографічних орієнтирів: '+near+' із '+got.length+' позначених. Уточнюйте за еталонною картою; допустиме приблизне відхилення через масштаб.'});
redraw();
const months=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'],days=[31,28.25,31,30,31,30,31,31,30,31,30,31],ukmonths=['Січ','Лют','Бер','Кві','Тра','Чер','Лип','Сер','Вер','Жов','Лис','Гру'];
function stats(city){let c=D.climate[city].values;const p=months.map((m,i)=>c.PRECTOTCORR[m]*days[i]);const t=months.map(m=>c.T2M[m]);return{p,t,sum:p.reduce((a,b)=>a+b,0),amp:Math.max(...t)-Math.min(...t),jan:t[0],jul:t[6]}}
function plot(c){let top=Math.max(...c.p,1);$('#chart').innerHTML=c.p.map((x,i)=>'<div title="'+ukmonths[i]+': '+fmt(x)+' мм, '+fmt(c.t[i])+' °C"><span>'+fmt(c.t[i],0)+'°</span><i style="height:'+Math.max(3,Math.round(x/top*67))+'%"></i><small>'+ukmonths[i]+'</small></div>').join('');$('#climateline').textContent='Січень '+fmt(c.jan)+'°C • липень '+fmt(c.jul)+'°C • амплітуда '+fmt(c.amp)+'°C • опади ≈ '+fmt(c.sum,0)+' мм/рік';$('#climatetable').innerHTML='<tr><th>Місяць</th>'+ukmonths.map(m=>'<th>'+m+'</th>').join('')+'</tr><tr><th>t, °C</th>'+c.t.map(x=>'<td>'+fmt(x)+'</td>').join('')+'</tr><tr><th>Опади, мм</th>'+c.p.map(x=>'<td>'+fmt(x,0)+'</td>').join('')+'</tr>';}
function update(){
 $$('#model input[type=range]').forEach(e=>{const label=$('#'+e.id+'Val');if(label){let unit=label.textContent.replace(/^[+-]?[0-9]+(?:[.,][0-9]+)?/,'');label.textContent=e.value+unit}});
 let out='',frac=0;
 if(D.model==='distance'){
  let city=sv('mcity'),c=D.capitals[city],a=[50.45,30.52],rad=x=>x*Math.PI/180,dy=rad(c[0]-a[0]),dx=rad(c[1]-a[1]),z=Math.sin(dy/2)**2+Math.cos(rad(a[0]))*Math.cos(rad(c[0]))*Math.sin(dx/2)**2,k=6371*2*Math.asin(Math.min(1,Math.sqrt(z)));
  let ratio=D.areas['Україна']/D.areas[sv('mcountry')];out='Київ → '+city+': ≈ '+fmt(k,0)+' км за великою дугою (не маршрут). Площа України / '+sv('mcountry')+': '+fmt(ratio,2)+' раза.';frac=k/3500;
 }else if(D.model==='time'){
  let a=D.coords[sv('mcity')],b=D.coords[sv('mcity2')],dt=(b[1]-a[1])*4,l=v('mscale'),cm=v('mcm'),km=l*cm/100000;
  out=sv('mcity2')+' відносно '+sv('mcity')+': '+(dt>=0?'+':'−')+fmt(Math.abs(dt),1)+' хв місцевого сонячного часу. Карта: '+fmt(km,1)+' км за прямою. Офіційний час не розраховуємо.';frac=Math.min(Math.abs(dt)/80,1);
 }else if(D.model==='slope'){
  const h=v('mh'),l=v('ml'),p=100*h/(l*1000);out='Похил = '+fmt(h,0)+' м / '+fmt(l*1000,0)+' м × 100 = '+fmt(p,2)+'%. Це геометричний похил, не швидкість води.';frac=p/30;
 }else if(D.model==='climate'){
  let c=stats(sv('mcity'));plot(c);let rain=v('mrain'),a=v('marea'),k=v('mk')/100,vol=rain*a*1000*k;
  out='Умовний поверхневий стік ≈ '+fmt(vol,0)+' м³ (P='+rain+' мм, A='+a+' км², k='+fmt(k,2)+'). Річна норма: '+fmt(c.sum,0)+' мм; це не прогноз паводку.';frac=k;
 }else if(D.model==='patch'){
  let area=v('marea'),n=v('mn'),w=v('mw'),s=Math.sqrt(area*10000/n),per=4*s*n,core=n*Math.max(0,s-2*w)**2/10000;
  out='Сумарна межа: '+fmt(per,0)+' м. Внутрішнє ядро: '+fmt(core,2)+' га із '+fmt(area,1)+' га (≈ '+fmt(core/area*100,1)+'%). Геометрична модель, не прогноз чисельності видів.';frac=core/area;
 }else if(D.model==='compare'){
  let a=stats(sv('mcity')),b=stats(sv('mcity2'));plot(a);
  out=sv('mcity')+' — '+fmt(a.sum,0)+' мм/рік, амплітуда '+fmt(a.amp)+'°C; '+sv('mcity2')+' — '+fmt(b.sum,0)+' мм/рік, амплітуда '+fmt(b.amp)+'°C. Різниця опадів (А−Б) '+fmt(a.sum-b.sum,0)+' мм.';frac=Math.min(1,Math.abs(a.sum-b.sum)/400);
 }else if(D.model==='district'){
  let a=v('marea'),p=v('mpop');out='Навчальний сектор: площа '+fmt(a,0)+' км², населення '+fmt(p,0)+' осіб. Запишіть власний розрахунок густоти та одиниці у поле протоколу; відповіді не показуються.';frac=a/200;
 }else if(D.model==='runoffdiag'){
  let a=v('marea'),p=v('mrain');out='Навчальний водозбір: площа '+fmt(a,1)+' км², опади '+fmt(p,0)+' мм. Самостійно обчисліть об’єм опадів, не реальний стік; укажіть одиниці.';frac=p/100;
 }
 $('#modelResult').textContent=out;$('#meterFill').style.width=Math.min(100,Math.max(0,frac*100))+'%';return out;
}
$$('#model input,#model select').forEach(el=>{el.addEventListener('input',update);el.addEventListener('change',update)});
$('#trial').addEventListener('click',()=>{let row=update();if(trials.length>=5){$('#trialStatus').textContent='Збережено 5 спроб. Очистіть, якщо хочете почати наново.';return}trials.push(row);$('#trialList').innerHTML=trials.map((x,i)=>'<li>'+esc(x)+'</li>').join('');$('#trialStatus').textContent='Додано дослід №'+trials.length;});
$('#modelReset').addEventListener('click',()=>{$('#modelForm').reset();trials=[];$('#trialList').innerHTML='';$('#trialStatus').textContent='Починаємо з початкових параметрів.';update()});update();
function progress(){let tasks=$$('.done'),count=tasks.filter(x=>x.checked).length;if($('#prog')){$('#prog').max=tasks.length||1;$('#prog').value=count;$('#progText').textContent=count+'/'+tasks.length;}}
$$('.done').forEach(x=>x.addEventListener('change',progress));progress();
function lines(){
 const name=$('#studentName').value.trim(),cl=$('#studentClass').value;
 return ['ГЕОГРАФІЯ • урок '+D.n+' • '+D.title,'ПІБ: '+name,'Клас: '+cl,'Дата/час: '+new Date().toLocaleString('uk-UA'),'','Контурні позначки (координати на карті 900×500):',...Object.entries(mark).map(([k,p])=>k+': '+p.map(i=>Math.round(i)).join(', ')),'','Протокол дослідів:',...trials,'',...$$('[data-export]').map(el=>el.dataset.export+': '+el.value)]
}
function download(t,filename){let b=new Blob([t],{type:'text/plain;charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function valid(){if($('#studentName').value.trim().length<3||!$('#studentClass').value){$('#exportStatus').textContent='Заповніть ПІБ і клас.';$('#studentName').focus();return false}return true}
if(diag){
 $('#diagSubmit').addEventListener('click',()=>{if(submitted)return;if(!valid())return;const answers=$$('.q').map((q,i)=>{let a=q.querySelector('input:checked');return a?Number(a.value):null});if(answers.some(v=>v===null)||$$('.openanswer').some(x=>!x.value.trim())){$('#diagStatus').textContent='Дайте відповіді на всі закриті й відкриті завдання. Можна чесно написати, що не вдалося.';return}
 let scores=[0,0,0];answers.forEach((a,i)=>{if(a===Number(D.keys[i]))scores[Math.floor(i/3)]+=3});
 submitted=true;$$('#diag input,#diag textarea').forEach(x=>x.disabled=true);
 $('#diagSubmit').disabled=true;$('#diagStatus').textContent='Завершено. Автоматична частина: '+scores.map((s,i)=>'ГР'+(i+1)+' '+s+'/9').join(' · ')+'. Ще до 3 балів за кожне відкрите завдання визначає вчитель. Правильні відповіді не показуємо.';
 $('#afterDiag').hidden=false;$('#resultExport').hidden=false;
 D.scores=scores;D.answers=answers;
 });
}
$('#export').addEventListener('click',()=>{if(!valid())return;if(diag&&!submitted){$('#exportStatus').textContent='Спочатку завершіть діагностичну роботу.';return}
 let txt=lines();if(diag){txt.push('','Автоматичні бали (без відкритих): '+D.scores.map((x,i)=>'ГР'+(i+1)+' '+x+'/9').join(' · '),'Закриті відповіді (варіанти 1–4):',D.answers.map((x,i)=>(i+1)+': '+(x+1)).join('; '),'Відкриті відповіді оцінюються вчителем до 3 балів за кожну ГР.');}
 download(txt.join('\n'),'geography-8-'+D.n+'-report.txt');$('#exportStatus').textContent='Файл сформовано. Прикріпіть текстовий звіт у Google Classroom за вказівкою вчителя.';});
})();
