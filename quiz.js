/* بنك أسئلة الموارد البشرية — منطق الصفحة. الأسئلة نفسها في quizbank.js (window.HR_BANK).
   الأقسام: law | leaves | pay | ins | rec | perf | ops */
(function(){
const $=id=>document.getElementById(id);
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CATS=[
 {id:'law',n:'قانون العمل',d:'ساعات العمل والإضافي، فترة الاختبار، الجزاءات، الاستقالة، عمل الأطفال'},
 {id:'leaves',n:'الإجازات',d:'السنوية والمرضية والوضع والرعاية والعطلات الرسمية'},
 {id:'pay',n:'المرتبات والحضور',d:'حساب اليوم والساعة والإضافي والخصومات وقسيمة المرتب'},
 {id:'ins',n:'التأمينات والضرائب',d:'أجر الاشتراك والحدود الدنيا والعليا وشرائح ضريبة الدخل'},
 {id:'rec',n:'التوظيف والمقابلات',d:'الوصف الوظيفي، الأسئلة السلوكية، التقييم، العرض، تجربة المرشح'},
 {id:'perf',n:'الأداء والتطوير',d:'الأهداف والمؤشرات، التقييم والتحيزات، التغذية الراجعة، خطط التحسين'},
 {id:'ops',n:'إجراءات وعلاقات العمل',d:'الملفات، الشكاوى، الغياب، الدوران، الخروج، الخصوصية'}
];
const CATN={};CATS.forEach(c=>CATN[c.id]=c.n);
const LV={1:'مبتدئ',2:'متوسط',3:'متقدم'};
const PASS=70; // نسبة النجاح في وضع الاختبار
const SEC_PER_Q=60; // ثواني لكل سؤال في وضع الاختبار

const BANK=(window.HR_BANK||[]);

/* ===== حالة محفوظة على الجهاز ===== */
const KEY='hrh_quiz_v1';
const blank=()=>({pts:0,best:0,ans:0,cor:0,days:0,last:'',cat:{},exams:[]});
let st=blank();
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s==='object')st=Object.assign(blank(),s);}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const today=()=>new Date().toISOString().slice(0,10);
const rank=p=>p>=600?['خبير',4]:p>=300?['متقدم',3]:p>=100?['متوسط',2]:['مبتدئ',1];
const catOf=id=>(st.cat&&st.cat[id])||{a:0,c:0};

function bumpDay(){
  const t=today();if(st.last===t)return;
  const y=new Date(Date.now()-864e5).toISOString().slice(0,10);
  st.days=st.last===y?(st.days||0)+1:1;st.last=t;save();
}

let ses=null,tick=null;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const optLetter=i=>['أ','ب','ج','د'][i];

/* ===== الشاشة الرئيسية ===== */
function home(){
  clearInterval(tick);tick=null;ses=null;
  const [rn]=rank(st.pts),acc=st.ans?Math.round(st.cor/st.ans*100):0;
  const bars=CATS.map(c=>{const s=catOf(c.id);const p=s.a?Math.round(s.c/s.a*100):0;
    return `<div class="qz-cat"><div class="qz-cat-h"><span>${c.n}</span><b>${s.a?s.c+'/'+s.a+' · '+p+'%':'—'}</b></div><div class="qz-bar"><i style="width:${p}%"></i></div></div>`}).join('');
  const last=st.exams.slice(0,3).map(e=>`<div class="qz-hist"><span>${new Date(e.ts).toLocaleDateString('ar-EG',{day:'numeric',month:'short'})}</span><b>${e.s}/${e.t} · ${e.p}%</b></div>`).join('');
  $('qz').innerHTML=`
  <div class="card"><h2>بنك أسئلة الموارد البشرية</h2>
  <p class="note">أسئلة أصلية بالعربي في سبعة أقسام، وضع تدريب بشرح فوري ووضع اختبار بمؤقت ودرجة ونسبة نجاح ${PASS}%. مجاني بالكامل، بدون تسجيل، والنقاط والتقدم محفوظين على جهازك فقط.</p>
  <div class="qz-stats">
    <div><b>${st.pts}</b><span>نقطة</span></div>
    <div><b>${st.best}</b><span>أفضل سلسلة</span></div>
    <div><b>${rn}</b><span>مستواك</span></div>
    <div><b>${st.days}</b><span>يوم متتابع</span></div>
  </div>
  <p class="note">${st.ans?'إجاباتك: '+st.cor+' صح من '+st.ans+' ('+acc+'%)':'لسه ما بدأتش. أول اختبار هيبدأ إحصائياتك.'}</p></div>

  <div class="card"><h2>ابدأ الآن</h2>
  <label>الوضع</label>
  <div class="qz-modes" id="qz-mode">
    <button data-m="practice" class="on"><b>تدريب</b><span>شرح بعد كل سؤال، بدون مؤقت</span></button>
    <button data-m="exam"><b>اختبار</b><span>مؤقت، درجة، ونسبة نجاح ${PASS}%</span></button>
  </div>
  <label>القسم</label><div class="qz-chips" id="qz-cat">
    <button data-c="all" class="on">الكل</button>${CATS.map(c=>`<button data-c="${c.id}">${c.n}</button>`).join('')}
  </div>
  <div class="row"><div><label>المستوى</label><select id="qz-lvl"><option value="0">كل المستويات</option><option value="1">مبتدئ</option><option value="2">متوسط</option><option value="3">متقدم</option></select></div>
  <div><label>عدد الأسئلة</label><select id="qz-cnt"><option value="10">10</option><option value="20" selected>20</option><option value="30">30</option><option value="0">كل الأسئلة المتاحة</option></select></div></div>
  <button class="btn" id="qz-go" type="button">ابدأ</button>
  <p class="note" id="qz-av"></p></div>

  <div class="card"><h2>أقسام البنك</h2>
  <p class="note">${BANK.length} سؤال في سبعة أقسام. اضغط قسمًا تبدأ فيه على طول، أو اختار «الكل» فوق للاختبار الشامل.</p>
  ${CATS.map(c=>{const qs=BANK.filter(q=>q.c===c.id);const pr=catOf(c.id);const p=pr.a?Math.round(pr.c/pr.a*100):0;
    return `<div class="qz-set"><div class="qz-set-h"><b>${c.n}</b><span>${qs.length} سؤال${pr.a?' · '+pr.c+'/'+pr.a+' · '+p+'%':''}</span></div>
    <div class="qz-set-d">${c.d}</div><div class="qz-bar"><i style="width:${p}%"></i></div>
    <button class="btn alt" type="button" data-set="${c.id}">ابدأ قسم ${c.n}</button></div>`}).join('')}</div>

  <div class="card"><h2>تقدمك حسب القسم</h2>${bars}
  ${last?'<h2 style="margin-top:14px;font-size:15px">آخر الاختبارات</h2>'+last:''}
  <button class="btn alt" id="qz-reset" type="button" style="margin-top:10px">مسح تقدمي من الجهاز</button></div>

  <div class="cta"><h3>عايز ده كله في شركة حقيقية؟</h3><p>HRFlow بيدير المرتبات والحضور والإجازات والاختبارات الوظيفية في نظام واحد.</p><a id="qz-h1" href="#" target="_blank" rel="noopener">جرّب HRFlow</a><a class="o" id="qz-h2" href="#" target="_blank" rel="noopener">اطلب تواصل واتساب</a></div>
  <div class="card"><h2>حدود لازم تعرفها</h2>
  <p class="note">الأسئلة تعليمية ومكتوبة خصيصًا للتطبيق، مش بنك رسمي. أسئلة القانون مبنية على نصوص قانون العمل 14 لسنة 2025 من الجريدة الرسمية (ساعات العمل والإضافي، الإجازات، الوضع، المرضية، الجزاءات، الاستقالة، عمل الأطفال)، وأرقام التأمينات والضرائب من الأرقام المنشورة، وأي رقم غير مؤكد رسميًا معلَّم بكلمة «غير مؤكد» في الشرح. ده مش استشارة قانونية: راجع النص الرسمي أو مستشارك قبل أي قرار فعلي. أسئلة التوظيف والأداء والإجراءات ممارسات مهنية شائعة وليست نصوصًا قانونية.</p></div>`;
  const C0=window.HR_CONFIG||{};
  if($('qz-h1'))$('qz-h1').href=C0.hrflowUrl||'#';
  if($('qz-h2'))$('qz-h2').href=C0.whatsapp?'https://wa.me/'+C0.whatsapp+'?text='+encodeURIComponent('عاوز أعرف أكتر عن HRFlow'):'#';
  const pool=()=>BANK.filter(q=>(catSel==='all'||q.c===catSel)&&(!lvlSel||q.l===lvlSel));
  const upd=()=>{const n=pool().length;$('qz-av').textContent='المتاح بالاختيار الحالي: '+n+' سؤال.';};
  window.__qzUpd=upd;
  $('qz-mode').onclick=e=>{const b=e.target.closest('button');if(!b)return;[...$('qz-mode').children].forEach(x=>x.classList.toggle('on',x===b));mode=b.dataset.m;};
  $('qz-cat').onclick=e=>{const b=e.target.closest('button');if(!b)return;[...$('qz-cat').children].forEach(x=>x.classList.toggle('on',x===b));catSel=b.dataset.c;upd();};
  $('qz-lvl').onchange=e=>{lvlSel=+e.target.value;upd();};
  $('qz-go').onclick=start;
  $('qz-reset').onclick=()=>{if(confirm('هيتمسح كل تقدمك ونقاطك من الجهاز. متأكد؟')){st=blank();save();home();}};
  $('qz').querySelectorAll('[data-set]').forEach(b=>{b.onclick=()=>{catSel=b.dataset.set;mode='practice';const el=$('qz-cnt');start();};});
  upd();
}
let mode='practice',catSel='all',lvlSel=0;

/* ===== بدء الجلسة ===== */
function start(){
  const el=$('qz-cnt');
  const cnt=el?+el.value:(ses?ses.cnt:20);
  let pool=BANK.filter(q=>(catSel==='all'||q.c===catSel)&&(!lvlSel||q.l===lvlSel));
  if(pool.length<5){alert('الاختيار الحالي فيه '+pool.length+' سؤال بس. وسّع القسم أو المستوى.');return;}
  pool=shuffle(pool.slice());
  const raw=cnt?pool.slice(0,Math.min(cnt,pool.length)):pool;
  // خلط الاختيارات في كل سؤال عشان الترتيب مايبقاش نمط يمكن تخمينه
  const list=raw.map(q=>{const ix=q.o.map((_,i)=>i);shuffle(ix);return {c:q.c,l:q.l,q:q.q,o:ix.map(i=>q.o[i]),a:ix.indexOf(q.a),e:q.e,s:q.s};});
  ses={mode,list,i:0,ans:new Array(list.length).fill(-1),start:Date.now(),left:list.length*SEC_PER_Q,run:0,best:0,earned:0,cat:catSel,lvl:lvlSel,cnt};
  renderQ();
}

function renderQ(){
  clearInterval(tick);
  const s=ses,q=s.list[s.i],last=s.i===s.list.length-1;
  const pct=Math.round(s.i/s.list.length*100);
  const head=`<div class="card qz-head">
    <div class="qz-top"><span>سؤال ${s.i+1} من ${s.list.length}</span>
    ${s.mode==='exam'?`<b class="qz-timer" id="qz-t">${fmtT(s.left)}</b>`:`<b class="qz-timer">تدريب</b>`}</div>
    <div class="qz-bar"><i style="width:${pct}%"></i></div>
    <div class="qz-tags"><span class="qz-tag">${CATN[q.c]}</span><span class="qz-tag l">${LV[q.l]}</span>${s.run>1?`<span class="qz-tag s">سلسلة ${s.run}</span>`:''}</div>
    <h2 style="margin:10px 0 4px">${E(q.q)}</h2>
    <div id="qz-opts">${q.o.map((o,i)=>`<button class="qz-opt" data-i="${i}" type="button"><b>${optLetter(i)}</b><span>${E(o)}</span></button>`).join('')}</div>
    <div id="qz-fb"></div>
    <div class="qz-act"><button class="btn" id="qz-next" type="button" disabled>${last?'إنهاء وعرض النتيجة':'السؤال التالي'}</button>
    <button class="btn alt" id="qz-quit" type="button">خروج</button></div>
  </div>`;
  $('qz').innerHTML=head;
  $('qz').scrollIntoView({behavior:'smooth',block:'start'});
  $('qz-opts').onclick=e=>{const b=e.target.closest('.qz-opt');if(!b||s.locked)return;pick(+b.dataset.i);};
  $('qz-next').onclick=()=>{if(s.i===s.list.length-1)finish();else{s.i++;s.locked=false;renderQ();}};
  $('qz-quit').onclick=()=>{if(confirm('تخرج من الجلسة وتسيب تقدمها؟ النقاط اللي كسبتها هتتحفظ.'))finish(true);};
  s.locked=false;
  if(s.mode==='exam'){
    tick=setInterval(()=>{s.left--;const t=$('qz-t');if(t)t.textContent=fmtT(Math.max(0,s.left));if(s.left<=0){clearInterval(tick);finish(true);}},1000);
  }
}
const fmtT=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');

function pick(i){
  const s=ses,q=s.list[s.i];s.ans[s.i]=i;s.locked=true;
  if(s.mode==='exam'){
    [...$('qz-opts').children].forEach((b,j)=>b.classList.toggle('sel',j===i));
    $('qz-next').disabled=false;return;
  }
  const ok=i===q.a;
  [...$('qz-opts').children].forEach((b,j)=>{b.disabled=true;if(j===q.a)b.classList.add('ok');else if(j===i)b.classList.add('bad');});
  if(ok){s.run++;s.best=Math.max(s.best,s.run);const bonus=Math.min(Math.max(s.run-1,0),5)*2;s.earned+=10+bonus;
    $('qz-fb').innerHTML=`<div class="qz-ex ok"><b>صح ✔ +${10+bonus} نقطة</b>${s.run>1?' <span class="qz-tag s">سلسلة '+s.run+'</span>':''}<p>${E(q.e)}</p><span class="qz-src">${E(q.s)}</span></div>`;}
  else{s.run=0;
    $('qz-fb').innerHTML=`<div class="qz-ex bad"><b>غلط ✘</b><p>الصحيح: ${optLetter(q.a)} — ${E(q.o[q.a])}</p><p>${E(q.e)}</p><span class="qz-src">${E(q.s)}</span></div>`;}
  $('qz-next').disabled=false;
}

function finish(early){
  clearInterval(tick);tick=null;
  const s=ses;if(!s)return home();
  const total=s.list.length;let cor=0;s.list.forEach((q,i)=>{if(s.ans[i]===q.a)cor++;});
  if(s.mode==='exam'){
    let pts=0,run=0,maxRun=0;
    s.list.forEach((q,i)=>{if(s.ans[i]===q.a){run++;maxRun=Math.max(maxRun,run);pts+=10+Math.min(Math.max(run-1,0),5)*2;}else run=0;});
    s.earned=pts;s.best=maxRun;
  }
  // تحديث الإحصائيات (الأسئلة غير المجابة لا تُحسب)
  const answered=s.ans.filter(x=>x>=0).length;
  s.list.forEach((q,i)=>{if(s.ans[i]<0)return;if(!st.cat[q.c])st.cat[q.c]={a:0,c:0};const c=st.cat[q.c];c.a++;if(s.ans[i]===q.a)c.c++;});
  st.pts+=s.earned;st.best=Math.max(st.best,s.best||0);st.ans+=answered;st.cor+=cor;
  bumpDay();
  const pct=Math.round(cor/total*100);
  if(s.mode==='exam'){st.exams.unshift({ts:Date.now(),s:cor,t:total,p:pct});st.exams=st.exams.slice(0,10);}
  save();
  const passed=pct>=PASS;
  const used=Math.round((Date.now()-s.start)/1000);
  const review=s.list.map((q,i)=>{const a=s.ans[i];if(a===q.a)return '';
    return `<div class="qz-rv"><div class="qz-rv-q">${E(q.q)}</div>
      <div class="qz-rv-a">إجابتك: ${a<0?'<i>لم تجب</i>':optLetter(a)+' — '+E(q.o[a])}</div>
      <div class="qz-rv-c">الصحيح: ${optLetter(q.a)} — ${E(q.o[q.a])}</div>
      <div class="qz-rv-e">${E(q.e)} <span class="qz-src">${E(q.s)}</span></div></div>`}).join('');
  const wrong=s.list.length-cor;
  const shareTxt=`نتيجتي في اختبار الموارد البشرية: ${cor}/${total} (${pct}%)${s.mode==='exam'?(passed?' — ناجح':' — محتاج إعادة'):''}.\nالنقاط: ${st.pts} · مستوى ${rank(st.pts)[0]}.\nجرّب بنك الأسئلة: https://faridshawky2.github.io/hr-helper/#quiz`;
  $('qz').innerHTML=`
  <div class="card qz-res">
    <div class="qz-ring ${s.mode==='exam'?(passed?'p':'f'):''}"><b>${pct}%</b><span>${cor} من ${total}</span></div>
    <h2 style="text-align:center;margin:8px 0 2px">${s.mode==='exam'?(passed?'نجحت ✔':'لم تصل لنسبة النجاح'):'خلصت التدريب'}</h2>
    <p class="note" style="text-align:center">${s.mode==='exam'?'وضع الاختبار · نسبة النجاح '+PASS+'%':'وضع التدريب'} · ${Math.floor(used/60)} دقيقة ${used%60} ثانية${early?' · انتهى بالوقت أو بالخروج':''}</p>
    <div class="qz-stats"><div><b>+${s.earned}</b><span>نقطة الجلسة</span></div><div><b>${s.best}</b><span>أطول سلسلة</span></div><div><b>${wrong}</b><span>إجابات تحتاج مراجعة</span></div><div><b>${st.pts}</b><span>إجمالي نقاطك</span></div></div>
    <div class="qz-act"><button class="btn" id="qz-again" type="button">أعد نفس الاختبار</button><button class="btn alt" id="qz-new" type="button">اختبار جديد</button></div>
    <div class="qz-act"><a class="btn lnk" id="qz-share" target="_blank" rel="noopener" href="#">شارك على واتساب</a><button class="btn alt" id="qz-copy" type="button">انسخ النتيجة</button></div>
  </div>
  <div class="card"><h2>${wrong?'مراجعة الإجابات':'كل الإجابات صح'}</h2>${wrong?review:'<p class="note">مفيش أخطاء في الجلسة دي. جرّب مستوى أعلى أو قسم تاني.</p>'}</div>
  <div class="cta"><h3>عايز تشوف ده شغال في شركة حقيقية؟</h3><p>HRFlow بيدير المرتبات والحضور والإجازات والاختبارات الوظيفية في نظام واحد.</p><a id="qz-c1" href="#" target="_blank" rel="noopener">جرّب HRFlow</a><a class="o" id="qz-c2" href="#" target="_blank" rel="noopener">اطلب تواصل واتساب</a></div>`;
  $('qz').scrollIntoView({behavior:'smooth',block:'start'});
  const C=window.HR_CONFIG||{};
  $('qz-share').href='https://wa.me/?text='+encodeURIComponent(shareTxt);
  $('qz-c1').href=C.hrflowUrl||'#';$('qz-c2').href=C.whatsapp?'https://wa.me/'+C.whatsapp+'?text='+encodeURIComponent('عاوز أعرف أكتر عن HRFlow'):'#';
  $('qz-copy').onclick=()=>{const t=shareTxt;if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>alert('تم نسخ النتيجة'),()=>alert(t));else alert(t);};
  $('qz-again').onclick=()=>{const c=s.cat,l=s.lvl,n=s.cnt;catSel=c;lvlSel=l;mode=s.mode;start();};
  $('qz-new').onclick=home;
}

/* تشغيل */
const gcta=document.querySelector('main>.cta');
function syncCta(){const t=$('t-quiz');if(gcta&&t)gcta.style.display=t.classList.contains('on')?'none':'';}
if($('qz')){
  home();
  if(location.hash==='#quiz'){const b=[...document.querySelectorAll('nav button')].find(x=>x.textContent==='اختبار');if(b)b.click();}
  document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>setTimeout(syncCta,0)));
  syncCta();
}
})();
