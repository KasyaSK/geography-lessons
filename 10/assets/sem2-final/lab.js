
const cfg=JSON.parse(document.getElementById('cfg').textContent), $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
const fmt=v=>v===null||v===undefined?'н/д':Number(v).toLocaleString('uk-UA',{maximumFractionDigits:2});
const pct=(v,t)=>v===null||v===undefined||!t?null:v/t*100;
const bar=(v,max,cl)=>'<div class="bar '+cl+'"><span style="width:'+Math.max(0,Math.min(100,(v||0)/max*100))+'%"></span><strong>'+esc(fmt(v))+'</strong></div>';
function draw(){const a=$('a').value,b=$('b').value;if(a===b){$('model').innerHTML='<p>Оберіть дві різні країни.</p>';return}
 if(cfg.n===66){let A=cfg.euro[a],B=cfg.euro[b];let out='<p><b>'+esc(cfg.names[a])+' (бірюзовий) / '+esc(cfg.names[b])+' (золотий)</b> · частка у переробній промисловості, %</p>';
  for(const [s,k] of Object.entries(cfg.sectors)){if(s==='C')continue;const av=pct(A[s],A.C),bv=pct(B[s],B.C);out+='<div class="barrow"><b>'+esc(k)+'</b><div class="stack">'+bar(av,100,'')+bar(bv,100,'second')+'</div></div>'} $('model').innerHTML=out;
 }else{let A=cfg.world[a],B=cfg.world[b];let out='<p><b>'+esc(A.name)+' (бірюзовий) / '+esc(B.name)+' (золотий)</b></p>';for(const [key,label] of [['urb','Міські жителі, %'],['ag','Сільське господарство, % ВВП'],['industry','Промисловість, % ВВП'],['service','Послуги, % ВВП'],['internet','Інтернет, %']]){out+='<div class="barrow"><b>'+esc(label)+'</b><div class="stack">'+bar(A[key],100,'')+bar(B[key],100,'second')+'</div></div>'}
  if($('w1')){const w=[+$('w1').value,+$('w2').value,+$('w3').value],sum=w.reduce((x,y)=>x+y,0);['w1','w2','w3'].forEach((id,i)=>$(id+'v').textContent=w[i]);const index=d=>!sum||['urb','service','internet'].some(k=>d[k]==null)?null:(d.urb*w[0]+d.service*w[1]+d.internet*w[2])/sum;out+='<p>Навчальний умовний індекс (0–100): '+esc(A.name)+' — <b>'+fmt(index(A))+'</b>; '+esc(B.name)+' — <b>'+fmt(index(B))+'</b>. Це не прогноз, не вимір реальної якості партнерства.</p>'} $('model').innerHTML=out}
}
['a','b','w1','w2','w3'].forEach(id=>{const e=$(id);if(e)e.addEventListener('input',draw)});$('b').selectedIndex=1;draw();
const answers=[...document.querySelectorAll('textarea[data-answer]')];
function update(){let n=answers.filter(x=>x.value.trim()).length;$('done').textContent='Заповнено '+n+' із '+answers.length+' відповідей. Це не оцінка.'}answers.forEach(x=>x.addEventListener('input',update));update();
$('export').addEventListener('click',()=>{let n=answers.filter(x=>x.value.trim()).length;if(!n){$('done').textContent='Спершу заповніть принаймні одну відповідь.';return}let txt=document.title+'\n\n'+answers.map((x,i)=>x.dataset.answer+'\n'+(x.value.trim()||'[не заповнено]')).join('\n\n');const blob=new Blob([txt],{type:'text/plain;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='geo10-'+cfg.n+'-result.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);$('done').textContent='Збережено файл відповідей. Прикріпіть його до завдання у вашому Google Classroom.'});
