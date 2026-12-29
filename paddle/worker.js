// PaddleOCR (PP-OCRv5 mobile, Arabic) in a worker: finds lines of text, then reads each one. Nothing leaves the browser.
importScripts('ort.wasm.min.js');ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=new URL('./',location.href).href;ort.env.logLevel='error';
const make=u=>ort.InferenceSession.create(new URL(u,location.href).href,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
let det,rec,dict;const finder=()=>det??=make('det.onnx'),reader=()=>rec??=Promise.all([make('ar.onnx'),dict??=fetch('ar.txt').then(r=>r.text()).then(t=>['',...t.replace(/\r/g,'').replace(/\n$/,'').split('\n'),' '])]);
// Pixels to a tensor, blue first as the models were trained.
function tensor(d,W,H,mean,std){const n=W*H,o=new Float32Array(n*3);for(let c=0;c<3;c++){const m=mean[c],s=std[c],z=2-c;for(let i=0;i<n;i++)o[c*n+i]=(d[i*4+z]/255-m)/s}return new ort.Tensor('float32',o,[1,3,H,W])}
// The smallest rotated box around a set of points.
function box(P){P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const x=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=L=>{const h=[];for(const p of L){while(h.length>1&&x(h.at(-2),h.at(-1),p)<=0)h.pop();h.push(p)}h.pop();return h},H=[...half(P),...half([...P].reverse())];if(H.length<3)return null;let best=null;
 for(let i=0;i<H.length;i++){const a=H[i],b=H[(i+1)%H.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!l)continue;const u=[(b[0]-a[0])/l,(b[1]-a[1])/l];let p=1e9,q=-1e9,r=1e9,s=-1e9;for(const h of H){const m=h[0]*u[0]+h[1]*u[1],n=-h[0]*u[1]+h[1]*u[0];p=Math.min(p,m);q=Math.max(q,m);r=Math.min(r,n);s=Math.max(s,n)}const A=(q-p)*(s-r);if(!best||A<best.A)best={A,u,c:[(p+q)/2,(r+s)/2],w:q-p,h:s-r}}
 let {u,c,w,h}=best;const X=c[0]*u[0]-c[1]*u[1],Y=c[0]*u[1]+c[1]*u[0];let a=Math.atan2(u[1],u[0]);while(a>Math.PI/4){a-=Math.PI/2;[w,h]=[h,w]}while(a<-Math.PI/4){a+=Math.PI/2;[w,h]=[h,w]}return {x:X,y:Y,w,h,a}}
async function find({d,W,H}){const s=await finder(),r=await s.run({[s.inputNames[0]]:tensor(d,W,H,[.485,.456,.406],[.229,.224,.225])}),p=r[s.outputNames[0]].data,seen=new Uint8Array(W*H),st=new Int32Array(W*H),out=[];
 for(let i=0;i<p.length;i++){if(seen[i]||p[i]<=.3)continue;let top=0,n=0,sum=0;const E=[];st[top++]=i;seen[i]=1;while(top){const j=st[--top],x=j%W,y=(j-x)/W;n++;sum+=p[j];let edge=false;for(const [k,ok] of [[j-1,x>0],[j+1,x<W-1],[j-W,y>0],[j+W,y<H-1]])if(!ok||p[k]<=.3)edge=true;else if(!seen[k]){seen[k]=1;st[top++]=k}if(edge)E.push([x,y])}
  if(n<12||sum/n<.5)continue;const b=box(E);if(!b)continue;b.w++;b.h++;const g=b.w*b.h*1.6/(2*(b.w+b.h));b.w+=2*g;b.h+=2*g;if(b.h>5&&b.w>5)out.push(b)}return out}
async function read(list){const [s,D]=await reader(),out=[];for(const {d,W,H} of list){const r=(await s.run({[s.inputNames[0]]:tensor(d,W,H,[.5,.5,.5],[.5,.5,.5])}))[s.outputNames[0]],[,T,C]=r.dims,p=r.data,L=[];let last=0;
  for(let t=0;t<T;t++){let k=0,m=-1;for(let c=0,o=t*C;c<C;c++)if(p[o+c]>m){m=p[o+c];k=c}if(k&&k!==last)L.push([D[k]??'',(t+.5)/T,m]);last=k}out.push(L)}return out}
onmessage=async({data:{id,job,arg}})=>{try{const r=job==='warm'?(await(arg==='det'?finder():reader()),1):job==='find'?await find(arg):await read(arg);postMessage({id,r})}catch(e){postMessage({id,e:String(e?.message||e)})}};
