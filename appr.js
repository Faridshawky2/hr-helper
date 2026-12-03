(function(){
const $=id=>document.getElementById(id);
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
try{localStorage.removeItem('hrh_att')}catch(e){}
const TYPES={leave:'طلب إجازة',exp:'طلب مصروفات',gen:'طلب عام'};
const enc=o=>{const b=new TextEncoder().encode(JSON.stringify(o));let s='';b.forEach(x=>s+=String.fromCharCode(x));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
const dec=t=>{try{t=t.replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';const s=atob(t),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return JSON.parse(new TextDecoder().decode(b));}catch(e){return null;}};
const base=()=>location.origin+location.pathname;
const link=o=>base()+'#r='+enc(o);
const ph=p=>String(p||'').replace(/[^\d]/g,'').replace(/^00/,'').replace(/^0(1\d{9})$/,'20$1');
const wa=(p,t)=>'https://wa.me/'+(ph(p)?ph(p):'')+'?text='+encodeURIComponent(t);
const fdt=t=>new Date(t).toLocaleString('ar-EG',{year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'});
// approver rows
function addRow(n,p){const d=document.createElement('div');d.className='row ap-row';d.innerHTML='<div><label>اسم المعتمد</label><input class="ap-n" value="'+E(n||'')+'"></div><div><label>واتساب المعتمد (اختياري)</label><input class="ap-p" inputmode="tel" placeholder="01xxxxxxxxx" value="'+E(p||'')+'"></div>';$('p-aps').appendChild(d);}
addRow();
$('p-addap').onclick=()=>{if(document.querySelectorAll('.ap-row').length<5)addRow();};
function setType(){const t=$('p-type').value;$('p-f1l').textContent=t==='leave'?'من تاريخ':t==='exp'?'المبلغ (جنيه)':'الموضوع';$('p-f2l').textContent=t==='leave'?'إلى تاريخ':t==='exp'?'التاريخ':'تاريخ مطلوب (اختياري)';$('p-f1').type=t==='leave'?'date':t==='exp'?'number':'text';$('p-f2').type=(t==='gen'||t==='exp'||t==='leave')?'date':'text';}
$('p-type').onchange=setType;setType();
function collect(){
  const aps=[...document.querySelectorAll('.ap-row')].map(r=>({n:r.querySelector('.ap-n').value.trim(),p:r.querySelector('.ap-p').value.trim()})).filter(a=>a.n);
  return {t:$('p-type').value,n:$('p-name').value.trim(),rp:$('p-rphone').value.trim(),hp:$('p-hr').value.trim(),a:$('p-f1').value,b:$('p-f2').value,r:$('p-reason').value.trim(),ts:Date.now(),ap:aps,c:[]};}
function summary(s){const t=s.t;let l=TYPES[t]||'طلب';let x=t==='leave'?'من '+s.a+' إلى '+s.b:t==='exp'?'المبلغ: '+s.a+' جنيه'+(s.b?' بتاريخ '+s.b:''):(s.a||'')+(s.b?' (مطلوب بتاريخ '+s.b+')':'');return {title:l,line:x};}
$('p-go').onclick=()=>{const s=collect();if(!s.n||!s.ap.length||!s.r){$('p-err').textContent='اكتب اسمك وسبب الطلب واسم معتمد واحد على الأقل.';return;}$('p-err').textContent='';
  const u=link(s),m=summary(s);
  const txt='السلام عليكم '+s.ap[0].n+'،\nطلب موافقة ('+m.title+') من '+s.n+':\n'+m.line+'\nالسبب: '+s.r+'\n\nافتح الرابط للاطلاع واتخاذ القرار:\n'+u;
  $('p-out').hidden=false;$('p-wa').href=wa(s.ap[0].p,txt);$('p-lk').value=u;$('p-out').scrollIntoView({behavior:'smooth'});};
$('p-cp').onclick=()=>navigator.clipboard.writeText($('p-lk').value).then(()=>alert('تم نسخ الرابط'));
// approver view
let cur=null;
function trail(s){return s.c.length?'<table class="at"><tr><th>#</th><th>المعتمد</th><th>القرار</th><th>الملاحظة</th><th>التاريخ</th></tr>'+s.c.map((c,i)=>`<tr><td>${i+1}</td><td>${E(c.n)}</td><td>${c.d==='a'?'موافقة':'رفض'}</td><td>${E(c.o)}</td><td>${E(fdt(c.ts))}</td></tr>`).join('')+'</table>':'<p class="note">لا توجد قرارات حتى الآن.</p>';}
function status(s){const last=s.c[s.c.length-1];if(last&&last.d==='r')return {k:'r',t:'مرفوض'};if(s.c.length>=s.ap.length)return {k:'a',t:'تمت الموافقة النهائية'};return {k:'p',t:'بانتظار '+s.ap[s.c.length].n+' (الخطوة '+(s.c.length+1)+' من '+s.ap.length+')'};}
function show(s){
  cur=s;const m=summary(s),st=status(s);
  $('v-body').innerHTML=`<h3>${E(m.title)}</h3><p><b>مقدم الطلب:</b> ${E(s.n)}<br><b>التفاصيل:</b> ${E(m.line)}<br><b>السبب:</b> ${E(s.r)}<br><b>تاريخ الطلب:</b> ${E(fdt(s.ts))}</p><p><b>المعتمدون:</b> ${s.ap.map((a,i)=>E(a.n)).join(' ← ')}</p><p class="st st-${st.k}">الحالة: ${E(st.t)}</p>${trail(s)}`;
  $('v-act').hidden=st.k!=='p';$('v-next').hidden=true;$('v-fin').hidden=true;
  if(st.k==='p')$('v-name').value=s.ap[s.c.length].n;
  $('v-card').hidden=false;
  if(st.k!=='p'){$('v-fin').hidden=false;finish(s,st);}
}
function finish(s,st){
  const m=summary(s);const t='السلام عليكم،\nنتيجة طلبك ('+m.title+') — '+m.line+': '+st.t+'.\nمسار الاعتماد:\n'+s.c.map((c,i)=>(i+1)+'. '+c.n+': '+(c.d==='a'?'موافقة':'رفض')+(c.o?' ('+c.o+')':'')).join('\n')+'\n\nالتفاصيل والنسخة للطباعة:\n'+link(s);
  $('v-wa1').href=wa(s.rp,t);$('v-wa2').href=wa(s.hp,t.replace('نتيجة طلبك','نتيجة طلب '+s.n));
  $('v-wa2').hidden=false;
}
function decide(d){
  const s=JSON.parse(JSON.stringify(cur));const name=$('v-name').value.trim()||s.ap[s.c.length].n;
  s.c.push({n:name,d,o:$('v-note').value.trim(),ts:Date.now()});
  history.replaceState(null,'','#r='+enc(s));$('v-note').value='';show(s);
  const st=status(s);
  if(st.k==='p'){const m=summary(s),nx=s.ap[s.c.length];const t='السلام عليكم '+nx.n+'،\nطلب موافقة ('+m.title+') من '+s.n+' وافق عليه '+name+':\n'+m.line+'\nالسبب: '+s.r+'\n\nافتح الرابط لاتخاذ القرار:\n'+link(s);$('v-next').hidden=false;$('v-nwa').href=wa(nx.p,t);$('v-nwa').textContent='إرسال إلى '+nx.n+' على واتساب';$('v-nlk').value=link(s);}
}
$('v-ok').onclick=()=>decide('a');$('v-no').onclick=()=>decide('r');
$('v-ncp').onclick=()=>navigator.clipboard.writeText($('v-nlk').value).then(()=>alert('تم نسخ الرابط'));
$('v-pr').onclick=()=>{if(!cur)return;$('pa-doc').innerHTML='<h2>'+E(summary(cur).title)+'</h2>'+$('v-body').innerHTML+'<p class="note">مستند غير مؤمَّن: مسار الاعتماد مبني على رابط يمكن تعديله ولا يوجد سجل مركزي. للاعتماد الموثق استخدم HRFlow.</p><p class="note">طُبع بتاريخ '+E(fdt(Date.now()))+'</p>';document.body.classList.add('pa');window.print();setTimeout(()=>document.body.classList.remove('pa'),500);};
function route(){const m=location.hash.match(/^#r=(.+)$/);if(!m){return;}const s=dec(m[1]);if(!s||!s.ap||!s.c||!Array.isArray(s.ap)||!s.ap.length){$('v-card').hidden=false;$('v-body').innerHTML='<p>الرابط غير صالح أو ناقص.</p>';$('v-act').hidden=true;return;}
  document.querySelectorAll('nav button').forEach(b=>{if(b.textContent==='الموافقات')b.click();});show(s);$('v-card').scrollIntoView();}
addEventListener('hashchange',route);route();
})();
