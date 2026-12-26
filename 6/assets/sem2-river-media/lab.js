(function(){
'use strict';
const p=document.querySelector('[data-river-lab]');if(!p)return;
const n=+p.dataset.riverLab;const $=s=>document.querySelector(s);
const ranges=[...p.querySelectorAll('input[type=range]')],names=ranges.map(x=>x.dataset.title);
const round=x=>new Intl.NumberFormat('uk-UA',{maximumFractionDigits:2}).format(x);
function value(a){
 const [x,y,z,w]=a;let v,detail="";
 switch(n){
 case 48:v=(x+y)/1000*z/100*w*1000000/86400;detail='Ефективний стік: '+round((x+y)*z/100)+' мм за добу.';break;
 case 49:v=x*z/100000;detail='Пряма відстань '+round(y*z/100000)+' км; відношення '+round(x/y)+'. '+(x<y?'Нитка коротша за пряму — перевірте вимірювання.':'');break;
 case 50:v=y/(x*(1-z/100)+w);detail='Кінцевий об’єм: '+round(x*(1-z/100)+w)+' м³. Початкова концентрація: '+round(y/x)+' г/л.';break;
 case 51:v=x/1000*y-z/1000*365;detail='Поповнення '+round(x/1000*y)+' м³/рік; відбір '+round(z/1000*365)+' м³/рік.';break;
 case 52:v=(x-y)*z*1e6;detail='Питомий баланс: '+round(x-y)+' м вод. екв./рік.';break;
 case 53:v=Math.max(0,x+y-z-w);detail='Чистий баланс: '+round(y-z-w)+' м³/добу. '+(x+y-z-w<0?'Запас вичерпано; частину запиту не задоволено.':'');break;
 case 54:v=(x*y+z*w)/(x+z);detail='Маса речовини за секунду: '+round(x*y+z*w)+' мг/с; сумарна витрата '+round(x+z)+' л/с.';break;
 case 55:v=x*100/y;detail='A: '+round(v)+'; B: '+round(z*100/w)+' шт./100 м. '+(v>z*100/w?'A вища':v<z*100/w?'B вища':'Індекси однакові')+'.';break;
 case 56:v=x-y-z;detail='Зміна запасу '+(v>=0?'невід’ємна':'від’ємна')+'.';break;
 case 57:v=x/z;detail='До: '+round(x/y)+' г/л; після: '+round(v)+' г/л. '+(z>y?'Об’єм зріс (розбавлення).':'');break;
 }
 return [v,detail];
}
function calc(){let a=ranges.map(r=>+r.value);ranges.forEach((r,i)=>r.nextElementSibling.textContent=round(a[i])+' '+r.dataset.unit);let [v,detail]=value(a);$('#labVal').textContent=round(v)+' '+p.dataset.unit;$('#labDetail').textContent=detail;$('#labBar').style.width=Math.max(4,Math.min(100,Math.abs(v)/(Math.abs(v)+10)*100))+'%';return [a,v,detail]}
ranges.forEach(r=>r.addEventListener('input',calc));calc();
let trials=[];$('#labRecord').addEventListener('click',()=>{let [a,v,detail]=calc();trials.push('Дослід '+(trials.length+1)+': '+names.map((k,i)=>k+' = '+a[i]+' '+ranges[i].dataset.unit).join('; ')+' → '+round(v)+' '+p.dataset.unit+'. '+detail);$('#labTrials').textContent=trials.join('\n');$('#labTrials').style.whiteSpace='pre-line'});
$('#labReset').addEventListener('click',()=>{ranges.forEach(r=>r.value=r.defaultValue);trials=[];$('#labTrials').textContent='Ще немає записів.';calc()});
const save=(filename,content)=>{let url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)};
const report=$('#labSave');if(report)report.addEventListener('click',()=>{let fields=[...document.querySelectorAll('[data-report]')].map(e=>e.dataset.report+': '+e.value);save('geography-6-'+n+'-report.txt','Географія 6 клас • урок '+n+'\n'+fields.join('\n')+'\n'+trials.join('\n')+'\n'+new Date().toLocaleString('uk-UA'))});
const diagnostic=$('#labDiag');if(diagnostic){diagnostic.addEventListener('submit',e=>{e.preventDefault();let score=[0,0,0],total=[0,0,0],lines=[];[...diagnostic.querySelectorAll('fieldset[data-group]')].forEach(f=>{let g=+f.dataset.group-1,a=f.querySelector('input:checked');total[g]+=2;if(a&&a.value===f.dataset.correct)score[g]+=2;lines.push(f.querySelector('legend').textContent+' — '+(a?a.closest('label').textContent.trim():'без відповіді'))});let complete=[...diagnostic.querySelectorAll('fieldset[data-group]')].every(f=>f.querySelector('input:checked'))&&[...diagnostic.querySelectorAll('textarea,input[data-ident]')].every(x=>x.value.trim());if(!complete){$('#labDiagOut').textContent='Заповніть ПІБ, клас, усі варіанти та відкриті відповіді.';return}$('#labDiagOut').textContent='Результат закритих завдань: ГР1 '+score[0]+'/'+total[0]+'; ГР2 '+score[1]+'/'+total[1]+'; ГР3 '+score[2]+'/'+total[2]+'. Відкриті відповіді перевіряє вчитель за критеріями. Файл готовий до завантаження.';save('geography-6-hydrosphere-diagnostic.txt',[...diagnostic.querySelectorAll('[data-ident],textarea')].map(x=>x.dataset.ident||x.dataset.report).map((k,i)=>k+': '+[...diagnostic.querySelectorAll('[data-ident],textarea')][i].value).join('\n')+'\n'+lines.join('\n')+'\n'+$('#labDiagOut').textContent+'\n'+new Date().toLocaleString('uk-UA'));document.querySelectorAll('.after-diag').forEach(x=>x.hidden=false);diagnostic.querySelectorAll('input,textarea,button').forEach(x=>x.disabled=true)})}
})();
