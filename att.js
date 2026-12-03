(function(){
const $=id=>document.getElementById(id);
const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='hrh_att';
let S;try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){S={}}
S.emps=S.emps||[];S.log=S.log||{};S.shift=S.shift||'09:00';S.hours=S.hours||8;S.n=S.n||0;
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const tm=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};
const qrsvg=t=>{const q=qrcode(0,'M');q.addData(t);q.make();return q.createSvgTag({cellSize:4,margin:2,scalable:true});};
function renderEmps(){
  $('a-list').innerHTML=S.emps.length?S.emps.map(e=>`<div class="aemp"><div class="aq">${qrsvg('HRH:'+e.id)}</div><div><b>${E(e.name)}</b><br><span class="note">الكود: ${E(e.id)}</span><br><button class="btn alt" data-del="${E(e.id)}">حذف</button></div></div>`).join(''):'<p class="note">لسه ما فيش موظفين. أضف الاسم من فوق.</p>';
  const sel=$('a-sel');sel.innerHTML=S.emps.map(e=>`<option value="${E(e.id)}">${E(e.name)}</option>`).join('');
  $('a-list').querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('حذف الموظف وكل تسجيلاته؟')){const id=b.dataset.del;S.emps=S.emps.filter(e=>e.id!==id);for(const d in S.log)delete S.log[d][id];save();renderEmps();renderToday();}});
}
function renderToday(){
  const L=S.log[dkey(new Date())]||{};const rows=[];
  S.emps.forEach(e=>{const a=L[e.id];if(a&&a.length)rows.push(`<div><span>${E(e.name)}</span><b>${a.length>1?'حضور '+tm(a[0])+' / انصراف '+tm(a[a.length-1]):'حضور '+tm(a[0])}</b></div>`);});
  $('a-today').innerHTML=rows.length?rows.join(''):'<div><span class="note">لا يوجد تسجيل اليوم</span></div>';
}
function record(id){
  const e=S.emps.find(x=>x.id===id);if(!e)return 'كود غير معروف';
  const k=dkey(new Date()),now=Date.now();S.log[k]=S.log[k]||{};const a=S.log[k][id]=S.log[k][id]||[];
  if(a.length&&now-a[a.length-1]<60000)return 'تم التسجيل من أقل من دقيقة';
  a.push(now);save();renderToday();
  return e.name+': '+(a.length===1?'تم تسجيل الحضور ':'تم تسجيل الانصراف ')+tm(now);
}
$('a-add').onclick=()=>{const n=$('a-name').value.trim();if(!n)return;S.n++;const id='E'+String(S.n).padStart(3,'0');S.emps.push({id,name:n});save();$('a-name').value='';renderEmps();};
$('a-man').onclick=()=>{const id=$('a-sel').value;if(id)$('a-msg').textContent=record(id);};
let stream=null,timer=null;
function stop(){if(timer)clearInterval(timer);timer=null;if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}$('a-cam').hidden=true;$('a-scan').textContent='مسح QR بالكاميرا';}
$('a-scan').onclick=async()=>{
  if(stream){stop();return;}
  if(!('BarcodeDetector' in window)||!navigator.mediaDevices){$('a-msg').textContent='المتصفح ده مش بيدعم مسح QR. جرّب Chrome على أندرويد أو استخدم التسجيل اليدوي.';return;}
  try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});}catch(e){$('a-msg').textContent='ما قدرتش أفتح الكاميرا. اسمح بالكاميرا للموقع.';return;}
  const v=$('a-cam');v.srcObject=stream;v.hidden=false;await v.play();$('a-scan').textContent='إيقاف الكاميرا';
  const det=new BarcodeDetector({formats:['qr_code']});let last='';
  timer=setInterval(async()=>{try{const r=await det.detect(v);if(r.length){const t=r[0].rawValue;if(t.startsWith('HRH:')&&t!==last){last=t;$('a-msg').textContent=record(t.slice(4));setTimeout(()=>{last=''},4000);}}}catch(e){}},400);
};
$('a-print').onclick=()=>{if(!S.emps.length)return;document.body.classList.add('pq');window.print();setTimeout(()=>document.body.classList.remove('pq'),500);};
// monthly report
$('a-month').value=dkey(new Date()).slice(0,7);$('a-shift').value=S.shift;$('a-hrs').value=S.hours;
function report(){
  S.shift=$('a-shift').value||'09:00';S.hours=parseFloat($('a-hrs').value)||8;save();
  const m=$('a-month').value;if(!m)return null;const [sh,sm]=S.shift.split(':').map(Number);
  const out=S.emps.map(e=>{let days=0,hrs=0,late=0;for(const d in S.log){if(d.slice(0,7)!==m)continue;const a=S.log[d][e.id];if(!a||!a.length)continue;days++;const f=new Date(a[0]);if(f.getHours()*60+f.getMinutes()>sh*60+sm)late++;if(a.length>1)hrs+=(a[a.length-1]-a[0])/36e5;}return {name:e.name,id:e.id,days,hrs:Math.round(hrs*100)/100,late};});
  return out;}
$('a-rep').onclick=()=>{const r=report();if(!r)return;$('a-rt').innerHTML=r.length?'<table class="at"><tr><th>الموظف</th><th>أيام الحضور</th><th>الساعات</th><th>تأخير</th></tr>'+r.map(x=>`<tr><td>${E(x.name)}</td><td>${x.days}</td><td>${x.hrs}</td><td>${x.late}</td></tr>`).join('')+'</table>':'<p class="note">أضف موظفين أولا.</p>';$('a-csv').hidden=!r.length;$('a-rp').hidden=!r.length;};
$('a-csv').onclick=()=>{const r=report();if(!r)return;const csv='\ufeffالكود,الموظف,أيام الحضور,الساعات,مرات التأخير\n'+r.map(x=>[x.id,'"'+x.name.replace(/"/g,'""')+'"',x.days,x.hrs,x.late].join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='attendance-'+$('a-month').value+'.csv';a.click();};
$('a-rp').onclick=()=>{document.body.classList.add('pr');window.print();setTimeout(()=>document.body.classList.remove('pr'),500);};
renderEmps();renderToday();
})();
