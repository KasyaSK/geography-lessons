(()=>{'use strict';const $=id=>document.getElementById(id),box=$('portfolio-product');if(!box)return;
const notes=[...box.querySelectorAll('textarea')],checks=[...box.querySelectorAll('input[type=checkbox]')],schoolkey='career9-lesson-'+box.dataset.lesson;
try{const prior=JSON.parse(localStorage.getItem(schoolkey)||'{}');notes.forEach(e=>{if(typeof prior[e.id]==='string')e.value=prior[e.id]});checks.forEach(e=>{if(prior[e.id])e.checked=true})}catch(e){}
function update(){const ok=notes.every(e=>e.value.trim().length>=4)&&checks.every(e=>e.checked);
$('fair-ready').textContent=ok?'Матеріали зібрано. Перегляньте зміст і передайте продукт учителю для формувального оцінювання.':'Доопрацюйте записи та позначте виконані критерії. Це самоперевірка, а не оцінка.';
const saved={};notes.forEach(e=>saved[e.id]=e.value);checks.forEach(e=>saved[e.id]=e.checked);try{localStorage.setItem(schoolkey,JSON.stringify(saved))}catch(e){}
}
box.addEventListener('input',update);box.addEventListener('change',update);update();
$('fair-download').addEventListener('click',()=>{const title=document.querySelector('h1').textContent;const lines=['Портфоліо, урок '+box.dataset.lesson+' • Професії, 9 клас',title,'Умовні/навчальні матеріали. Без контактів та приватних даних.',''];
notes.forEach(e=>{const lab=box.querySelector('label[for="'+e.id+'"]');lines.push((lab?.textContent||e.id)+':',e.value||'—','')});lines.push('Самоперевірка:');checks.forEach(e=>lines.push((e.checked?'Так: ':'Доопрацювати: ')+e.parentElement.textContent.trim()));
const u=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='profesii-9-urok-'+box.dataset.lesson+'-refleksiia.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),200);});
$('fair-clear').addEventListener('click',()=>{if(!confirm('Очистити тільки записи цієї рефлексії?'))return;notes.forEach(e=>e.value='');checks.forEach(e=>e.checked=false);update();});
})();
