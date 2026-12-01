import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';import{join}from'node:path';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output',F=Math.floor;
const N=v=>[0,v],S=v=>[1,v],B=v=>[2,v],E=v=>[3,v],BL=[4],EV=E('#VALUE!'),EN=E('#NUM!'),ED=E('#DIV/0!'),ER=E('#REF!'),EA=E('#N/A'),EM=E('#NAME?'),EC=E('#CIRC!');
const PR={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
function tn(v){const k=v[0];if(k===0)return v;if(k===2)return N(v[1]?1:0);if(k===4)return N(0);const s=v[1].trim(),m=/^[+-]?(\d+(\.\d+)?|\.\d+)([eE][+-]?\d+)?(%?)$/.exec(s);if(!m)throw EV;const x=Number(m[4]?s.slice(0,-1):s);return N(m[4]?x/100:x)}
function ts(v){const k=v[0];if(k===3)throw v;return k===1?v[1]:k===4?'':k===2?(v[1]?'TRUE':'FALSE'):v[1]===0?'0':String(Number(v[1].toPrecision(15)))}
function tb(v){const k=v[0];if(k===2)return v;if(k===0)return B(v[1]?1:0);if(k===4)return B(0);const u=v[1].toUpperCase();if(u==='TRUE')return B(1);if(u==='FALSE')return B(0);throw EV}
function cm(a,b){if(a[0]===0)return a[1]<b[1]?-1:a[1]>b[1]?1:0;if(a[0]===1){const x=a[1].toLowerCase(),y=b[1].toLowerCase();return x<y?-1:x>y?1:0}return a[1]-b[1]}
function cv2(a,b){if(a[0]===4&&b[0]===4)return 0;const d=k=>k===0?N(0):k===1?S(''):B(0);if(a[0]===4)a=d(b[0]);if(b[0]===4)b=d(a[0]);return a[0]!==b[0]?(a[0]<b[0]?-1:1):cm(a,b)}
function dfc(y,m,d){y-=m<=2?1:0;const e=F((y>=0?y:y-399)/400),o=y-e*400;return e*146097+o*365+F(o/4)-F(o/100)+F((153*(m+(m>2?-3:9))+2)/5)+d-1-719468}
function cfd(z){z+=719468;const e=F((z>=0?z:z-146096)/146097),o=z-e*146097,y=F((o-F(o/1460)+F(o/36524)-F(o/146096))/365),d=o-(365*y+F(y/4)-F(y/100)),p=F((5*d+2)/153),m=p+(p<10?3:-9);return[y+e*400+(m<=2?1:0),m,d-F((153*p+2)/5)+1]}
function parse(f){let p=0;const sp=()=>{while(f[p]===' ')p++},pk=()=>{sp();return f[p]};
function ex(mp){let l=op();for(;;){sp();let o=f.substr(p,2);if(!PR[o])o=f[p];if(!PR[o]||PR[o]<mp)return l;p+=o.length;l=[10,o,l,ex(PR[o]+1)]}}
function op(){const c=pk();let x;if(c==='-'){p++;x=[8,op()]}else if(c==='+'){p++;x=[9,op()]}else x=pr();while(pk()==='%'){p++;x=[7,x]}return x}
function wd(){sp();const m=/^[A-Za-z0-9$]+/.exec(f.slice(p));p+=m[0].length;return m[0]}
function rf(w){const m=/^\$?([A-Za-z])\$?(\d+)$/.exec(w);if(!m)return null;const r=+m[2];return r>0&&r<1000?[m[1].toUpperCase().charCodeAt(0)-65,r]:null}
function pr(){const c=pk();
if(c==='('){p++;const e=ex(1);sp();p++;return e}
if(c==='"'){const m=/^"((?:[^"]|"")*)"/.exec(f.slice(p));p+=m[0].length;return[1,m[1].replace(/""/g,'"')]}
const nm=/^(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?/.exec(f.slice(p));if(nm){p+=nm[0].length;return[0,+nm[0]]}
const w=wd();
if(pk()==='('){p++;const A=[];if(pk()===')')p++;else for(;;){const q=pk();A.push(q===','||q===')'?[3]:ex(1));if(pk()===','){p++;continue}p++;break}return[11,w.toUpperCase(),A]}
const a=rf(w);
if(a){if(pk()===':'){p++;const b=rf(wd());return[6,Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]}return[5,a[0],a[1]]}
const u=w.toUpperCase();return u==='TRUE'?[2,1]:u==='FALSE'?[2,0]:[4]}
return ex(1)}
const key=(c,r)=>String.fromCharCode(65+c)+r;
function refs(n,o){const t=n[0];if(t===5)o.push(key(n[1],n[2]));else if(t===6){for(let r=n[2];r<=n[4];r++)for(let c=n[1];c<=n[3];c++)o.push(key(c,r))}else if(t===10){refs(n[2],o);refs(n[3],o)}else if(t===11)for(const a of n[2])refs(a,o);else if(t>6)refs(n[1],o)}
for(const id of readdirSync(I).sort()){
const cells=new Map(),order=[];
for(const line of readFileSync(join(I,id,'workbook.txt'),'utf8').split('\n')){const t=line.indexOf('\t');if(t<0)continue;const ref=line.slice(0,t),ct=line.slice(t+1);
if(ct[0]==='='){cells.set(ref,{f:parse(ct.slice(1))});order.push(ref)}else cells.set(ref,ct[0]==="'"?{v:S(ct.slice(1))}:ct==='TRUE'?{v:B(1)}:ct==='FALSE'?{v:B(0)}:/^-?\d+(\.\d+)?$/.test(ct)?{v:N(+ct)}:{v:S(ct)})}
const adj=new Map(),cyc=new Set();
for(const ref of order){const es=[];refs(cells.get(ref).f,es);adj.set(ref,es.filter(k=>cells.get(k)?.f))}
for(const ref of order){const seen=new Set(),st=[...adj.get(ref)];while(st.length){const w=st.pop();if(w===ref){cyc.add(ref);break}if(seen.has(w))continue;seen.add(w);for(const x of adj.get(w))st.push(x)}}
const memo=new Map();
function cv(ref){if(memo.has(ref))return memo.get(ref);const c=cells.get(ref);let v;if(!c)v=BL;else if(!c.f)v=c.v;else if(cyc.has(ref))v=EC;else try{v=ev(c.f)}catch(e){v=e}memo.set(ref,v);return v}
function rc(n){if(n[0]!==5&&n[0]!==6)return null;const ks=[];refs(n,ks);return[ks.map(cv),n[0]===5?1:n[3]-n[1]+1,n[0]===5?1:n[4]-n[2]+1]}
function lk(cs,v,ty){let f=-1;for(let i=0;i<cs.length;i++){const c=cs[i];if(c[0]!==v[0])continue;const d=cm(c,v);if(ty===0){if(d===0)return i}else if(ty>0){if(d>0)break;f=i}else{if(d<0)break;f=i}}return f}
const ei=n=>Math.trunc(tn(ev(n))[1]);
function ev(n){const t=n[0];let v;
if(t===0)v=N(n[1]);else if(t===1)v=S(n[1]);else if(t===2)v=B(n[1]);else if(t===3)v=BL;else if(t===4)throw EM;else if(t===5)v=cv(key(n[1],n[2]));else if(t===6)throw EV;
else if(t===7||t===8){const x=tn(ev(n[1]))[1],r=t===7?x/100:-x;if(!isFinite(r))throw EN;return N(r===0?0:r)}
else if(t===9)return ev(n[1]);
else if(t===10){const op=n[1];
if(PR[op]===1){const d=cv2(ev(n[2]),ev(n[3]));return B(op==='='?d===0:op==='<>'?d!==0:op==='<'?d<0:op==='>'?d>0:op==='<='?d<=0:d>=0)}
if(op==='&')return S(ts(ev(n[2]))+ts(ev(n[3])));
const a=tn(ev(n[2]))[1],b=tn(ev(n[3]))[1];let x;
if(op==='+')x=a+b;else if(op==='-')x=a-b;else if(op==='*')x=a*b;else if(op==='/'){if(b===0)throw ED;x=a/b}else{if(a===0&&b===0)throw EN;if(a===0&&b<0)throw ED;x=Math.pow(a,b)}
if(!isFinite(x))throw EN;return N(x===0?0:x)}
else v=ec(n);
if(v[0]===3)throw v;return v}
function ec(n){const A=n[2],na=A.length,fi='SUM,AVERAGE,MIN,MAX,COUNT,IF,VLOOKUP,INDEX,MATCH,CONCAT,LEFT,RIGHT,LEN,DATE,YEAR,MONTH,DAY'.split(',').indexOf(n[1]);
if(fi<0)throw EM;if(na<[1,1,1,1,1,2,3,2,2,1,1,1,1,3,1,1,1][fi]||na>[99,99,99,99,99,3,4,3,3,99,2,2,1,3,1,1,1][fi])throw EV;
if(fi<4){const ns=[];for(const a of A){const r=rc(a);if(r){for(const c of r[0]){if(c[0]===3)throw c;if(c[0]===0)ns.push(c[1])}}else ns.push(tn(ev(a))[1])}
if(fi>1){if(!ns.length)return N(0);let m=ns[0];for(const x of ns)m=fi===2?x<m?x:m:x>m?x:m;return N(m)}
let s=0;for(const x of ns)s+=x;if(!isFinite(s))throw EN;if(fi===0)return N(s);if(!ns.length)throw ED;return N(s/ns.length)}
if(fi===4){let c=0;for(const a of A){const r=rc(a);if(r){for(const x of r[0])if(x[0]===0)c++}else try{const v=ev(a);if(v[0]===0||v[0]===2)c++;else if(v[0]===1){tn(v);c++}}catch{}}return N(c)}
if(fi===5)return tb(ev(A[0]))[1]?ev(A[1]):na===3?ev(A[2]):B(0);
if(fi===6){const v=ev(A[0]);if(v[0]===4)throw EA;const r=rc(A[1]);if(!r)throw EV;const col=ei(A[2]),ap=na<4||tb(ev(A[3]))[1];if(col<1)throw EV;if(col>r[1])throw ER;const at=lk(r[0].filter((x,i)=>i%r[1]===0),v,ap?1:0);if(at<0)throw EA;return r[0][at*r[1]+col-1]}
if(fi===7){const r=rc(A[0]);if(!r)throw EV;let row,col;if(na===2){const x=ei(A[1]);if(r[2]===1&&r[1]>1){row=1;col=x}else{row=x;col=1}}else{row=ei(A[1]);col=ei(A[2])}if(row<1||col<1)throw EV;if(row>r[2]||col>r[1])throw ER;return r[0][(row-1)*r[1]+col-1]}
if(fi===8){const v=ev(A[0]);if(v[0]===4)throw EA;const r=rc(A[1]);if(!r)throw EV;const ty=na===3?Math.sign(ei(A[2])):1;if(r[2]>1&&r[1]>1)throw EA;const at=lk(r[0],v,ty);if(at<0)throw EA;return N(at+1)}
if(fi===9){let o='';for(const a of A){const r=rc(a);if(r){for(const c of r[0])o+=ts(c)}else o+=ts(ev(a))}return S(o)}
if(fi<12){const s=ts(ev(A[0])),c=na===2?ei(A[1]):1;if(c<0)throw EV;return S(fi===10?s.slice(0,c):s.slice(Math.max(0,s.length-c)))}
if(fi===12)return N(ts(ev(A[0])).length);
if(fi===13){const y=ei(A[0]),m=ei(A[1]),d=ei(A[2]);if(y<1900||y>9999)throw EN;const tm=y*12+(m-1),ny=F(tm/12),s=dfc(ny,tm-ny*12+1,1)+(d-1)+25569;if(s<61||s>2958465)throw EN;return N(s)}
const s=F(tn(ev(A[0]))[1]);if(s<61||s>2958465)throw EN;return N(cfd(s-25569)[fi-14])}
let out='';
for(const ref of order){const v=cv(ref);out+=ref+'\t'+(v[0]===4?'0':v[0]===0?String(v[1]===0?0:v[1]):v[0]===1?JSON.stringify(v[1]):v[0]===2?(v[1]?'TRUE':'FALSE'):v[1])+'\n'}
mkdirSync(join(O,id),{recursive:true});writeFileSync(join(O,id,'values.txt'),out)}
