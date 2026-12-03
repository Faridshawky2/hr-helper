(function(){
const $=id=>document.getElementById(id);
const AR='٠١٢٣٤٥٦٧٨٩',PR='۰۱۲۳۴۵۶۷۸۹',pad=n=>String(n).padStart(2,'0');
const dig=s=>String(s).replace(/[٠-٩]/g,c=>AR.indexOf(c)).replace(/[۰-۹]/g,c=>PR.indexOf(c)).replace(/٫/g,'.').replace(/٬/g,',');
const nn=s=>dig(s==null?'':s).replace(/[\u064B-\u065F\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase().replace(/[^a-z0-9\u0621-\u064A]+/g,' ').trim();
const pn=v=>{if(typeof v==='number')return v;if(v==null||v==='')return 0;const r=parseFloat(dig(v).replace(/,/g,'').replace(/[^\d.\-]/g,''));return isNaN(r)?0:r;};
const r2=x=>Math.round((x+Number.EPSILON)*100)/100;
function pt(v){if(v==null||v==='')return null;
 if(typeof v==='number'){const f=v-Math.floor(v);return f?Math.round(f*1440):null;}
 const m=dig(v).match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.|ص|م)?/i);if(!m)return null;
 let h=+m[1];const ap=m[4];if(ap){if(/p|م/i.test(ap)&&h<12)h+=12;if(/a|ص/i.test(ap)&&h===12)h=0;}
 return h*60+(+m[2]);}
function pd(v,ord){if(v==null||v==='')return null;
 if(typeof v==='number'){if(v<20000||v>80000)return null;const d=new Date(Math.round((Math.floor(v)-25569)*86400000));return [d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()];}
 const s=dig(v);let m=s.match(/(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);if(m)return [+m[1],+m[2],+m[3]];
 m=s.match(/(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/);if(m){let a=+m[1],b=+m[2],y=+m[3];if(y<100)y+=2000;let d=ord==='mdy'?b:a,mo=ord==='mdy'?a:b;if(mo>12&&d<=12){const t=d;d=mo;mo=t;}return [y,mo,d];}
 return null;}
const dk=a=>a[0]+'-'+pad(a[1])+'-'+pad(a[2]);
const ft=m=>m==null?'':pad(Math.floor(m/60))+':'+pad(m%60);
const wd=a=>new Date(Date.UTC(a[0],a[1]-1,a[2])).getUTCDay();
const WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
// ---------- zip / xlsx ----------
const CT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
const crc=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CT[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;};
const enc=new TextEncoder();
function zip(files){const parts=[],cd=[];let off=0;
 files.forEach(f=>{const n=enc.encode(f.name),d=typeof f.data==='string'?enc.encode(f.data):f.data,c=crc(d);
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,0,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,n.length,true);h.setUint16(28,0,true);
  parts.push(new Uint8Array(h.buffer),n,d);
  const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x0800,true);e.setUint16(10,0,true);e.setUint16(12,0,true);e.setUint16(14,0x21,true);e.setUint32(16,c,true);e.setUint32(20,d.length,true);e.setUint32(24,d.length,true);e.setUint16(28,n.length,true);e.setUint32(42,off,true);
  cd.push(new Uint8Array(e.buffer),n);off+=30+n.length+d.length;});
 let cs=0;cd.forEach(x=>cs+=x.length);const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cs,true);end.setUint32(16,off,true);
 return new Blob([...parts,...cd,new Uint8Array(end.buffer)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});}
const xe=s=>String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const cl=i=>{let s='';i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26);}return s;};
function xlsx(sheets){const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
 const sx=s=>{const w=s.rows.reduce((m,r)=>Math.max(m,r.length),1);
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="'+ns+'"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"/></sheetViews><cols><col min="1" max="'+w+'" width="16" customWidth="1"/></cols><sheetData>'+s.rows.map((r,i)=>'<row r="'+(i+1)+'">'+r.map((v,j)=>v===''||v==null?'':typeof v==='number'?'<c r="'+cl(j)+(i+1)+'"><v>'+v+'</v></c>':'<c r="'+cl(j)+(i+1)+'" t="inlineStr"><is><t xml:space="preserve">'+xe(v)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>';};
 const f=[{name:'[Content_Types].xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+sheets.map((s,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>'},
 {name:'_rels/.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'},
 {name:'xl/workbook.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="'+ns+'" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+sheets.map((s,i)=>'<sheet name="'+xe(s.name.replace(/[\[\]:*?\/\\]/g,' ').slice(0,31))+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>'},
 {name:'xl/_rels/workbook.xml.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+sheets.map((s,i)=>'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'</Relationships>'}];
 sheets.forEach((s,i)=>f.push({name:'xl/worksheets/sheet'+(i+1)+'.xml',data:sx(s)}));return zip(f);}
const dl=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);};
// ---------- readers ----------
async function inflate(u8){return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());}
async function unzip(buf){const u=new Uint8Array(buf),v=new DataView(buf);let e=-1;for(let i=u.length-22;i>=Math.max(0,u.length-70000);i--)if(v.getUint32(i,true)===0x06054b50){e=i;break;}
 if(e<0)throw new Error('ملف xlsx غير صالح');const n=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);const out={};
 for(let i=0;i<n;i++){if(v.getUint32(p,true)!==0x02014b50)break;const m=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),el=v.getUint16(p+30,true),cm=v.getUint16(p+32,true),lo=v.getUint32(p+42,true);
  const name=new TextDecoder().decode(u.subarray(p+46,p+46+nl));const ln=v.getUint16(lo+26,true),le=v.getUint16(lo+28,true),ds=lo+30+ln+le,raw=u.subarray(ds,ds+cs);
  out[name]={m,raw};p+=46+nl+el+cm;}
 out.get=async k=>{const f=out[k];if(!f)return null;const d=f.m===0?f.raw:await inflate(f.raw);return new TextDecoder().decode(d);};return out;}
const X=(d,t)=>[...d.getElementsByTagNameNS('*',t)];
async function readXlsx(buf){const z=await unzip(buf),P=s=>new DOMParser().parseFromString(s,'application/xml');
 const wb=P(await z.get('xl/workbook.xml')),rl=P(await z.get('xl/_rels/workbook.xml.rels')),rm={};X(rl,'Relationship').forEach(r=>rm[r.getAttribute('Id')]=r.getAttribute('Target'));
 let ss=[];const sst=await z.get('xl/sharedStrings.xml');if(sst)ss=X(P(sst),'si').map(si=>X(si,'t').filter(t=>!t.closest||!t.closest('rPh')).map(t=>t.textContent).join(''));
 const sheets=[];for(const s of X(wb,'sheet')){const rid=s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');let t=rm[rid]||'';t=t.replace(/^\//,'');if(!t.startsWith('xl/'))t='xl/'+t;
  const xml=await z.get(t);if(!xml)continue;const rows=[];
  X(P(xml),'row').forEach(r=>{const row=[];let seq=0;X(r,'c').forEach(c=>{const ref=c.getAttribute('r');let ci=seq;if(ref){const L=ref.replace(/\d+/g,'');ci=0;for(const ch of L)ci=ci*26+ch.charCodeAt(0)-64;ci--;}seq=ci+1;
   const ty=c.getAttribute('t'),ve=X(c,'v')[0],v=ve?ve.textContent:'';let val='';
   if(ty==='s')val=ss[+v]??'';else if(ty==='inlineStr')val=X(c,'t').map(t=>t.textContent).join('');else if(ty==='str'||ty==='e')val=v;else if(ty==='b')val=v==='1'?'TRUE':'FALSE';else if(v!=='')val=parseFloat(v);
   row[ci]=val;});for(let i=0;i<row.length;i++)if(row[i]===undefined)row[i]='';const rn=+(r.getAttribute('r')||0);if(rn){while(rows.length<rn-1)rows.push([]);rows[rn-1]=row;}else rows.push(row);});
  sheets.push({name:s.getAttribute('name'),rows});}
 return sheets;}
function csv(t){const first=t.split(/\r?\n/,1)[0],cnt=c=>first.split(c).length,d=[',',';','\t','|'].sort((a,b)=>cnt(b)-cnt(a))[0];const rows=[];let r=[],c='',q=false;
 for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++;}else q=false;}else c+=ch;}else if(ch==='"')q=true;else if(ch===d){r.push(c);c='';}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);rows.push(r);r=[];c='';}else c+=ch;}
 if(c!==''||r.length){r.push(c);rows.push(r);}return rows.map(r=>r.map(x=>x.trim()));}
function html(t){const d=new DOMParser().parseFromString(t,'text/html'),tb=[...d.querySelectorAll('table')].sort((a,b)=>b.rows.length-a.rows.length)[0];if(!tb)throw new Error('لا يوجد جدول داخل الملف');
 return [...tb.rows].map(r=>[...r.cells].map(c=>c.textContent.trim()));}
async function readFile(file){const buf=await file.arrayBuffer(),u=new Uint8Array(buf);
 if(u[0]===0x50&&u[1]===0x4B)return await readXlsx(buf);
 if(u[0]===0xD0&&u[1]===0xCF)throw new Error('ده ملف Excel قديم (xls). افتحه في Excel واختار حفظ باسم ثم xlsx أو CSV وارفعه.');
 let t;if(u[0]===0xFF&&u[1]===0xFE)t=new TextDecoder('utf-16le').decode(buf);else{try{t=new TextDecoder('utf-8',{fatal:true}).decode(buf);}catch(e){t=new TextDecoder('windows-1256').decode(buf);}}
 t=t.replace(/^\ufeff/,'');const rows=/<table/i.test(t)?html(t):csv(t);return [{name:'Sheet1',rows}];}
// ---------- source loader with column mapping ----------
function guess(F,h){const c=[];h.forEach((x,i)=>{const n=nn(x);if(!n)return;F.forEach(f=>f.al.forEach(a=>{const an=nn(a);if(n===an)c.push([100+an.length,f.k,i]);else if(an.length>2&&n.includes(an))c.push([an.length,f.k,i]);}));});
 c.sort((a,b)=>b[0]-a[0]);const m={},used={};F.forEach(f=>m[f.k]=-1);c.forEach(([s,k,i])=>{if(m[k]<0&&!used[i]){m[k]=i;used[i]=1;}});return m;}
function guessHdr(rows){for(let i=0;i<Math.min(15,rows.length);i++){const r=(rows[i]||[]).filter(c=>c!==''&&c!=null);if(r.length>=2&&r.filter(c=>typeof c==='string'&&isNaN(pn(c))||typeof c==='string'&&!/\d/.test(c)).length/r.length>=.6)return i;}return 0;}
function Src(p,F){const o={F,sheets:[],map:{},rows:[],hdrs:[]},f=$(p+'-f'),sh=$(p+'-sh'),hr=$(p+'-hr'),st=$(p+'-st'),mp=$(p+'-map');
 o.onready=()=>{};o.onmap=()=>{};
 function draw(){mp.innerHTML=F.map(x=>'<label>'+x.l+'</label><select data-k="'+x.k+'"><option value="-1">— مش موجود —</option>'+o.hdrs.map((h,i)=>'<option value="'+i+'"'+(o.map[x.k]===i?' selected':'')+'>'+(i+1)+'. '+esc(h||'(فاضي)')+'</option>').join('')+'</select>').join('');
  mp.querySelectorAll('select').forEach(s=>s.onchange=()=>{o.map[s.dataset.k]=+s.value;o.onmap();});
  st.textContent='تمت قراءة '+o.rows.length+' صف بيانات. راجع ربط الأعمدة تحت قبل الحساب.';}
 o.build=h=>{const rows=o.sheets[+sh.value||0].rows;o.hdrs=(rows[h]||[]).map(x=>String(x==null?'':x).trim());o.rows=rows.slice(h+1).filter(r=>r.some(c=>c!==''&&c!=null));o.map=guess(F,o.hdrs);draw();o.onready();};
 o.pick=()=>{const h=guessHdr(o.sheets[+sh.value||0].rows);hr.value=h+1;o.build(h);};
 o.load=async file=>{try{o.sheets=await readFile(file);}catch(e){st.textContent='تعذرت القراءة: '+e.message;return;}
  sh.innerHTML=o.sheets.map((s,i)=>'<option value="'+i+'">'+esc(s.name)+' ('+s.rows.length+' صف)</option>').join('');sh.value=0;o.pick();};
 f.onchange=()=>{if(f.files[0])o.load(f.files[0]);};sh.onchange=o.pick;hr.onchange=()=>o.build(Math.max(0,(+hr.value||1)-1));
 o.g=(r,k)=>{const i=o.map[k];return i>=0?r[i]:undefined;};return o;}
const tbl=(h,r,cls)=>'<div style="overflow-x:auto"><table class="at '+(cls||'')+'"><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+r.map(x=>'<tr>'+x.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</table></div>';
const mlabel=m=>{const [y,mo]=m.split('-');return new Date(+y,+mo-1,1).toLocaleDateString('ar-EG',{month:'long',year:'numeric'});};
// ---------- attendance ----------
const AF=[{k:'code',l:'كود الموظف',al:['كود','كود الموظف','رقم الموظف','الرقم الوظيفي','رقم وظيفي','id','code','emp id','employee id','user id','رقم']},
{k:'name',l:'اسم الموظف',al:['اسم الموظف','الاسم','اسم','name','employee name','employee']},
{k:'date',l:'التاريخ',al:['التاريخ','تاريخ','date','اليوم','day']},
{k:'in',l:'وقت الدخول (لو الصف يوم كامل)',al:['وقت الدخول','دخول','الحضور','وقت الحضور','حضور','بصمه الدخول','in','check in','time in','clock in','first in','first punch']},
{k:'out',l:'وقت الخروج (لو الصف يوم كامل)',al:['وقت الخروج','خروج','الانصراف','وقت الانصراف','انصراف','بصمه الخروج','out','check out','time out','clock out','last out','last punch']},
{k:'dt',l:'التاريخ والوقت (لو كل بصمة في صف)',al:['التاريخ والوقت','تاريخ ووقت','datetime','date time','date/time','بصمه','punch','timestamp']},
{k:'time',l:'الوقت (لو منفصل عن التاريخ في ملف البصمات)',al:['الوقت','وقت','time']}];
const AS=Src('at',AF);let AR_=[],ATTMAP=null;
const offBox=$('at-off');offBox.innerHTML=WD.map((d,i)=>'<label style="display:inline-block;margin:4px 10px 0 0"><input type="checkbox" value="'+i+'" style="width:auto"'+(i===5?' checked':'')+'> '+d+'</label>').join('');
function mostMonth(rows){const c={};rows.forEach(a=>{const k=a[0]+'-'+pad(a[1]);c[k]=(c[k]||0)+1;});return Object.keys(c).sort((a,b)=>c[b]-c[a])[0];}
function collect(){const ord=$('at-ord').value,m=AS.map,recs=[];const mode=m.in>=0&&m.out>=0?'day':'punch';let skip=0;
 AS.rows.forEach(r=>{const code=m.code>=0?String(AS.g(r,'code')??'').trim():'',name=m.name>=0?String(AS.g(r,'name')??'').trim():'';if(!code&&!name){skip++;return;}
  let d=null,a=null,b=null;
  if(mode==='day'){d=pd(AS.g(r,'date')!==undefined?AS.g(r,'date'):AS.g(r,'dt'),ord);a=pt(AS.g(r,'in'));b=pt(AS.g(r,'out'));if(!d){skip++;return;}recs.push({code,name,d,t:[a,b].filter(v=>v!=null)});}
  else{const dv=m.dt>=0?AS.g(r,'dt'):AS.g(r,'date');d=pd(dv,ord);if(!d&&m.date>=0)d=pd(AS.g(r,'date'),ord);const tv=m.time>=0?AS.g(r,'time'):dv;const t=pt(tv);if(!d||t==null){skip++;return;}recs.push({code,name,d,t:[t]});}});
 return {recs,mode,skip};}
function attCalc(){const {recs,mode,skip}=collect();if(!recs.length){$('at-out').innerHTML='<p class="note" style="color:#b42318">مفيش بصمات مفهومة. راجع ربط الأعمدة (الاسم أو الكود، والتاريخ، ووقت الدخول والخروج).</p>';$('at-c4').hidden=false;return;}
 let mon=$('at-m').value;if(!mon){mon=mostMonth(recs.map(r=>r.d));$('at-m').value=mon;}
 const [Y,M]=mon.split('-').map(Number),nd=new Date(Y,M,0).getDate();
 const S=pt($('at-s').value)??540,E=pt($('at-e').value)??1020,G=pn($('at-g').value),MO=pn($('at-ot').value),ST=Math.max(1,pn($('at-st').value)||30),NS=pt($('at-ns').value)??1320,EARLY=$('at-early').checked;
 const off=new Set([...offBox.querySelectorAll('input:checked')].map(x=>+x.value)),hol=new Set((dig($('at-h').value).match(/\d{1,4}[-\/.]\d{1,2}[-\/.]\d{1,4}/g)||[]).map(s=>{const a=pd(s,$('at-ord').value);return a?dk(a):''}));
 const emps={};let outside=0;
 recs.forEach(r=>{if(r.d[0]!==Y||r.d[1]!==M){outside++;return;}const key=r.code?'c:'+r.code:'n:'+nn(r.name);const e=emps[key]||(emps[key]={code:r.code,name:r.name,days:{}});if(!e.name&&r.name)e.name=r.name;
  const k=dk(r.d);e.days[k]=(e.days[k]||[]).concat(r.t);});
 const list=Object.values(emps).sort((a,b)=>String(a.code).localeCompare(String(b.code),'en',{numeric:true})||a.name.localeCompare(b.name,'ar')),issues=[];
 list.forEach(e=>{const o={present:0,absent:0,late:0,early:0,otd:0,otn:0,rest:0,hol:0,miss:0};e.det=[];
  for(let d=1;d<=nd;d++){const a=[Y,M,d],k=dk(a),w=wd(a),x=e.days[k],isH=hol.has(k),isO=off.has(w),ty=isH?'عطلة رسمية':isO?'راحة أسبوعية':'عمل';
   const det={k,w,ty,a:null,b:null,st:'',late:0,early:0,ot:0},ts=e.days[k]||[],a0=ts.length?Math.min(...ts):null,b0=ts.length?Math.max(...ts):null;
   if(ts.length&&(ts.length===1||b0-a0<5)){det.a=a0;det.st='بصمة ناقصة';o.miss++;issues.push(e.name+' '+k);if(ty==='عمل')o.present++;else if(isH)o.hol++;else o.rest++;}
   else if(ts.length){det.a=a0;det.b=b0;if(ty==='عمل'){o.present++;det.st='حضور';
     if(a0>S+G){det.late=a0-S;o.late+=det.late;det.st='تأخير';}
     if(b0<E){det.early=E-b0;if(EARLY)o.early+=det.early;}
     const ex=b0-E;if(ex>=MO){const tot=Math.floor(ex/ST)*ST,nm=Math.max(0,b0-Math.max(E,NS)),n=Math.min(tot,Math.floor(nm/ST)*ST);o.otn+=n/60;o.otd+=(tot-n)/60;det.ot=tot/60;}}
    else{det.st='عمل في '+ty;if(isH)o.hol++;else o.rest++;}}
   else if(ty==='عمل'){o.absent++;det.st='غياب';}
   e.det.push(det);}
  Object.assign(e,o);});
 AR_=list;ATTMAP={Y,M,mon};renderAtt(nd,skip,outside,issues.length,mode);}
const num=(k,i,v)=>'<input type="number" step="any" value="'+v+'" data-i="'+i+'" data-k="'+k+'" style="width:64px;padding:4px;font-size:13px">';
function renderAtt(nd,skip,outside,miss,mode){const rows=AR_.map((e,i)=>[esc(e.code||''),esc(e.name),e.present,num('absent',i,e.absent),num('late',i,e.late),num('early',i,e.early),num('otd',i,r2(e.otd)),num('otn',i,r2(e.otn)),num('rest',i,e.rest),num('hol',i,e.hol),e.miss]);
 $('at-out').innerHTML='<p class="note">شهر '+mlabel(ATTMAP.mon)+': '+AR_.length+' موظف. الملف اتقرأ بنظام '+(mode==='day'?'صف لكل يوم (دخول وخروج)':'صف لكل بصمة')+'.'+(skip?' صفوف اتجاهلت لعدم فهمها: '+skip+'.':'')+(outside?' بصمات خارج الشهر المختار: '+outside+'.':'')+(miss?' أيام ببصمة ناقصة: '+miss+' (متحسبش عليها تأخير ولا إضافي، راجعها).':'')+' تقدر تعدل أي رقم قبل الإرسال للمرتبات.</p>'+tbl(['الكود','الاسم','أيام حضور','غياب','تأخير (د)','انصراف مبكر (د)','إضافي نهاري (س)','إضافي ليلي (س)','عمل في راحة','عمل في عطلة','بصمات ناقصة'],rows);
 $('at-out').querySelectorAll('input').forEach(x=>x.oninput=()=>{AR_[+x.dataset.i][x.dataset.k]=pn(x.value);});$('at-c4').hidden=false;$('at-send').textContent='إرسال للمرتبات';}
$('at-go').onclick=()=>{if(AS.map.date<0&&AS.map.dt<0){$('at-out').innerHTML='<p class="note" style="color:#b42318">اربط عمود التاريخ (أو التاريخ والوقت) الأول.</p>';$('at-c4').hidden=false;return;}attCalc();};
AS.onready=()=>{$('at-c2').hidden=false;$('at-c3').hidden=false;};
$('at-ex').onclick=()=>{if(!AR_.length)return;const s1=[['الكود','الاسم','أيام حضور','غياب','تأخير (دقيقة)','انصراف مبكر (دقيقة)','إضافي نهاري (ساعة)','إضافي ليلي (ساعة)','عمل في راحة (يوم)','عمل في عطلة (يوم)','بصمات ناقصة']].concat(AR_.map(e=>[e.code||'',e.name,e.present,e.absent,e.late,e.early,r2(e.otd),r2(e.otn),e.rest,e.hol,e.miss])),s2=[['الكود','الاسم','التاريخ','اليوم','النوع','دخول','خروج','الحالة','تأخير (د)','مبكر (د)','إضافي (س)']];
 AR_.forEach(e=>e.det.forEach(d=>s2.push([e.code||'',e.name,d.k,WD[d.w],d.ty,ft(d.a),ft(d.b),d.st,d.late,d.early,r2(d.ot)])));dl(xlsx([{name:'ملخص الحضور',rows:s1},{name:'تفاصيل يومية',rows:s2}]),'attendance-'+ATTMAP.mon+'.xlsx');};
$('at-tpl').onclick=()=>{const r=[['كود الموظف','اسم الموظف','التاريخ','الدخول','الخروج']];[['101','موظف تجريبي 1','2026-11-01','08:55','17:05'],['101','موظف تجريبي 1','2026-11-02','09:40','19:10'],['102','موظف تجريبي 2','2026-11-01','09:00','16:30'],['102','موظف تجريبي 2','2026-11-02','','']].forEach(x=>r.push(x));dl(xlsx([{name:'الحضور',rows:r}]),'attendance-template.xlsx');};
$('at-pr').onclick=()=>{if(!AR_.length)return;const e=AR_,h='<h2>تقرير الحضور - '+mlabel(ATTMAP.mon)+'</h2>'+tbl(['الكود','الاسم','حضور','غياب','تأخير (د)','مبكر (د)','إضافي نهاري','إضافي ليلي','راحة','عطلة','ناقصة'],e.map(x=>[esc(x.code||''),esc(x.name),x.present,x.absent,x.late,x.early,r2(x.otd),r2(x.otn),x.rest,x.hol,x.miss]));printDoc(h,'ps');};
// ---------- payroll ----------
const PF=[{k:'code',l:'كود الموظف',al:['كود','كود الموظف','رقم الموظف','الرقم الوظيفي','رقم وظيفي','id','code','employee id','emp id','رقم']},
{k:'name',l:'اسم الموظف',al:['اسم الموظف','الاسم','اسم','name','employee name','employee']},
{k:'dept',l:'القسم (اختياري)',al:['القسم','الادارة','department','dept']},{k:'job',l:'الوظيفة (اختياري)',al:['الوظيفه','المسمي الوظيفي','job','title','position']},
{k:'basic',l:'المرتب الأساسي',al:['المرتب الاساسي','الاجر الاساسي','الراتب الاساسي','الاساسي','اساسي','basic','basic salary','salary','المرتب','الراتب','الاجر']},
{k:'allow',l:'البدلات',al:['البدلات','بدلات','بدل','allowances','allowance','حوافز','الحوافز']},
{k:'add',l:'إضافات / مكافآت',al:['اضافات','مكافات','مكافاه','مكافاة','bonus','additions','عمولات','عموله']},
{k:'otd',l:'ساعات إضافي نهاري',al:['اضافي نهاري','ساعات اضافي نهاري','ساعات اضافيه','ساعات اضافي','اضافي','overtime','ot hours','ot day']},
{k:'otn',l:'ساعات إضافي ليلي',al:['اضافي ليلي','ساعات اضافي ليلي','ot night']},
{k:'otr',l:'أيام عمل في الراحة الأسبوعية',al:['ايام راحه','عمل راحه','راحه اسبوعيه','يوم راحه','rest day']},
{k:'oth',l:'أيام عمل في عطلة رسمية',al:['ايام عطله','عطله رسميه','عمل عطله','holiday']},
{k:'absd',l:'أيام الغياب',al:['ايام الغياب','غياب','absent','absence','absent days']},
{k:'late',l:'دقائق التأخير',al:['دقائق التاخير','دقائق تاخير','تاخير','تاخيرات','late','late minutes']},
{k:'ded',l:'خصومات أخرى (سلف، جزاءات)',al:['خصومات اخري','خصومات','خصم','سلف','سلفه','جزاءات','deductions','loan']},
{k:'insw',l:'الأجر التأميني (اختياري)',al:['الاجر التاميني','اجر تاميني','التاميني','insurable','insurance wage','insurable wage']},
{k:'insd',l:'مؤمن عليه؟ (نعم/لا)',al:['مؤمن عليه','مؤمن','تامين','insured']}];
const PS=Src('py',PF);let PR_=[],PMETA=null,ATTD=null;
$('py-y').value=(new Date().getFullYear()>=2027)?'2027':'2026';$('py-m').value=new Date().toISOString().slice(0,7);
const yn=v=>{const s=nn(v);return !(['لا','no','n','0','false','غير مؤمن','غير'].includes(s));};
function setYNote(){$('py-note').textContent=INS[$('py-y').value].note;}$('py-y').onchange=setYNote;setYNote();
PS.onready=()=>{$('py-c2').hidden=false;$('py-c3').hidden=false;updAttInfo();};PS.onmap=updAttInfo;
function updAttInfo(){const n=AR_.length&&ATTD?AR_.length:0;$('py-attinfo').textContent=n?'بيانات الحضور جاهزة ('+n+' موظف، شهر '+mlabel(ATTMAP.mon)+'). هتتطبق على المرتبات لو فعلت الخيار.':'مفيش بيانات حضور مرسلة. استخدم تبويب الحضور ثم اضغط إرسال للمرتبات.';$('py-useatt').disabled=!n;if(!n)$('py-useatt').checked=false;}
$('at-send').onclick=()=>{if(!AR_.length)return;ATTD=AR_.map(e=>({code:String(e.code||'').trim(),nk:nn(e.name),absent:e.absent,late:e.late+(0),early:e.early,otd:e.otd,otn:e.otn,rest:e.rest,hol:e.hol}));$('py-m').value=ATTMAP.mon;$('at-send').textContent='تم الإرسال ✓ (افتح تبويب المرتبات)';updAttInfo();};
function calc(e,R){const P=INS[R.y],base=e.basic+e.allow,dw=base/30,hr=dw/8;
 const otd=e.otd*hr*1.35,otn=e.otn*hr*1.7,otr=e.otr*dw,oth=e.oth*2*dw,dab=e.absd*R.am*dw,dlt=e.late/60*hr*R.lf;
 const earned=Math.max(0,base+e.add+otd+otn+otr+oth-dab-dlt);
 let ins=0;if(e.insd){ins=e.insw>0?e.insw:base;ins=Math.min(P.hi,Math.max(P.lo,ins));}
 const insE=ins*P.e,insR=ins*P.r,tx=tax((earned-insE)*12-20000)/12,net=earned-insE-tx-e.ded;
 return {base,ot:otd+otn+otr+oth,otd,otn,otr,oth,dab,dlt,earned,ins,insE,insR,tx,net,cost:earned+insR};}
function pCalc(){const m=PS.map;if(m.name<0||m.basic<0){$('py-out').innerHTML='<p class="note" style="color:#b42318">اربط عمودي الاسم والمرتب الأساسي على الأقل.</p>';$('py-c4').hidden=false;return;}
 const R={y:$('py-y').value,am:pn($('py-am').value)||0,lf:$('py-lf').value===''?1:pn($('py-lf').value)};const use=$('py-useatt').checked&&ATTD;let matched=0;const unm=[],bad=[];PR_=[];
 PS.rows.forEach((r,ri)=>{const g=k=>PS.g(r,k),name=String(g('name')??'').trim();if(!name&&pn(g('basic'))===0)return;if(/^(الاجمالي|اجمالي|total)/.test(nn(name)))return;
  const e={code:String(g('code')??'').trim(),name,dept:String(g('dept')??'').trim(),job:String(g('job')??'').trim(),basic:pn(g('basic')),allow:pn(g('allow')),add:pn(g('add')),otd:pn(g('otd')),otn:pn(g('otn')),otr:pn(g('otr')),oth:pn(g('oth')),absd:pn(g('absd')),late:pn(g('late')),ded:pn(g('ded')),insw:pn(g('insw')),insd:m.insd>=0?yn(g('insd')):true};
  if(e.basic<=0)bad.push(name||('صف '+(ri+1)));
  if(use){const a=ATTD.find(x=>(e.code&&x.code&&x.code===e.code))||ATTD.find(x=>x.nk&&x.nk===nn(e.name));if(a){matched++;e.otd+=a.otd;e.otn+=a.otn;e.otr+=a.rest;e.oth+=a.hol;e.absd+=a.absent;e.late+=a.late+a.early;e.att=1;}else unm.push(name);}
  Object.assign(e,calc(e,R));PR_.push(e);});
 PMETA={R,mon:$('py-m').value,co:$('py-co').value.trim(),use};
 const T=k=>PR_.reduce((s,e)=>s+e[k],0),rows=PR_.map(e=>[esc(e.code),esc(e.name),fmtn(e.base),fmtn(e.add),fmtn(e.ot),fmtn(e.dab+e.dlt),fmtn(e.earned),fmtn(e.insE),fmtn(e.tx),fmtn(e.ded),'<b>'+fmtn(e.net)+'</b>']);
 rows.push(['','<b>الإجمالي</b>',fmtn(T('base')),fmtn(PR_.reduce((s,e)=>s+e.add,0)),fmtn(T('ot')),fmtn(T('dab')+T('dlt')),fmtn(T('earned')),fmtn(T('insE')),fmtn(T('tx')),fmtn(PR_.reduce((s,e)=>s+e.ded,0)),'<b>'+fmtn(T('net'))+'</b>']);
 $('py-out').innerHTML='<p class="note">'+PR_.length+' موظف، مرتبات شهر '+mlabel(PMETA.mon)+' بنظام '+R.y+'.'+(use?' الحضور اتطبق على '+matched+' موظف'+(unm.length?' ومتطابقش: '+esc(unm.slice(0,8).join('، '))+(unm.length>8?' ...':'')+' (من غير خصم أو إضافي من الحضور).':'.'):'')+(bad.length?' تنبيه: مرتب أساسي صفر أو غير مفهوم عند: '+esc(bad.slice(0,8).join('، '))+'.':'')+'</p>'+tbl(['الكود','الاسم','الأجر الثابت','إضافات','عمل إضافي','خصم غياب وتأخير','المستحق','تأمينات العامل','ضريبة','خصومات أخرى','الصافي'],rows);
 $('py-c4').hidden=false;$('py-c4').scrollIntoView({behavior:'smooth'});}
const fmtn=n=>(Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
$('py-go').onclick=pCalc;
$('py-ex').onclick=()=>{if(!PR_.length)return;const h=['الكود','الاسم','القسم','الوظيفة','الأساسي','البدلات','إضافات','عمل إضافي','خصم غياب','خصم تأخير','المستحق','الأجر التأميني','تأمينات العامل','ضريبة كسب العمل','خصومات أخرى','الصافي','تأمينات صاحب العمل','تكلفة الشركة'];
 const rows=[h].concat(PR_.map(e=>[e.code,e.name,e.dept,e.job,r2(e.basic),r2(e.allow),r2(e.add),r2(e.ot),r2(e.dab),r2(e.dlt),r2(e.earned),r2(e.ins),r2(e.insE),r2(e.tx),r2(e.ded),r2(e.net),r2(e.insR),r2(e.cost)]));
 const n=PR_.length+1,sum=['','الإجمالي','','',...[4,5,6,7,8,9,10,11,12,13,14,15,16,17].map(i=>r2(rows.slice(1).reduce((s,r)=>s+r[i],0)))];rows.push(sum);
 dl(xlsx([{name:'كشف المرتبات',rows},{name:'ملاحظات',rows:[['سنة المرتب',PMETA.R.y],['الشهر',PMETA.mon],[INS[PMETA.R.y].note],['الضريبة بشرائح القانون 7 لسنة 2024 مع إعفاء شخصي 20,000 جنيه سنويا، على أساس الدخل الشهري × 12. لا تشمل ضريبة الدمغة أو صندوق الشهداء أو الإعفاءات الأخرى.'],['تقديري للاسترشاد. راجع المحاسب قبل الصرف.']]}]),'payroll-'+PMETA.mon+'.xlsx');};
$('py-tpl').onclick=()=>{const r=[['كود الموظف','اسم الموظف','القسم','الوظيفة','الأساسي','البدلات','إضافات','ساعات إضافي نهاري','ساعات إضافي ليلي','أيام عمل في راحة','أيام عمل في عطلة','أيام غياب','دقائق تأخير','خصومات أخرى','الأجر التأميني','مؤمن عليه']];
 [[101,'موظف تجريبي 1','المبيعات','مندوب',9000,1500,500,4,0,0,0,0,0,0,'','نعم'],[102,'موظف تجريبي 2','الحسابات','محاسب',14000,2000,0,0,0,1,0,1,30,300,12000,'نعم'],[103,'موظف تجريبي 3','الإدارة','سكرتيرة',6000,0,0,0,0,0,0,0,0,0,'','نعم']].forEach(x=>r.push(x));dl(xlsx([{name:'الموظفين',rows:r}]),'employees-template.xlsx');};
function slip(e){const P=PMETA,L=(a,b)=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>';
 return '<div class="slip"><h2>'+(P.co?esc(P.co)+' - ':'')+'قسيمة مرتب شهر '+mlabel(P.mon)+'</h2><p><b>'+esc(e.name)+'</b>'+(e.code?' (كود '+esc(e.code)+')':'')+(e.dept?' - '+esc(e.dept):'')+(e.job?' - '+esc(e.job):'')+'</p>'+
 '<table class="at"><tr><th colspan="2">المستحقات</th></tr>'+L('الأجر الأساسي',fmtn(e.basic))+L('البدلات',fmtn(e.allow))+L('إضافات',fmtn(e.add))+(e.ot?L('عمل إضافي',fmtn(e.ot)):'')+'<tr><th colspan="2">الاستقطاعات</th></tr>'+(e.dab?L('خصم غياب ('+e.absd+' يوم)',fmtn(e.dab)):'')+(e.dlt?L('خصم تأخير ('+e.late+' دقيقة)',fmtn(e.dlt)):'')+L('تأمينات اجتماعية (حصة العامل)',fmtn(e.insE))+L('ضريبة كسب العمل',fmtn(e.tx))+(e.ded?L('خصومات أخرى',fmtn(e.ded)):'')+'<tr><th>صافي المرتب</th><th>'+fmtn(e.net)+' ج</th></tr></table><p class="note">قسيمة تقديرية مولدة من مساعد الموارد البشرية. الأرقام لا تغني عن مراجعة المحاسب.</p></div>';}
$('py-pr').onclick=()=>{if(!PR_.length)return;printDoc(PR_.map(slip).join(''),'ps');};
function printDoc(h,cls){const d=$('ps-doc');d.innerHTML=h;document.body.classList.add(cls);const un=()=>{document.body.classList.remove(cls);d.innerHTML='';removeEventListener('afterprint',un);};addEventListener('afterprint',un);setTimeout(()=>window.print(),50);}
$('hr-clear').onclick=()=>location.replace(location.pathname);
window.HRP={xlsx,readFile,readXlsx,pt,pd,nn,guess,calc,PF,AF,csv};
})();
