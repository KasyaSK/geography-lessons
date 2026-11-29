import type { APIRoute } from 'astro';
import { bank } from '../../lib/quarter2-bank';
import { dbFrom, json, sameOrigin, hashToken } from '../../lib/core';
export const prerender=false;
const SALT='103a4a4cbfc51937d538673386461edf', HASH='1ffcc6408a72c6f7a1d7a5ecb2875b7db219a8be1d676b1ac41b3c2eb5d2b471';
const enc=new TextEncoder();
function hex(s:string){return Uint8Array.from(s.match(/../g)||[],x=>parseInt(x,16))}
async function passwordOK(pw:string){if(pw.length<16||pw.length>100)return false;const key=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:hex(SALT),iterations:150000},key,256));const expected=hex(HASH);let diff=0;for(let i=0;i<bits.length;i++)diff|=bits[i]^expected[i];return diff===0}
async function init(db:any){
 await db.prepare("CREATE TABLE IF NOT EXISTS quarter2_attempts (id TEXT PRIMARY KEY, exam TEXT NOT NULL, full_name TEXT NOT NULL, class_name TEXT NOT NULL, answers TEXT NOT NULL, marks TEXT NOT NULL, automatic_marks TEXT NOT NULL, total INTEGER NOT NULL, grade INTEGER NOT NULL, groups_json TEXT NOT NULL, duration INTEGER NOT NULL, submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, note TEXT NOT NULL DEFAULT '')").run();
 await db.prepare("CREATE TABLE IF NOT EXISTS quarter2_sessions (token_hash TEXT PRIMARY KEY, expires_at TEXT NOT NULL)").run();
}
function sessionToken(r:Request){return r.headers.get('cookie')?.split(';').map(s=>s.trim()).find(x=>x.startsWith('q2teacher='))?.slice(10)||''}
async function authorized(r:Request,db:any){const token=sessionToken(r);if(!/^[a-f0-9]{64}$/.test(token))return false;return !!(await db.prepare("SELECT token_hash FROM quarter2_sessions WHERE token_hash=? AND expires_at>datetime('now')").bind(await hashToken(token)).first())}
function shuffled(a:any[]){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function publicExam(e:any){return {id:e.id,grade:e.grade,title:e.title,scope:e.scope,groups:e.groups,q:e.q.map((q:any)=>{const p:any={id:q.id,t:q.t,p:q.p,g:q.g,points:q.points};switch(q.t){case 'choice':case 'multi':p.options=shuffled(q.o);p.limit=q.t==='choice'?1:q.k.length;break;case 'match':p.left=q.pairs.map((x:any)=>x[0]);p.options=shuffled([...new Set(q.pairs.map((x:any)=>x[1]))]);break;case 'number':p.labels=q.items.map((x:any)=>x[0]);break;case 'order':p.items=shuffled(q.items);if(p.items.every((x:any,i:number)=>x===q.items[i]))p.items.push(p.items.shift());break;case 'map':p.center=q.center;p.z=q.z;p.targets=q.targets.map((x:any)=>x[0]);break;}return p})}}
function dist(a:any,b:any){const rad=Math.PI/180,dl=(a[0]-b[0])*rad,do2=(a[1]-b[1])*rad;const v=Math.sin(dl/2)**2+Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin(do2/2)**2;return 12742*Math.asin(Math.sqrt(Math.min(1,Math.max(0,v))))}
function score(e:any,answers:any[]){if(!Array.isArray(answers)||answers.length!==e.q.length)throw Error('Кількість відповідей не відповідає роботі');return e.q.map((q:any,i:number)=>{const a=answers[i];let hit=0,den=1;switch(q.t){
 case 'choice':if(a!==null&&(!q.o.includes(a)))throw Error('Некоректна відповідь');hit=Number(a===q.k);break;
 case 'multi':if(!Array.isArray(a)||a.length>q.k.length||new Set(a).size!==a.length||a.some(x=>!q.o.includes(x)))throw Error('Некоректний множинний вибір');den=q.k.length;hit=Math.max(0,a.filter(x=>q.k.includes(x)).length-a.filter(x=>!q.k.includes(x)).length);break;
 case 'match':if(!Array.isArray(a)||a.length!==q.pairs.length||a.some(x=>x!==''&&!q.pairs.some((p:any)=>p[1]===x)))throw Error('Некоректна відповідність');den=q.pairs.length;hit=q.pairs.filter((p:any,j:number)=>a[j]===p[1]).length;break;
 case 'order':if(!Array.isArray(a)||a.length!==q.items.length||new Set(a).size!==a.length||a.some(x=>!q.items.includes(x)))throw Error('Некоректна послідовність');den=q.items.length;hit=q.items.filter((x:any,j:number)=>x===a[j]).length;break;
 case 'number':if(!Array.isArray(a)||a.length!==q.items.length||a.some(x=>typeof x!=='string'||x.length>40))throw Error('Некоректні числа');den=q.items.length;hit=q.items.filter((p:any,j:number)=>{const v=a[j].trim().replace(/\s/g,'').replace(',','.').replace('−','-');return /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(v)&&Math.abs(Number(v)-p[1])<=p[2]+1e-8}).length;break;
 case 'map':if(!Array.isArray(a)||a.length!==q.targets.length||a.some(x=>x!==null&&(!Array.isArray(x)||x.length!==2||!x.every(Number.isFinite)||Math.abs(x[0])>90||Math.abs(x[1])>180)))throw Error('Некоректні позначки');den=q.targets.length;hit=q.targets.filter((t:any,j:number)=>a[j]&&dist(a[j],[t[1],t[2]])<=t[3]).length;break;
 default:throw Error('Невідомий тип завдання')
 }return Math.max(0,Math.min(q.points,Math.round(q.points*hit/den)))})}
function summary(e:any,marks:number[]){const total=marks.reduce((a,b)=>a+b,0),groups=e.groups.map((label:string,g:number)=>({label,score:e.q.reduce((n:number,q:any,i:number)=>n+(q.g===g?marks[i]:0),0),max:12}));return {total,grade:Math.max(1,Math.round(total/3)),groups}}
function expected(q:any){if(q.t==='choice'||q.t==='multi')return q.k;if(q.t==='match')return q.pairs;if(q.t==='order')return q.items;if(q.t==='number')return q.items.map((x:any)=>[x[0],x[1]]);return q.targets.map((x:any)=>({name:x[0],lat:x[1],lng:x[2],radiusKm:x[3]}))}
export const GET:APIRoute=async({request,locals,url})=>{
 const exam=url.searchParams.get('exam')||'';
 if(exam){const e=Object.hasOwn(bank,exam)?bank[exam]:null;return e?json(publicExam(e)):json({error:'Роботу не знайдено'},404)}
 if(url.searchParams.get('mode')==='records'){try{const db=dbFrom(locals);await init(db);if(!await authorized(request,db))return json({error:'Увійдіть як учитель'},401);const result=await db.prepare("SELECT id,exam,full_name,class_name,marks,automatic_marks,total,grade,groups_json,duration,submitted_at,note FROM quarter2_attempts ORDER BY submitted_at DESC LIMIT 1500").all();return json({rows:result.results})}catch{return json({error:'Журнал недоступний'},503)}}
 if(url.searchParams.get('mode')==='detail'){try{const db=dbFrom(locals);await init(db);if(!await authorized(request,db))return json({error:'Увійдіть як учитель'},401);const row=await db.prepare("SELECT * FROM quarter2_attempts WHERE id=?").bind(url.searchParams.get('id')||'').first();if(!row)return json({error:'Запис не знайдено'},404);const e=bank[row.exam];return json({row,questions:e.q.map((q:any)=>({id:q.id,p:q.p,points:q.points,expected:expected(q)}))})}catch{return json({error:'Не вдалося відкрити роботу'},503)}}
 return json({exams:Object.values(bank).map((e:any)=>({id:e.id,grade:e.grade,title:e.title,scope:e.scope}))})
};
export const POST:APIRoute=async({request,locals})=>{
 if(!sameOrigin(request))return json({error:'Недійсне джерело запиту'},403);
 let b:any;try{const raw=await request.text();if(raw.length>45000)return json({error:'Запит завеликий'},413);b=JSON.parse(raw)}catch{return json({error:'Некоректні дані'},400)}
 try{const db=dbFrom(locals);await init(db);
 if(b.action==='login'){if(!await passwordOK(String(b.password||'')))return json({error:'Неправильний код'},401);const token=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');await db.prepare("DELETE FROM quarter2_sessions WHERE expires_at<=datetime('now')").run();await db.prepare("INSERT INTO quarter2_sessions VALUES(?,datetime('now','+8 hours'))").bind(await hashToken(token)).run();const r=json({ok:true});r.headers.set('Set-Cookie','q2teacher='+token+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800');return r}
 if(b.action==='logout'){const token=sessionToken(request);if(token)await db.prepare("DELETE FROM quarter2_sessions WHERE token_hash=?").bind(await hashToken(token)).run();const r=json({ok:true});r.headers.set('Set-Cookie','q2teacher=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0');return r}
 if(b.action==='adjust'){if(!await authorized(request,db))return json({error:'Увійдіть як учитель'},401);const row=await db.prepare("SELECT exam FROM quarter2_attempts WHERE id=?").bind(String(b.id||'')).first();if(!row)return json({error:'Запис не знайдено'},404);const e=bank[row.exam],marks=b.marks;if(!Array.isArray(marks)||marks.length!==e.q.length||marks.some((v:any,i:number)=>!Number.isInteger(v)||v<0||v>e.q[i].points))return json({error:'Перевірте бали'},400);const s=summary(e,marks);await db.prepare("UPDATE quarter2_attempts SET marks=?,total=?,grade=?,groups_json=?,note=? WHERE id=?").bind(JSON.stringify(marks),s.total,s.grade,JSON.stringify(s.groups),String(b.note||'').slice(0,500),b.id).run();return json({ok:true,...s})}
 if(b.action!=='submit')return json({error:'Невідома дія'},400);
 const e=Object.hasOwn(bank,String(b.exam))?bank[b.exam]:null,id=String(b.id||''),name=String(b.name||'').trim().replace(/\s+/g,' '),cls=String(b.className||'').toUpperCase().trim(),duration=Math.round(Number(b.duration)||0);
 if(!e||!/^[a-f0-9-]{36}$/i.test(id)||name.length>100||!(/^\p{L}[\p{L}’'\-]*(?: \p{L}[\p{L}’'\-]*)+$/u.test(name))||!new RegExp('^'+e.grade+'(?:-[А-ЯІЇЄҐ])?$').test(cls)||duration<0||duration>86400)return json({error:'Перевірте ім’я, прізвище, клас і дані спроби'},400);
 let marks:number[];try{marks=score(e,b.answers)}catch(err:any){return json({error:err.message},400)}
 const s=summary(e,marks),answers=JSON.stringify(b.answers);
 await db.prepare("INSERT OR IGNORE INTO quarter2_attempts(id,exam,full_name,class_name,answers,marks,automatic_marks,total,grade,groups_json,duration) VALUES(?,?,?,?,?,?,?,?,?,?,?)").bind(id,e.id,name,cls,answers,JSON.stringify(marks),JSON.stringify(marks),s.total,s.grade,JSON.stringify(s.groups),duration).run();
 const row=await db.prepare("SELECT exam,full_name,class_name,answers,total,grade,groups_json,submitted_at FROM quarter2_attempts WHERE id=?").bind(id).first();
 if(!row||row.exam!==e.id||row.full_name!==name||row.class_name!==cls||row.answers!==answers)return json({error:'Конфлікт ідентифікатора спроби'},409);
 return json({saved:true,grade:row.grade,total:row.total,groups:JSON.parse(row.groups_json),submittedAt:row.submitted_at});
 }catch(e){console.error('quarter2 request failed');return json({error:'Сервер не підтвердив запис. Не закривайте сторінку; повторіть спробу.'},503)}
};
