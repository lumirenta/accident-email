// Reads a spreadsheet away from the page. The library sees untrusted files, so the page ends this worker after each one.
importScripts('xlsx.full.min.js');
onmessage=e=>{try{
 const wb=XLSX.read(e.data,{type:'array',cellNF:true,cellHTML:false,cellFormula:false,sheetRows:400}),out=[],p=n=>String(n).padStart(2,'0');
 for(const name of wb.SheetNames.slice(0,6)){const ws=wb.Sheets[name];if(!ws||!ws['!ref'])continue;const g=XLSX.utils.decode_range(ws['!ref']),rows=[];
  for(let r=g.s.r;r<=Math.min(g.e.r,g.s.r+399);r++){const row=[];
   for(let c=g.s.c;c<=Math.min(g.e.c,g.s.c+40);c++){const x=ws[XLSX.utils.encode_cell({r,c})];if(!x||x.v==null||x.t==='e')continue;let t=String(x.w??x.v);
    if(x.t==='n'&&x.z&&XLSX.SSF.is_date(x.z)){const d=XLSX.SSF.parse_date_code(x.v);if(d)t=[x.v>=1?`${d.y}/${p(d.m)}/${p(d.d)}`:'',x.v%1?`${p(d.H)}:${p(d.M)}`:''].filter(Boolean).join(' ')}
    else if(x.t==='n')t=Number.isInteger(x.v)?String(x.v):String(Math.round(x.v*100)/100);
    if(t.trim())row.push({x:c,t:t.trim()})}
   if(row.length)rows.push(row)}
  out.push(rows)}
 postMessage({sheets:out})}catch(err){postMessage({error:String(err)})}};
