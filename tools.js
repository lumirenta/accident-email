// Two shared parts: the sending step, and the log of saved emails kept in this browser.
{
const {$,esc,toast}=kit,A=kit.apps;
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
// ---- Sending
const people=read('mail-people',{}),auto=!window.claude&&!!window.googleClient;
const split=t=>String(t||'').split(/[\s,;،؛]+/).filter(Boolean),good=e=>/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/.test(e);
for(const s of ['accident','debt','tax']){people[s]??={to:'',cc:''};
 $('send-'+s).innerHTML=`<h2 tabindex="-1">أرسل الإيميل</h2><div class="stack"><label>إيميل الشخص الأساسي<input id="to-${s}" dir="ltr" inputmode="email" autocomplete="off" placeholder="name@company.com"></label><label>نسخة إلى CC (اختياري)<input id="cc-${s}" dir="ltr" inputmode="email" autocomplete="off"></label></div>
<p class="note" id="mailNote-${s}" role="status"></p>
<div id="place-${s}" role="group" aria-label="مكان الصور والملفات" hidden><b>الصور والملفات:</b> <button data-place="in">داخل الإيميل</button><button data-place="att">مرفقات</button></div>
<button class="main big" id="open-${s}" style="margin-top:14px">${auto?'فتح الإيميل كاملًا في Gmail':'نسخ الإيميل وفتح Gmail'}</button>
<p class="note">${auto?'تفتح الرسالة في Gmail وفيها المستلم والعنوان والجدول والصور والمرفقات. راجعها ثم اضغط إرسال. أول مرة يطلب Google موافقتك.':'تفتح في Gmail رسالة فيها المستلم والعنوان. اضغط داخلها ثم Ctrl+V ليظهر الجدول والصور، ثم اضغط إرسال.'} <a id="link-${s}" target="_blank" rel="noopener noreferrer" hidden>لم تفتح الرسالة؟ اضغط هنا</a></p>
<div class="plate" id="rem-${s}" hidden><p></p><button id="get-${s}"></button></div>`;
 $('place-'+s).onclick=e=>{const m=e.target.dataset.place;if(m)A[s].place(m)};$('get-'+s).onclick=()=>fetchAll(s);
 for(const f of ['to','cc']){const i=$(f+'-'+s);i.value=people[s][f];i.oninput=()=>{people[s][f]=i.value.trim();write('mail-people',people);refresh(s)}}
 $('open-'+s).onclick=()=>ready(s,auto?'فتح رغم النقص':'إرسال رغم النقص',()=>{if(auto)return compose(s);const ok=kit.copy(A[s].plain(),A[s].html()),l=$('link-'+s);l.href=address(s);l.hidden=false;
  const a=document.createElement('a');a.href=l.href;a.target='_blank';a.rel='noopener noreferrer';document.body.append(a);a.click();a.remove();
  const n=window.claude?0:A[s].attachments().length;if(n)fetchAll(s,true);toast((ok?'تم نسخ الإيميل. الصقه في الرسالة بـ Ctrl+V.':'فتحت الرسالة، لكن النسخ لم يتم. انسخ الإيميل من أسفل الصفحة.')+(n?' المرفقات تنزل الآن على جهازك، اسحبها إلى الرسالة.':''),'حفظ في السجل',()=>keep(s))});}
// A web page may not put files into a Gmail message by itself, so the attachments are downloaded, each under its own name, ready to drag in.
let fetching=false;
async function fetchAll(s,quiet){if(fetching)return;fetching=true;const b=$('get-'+s),L=A[s].attachments(),used=new Set;let n=0;b.disabled=true;
 try{for(const f of L){let name=f.name.replace(/[\\/:*?"<>|]/g,' ').trim();for(let i=2;used.has(name);i++)name=f.name.replace(/(\.[^.]*)?$/,` ${i}$1`);used.add(name);await kit.save(name,f.blob);n++;if(!window.claude&&n<L.length)await new Promise(y=>setTimeout(y,400))}
  if(!quiet)toast(`تم تنزيل ${n} من المرفقات. اسحبها إلى رسالة Gmail.`)}catch(e){console.warn(e);toast(kit.noSave()||`نزل ${n} من ${L.length}. اضغط زر التنزيل مرة ثانية.`)}finally{fetching=false;b.disabled=false}}
const bad=s=>[...split(people[s].to),...split(people[s].cc)].filter(e=>!good(e));
function ready(s,label,fn){if(!split(people[s].to).length){$('to-'+s).focus();return toast('اكتب إيميل الشخص الأساسي أولًا.')}if(bad(s).length)return toast('راجع كتابة الإيميل: '+bad(s).join('، '));A[s].guard(label,fn)}
function address(s){const to=split(people[s].to),cc=split(people[s].cc),q=encodeURIComponent;
 return `https://mail.google.com/mail/?view=cm&fs=1&to=${q(to.join(','))}${cc.length?`&cc=${q(cc.join(','))}`:''}&su=${q(A[s].subject())}`}
function refresh(s){const b=bad(s),n=split(people[s].to).length;$('link-'+s).hidden=true;
 $('mailNote-'+s).textContent=b.length?'راجع كتابة: '+b.join('، '):n?'محفوظ على هذا المتصفح، ويظهر كل مرة. تقدر تعدله في أي وقت.':'اكتبه مرة واحدة وينحفظ. لأكثر من شخص افصل بينهم بفاصلة.';
 const F=A[s].attachments().map(f=>f.name),P=A[s].places();$('rem-'+s).hidden=auto||!F.length;$('rem-'+s).firstChild.textContent=`المرفقات: ${F.join('، ')}. ${window.claude?'نزّلها':'تنزل على جهازك عند فتح Gmail'}، ثم اسحبها إلى الرسالة أو اخترها من زر المشبك 📎.`;$('get-'+s).textContent=`تنزيل المرفقات (${F.length})`;
 $('place-'+s).hidden=!P.length;for(const b of $('place-'+s).querySelectorAll('button'))b.setAttribute('aria-pressed',P.length>0&&P.every(m=>m===b.dataset.place))}

// With a Google client id the whole message becomes a draft in the person's own Gmail and opens there, ready to send.
// gmail.html is the new tab: it brings Google's answer back to this page, waits, then moves on to the draft.
let pass=null,job=null;const line=auto&&new BroadcastChannel('gmail-send'),API='https://gmail.googleapis.com/';
function compose(s){const id=crypto.randomUUID(),page=new URL('gmail.html',location.href.split(/[?#]/)[0]).href;job={id,s};
 const live=pass&&pass.until>Date.now(),w=open(live?`${page}#state=${id}`:'https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:window.googleClient,redirect_uri:page,response_type:'token',scope:'https://www.googleapis.com/auth/gmail.compose',state:id}),'_blank');
 if(!w){job=null;return toast('المتصفح منع فتح النافذة. اسمح بالنوافذ المنبثقة لهذه الصفحة ثم اضغط مرة ثانية.')}if(live)draft(job)}
const tell=j=>{if(j.url||j.error)line.postMessage({to:j.id,url:j.url,error:j.error})};
if(auto)line.onmessage=({data:m})=>{const j=job;if(!j||m?.from!==j.id)return;if(m.error){j.error=m.error==='access_denied'?'لم تتم الموافقة في Google.':'لم يكتمل الدخول إلى Google.';toast(j.error);return tell(j)}
 if(m.token&&!j.busy){pass={token:m.token,until:Date.now()+Math.max(0,(+m.seconds||0)-120)*1000};draft(j)}else tell(j)};
async function draft(j){j.busy=true;const headers={Authorization:'Bearer '+pass.token},ask=async(u,o)=>{const r=await fetch(API+u,{...o,headers:{...headers,...o?.headers}});if(!r.ok)throw r.status;return r.json()};
 try{const made=await ask('upload/gmail/v1/users/me/drafts?uploadType=media',{method:'POST',headers:{'Content-Type':'message/rfc822'},body:await eml(j.s)});let who='0';try{who=(await ask('gmail/v1/users/me/profile')).emailAddress||who}catch{}
  j.url=`https://mail.google.com/mail/u/${encodeURIComponent(who)}/#drafts?compose=${encodeURIComponent(made.message.id)}`;const l=$('link-'+j.s);l.href=j.url;l.hidden=false;toast('الرسالة جاهزة في Gmail، ومحفوظة في المسودات.','حفظ في السجل',()=>keep(j.s))}
 catch(e){console.warn(e);if(e===401)pass=null;j.error=e===403?'رفض Google إنشاء الرسالة. تأكد من تفعيل Gmail API ومن الموافقة على الصلاحية.':e===413?'حجم المرفقات أكبر من المسموح في Gmail.':'لم تُنشأ الرسالة. جرّب مرة ثانية.';toast(j.error)}tell(j)}
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},lines=t=>t.replace(/.{76}/g,'$&\r\n'),utf=t=>new TextEncoder().encode(t);
function word(t){const out=[];let c='';for(const ch of t){if(utf(c+ch).length>42){out.push(c);c=''}c+=ch}out.push(c);return out.map(x=>`=?UTF-8?B?${b64(utf(x))}?=`).join('\r\n ')}
async function eml(s){const a='mix'+crypto.randomUUID(),r='rel'+crypto.randomUUID(),I=[];
 const html=A[s].html().replace(/src="data:(image\/(?:jpeg|png));base64,([^"]+)"/g,(_,t,d)=>{I.push([t,d]);return `src="cid:pic${I.length}@mail"`}),to=split(people[s].to).join(', '),cc=split(people[s].cc).join(', '),P=[];
 P.push(`To: ${to}\r\n${cc?`Cc: ${cc}\r\n`:''}Subject: ${word(A[s].subject().replace(/[\r\n]+/g,' '))}\r\nMIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary="${a}"\r\n\r\n--${a}\r\nContent-Type: multipart/related; boundary="${r}"\r\n\r\n--${r}\r\nContent-Type: text/html; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${lines(b64(utf(`<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"></head><body dir="rtl">${html}</body></html>`)))}\r\n`);
 I.forEach(([t,d],i)=>P.push(`--${r}\r\nContent-Type: ${t}\r\nContent-Transfer-Encoding: base64\r\nContent-ID: <pic${i+1}@mail>\r\nContent-Disposition: inline; filename="pic${i+1}.${t.slice(6)}"\r\n\r\n${lines(d)}\r\n`));P.push(`--${r}--\r\n`);
 for(const f of A[s].attachments()){const u=new Uint8Array(await f.blob.arrayBuffer()),n=encodeURIComponent(f.name).replace(/['()*]/g,c=>'%'+c.charCodeAt(0).toString(16));P.push(`--${a}\r\nContent-Type: ${/^[\w.+-]+\/[\w.+-]+$/.test(f.blob.type)?f.blob.type:'application/octet-stream'}\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename*=UTF-8''${n}\r\n\r\n${lines(b64(u))}\r\n`)}
 P.push(`--${a}--\r\n`);return new Blob(P,{type:'message/rfc822'})}

// ---- The log: IndexedDB, so pictures and files are kept too
let base;const db=()=>base??=new Promise((y,n)=>{const r=indexedDB.open('accident-email',1);r.onupgradeneeded=()=>r.result.createObjectStore('log',{keyPath:'id'});r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)}).catch(e=>{base=null;throw e});
const run=async(m,f)=>{const d=await db();return new Promise((y,n)=>{const t=d.transaction('log',m),q=f(t.objectStore('log'));t.oncomplete=()=>y(q?.result);t.onerror=t.onabort=()=>n(t.error)})};
const now={accident:null,debt:null,tax:null},NAME={accident:'حادث',debt:'مديونية',tax:'فاتورة ضريبية'};
kit.forget=s=>{const id=now[s];now[s]=null;return ()=>{now[s]=id}};
async function keep(s){const sum=A[s].summary();if(!sum.any)return toast('اكتب البيانات أولًا ثم احفظ.');
 try{let old=now[s]&&await run('readonly',o=>o.get(now[s]));const t=Date.now(),rec={id:old?.id||crypto.randomUUID(),type:s,made:old?.made||t,saved:t,subject:A[s].subject(),...sum,data:A[s].dump()};
  await run('readwrite',o=>o.put(rec));now[s]=rec.id;navigator.storage?.persist?.().catch(()=>{});toast(old?'تم تحديث السجل':'تم الحفظ في السجل','فتح السجل',()=>kit.show('log'))}
 catch(e){console.warn(e);toast(e?.name==='QuotaExceededError'?'مساحة المتصفح امتلأت. نزّل نسخة احتياطية ثم احذف سجلات قديمة.':'لم يُحفظ السجل. قد يكون المتصفح في وضع التصفح الخفي.')}}
for(const b of document.querySelectorAll('[data-save]'))b.onclick=()=>keep(b.dataset.save);
$('log').innerHTML=`<main><div class="grid logbar"><label>بحث<input id="logQ" type="search" placeholder="رقم العقد أو العميل أو اللوحة أو الرقم الضريبي"></label><label>النوع<select id="logT"><option value="">الكل</option><option value="accident">حوادث</option><option value="debt">مديونيات</option><option value="tax">فواتير ضريبية</option></select></label></div>
<p class="note" id="logN" role="status"></p><div id="logL"></div>
<div class="acts"><button id="logOut">تنزيل نسخة احتياطية</button><label class="pick small">استرجاع نسخة احتياطية<input type="file" id="logIn" accept=".json,application/json"></label></div>
<p class="note">السجل محفوظ على هذا المتصفح فقط، ولا يظهر على جهاز آخر. مسح بيانات المتصفح يحذفه، فنزّل نسخة احتياطية من وقت لآخر. النسخة فيها بيانات العملاء وصورهم، فاحفظها في مكان آمن.</p></main>`;
const day=t=>new Date(t).toLocaleString('ar-EG-u-nu-latn',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}),plainText=t=>String(t||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ');
let all=[];
async function list(){try{all=(await run('readonly',o=>o.getAll())).map(({data,...r})=>r).sort((a,b)=>b.saved-a.saved)}catch{all=[];$('logN').textContent='السجل غير متاح في هذا المتصفح.';$('logL').innerHTML='';return}paint()}
function paint(){const q=plainText($('logQ').value.trim()),t=$('logT').value,L=all.filter(r=>(!t||r.type===t)&&(!q||plainText([r.contract,r.client,r.plate,r.subject].join(' ')).includes(q)));
 $('logN').textContent=all.length?`${L.length} من ${all.length} سجل`:'لا توجد سجلات. اضغط «حفظ في السجل» أسفل أي قسم.';
 $('logL').innerHTML=L.map(r=>`<article class="rec ${r.type==='accident'?'acc':'debt'}"><div><b>${NAME[r.type]} <bdi>${esc(r.contract||('بدون رقم عقد'))}</bdi></b><span>${esc([r.client,r.plate,r.amount&&'المتبقي '+r.amount].filter(Boolean).join('، '))||'بدون بيانات'}</span><small>${esc(day(r.saved))}${r.missing?`، ناقص ${Number(r.missing)}`:r.check?'':'، مكتمل'}${r.check?`، يحتاج مراجعة ${Number(r.check)}`:''}</small></div><button data-open="${esc(r.id)}">فتح</button><button data-gone="${esc(r.id)}">حذف</button></article>`).join('')}
$('logQ').oninput=paint;$('logT').onchange=paint;
$('logL').onclick=async e=>{const d=e.target.dataset,id=d.open||d.gone;if(!id)return;const r=await run('readonly',o=>o.get(id));if(!r)return list();
 if(d.gone){await run('readwrite',o=>o.delete(id));for(const s in now)if(now[s]===id)now[s]=null;await list();return toast('تم حذف السجل','تراجع',async()=>{await run('readwrite',o=>o.put(r));list()})}
 const s=r.type,go=()=>{A[s].restore(r.data);now[s]=r.id;kit.show(s);toast('تم فتح السجل. التعديل عليه ينحفظ عند الضغط على حفظ في السجل.')};
 if(A[s].summary().any&&now[s]!==r.id)kit.ask({title:'فتح السجل',html:`<p>البيانات المكتوبة الآن في قسم ${{debt:'المديونية',tax:'الفاتورة الضريبية'}[s]||'الحادث'} ستُستبدل. احفظها في السجل أولًا لو تحتاجها.</p>`,label:'فتح السجل',go,back(){kit.show(s)}});else go()};
// Backup: one JSON file. Files inside records become data: text and back.
const toText=b=>new Promise((y,n)=>{const r=new FileReader;r.onload=()=>y(r.result);r.onerror=n;r.readAsDataURL(b)});
$('logOut').onclick=async()=>{try{const R=await run('readonly',o=>o.getAll());if(!R.length)return toast('السجل فاضي.');for(const r of R)for(const f of r.data.files||[])if(f.file)f.file={name:f.file.name,type:f.file.type,data:await toText(f.file)};
 await kit.save(`سجل الحوادث والمديونيات ${new Date().toLocaleDateString('en-CA')}.json`,new Blob([JSON.stringify({app:'accident-email',version:1,records:R})],{type:'application/json'}));toast('تم تنزيل النسخة الاحتياطية')}catch{toast(kit.noSave()||'لم يكتمل التنزيل. حاول مرة ثانية.')}};
// A backup is a file from outside: only known fields come in, as plain text, numbers and real pictures.
const txt=(v,n=2000)=>typeof v==='string'||typeof v==='number'?String(v).slice(0,n):'',int=v=>Number.isFinite(+v)?Math.max(0,Math.min(20000,+v)):0,img=v=>typeof v==='string'&&/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(v)?v:'';
const cleanFile=f=>{const o={id:int(f.id),name:txt(f.name,200),c:txt(f.c,10),kind:txt(f.kind,5),mode:f.mode==='att'?'att':'in',page:int(f.page),doc:!!f.doc,card:!!f.card,miss:!!f.miss,rot:int(f.rot)%4};if(f.src!=null){o.src=img(f.src);if(!o.src)return null;o.w=int(f.w)||1;o.h=int(f.h)||1}
 if(f.orig){const s=img(f.orig.src);if(s)o.orig={src:s,w:int(f.orig.w)||1,h:int(f.orig.h)||1,doc:!!f.orig.doc}}if(Array.isArray(f.q)&&f.q.length===4&&f.q.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>n>=0&&n<=1)))o.q=f.q.map(p=>[+p[0],+p[1]]);
 if(Array.isArray(f.plates))o.plates=f.plates.slice(0,10).map(p=>({digits:txt(p?.digits,10),latin:txt(p?.latin,10),arabic:txt(p?.arabic,20)}));
 if(f.file&&typeof f.file.data==='string'){const m=f.file.data.match(/^data:([\w.+-]*\/?[\w.+-]*);base64,([A-Za-z0-9+/]*=*)$/);if(m)o.file=new File([Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0))],txt(f.file.name,200),{type:m[1]})}return o};
$('logIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const j=JSON.parse(await f.text());if(j.app!=='accident-email'||!Array.isArray(j.records))throw 0;let n=0;
 for(const r of j.records){if(!A[r?.type]||!r.data)continue;const id=/^[\w-]{8,64}$/.test(r.id)?r.id:crypto.randomUUID(),old=await run('readonly',o=>o.get(id));if(old&&old.saved>=+r.saved)continue;
  const o={id,type:r.type,made:+r.made||Date.now(),saved:+r.saved||Date.now(),subject:txt(r.subject),contract:txt(r.contract,40),client:txt(r.client,200),plate:txt(r.plate,40),amount:txt(r.amount,40),missing:int(r.missing),check:int(r.check),any:true,data:A[r.type].clean(r.data,txt)};o.data.files=(Array.isArray(r.data.files)?r.data.files:[]).slice(0,200).map(cleanFile).filter(Boolean);await run('readwrite',s=>s.put(o));n++}
 await list();toast(`تم استرجاع ${n} سجل`)}catch(err){console.warn(err);toast('هذا الملف ليس نسخة احتياطية من السجل.')}};
kit.refresh=refresh;kit.list=list;refresh('accident');refresh('debt');refresh('tax');if(location.hash==='#log')kit.show('log');
}

// The moving 3D logo is loaded after everything else; people who ask for less motion keep the still picture.
{const L=document.getElementById('logo'),calm=matchMedia('(prefers-reduced-motion:reduce)'),go=()=>{if(calm.matches){L.src='logo3d-still.webp';return}const i=new Image();i.onload=()=>{if(!calm.matches)L.src=i.src};i.src='logo3d.webp'};
 calm.addEventListener('change',go);if(document.readyState==='complete')go();else addEventListener('load',go)}
