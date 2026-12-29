// The tab between the form and Gmail. It passes Google's answer to the form page, then opens the draft.
{const q=new URLSearchParams(location.hash.slice(1)),id=q.get('state'),t=document.getElementById('t'),line=new BroadcastChannel('gmail-send');
history.replaceState(null,'',location.pathname);
let heard=false;line.onmessage=({data:m})=>{if(m?.to!==id)return;heard=true;if(typeof m.url==='string'&&m.url.startsWith('https://mail.google.com/'))location.replace(m.url);else if(m.error)t.textContent=m.error+' أغلق هذه النافذة وارجع للصفحة.'};
if(!id)t.textContent='افتح هذه الصفحة من زر الإرسال.';else{line.postMessage({from:id,token:q.get('access_token'),seconds:q.get('expires_in'),error:q.get('error')});
setTimeout(()=>{if(!heard)t.textContent='أخذت الرسالة وقتًا أطول من المعتاد. ارجع لصفحة البرنامج واضغط الزر مرة ثانية.'},60000)}}
