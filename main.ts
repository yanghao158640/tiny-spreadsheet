import*as fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output',F=Math.floor,mn=Math.min,mx=Math.max,sg=Math.sign,U=s=>s.toUpperCase(),th=e=>{throw e};
const N=v=>[0,v],S=v=>[1,v],B=v=>[2,v],E=v=>[3,v],BL=[4],[EV,EN,ED,ER,EA,EM,EC]='#VALUE!,#NUM!,#DIV/0!,#REF!,#N/A,#NAME?,#CIRC!'.split(',').map(E);
const OPS=['=','<>','<','>','<=','>=','&','+','-','*','/','^'],tn=v=>{const k=v[0];if(k!==1)return k===0?v:N(v[1]?1:0);const s=v[1].trim(),m=/^[+-]?(\d+(\.\d+)?|\.\d+)(e[+-]?\d+)?(%?)$/i.exec(s);if(!m)th(EV);return N(Number(m[4]?s.slice(0,-1):s)/(m[4]?100:1))},ts=v=>{const k=v[0];if(k===3)th(v);return k===1?v[1]:k===2?(v[1]?'TRUE':'FALSE'):k===4?'':String(Number(v[1].toPrecision(15)))},tb=v=>{const k=v[0];if(k!==1)return k===2?v:B(v[1]?1:0);const u=U(v[1]);if(u!=='TRUE'&&u!=='FALSE')th(EV);return B(u==='TRUE'?1:0)},cm=(a,b)=>{if(a[0]===0)return sg(a[1]-b[1]);if(a[0]===1){const x=a[1].toLowerCase(),y=b[1].toLowerCase();return x<y?-1:+(x>y)}return a[1]-b[1]},cv2=(a,b)=>{if(a[0]===4&&b[0]===4)return 0;const d=[N(0),S(''),B(0)];if(a[0]===4)a=d[b[0]];if(b[0]===4)b=d[a[0]];return a[0]-b[0]||cm(a,b)},parse=f=>{let p=0;const pk=()=>{while(f[p]===' ')p++;return f[p]},ex=(mp=1)=>{let l=op();for(;;){pk();let o=f.substr(p,2),q=OPS.indexOf(o);if(q<0)q=OPS.indexOf(o=f[p]);if(q<0)return l;const pr=q<6?1:q===6?2:q<9?3:q<11?4:5;if(pr<mp)return l;p+=o.length;l=[10,q,l,ex(pr+1)]}},op=()=>{let x=pk()==='-'?(p++,[8,op()]):pk()==='+'?(p++,[9,op()]):pr();while(pk()==='%'){p++;x=[7,x]}return x},wd=()=>{pk();const m=/^[A-Za-z0-9$]+/.exec(f.slice(p));p+=m[0].length;return m[0]},rf=w=>{const m=/^\$?([A-Za-z])\$?(\d+)$/.exec(w);if(!m)return null;const r=+m[2];return r>0&&r<1000?[U(m[1]).charCodeAt(0)-65,r]:null},pr=()=>{const c=pk();
if(c==='('){p++;const e=ex();p++;return e}
if(c==='"'){const m=/^"((?:[^"]|"")*)"/.exec(f.slice(p));p+=m[0].length;return[1,m[1].replace(/""/g,'"')]}
const nm=/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(f.slice(p));if(nm){p+=nm[0].length;return[0,+nm[0]]}
const w=wd();
if(pk()==='('){p++;const A=[];while(pk()!==')'){if(pk()===','){A.push([3]);p++;continue}A.push(ex());if(pk()===',')p++}p++;return[11,U(w),A]}
const a=rf(w);
if(a){if(pk()===':'){p++;const b=rf(wd());return[6,mn(a[0],b[0]),mn(a[1],b[1]),mx(a[0],b[0]),mx(a[1],b[1])]}return[5,a[0],a[1]]}
const u=U(w);return u==='TRUE'?[2,1]:u==='FALSE'?[2,0]:[4]};
return ex()},key=(c,r)=>String.fromCharCode(65+c)+r,refs=(n,o)=>{const t=n[0];if(t===5)o.push(key(n[1],n[2]));else if(t===6){for(let r=n[2];r<=n[4];r++)for(let c=n[1];c<=n[3];c++)o.push(key(c,r))}else for(const a of t===10?[n[2],n[3]]:t===11?n[2]:t>6?[n[1]]:[])refs(a,o)};
for(const id of fs.readdirSync(I).sort()){
const cells=new Map,order=[];
for(const line of fs.readFileSync(I+'/'+id+'/workbook.txt','utf8').split('\n')){const t=line.indexOf('\t');if(t<0)continue;const ref=line.slice(0,t),ct=line.slice(t+1);
cells.set(ref,ct[0]==='='?parse(ct.slice(1)):ct[0]==="'"?S(ct.slice(1)):ct==='TRUE'?B(1):ct==='FALSE'?B(0):/^-?\d+(\.\d+)?$/.test(ct)?N(+ct):S(ct));ct[0]==='='&&order.push(ref)}
const fset=new Set(order),adj=new Map,cyc=new Set;
for(const ref of order){const es=[];refs(cells.get(ref),es);adj.set(ref,es.filter(k=>fset.has(k)))}
for(const ref of order){const seen=new Set,st=[...adj.get(ref)];while(st.length){const w=st.pop();if(w===ref){cyc.add(ref);break}if(seen.has(w))continue;seen.add(w);st.push(...adj.get(w))}}
const memo=new Map,cv=ref=>{if(!memo.has(ref)){const c=cells.get(ref);let v;try{v=!c?BL:!fset.has(ref)?c:cyc.has(ref)?EC:ev(c)}catch(e){v=e}memo.set(ref,v)}return memo.get(ref)},rc=n=>{if(n[0]<5||n[0]>6)return null;const ks=[],w=n[0]===5?1:n[3]-n[1]+1;refs(n,ks);return[ks.map(cv),w,ks.length/w]},lk=(cs,v,ty)=>{let f=-1;for(const[i,c]of cs.entries()){if(c[0]!==v[0])continue;const d=cm(c,v);if(!ty){if(!d)return i}else if(ty>0?d>0:d<0)break;else f=i}return f},ei=n=>Math.trunc(tn(ev(n))[1]),ev=n=>{const t=n[0];let v;
if(t<3)v=[N,S,B][t](n[1]);else if(t===3)v=BL;else if(t===5)v=cv(key(n[1],n[2]));else if(t<7)th(t===4?EM:EV);
else if(t<10){if(t===9)return ev(n[1]);const x=tn(ev(n[1]))[1],r=t===7?x/100:-x;if(!isFinite(r))th(EN);return N(r===0?0:r)}
else if(t===10){const q=n[1];
if(q<6){const d=cv2(ev(n[2]),ev(n[3]));return B([!d,!!d,d<0,d>0,d<1,d>-1][q])}
if(q===6)return S(ts(ev(n[2]))+ts(ev(n[3])));
const a=tn(ev(n[2]))[1],b=tn(ev(n[3]))[1],x=q===7?a+b:q===8?a-b:q===9?a*b:q===10?a/b:Math.pow(a,b);
if(q===10&&b===0)th(ED);if(q===11&&a===0&&b<=0)th(b?ED:EN);if(!isFinite(x))th(EN);return N(x===0?0:x)}
else v=ec(n);
if(v[0]===3)th(v);return v},ec=n=>{const A=n[2],na=A.length,[a0,a1,a2,a3]=A,fi='SUM,AVERAGE,MIN,MAX,COUNT,IF,VLOOKUP,INDEX,MATCH,CONCAT,LEFT,RIGHT,LEN,DATE,YEAR,MONTH,DAY'.split(',').indexOf(n[1]),MN='11111232211113111',MX='99999343392213111';
if(fi<0)th(EM);if(na<+MN[fi]||MX[fi]!=='9'&&na>+MX[fi])th(EV);
if(fi<4){const ns=[];for(const a of A){const r=rc(a);if(r){for(const c of r[0])if(c[0]===3)th(c);else if(c[0]===0)ns.push(c[1])}else ns.push(tn(ev(a))[1])}
if(fi>1)return N(ns.length?fi===2?mn(...ns):mx(...ns):0);
const s=ns.reduce((a,b)=>a+b,0);if(!isFinite(s))th(EN);return N(fi===0?s:ns.length?s/ns.length:th(ED))}
if(fi===4){let c=0;for(const a of A){const r=rc(a);if(r)c+=r[0].filter(x=>!x[0]).length;else try{const v=ev(a);if(v[0]!==4&&(v[0]!==1||tn(v)))c++}catch{}}return N(c)}
if(fi===5)return tb(ev(a0))[1]?ev(a1):na===3?ev(a2):B(0);
if(fi===6){const v=ev(a0);if(v[0]===4)th(EA);const r=rc(a1);if(!r)th(EV);const col=ei(a2),ap=na<4||tb(ev(a3))[1];if(col<1)th(EV);if(col>r[1])th(ER);const at=lk(r[0].filter((x,i)=>i%r[1]===0),v,ap?1:0);if(at<0)th(EA);return r[0][at*r[1]+col-1]}
if(fi===7){const r=rc(a0);if(!r)th(EV);let row=ei(a1),col=na===3?ei(a2):1;if(na===2&&r[2]===1&&r[1]>1){col=row;row=1}if(row<1||col<1)th(EV);if(row>r[2]||col>r[1])th(ER);return r[0][(row-1)*r[1]+col-1]}
if(fi===8){const v=ev(a0);if(v[0]===4)th(EA);const r=rc(a1);if(!r)th(EV);const ty=na===3?sg(ei(a2)):1;if(r[2]>1&&r[1]>1)th(EA);const at=lk(r[0],v,ty);if(at<0)th(EA);return N(at+1)}
if(fi===9){let o='';for(const a of A)for(const c of rc(a)?.[0]??[ev(a)])o+=ts(c);return S(o)}
if(fi<13){const s=ts(ev(a0));if(fi===12)return N(s.length);const c=na===2?ei(a1):1;if(c<0)th(EV);return S(fi===10?s.slice(0,c):s.slice(mx(0,s.length-c)))}
if(fi===13){const y=ei(a0),m=ei(a1),d=ei(a2);if(y<1900||y>9999)th(EN);const tm=y*12+m-1,ny=F(tm/12),nm=tm-ny*12+1,yy=ny-(nm<=2?1:0),e=F((yy>=0?yy:yy-399)/400),o=yy-e*400,s=e*146097+o*365+F(o/4)-F(o/100)+F((153*(nm+(nm>2?-3:9))+2)/5)+d-693900;if(s<61||s>2958465)th(EN);return N(s)}
const s=F(tn(ev(a0))[1]);if(s<61||s>2958465)th(EN);const z=s+693899,e=F(z/146097),o=z-e*146097,y=F((o-F(o/1460)+F(o/36524)-F(o/146096))/365),d=o-(365*y+F(y/4)-F(y/100)),p=F((5*d+2)/153),m=p+(p<10?3:-9);return N([y+e*400+(m<=2?1:0),m,d-F((153*p+2)/5)+1][fi-14])};
let out='';for(const ref of order){const v=cv(ref);out+=ref+'\t'+[String(v[1]),JSON.stringify(v[1]),v[1]?'TRUE':'FALSE',v[1],'0'][v[0]]+'\n'}
fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',out)}