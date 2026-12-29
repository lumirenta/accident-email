// Shared by every section: the contract number rule and the email table.
{
// Every contract number is the letter A and ten digits. A missing or small letter is put right.
window.contractA=v=>{const t=String(v??'').normalize('NFKC').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\s-]/g,'').replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776);return /^\d{10}$/.test(t)?'A'+t:/^[aA]\d+$/.test(t)?'A'+t.slice(1):String(v??'').trim()};
window.isContract=v=>/^A\d{10}$/.test(v);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),W=660;
// Email programs need tables, fixed widths, bgcolor and inline styles; no rounded corners or grids.
const face="font-family:'Dubai','Segoe UI',Tahoma,Arial,sans-serif;",show=t=>`<span dir="auto">${esc(t)}</span>`,dash='<span style="color:#7d8894">—</span>';
const table=(h,x='')=>`<table dir="rtl" width="${W}" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;width:${W}px;${x}">${h}</table>`;
const td=(t,w,bg,x,a='')=>`<td ${a} width="${w}" ${bg?`bgcolor="${bg}"`:''} valign="middle" align="right" style="${face}${bg?`background:${bg};`:''}text-align:right;${x}">${t}</td>`;
const bar=cells=>table(`<tr>${cells.map(([w,c,h])=>`<td width="${w}" height="${h}" bgcolor="${c}" style="background:${c};height:${h}px;font-size:0;line-height:0">&nbsp;</td>`).join('')}</tr>`);
const p=(t,m='0 0 14px')=>`<p dir="rtl" style="${face}font-size:16px;color:#000;margin:${m}">${t}</p>`;
// theme: {dark, line, ink, soft, faint}; head and strip: {label, v, bg, ink, soft}; blocks: {title, rows:[{label, v, html, ink}]}
function build({theme:T,title,head,rule,strip,blocks,notes}){const small='font-size:14px;font-weight:normal;',edge=`border-left:2px solid ${T.dark};border-right:2px solid ${T.dark};`;
 let h=table(`<tr>${td(`<span style="font-size:21px;font-weight:bold;color:#ffffff">${title}</span>`,'40%',T.dark,'padding:16px 18px;color:#ffffff')}${head.map(r=>td(`<span style="${small}color:${T.faint}">${esc(r.label)}</span><br><span style="font-size:17px;font-weight:bold;color:#ffffff">${r.v?show(r.v):'—'}</span>`,Math.round(60/head.length)+'%',T.dark,`padding:12px 14px;color:#ffffff;border-right:1px solid ${T.faint}`)).join('')}</tr>`)+bar(rule);
 if(strip.length)h+=table(`<tr>${strip.map((r,i)=>td(`<span style="${small}color:${r.soft||T.soft}">${esc(r.label)}</span><br><span style="font-size:23px;font-weight:bold;color:${r.ink||T.ink}">${r.html||(r.v?show(r.v):'—')}</span>`,Math.round(100/strip.length)+'%',r.bg||T.pale,`padding:13px 18px;color:${r.ink||T.ink};${i?`border-right:1px solid ${T.line};`:''}border-bottom:2px solid ${T.dark}`)).join('')}</tr>`,edge);
 const lab=(r,x,w,a='')=>td(esc(r.label),w,T.pale,`padding:9px 12px;font-size:15px;color:${T.soft};border-bottom:1px solid ${T.line};${x}`,a),vl=(r,w,a='')=>td(r.html||(r.v?show(r.v):dash),w,'#ffffff',`padding:9px 12px;font-size:16px;font-weight:bold;color:${r.ink||T.ink};border-bottom:1px solid ${T.line};border-right:1px solid ${T.line}`,a);
 const long=r=>r.label.length>30,wide=r=>long(r)||(r.v||'').length>30;
 const one=r=>`<tr>${lab(r,'',long(r)?'50%':'23%',long(r)?'colspan="2"':'')}${vl(r,long(r)?'50%':'77%',`colspan="${long(r)?2:3}"`)}</tr>`;
 let rows='';for(const b of blocks){if(!b.rows.length)continue;rows+=`<tr>${td(`<span style="font-size:16px;font-weight:bold;color:#ffffff">${esc(b.title)}</span>`,'100%',T.band,`padding:8px 14px;color:#ffffff;border-bottom:1px solid ${T.dark}`,'colspan="4"')}</tr>`;let hold=null;
  for(const r of b.rows){if(wide(r)){if(hold){rows+=one(hold);hold=null}rows+=one(r)}else if(hold){rows+=`<tr>${lab(hold,'','23%')}${vl(hold,'27%')}${lab(r,`border-right:2px solid ${T.dark}`,'23%')}${vl(r,'27%')}</tr>`;hold=null}else hold=r}if(hold)rows+=one(hold)}
 if(rows)h+=table(rows,edge);
 const N=notes.split('\n').map(s=>s.trim()).filter(Boolean);if(N.length)h+=table(`<tr>${td(`<span style="font-size:16px;font-weight:bold;color:${T.dark}">ملاحظات</span>${N.map(t=>`<br><span style="font-size:15px;color:${T.ink}">${esc(t)}</span>`).join('')}`,'100%','#fff8e6','padding:12px 16px;line-height:1.8')}</tr>`,edge);
 return h+bar([['100%',T.dark,4]])}
const wrap=h=>`<div dir="rtl" style="${face}font-size:16px;color:#000;text-align:right">${h}</div>`;
const pics=(title,list,max=W)=>list.length?p(`<b>${title}</b>`,'20px 0 8px')+list.map(f=>`<p style="margin:0 0 10px"><img src="${f.src}" width="${f.width}" height="${Math.round(f.width*f.h/f.w)}" alt="${title}"></p>`).join(''):'';
window.layout={build,p,wrap,pics,W};
}
