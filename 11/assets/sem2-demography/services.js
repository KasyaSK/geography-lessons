'use strict';
(()=>{
const C=window.LESSON,$=x=>document.getElementById(x),set=(id,v)=>{const el=$(id);if(el)el.textContent=v;};
const trials=[],marks=new Map();let finalQuiz=null,latest=null,started=false,finished=false;
const val=x=>Number(x);
const fmt=x=>Number.isFinite(x)?Number(x).toLocaleString('uk-UA',{maximumFractionDigits:2}):'—';
const btn=(id,fn)=>{const el=$(id);if(el)el.addEventListener('click',fn)};
const input=(id,fn)=>{const el=$(id);if(el){el.addEventListener('input',fn);el.addEventListener('change',fn)}};
function safeText(s){return String(s??'').trim()}
if(C.model){
 const M=C.model, calc=new Function('v',M.func);
 function update(){try{
 let v=M.inputs.map((i,k)=>val($('v'+k).value));v.forEach((n,k)=>set('val'+k,fmt(n)));
 latest=calc(v);set('modelLabel',latest.label);set('metric',fmt(latest.v)+' '+latest.unit);set('modelText',latest.text);
 const box=$('modelBars');box.replaceChildren();const vals=latest.values||[];let max=Math.max(1,...vals.map(x=>Math.abs(x[1])));
 for(const [label,num] of vals){const r=document.createElement('div');r.style.margin='8px 0';const p=document.createElement('div');p.textContent=label+': '+fmt(num);const track=document.createElement('div');track.className='track';const fill=document.createElement('div');fill.className='fill';fill.style.width=Math.max(1,Math.abs(num)/max*100)+'%';track.append(fill);r.append(p,track);box.append(r)}
 }catch(e){set('modelText','Перевірте числові параметри моделі.');console.error(e)}}
 M.inputs.forEach((i,k)=>input('v'+k,update));update();
 btn('resetModel',()=>{M.inputs.forEach((i,k)=>$('v'+k).value=i[3]);trials.length=0;set('trials','Зробіть дві спроби і порівняйте.');update()});
 btn('trial',()=>{update();let v=M.inputs.map((i,k)=>i[0]+' = '+$('v'+k).value+' '+i[5]);trials.push({parameters:v,result:latest.label+': '+fmt(latest.v)+' '+latest.unit,explanation:latest.text});set('trials',trials.slice(-4).map((t,i)=>'Спроба '+(Math.max(0,trials.length-4)+i+1)+': '+t.result).join(' | '));});
}
function refreshPins(){const stage=$('mapstage');if(!stage)return;stage.querySelectorAll('.pin').forEach(p=>p.remove());for(const [k,pt] of marks){const el=document.createElement('span');el.className='pin';el.style.left=pt.x+'%';el.style.top=pt.y+'%';el.textContent=(k+1)+'. '+C.points[k].name;stage.append(el)}set('mapresult',marks.size?'Нанесено '+marks.size+' з '+C.points.length+' об’єктів.':'Позначки ще не нанесені.')}
function plot(){if(!C.points?.length)return;const i=Number($('object').value),x=val($('mapx').value),y=val($('mapy').value);
if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>100||y<0||y>100){set('mapresult','Введіть X та Y від 0 до 100.');return}marks.set(i,{x,y});refreshPins()}
if($('contour')){
 $('contour').addEventListener('click',e=>{const r=e.currentTarget.getBoundingClientRect();if(r.width<=0||r.height<=0)return;$('mapx').value=((e.clientX-r.left)/r.width*100).toFixed(2);$('mapy').value=((e.clientY-r.top)/r.height*100).toFixed(2);plot()});
 btn('mark',plot);btn('mapclear',()=>{marks.clear();refreshPins()});btn('mapcheck',()=>{if(!marks.size){set('mapresult','Спершу нанесіть об’єкти.');return}let good=0,incorrect=[];for(let [k,p] of marks){const a=C.points[k];if(Math.hypot(a.x-p.x,a.y-p.y)<5)good++;else incorrect.push(a.name)}set('mapresult','Орієнтовно у правильній зоні '+good+' з '+marks.size+'. '+(incorrect.length?'Уточніть за атласом: '+incorrect.join(', '):'Чудово. Перевірте також точність за масштабом.'));});
}
function identity(){return {pib:safeText($('pib')?.value),cls:safeText($('cls')?.value)}}
function workIdentity(){return {pib:safeText($('workpib')?.value),cls:safeText($('workcls')?.value)}}
btn('start',()=>{if(started||finished)return;const a=identity();if(a.pib.split(/\s+/).filter(Boolean).length<2||!a.cls){set('startmsg','Введіть прізвище та ім’я, оберіть клас.');return}started=true;$('questions').hidden=false;set('startmsg','Роботу розпочато. Відповідайте самостійно.');$('pib').readOnly=true;$('cls').disabled=true;$('start').disabled=true;});
function evaluate(){if(!started||finished)return;const groups={};let missing=0;for(const [g,list] of Object.entries(C.keys||{})){let correct=0;for(const [name,key] of list){const el=document.querySelector('input[name="'+name+'"]:checked');if(!el)missing++;else if(Number(el.value)===key)correct++;}groups[g]={correct,max:list.length}}
 if(C.diagnostic){for(let i=1;i<=3;i++){if(!safeText($('dopen'+i).value))missing++}}
 if(missing){set('quizresult','Заповніть ще '+missing+' завдань.');return}
 finished=true;$('finish').disabled=true;$('questions').querySelectorAll('input,textarea').forEach(el=>{if(el.tagName==='TEXTAREA')el.readOnly=true;else el.disabled=true});
 const stamp=new Date().toLocaleString('uk-UA');
 if(C.diagnostic){let s=[];for(const [g,o] of Object.entries(groups))s.push('ГР'+g+': '+(o.correct*3)+'/9 автоматично; ще 0–3 за відкриту відповідь перевіряє вчитель.');finalQuiz={identity:identity(),stamp,summary:s.join('\n')};set('quizresult',finalQuiz.summary+' '+stamp)}
 else{let g=groups.main;finalQuiz={identity:identity(),stamp,summary:'Результат '+g.correct+'/'+g.max+' ('+Math.round(100*g.correct/g.max)+'%). '+stamp};set('quizresult',finalQuiz.identity.pib+' · '+finalQuiz.identity.cls+' · '+finalQuiz.summary)}
}
btn('finish',evaluate);
function report(){let id=C.diagnostic?identity():workIdentity();if(!id.pib&&finalQuiz)id=finalQuiz.identity;let body=['Географія 11 клас. Урок №'+C.n,'ПІБ: '+id.pib,'Клас: '+id.cls,'Дата: '+new Date().toLocaleString('uk-UA')];if(finalQuiz)body.push('\n'+finalQuiz.summary);document.querySelectorAll('[data-work]').forEach(el=>{const label=document.querySelector('label[for="'+el.id+'"]');body.push('\n'+safeText(label?.textContent||el.id)+'\n'+safeText(el.value))});if(trials.length)body.push('\nМодель:\n'+trials.map((t,i)=>'Спроба '+(i+1)+': '+t.parameters.join('; ')+'; '+t.result+'; '+t.explanation).join('\n'));if(marks.size)body.push('\nКонтурна карта (% ширини/висоти):\n'+[...marks].map(([k,p])=>C.points[k].name+': '+p.x.toFixed(2)+', '+p.y.toFixed(2)).join('\n'));return body.join('\n')}
function exportReport(testOnly=false){if((C.diagnostic||testOnly)&&!finalQuiz){set('quizresult','Спочатку завершіть відповіді.');return}let text=testOnly?[finalQuiz.identity.pib,finalQuiz.identity.cls,finalQuiz.summary].join('\n'):report();const b=new Blob([text],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(b);const a=document.createElement('a');a.href=url;a.download='Geo11-lesson-'+C.n+(testOnly?'-test':'-report')+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),200);}
// Formative calculations: pupils supply their own answers, no grades.
if(C.eurostat){
 const keys=['b','d','p','kp','m','km','tot','ktot','c'];
 const labels=['kB','kD','P','kP','M','kM','Δрозр','kΔрозр','C'];
 function row(i){return C.eurostat.find(r=>r.geo===$('calc-country'+i).value);}
 function show(i){let r=row(i);set('calc-source'+i,'N = '+fmt(r.pop)+'; B = '+fmt(r.birth)+'; D = '+fmt(r.death)+'; I = '+fmt(r.imm)+'; E = '+fmt(r.emi)+'; Δ офіц. = '+fmt(r.growth)+' осіб.');keys.forEach(k=>$('calc'+i+'-'+k).value='');set('calc-result'+i,'Введіть власні розрахунки.');}
 function check(i){const r=row(i),p=r.birth-r.death,m=r.imm-r.emi,t=p+m;
 if(row(1).geo===row(2).geo){set('calc-result'+i,'Оберіть дві різні країни.');return;}
 const exp=[r.birth/r.pop*1000,r.death/r.pop*1000,p,p/r.pop*1000,m,m/r.pop*1000,t,t/r.pop*1000,r.growth-t];
 const wrong=[],missing=[];keys.forEach((k,j)=>{let v=$('calc'+i+'-'+k).value.trim();if(!v)missing.push(labels[j]);else if(Math.abs(Number(v)-exp[j])>([0,1,3,5,7].includes(j)?0.011:0.01))wrong.push(labels[j]);});
 set('calc-result'+i,missing.length?'Заповніть: '+missing.join(', ')+'.':wrong.length?'Перевірте формули, знаки або одиниці: '+wrong.join(', ')+'.':'Усі розрахунки узгоджуються з вихідними даними. Тепер поясніть причинно-наслідковий зв’язок та поправку.');
 }
 for(let i=1;i<=2;i++){show(i);input('calc-country'+i,()=>show(i));btn('calc-check'+i,()=>check(i));}
}
btn('download',()=>exportReport(false));btn('testdownload',()=>exportReport(true));btn('print',()=>window.print());
})();
