const $=id=>document.getElementById(id),C=window.HR_CONFIG;
const fmt=n=>(Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+' ج';
const num=id=>parseFloat($(id).value)||0;
const rows=a=>a.map(([k,v,t])=>`<div class="${t?'t':''}"><span>${k}</span><b>${v}</b></div>`).join('');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// nav
[['t-net','صافي المرتب'],['t-ot','الإضافي'],['t-lv','الإجازات'],['t-pay','مرتبات Excel'],['t-att','حضور وانصراف'],['t-quiz','اختبار'],['t-apr','الموافقات'],['t-doc','مستندات']].forEach(([id,l],i)=>{const b=document.createElement('button');b.textContent=l;if(!i)b.className='on';b.onclick=()=>{document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.id===id));document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x===b));try{b.scrollIntoView({inline:'center',block:'nearest'})}catch(e){}};$('nav').appendChild(b);});
$('c1').href=C.hrflowUrl;$('c2').href='https://wa.me/'+C.whatsapp+'?text='+encodeURIComponent('عاوز أعرف أكتر عن HRFlow');
// income tax (Law 7/2024 brackets, personal exemption 20,000)
function tax(T){T=Math.floor(T/10)*10;if(T<=0)return 0;
 const ul=[40000,55000,70000,200000,400000,1200000],r=[0,.10,.15,.20,.225,.25,.275];
 const k=T>1.2e6?5:T>9e5?4:T>8e5?3:T>7e5?2:T>6e5?1:0;let prev=0,t=0;
 for(let i=k;i<7;i++){const up=i<6?(i===k?ul[i]:ul[i]):Infinity;const lo=i===k?0:prev;const amt=Math.min(T,up)-lo;if(amt>0)t+=amt*r[i];prev=up;if(T<=up)break;}
 return t;}
const INS={2026:{lo:2700,hi:16700,e:.11,r:.1875,note:'أرقام 2026: أجر الاشتراك بين 2,700 و16,700 جنيه شهريا. حصة العامل 11% وصاحب العمل 18.75% (إعلان الهيئة القومية للتأمين الاجتماعي).'},2027:{lo:3200,hi:19300,e:.115,r:.1925,note:'أرقام 2027 غير مؤكدة رسميا: أجر الاشتراك بين 3,200 و19,300 جنيه، وحصة العامل 11.5% وصاحب العمل 19.25%، حسب تقارير صحفية عن مذكرة الهيئة (16 نوفمبر 2026) وقاعدة اللائحة التنفيذية. راجع إعلان الهيئة الرسمي قبل استخدامها في الصرف.'}};
const yr=()=>$('n-y').value;
$('n-y').value=(new Date().getFullYear()>=2027)?'2027':'2026';
const upNote=()=>{$('n-note').textContent=INS[yr()].note+' الضريبة بشرائح القانون 7 لسنة 2024 مع إعفاء شخصي 20,000 جنيه سنويا (شرائح 2027 لم أجد ما يغيرها). لا يشمل الحساب ضريبة الدمغة أو الخصومات الأخرى. تقدير للاسترشاد، راجع المحاسب قبل الصرف.';};
$('n-y').onchange=upNote;upNote();
$('n-go').onclick=()=>{const g=num('n-g');if(!g)return;const P=INS[yr()];let ins=num('n-i')||g;ins=Math.min(P.hi,Math.max(P.lo,ins));
 const e=ins*P.e,er=ins*P.r,T=(g-e)*12-20000,tx=tax(T)/12,net=g-e-tx;
 $('n-r').innerHTML=rows([['سنة المرتب',yr()],['الإجمالي',fmt(g)],['أجر الاشتراك التأميني',fmt(ins)],['تأمينات العامل '+(P.e*100)+'%','- '+fmt(e)],['ضريبة كسب العمل (شهريا)','- '+fmt(tx)],['صافي المرتب',fmt(net),1],['حصة صاحب العمل '+(P.r*100)+'%',fmt(er)],['التكلفة على الشركة',fmt(g+er)]]);};
$('o-go').onclick=()=>{const w=num('o-w');if(!w)return;const dw=w/30,h=dw/8,d=num('o-d')*h*1.35,n=num('o-n')*h*1.70,r=num('o-r')*dw,hl=num('o-h')*2*dw;
 $('o-r2').innerHTML=rows([['الأجر الساعي',fmt(h)],['أجر اليوم',fmt(dw)],['إضافي نهاري (×1.35)',fmt(d)],['إضافي ليلي (×1.70)',fmt(n)],['راحة أسبوعية (مثل أجر اليوم) + يوم بديل',fmt(r)],['عطلة رسمية (مثلا أجر اليوم) أو يوم بديل',fmt(hl)],['إجمالي الزيادة فوق المرتب',fmt(d+n+r+hl),1]]);};
$('l-go').onclick=()=>{const y=num('l-y'),m=num('l-m'),a=num('l-a'),w=num('l-w'),b=num('l-b');let base,why;
 if($('l-d').checked){base=45;why='ذوو الإعاقة'}else if(y>=10||a>50){base=30;why='10 سنوات أو أكثر من 50 سنة'}else if(m>12){base=21;why='من السنة الثانية'}else{base=15;why='السنة الأولى'}
 let ent=0,msg='';
 if(m<6&&!(y>=10||a>50||$('l-d').checked)){msg=' (لم تكتمل 6 شهور عند صاحب العمل الحالي)'}
 else if(m<6){msg=' (لم تكتمل 6 شهور عند صاحب العمل الحالي)'}
 else if(m<12&&base===15){ent=Math.round(15*m/12*10)/10;msg=' (بنسبة المدة: 15 × '+m+' ÷ 12)'}
 else if(m<12){ent=Math.round(base*m/12*10)/10;msg=' (بنسبة المدة، تأكد من تطبيقها على هذه الفئة)'}
 else ent=base;
 if(ent>0&&$('l-h').checked)ent+=7;
 $('l-r').innerHTML=rows([['الفئة',why],['الرصيد المستحق',ent+' يوم'+msg],['الأجر اليومي',fmt(w/30)],['بدل '+b+' يوم متبقي',fmt(b*w/30),1]]);};
// documents
let logo='';$('d-logo').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>logo=r.result;r.readAsDataURL(f);};
const dt=s=>s?new Date(s).toLocaleDateString('ar-EG',{year:'numeric',month:'long',day:'numeric'}):'........';
function build(){const t=$('d-t').value,co=esc($('d-co').value||'........'),nm=esc($('d-nm').value||'........'),jt=esc($('d-jt').value||'........'),s=dt($('d-s').value),e=dt($('d-e').value),w=$('d-w').value?num('d-w').toLocaleString('en-US')+' جنيه':'........',p=num('d-p')||90,id=esc($('d-id').value||'........'),sg=esc($('d-sg').value||'........'),today=dt(new Date().toISOString().slice(0,10));
 const hd=(logo?`<img src="${logo}">`:'')+`<div style="text-align:center;font-weight:700">${co}</div>`;
 if(t==='exp')return hd+`<h3>شهادة خبرة</h3>تشهد ${co} بأن السيد/السيدة ${nm} عمل لديها بوظيفة ${jt} في الفترة من ${s} إلى ${e}.\n\nوقد أدى عمله خلال هذه الفترة بكفاءة والتزام، وتحررت له هذه الشهادة بناء على طلبه دون أدنى مسؤولية على الشركة.\n\nالتاريخ: ${today}\n\n${sg}\nالمدير المسؤول`;
 if(t==='off')return hd+`<h3>عرض وظيفة</h3>السيد/السيدة ${nm}،\n\nيسعد ${co} أن تعرض عليكم وظيفة ${jt} اعتبارا من ${s}، بأجر شهري إجمالي ${w}، وفترة اختبار ${p} يوما.\n\nيسري على هذا العرض قانون العمل المصري ولائحة الشركة، ويتم التأمين عليكم وفق قانون التأمينات الاجتماعية.\n\nنرجو التوقيع بالموافقة وإعادة النسخة.\n\nالتاريخ: ${today}\n\n${sg}\nالمدير المسؤول\n\nموافقة المرشح: ................  التوقيع: ................`;
 return hd+`<h3>عقد عمل</h3>حُرر هذا العقد في ${today} بين:\n\nالطرف الأول: ${co} (صاحب العمل).\nالطرف الثاني: ${nm}، رقم قومي ${id} (العامل).\n\nالبند 1: يعمل الطرف الثاني لدى الطرف الأول بوظيفة ${jt} اعتبارا من ${s}.\nالبند 2: الأجر الشهري الإجمالي ${w}، يصرف شهريا.\nالبند 3: فترة الاختبار ${p} يوما ولا تزيد على الحد المقرر بالقانون.\nالبند 4: ساعات العمل ثماني ساعات يوميا بحد أقصى 48 ساعة أسبوعيا، مع راحة أسبوعية لا تقل عن 24 ساعة.\nالبند 5: للعامل إجازة سنوية مدفوعة الأجر وفق المادة 124 من قانون العمل 14 لسنة 2025.\nالبند 6: يؤمَّن على العامل لدى الهيئة القومية للتأمين الاجتماعي وفق القانون.\nالبند 7: يسري قانون العمل المصري ولائحة الشركة فيما لم يرد به نص.\n\nالطرف الأول: ${sg}            الطرف الثاني: ${nm}\nالتوقيع: ..........            التوقيع: ..........`;}
$('d-go').onclick=()=>{$('doc').innerHTML=build();$('docout').hidden=false;$('docout').scrollIntoView({behavior:'smooth'});};
$('d-pr').onclick=()=>window.print();
$('d-wd').onclick=()=>{const h='<html dir="rtl"><meta charset="utf-8"><body style="font-family:Arial;white-space:pre-wrap">'+$('doc').innerHTML+'</body></html>';const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',h],{type:'application/msword'}));a.download='document.doc';a.click();};
$('d-cp').onclick=()=>navigator.clipboard.writeText($('doc').innerText).then(()=>alert('تم النسخ'));
// PWA install + SW
let dp;addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;$('inst').hidden=false;});
$('inst').onclick=async()=>{if(dp){dp.prompt();dp=null;$('inst').hidden=true;}};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
// FCM (active only after config filled)
if(C.firebase&&C.firebase.apiKey&&'Notification' in window){$('push').hidden=false;$('push').onclick=async()=>{
 const load=s=>new Promise(r=>{const x=document.createElement('script');x.src=s;x.onload=r;document.head.appendChild(x);});
 await load('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');await load('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
 firebase.initializeApp(C.firebase);if(await Notification.requestPermission()!=='granted')return;
 const reg=await navigator.serviceWorker.register('firebase-messaging-sw.js');
 const tk=await firebase.messaging().getToken({vapidKey:C.vapidKey,serviceWorkerRegistration:reg});
 console.log('FCM token',tk);alert('تم تفعيل الإشعارات');};}
