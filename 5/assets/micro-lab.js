(()=>{"use strict";
const q=(s,r=document)=>r.querySelector(s), qa=(s,r=document)=>[...r.querySelectorAll(s)], n=v=>Number(v), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const done=new Set();const bar=q('#progress');function mark(k){done.add(k);if(bar){bar.value=done.size;bar.setAttribute('aria-label','Виконано дій: '+done.size)}}
qa('[data-check]').forEach(b=>b.addEventListener('click',()=>{const fs=b.closest('fieldset');const x=q('input[type=radio]:checked',fs),f=q('.feedback',fs);if(!x){f.textContent='Спершу обери відповідь.';f.className='feedback retry';return;}const ok=x.value===fs.dataset.correct;f.textContent=(ok?'✓ Правильно. ':'Спробуй ще. ')+(ok?fs.dataset.explanation:'Повернись до даних або фото та обери іншу відповідь.');f.className='feedback '+(ok?'ok':'retry');if(ok)mark(fs.id)}));
qa('[data-video]').forEach(b=>b.addEventListener('click',()=>{const card=b.closest('.video');if(q('iframe',card))return;const iframe=document.createElement('iframe');iframe.src='https://www.youtube-nocookie.com/embed/'+b.dataset.video+'?start=0&end=180&rel=0';iframe.title=card.dataset.title||'Навчальне відео';iframe.loading='lazy';iframe.allowFullscreen=true;iframe.referrerPolicy='strict-origin-when-cross-origin';card.append(iframe);b.remove();}));
const box=q('[data-model]'),model=box?.dataset.model, screen=q('.model-screen',box||document),out=q('.model-output',box||document),ctrl=q('.controls',box||document);
const path='../assets/micro-lab-media/';
const range=(id,min,max,val,step,label,unit='')=>'<label for="'+id+'">'+label+' <output id="'+id+'val" for="'+id+'">'+val+unit+'</output></label><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" value="'+val+'" step="'+step+'">';
const sel=(id,label,items)=>'<label for="'+id+'">'+label+'</label><select id="'+id+'">'+items.map(x=>'<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>').join('')+'</select>';
const check=(id,label,on=true)=>'<label class="inline"><input type="checkbox" id="'+id+'" '+(on?'checked':'')+'> '+esc(label)+'</label>';
function val(id){return q('#'+id,box).value}function yes(id){return q('#'+id,box).checked}function set(id,v){const e=q('#'+id+'val',box);if(e)e.textContent=v}
function result(s){out.textContent=s;out.setAttribute('aria-live','polite')}
function svg(inner,view='0 0 520 260'){return '<svg viewBox="'+view+'" role="img" aria-label="Наукова модель: результати відтворено також текстом" xmlns="http://www.w3.org/2000/svg">'+inner+'</svg>'}
const line=(x,y,x2,y2,color='#127d67',w=5)=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round"/>';
const txt=(x,y,s,size=16,color='#172d39',anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'" font-weight="700" fill="'+color+'" font-family="system-ui,sans-serif">'+esc(s)+'</text>';
const circ=(x,y,r,color,stroke='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'" stroke="'+stroke+'" stroke-width="2"/>';
let draw=()=>{};
if(model==='scale'){
ctrl.innerHTML=range('lv',0,7,3,1,'Показник степеня (10ⁿ мкм)');
draw=()=>{let v=n(val('lv')),u=10**v,c=u/10;set('lv',v);let unit=u>=1e6?(u/1e6)+' м':u>=1e3?(u/1e3)+' мм':u+' мкм';
const examples=['бактерія (приблизно 1 мкм)','невелика клітина (приблизно 10 мкм)','рослинна клітина (приблизно 100 мкм)','1 мм — багато клітин','1 см — частина листка','10 см — малий пагін','1 м — велика рослина','10 м — високе дерево'];
let items='';for(let i=0;i<8;i++){let x=32+i*65;items+=circ(x,127,i===v?19:9,i===v?'#f5ad34':'#82bdab','#185d57')+txt(x,164,'10'+['⁰','¹','²','³','⁴','⁵','⁶','⁷'][i],11)}
screen.innerHTML=svg(line(32,127,487,127,'#b1cdc1',5)+items+txt(260,44,unit,34)+txt(260,210,examples[v],16));result(unit+' = '+u.toLocaleString('uk-UA')+' мкм. У ряд умовно: '+(c<1?'менше однієї':c.toLocaleString('uk-UA'))+' клітин довжиною 10 мкм.')};
}else if(model==='microscope'){
ctrl.innerHTML=sel('prep','Готовий препарат',[['onionmicro','Епідерміс цибулі'],['elodeamicro','Зелений листок елодеї'],['cheekmicro','Епітелій щоки']])+sel('obj','Об’єктив',[['4','4×'],['10','10×'],['40','40×']])+'<p>Окуляр: 10×. Починай з 4×.</p>';
draw=()=>{let p=val('prep'),o=n(val('obj')),z=o/4,field=18/o,info={onionmicro:'Стінки й контури; ядро може бути малопомітне.',elodeamicro:'Клітинні стінки; зелені хлоропласти.',cheekmicro:'Контури й забарвлені ядра; без клітинних стінок.'}[p];screen.innerHTML='<div class="microscope"><img src="'+path+p+'.webp" alt="Готова мікрофотографія препарату" style="transform:scale('+Math.min(z,4)+')"></div><div class="sub">Цифровий перегляд: '+info+'</div>';result('Загальне збільшення '+o*10+'×; діаметр поля '+field.toLocaleString('uk-UA')+' мм. '+info)};
}else if(model==='division'){
ctrl.innerHTML=range('round',0,5,2,1,'Умовних синхронних поділів')+'<p>Початок: одна умовна клітина. Кожний крок подвоює число.</p>';
draw=()=>{let r=n(val('round')),t=2**r;set('round',r);screen.innerHTML='<div class="big">'+t+'</div><div class="sub">Умовні клітини після '+r+' поділів</div><div class="dotgrid">'+Array.from({length:t},()=>'<span aria-hidden="true"></span>').join('')+'</div><p>2<sup>'+r+'</sup> = '+t+'</p>';result('Поділів: '+r+'. Клітин у математичній схемі: '+t+'. Наступний крок подвоїть це число.')};
}else if(model==='network'){
ctrl.innerHTML=check('cover','Прикривати кашель',false)+check('air','Провітрювати',false)+check('hands','Мити руки',false)+'<p>Кожна дія в моделі перекриває один із позначених шляхів.</p>';
draw=()=>{let items=[{name:'Повітря',x:390,y:50,protect:yes('air')},{name:'Краплі',x:390,y:130,protect:yes('cover')},{name:'Руки',x:390,y:210,protect:yes('hands')}],count=items.filter(x=>!x.protect).length;
let inner=circ(100,130,53,'#f7dbd8','#a34c67')+txt(100,124,'Умовне',16)+txt(100,145,'джерело',16);for(let i of items){inner+=line(157,130,i.x-52,i.y,i.protect?'#b7cac5':'#c65363',i.protect?3:6)+circ(i.x,i.y,44,i.protect?'#dcf4d7':'#ffe2a6','#456d63')+txt(i.x,i.y+4,i.name,14);if(i.protect)inner+=txt(270,i.y-3,'×',26,'#297b41')}
screen.innerHTML=svg(inner);result('Доступних у моделі шляхів: '+count+' із 3. Перекрито: '+(3-count)+'. Це не прогноз захворювань.')};
}else if(model==='lichen'){
ctrl.innerHTML=check('wet','Достатня волога',true)+check('light','Є світло',true);
draw=()=>{let w=yes('wet'),l=yes('light'),a=w&&l,inner='<rect x="30" y="45" width="460" height="170" rx="68" fill="#cdb18a" stroke="#9b7650" stroke-width="3"/>'+txt(260,30,'Гриб формує тіло',18);
for(let i=0;i<5;i++)inner+=circ(108+i*76,115,24,a?'#59b266':'#a5bb92','#487755');
inner+=txt(260,170,'Фотосинтезуючий партнер',16)+txt(260,199,a?'Утворення органічних речовин':'Активність обмежена',16);
if(l)inner+=txt(260,18,'☀',28);
screen.innerHTML=svg(inner);result(a?'Світло й волога наявні: модель показує активний фотосинтез партнера.':(!w?'Сухо: життєві процеси обмежені. ':'')+(!l?'Темно: у моделі фотосинтез не відбувається.':''))};
}else if(model==='transport'){
ctrl.innerHTML=check('rootwater','Є вода у ґрунті',true)+check('sun','Є світло',true)+check('leaf','Листок є',true)+sel('organ','Досліди орган',[['root','Корінь'],['stem','Стебло'],['leaf','Листок'],['flower','Квітка'],['fruit','Плід']]);
draw=()=>{let w=yes('rootwater'),s=yes('sun'),l=yes('leaf'),p=val('organ'),active=w&&s&&l,inner='<rect x="0" y="205" width="520" height="55" rx="8" fill="#b59b76"/>'+line(250,205,250,69,'#478b58',11)+line(250,205,196,247,'#81603f',6)+line(250,205,302,247,'#81603f',6)+line(250,205,248,256,'#81603f',6);
if(l){inner+='<ellipse cx="303" cy="112" rx="61" ry="28" transform="rotate(-22 303 112)" fill="#61ae68"/><ellipse cx="198" cy="151" rx="49" ry="22" transform="rotate(25 198 151)" fill="#77b96c"/>'}
inner+=circ(250,55,27,'#f0a04a')+circ(250,55,12,'#f9d66c')+circ(285,83,13,'#e68173');
if(s)inner+=circ(450,43,23,'#ffd66a');
if(w){inner+=line(246,200,246,80,'#2879bb',5)+txt(260,190,'↑',22,'#2879bb')+txt(263,109,'↑',22,'#2879bb')}
if(active){inner+=line(268,119,268,229,'#ef9147',4)+txt(282,185,'↓',22,'#a44c16')}
inner+=txt(100,243,'Корінь',16)+txt(120,92,'Стебло',14)+txt(385,135,l?'Листок':'Листок відсутній',14)+txt(250,24,'Квітка',13)+txt(335,80,'Плід',13);
screen.innerHTML=svg(inner);let description={root:'Корінь: закріплює рослину, поглинає воду.',stem:'Стебло: підтримує органи, транспортує речовини.',leaf:'Листок: фотосинтез, випаровування, газообмін.',flower:'Квітка: бере участь у розмноженні.',fruit:'Плід: захист та поширення насінин.'}[p];result(description+' Вода: '+(w?'надходить':'обмежена')+'; фотосинтез у моделі: '+(active?'активний':'обмежений')+'.')};
}else if(model==='habitat'){
ctrl.innerHTML=sel('spec','Зразок',[['spirogyra','Спірогіра'],['moss','Мох сфагнум'],['fern','Папороть'],['horsetail','Хвощ'],['clubmoss','Плаун']])+sel('hab','Середовище',[['water','Під водою'],['wet','Вологе місце на суходолі'],['dry','Дуже сухе місце']]);
draw=()=>{let a=val('spec'),b=val('hab'),d={spirogyra:['Водорість','Слань, немає справжніх органів',['water']],moss:['Мох','Ризоїди; спори',['wet']],fern:['Папороть','Справжні корені, листки; спори',['wet']],horsetail:['Хвощ','Членистий пагін; спори',['wet']],clubmoss:['Плаун','Дрібні листки; спори',['wet']]}[a],match=d[2].includes(b);
screen.innerHTML='<img alt="'+esc(d[0])+'" src="'+path+a+'.webp" style="width:100%;max-height:230px;object-fit:contain;border-radius:12px"><h3>'+esc(d[0])+'</h3><p>'+esc(d[1])+'</p><span class="chip">'+(match?'Типовий збіг':'Нетипові умови для зображеного прикладу')+'</span>';result(d[0]+': '+d[1]+'. '+(match?'Це типове середовище для такого прикладу.':'Це не типове для обраного прикладу; види різняться, потрібні спостереження.'))};
}else if(model==='seed'){
ctrl.innerHTML=range('speed',0,5,2,.5,'Умовна швидкість вітру',' м/с')+range('time',1,4,2,1,'Час у повітрі',' с');
draw=()=>{let v=n(val('speed')),t=n(val('time')),d=v*t,end=65+d/20*410;set('speed',v+' м/с');set('time',t+' с');let inner='<rect width="520" height="260" rx="20" fill="#eaf6ff"/>'+line(65,170,475,170,'#94b6a1',3)+line(65,122,end,122,'#3e8da9',7)+circ(65,122,11,'#dd9d4e')+circ(end,122,10,'#f58c41')+txt(260,51,'d = '+v+' × '+t+' = '+d+' м',24)+txt(65,193,'0',13)+txt(475,193,'20 м',13)+txt(260,235,'Ідеалізована горизонтальна відстань',15);
screen.innerHTML=svg(inner);result('Швидкість '+v+' м/с; час '+t+' с; d = '+d+' м (умовно).')};
}else if(model==='water'){
ctrl.innerHTML=range('watering',0,100,40,10,'Полив',' мл')+range('loss',0,100,30,10,'Витрати води',' мл')+range('drain',0,100,10,10,'Відтік',' мл');
draw=()=>{let w=n(val('watering')),l=n(val('loss')),d=n(val('drain')),raw=100+w-l-d,bal=Math.max(0,raw),msg=raw===100?'запас відновився':raw>100?'запас збільшився':'запас зменшився';set('watering',w+' мл');set('loss',l+' мл');set('drain',d+' мл');
screen.innerHTML='<div class="big">'+bal+' мл</div><div class="sub">Залишок після умовної доби</div><div class="gauge"><span style="width:'+Math.min(100,bal/200*100)+'%"></span></div><div class="note">100 + '+w+' − '+l+' − '+d+' = '+raw+' мл'+(raw<0?' (дефіцит; залишок обмежено нулем)':'')+'</div>';result('Баланс '+(raw-100>=0?'+':'')+(raw-100)+' мл, '+msg+'. Залишок: '+bal+' мл.')};
}
if(box){draw();ctrl.addEventListener('input',()=>{draw();mark('model')});ctrl.addEventListener('change',()=>{draw();mark('model')});q('#model-done')?.addEventListener('click',()=>{mark('model');q('#model-note').textContent='✓ Занотуй результат моделі у зошиті.'})}
q('#cer-save')?.addEventListener('click',()=>{let inputs=qa('.cer textarea');let f=q('#cer-feedback');if(inputs.some(x=>!x.value.trim())){f.textContent='Заповни висновок, докази та пояснення.';f.className='feedback retry';return}f.textContent='✓ Є твердження, докази та пояснення. Збережи копію або зроби скриншот.';f.className='feedback ok';mark('cer')});
q('#cer-copy')?.addEventListener('click',async()=>{const value=qa('.cer textarea').map(x=>x.value).join('\n');try{await navigator.clipboard.writeText(value);q('#cer-feedback').textContent='Скопійовано.'}catch{q('#cer-feedback').textContent='Копіювання недоступне. Виділи текст або зроби скриншот.'}});
const quiz=q('.quiz-form');quiz?.addEventListener('submit',e=>{e.preventDefault();const name=q('#pib',quiz).value.trim(),className=q('#class',quiz).value,fields=qa('fieldset[data-correct]',quiz),ans=fields.map(fs=>q('input:checked',fs));const resultEl=q('#quiz-result');if(name.length<3||!className||ans.some(x=>!x)){resultEl.textContent='Заповни ПІБ, клас і всі 10 відповідей.';return}let score=0;fields.forEach((fs,i)=>{let ok=ans[i].value===fs.dataset.correct;if(ok)score++;let f=q('.feedback',fs);f.className='feedback '+(ok?'ok':'retry');f.textContent=(ok?'✓ ':'Перевір: ')+fs.dataset.explanation});resultEl.innerHTML='';const strong=document.createElement('h3');strong.textContent=score+' / 10 · '+score*10+'%';const p=document.createElement('p');p.textContent=name+' · '+className+' · '+new Date().toLocaleString('uk-UA');const info=document.createElement('p');info.textContent='Зроби скриншот цієї картки. Сторінка не надсилає особисті дані.';resultEl.append(strong,p,info);resultEl.className='result';mark('quiz')});
})();
