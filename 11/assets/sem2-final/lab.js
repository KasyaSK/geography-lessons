
const cfg=JSON.parse(document.querySelector('#cfg').textContent),$=id=>document.getElementById(id), fmt=v=>v==null?'н/д':Number(v).toLocaleString('uk-UA',{maximumFractionDigits:2});
const esc=s=>String(s).replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
const bar=(v,max,cl)=>'<div class="bar '+cl+'"><span style="width:'+Math.max(0,Math.min(100,(v||0)/max*100))+'%"></span><strong>'+esc(fmt(v))+'</strong></div>';
function draw(){if(cfg.n===51){const c=$('country').value,k=$('metric').value,values=cfg.years.map(y=>[y,cfg.wdi[c][y][k]]),m=Math.max(1,...values.map(x=>x[1]||0));$('model').innerHTML='<p>Історичні дані, '+esc(cfg.names[c])+' • шкала до '+fmt(m)+'</p>'+values.map(([y,v])=>'<div class="barrow"><b>'+y+'</b>'+bar(v,m,'')+'</div>').join('');
 const w=[1,2,3].map(i=>{const v=+$('b'+i).value;$('b'+i+'v').textContent=v;return v});const sum=w.reduce((a,b)=>a+b,0);$('budget').textContent='Розподілено '+sum+' / 100. '+(sum===100?'Допустимий сценарій. Обґрунтуйте компроміс.':sum<100?'Залишок '+(100-sum)+' одиниць.':'Перевищення на '+(sum-100)+' одиниць.');
 }else if(cfg.n===52){let a=$('year1').value,b=$('year2').value;if(a===b){$('model').innerHTML='<p>Для порівняння виберіть різні роки.</p>';return}const x=cfg.wdi.UKR[a],y=cfg.wdi.UKR[b],keys=$('metric').value==='va'?['ag','ind','srv']:['empag','empind','empsrv'];$('model').innerHTML='<p><b>'+a+' (бірюзовий) / '+b+' (золотий)</b> — %</p>'+keys.map((k,i)=>'<div class="barrow"><b>'+['Агро','Промисловість','Послуги'][i]+'</b><div class="stack">'+bar(x[k],100,'')+bar(y[k],100,'second')+'</div></div>').join('');
 }else{const a=$('city1').value,b=$('city2').value;if(a===b){$('model').innerHTML='<p>Оберіть два різні міста.</p>';$('modeltable').innerHTML='';return}
 const L=Object.values(cfg.climate[a].months),R=Object.values(cfg.climate[b].months),months=['Січ','Лют','Бер','Кві','Тра','Чер','Лип','Сер','Вер','Жов','Лис','Гру'];
 const x=i=>60+i*53,yy=v=>260-(v+10)*6.1;let svg='<svg viewBox="0 0 690 300" style="width:100%;height:auto" role="img" aria-label="Графік середніх місячних температур двох міст">';
 for(let t=-10;t<=30;t+=10){svg+='<path d="M55 '+yy(t)+' H665" stroke="#bacdd4" stroke-dasharray="4 3"/><text x="8" y="'+(yy(t)+4)+'" font-size="12">'+t+' °C</text>'}
 for(let i=0;i<12;i++)svg+='<text x="'+x(i)+'" y="283" text-anchor="middle" font-size="11">'+months[i]+'</text>';
 [[a,L,'#087a81'],[b,R,'#cc7c19']].forEach(([name,arr,col])=>{svg+='<polyline fill="none" stroke="'+col+'" stroke-width="3" points="'+arr.map((v,i)=>x(i)+','+yy(v)).join(' ')+'"/>';arr.forEach((v,i)=>svg+='<circle cx="'+x(i)+'" cy="'+yy(v)+'" r="5" fill="'+col+'"><title>'+esc(name)+' '+months[i]+': '+fmt(v)+' °C</title></circle>')});
 $('model').innerHTML='<p><b>'+esc(a)+' (бірюзовий) / '+esc(b)+' (помаранчевий)</b></p>'+svg+'</svg>';
 $('modeltable').innerHTML='<div class="scroll"><table><thead><tr><th>Місто</th>'+months.map(m=>'<th>'+m+'</th>').join('')+'</tr></thead><tbody>'+[[a,L],[b,R]].map(([name,arr])=>'<tr><td>'+esc(name)+'</td>'+arr.map(v=>'<td>'+fmt(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 }}
['country','metric','b1','b2','b3','year1','year2','city1','city2'].forEach(id=>{if($(id))$(id).addEventListener('input',draw)});
if($('year1')){$('year1').value='2010';$('year2').value='2021'}if($('city1')){$('city1').value='Львів';$('city2').value='Харків'}draw();
const answers=[...document.querySelectorAll('textarea[data-answer]')],required=answers.filter(x=>!x.dataset.extra);
function update(){$('done').textContent='Заповнено '+required.filter(x=>x.value.trim()).length+' із '+required.length+' обов’язкових відповідей. Це не оцінка.'}
answers.forEach(x=>x.addEventListener('input',update));update();
$('export').addEventListener('click',()=>{if(!required.some(x=>x.value.trim())){$('done').textContent='Спершу заповніть принаймні одну відповідь.';return}
const txt=document.title+'\n\n'+answers.map(x=>x.dataset.answer+'\n'+(x.value.trim()||'[не заповнено]')).join('\n\n');const blob=new Blob([txt],{type:'text/plain;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='geo11-'+cfg.n+'-result.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);$('done').textContent='Файл відповідей збережено. Прикріпіть його до завдання Google Classroom.'});
