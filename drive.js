/* الموافقات بحساب جوجل (Drive) — ملف JSON واحد لكل مستخدم في درايفه.
   الإعداد في config.js: google:{clientId, pickerKey, file}
   الصلاحية المطلوبة: drive.file فقط (ملفات التطبيق + الملفات اللي المستخدم يختارها). */
(function(){
const $=id=>document.getElementById(id);
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CFG=(window.HR_CONFIG||{}).google||{};
const SCOPE='https://www.googleapis.com/auth/drive.file';
const FNAME=CFG.file||'hr-helper-approvals.json';
const TYPES={leave:'إجازة',exp:'مصروفات',gen:'طلب عام'};
let tok=null, tokExp=0, me=null, fileId=null, db=null, busy=false, view='home';

const fdt=t=>new Date(t).toLocaleString('ar-EG',{year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

function loadScript(src){return new Promise((res,rej)=>{if(document.querySelector('script[src="'+src+'"]'))return res();const s=document.createElement('script');s.src=src;s.async=true;s.onload=()=>res();s.onerror=()=>rej(new Error('load '+src));document.head.appendChild(s);});}

async function api(path,opts){
  opts=opts||{};
  const h=Object.assign({'Authorization':'Bearer '+tok},opts.headers||{});
  const r=await fetch('https://www.googleapis.com'+path,Object.assign({},opts,{headers:h}));
  if(!r.ok){let t='';try{t=await r.text()}catch(e){}throw new Error('HTTP '+r.status+' '+t.slice(0,200));}
  const ct=r.headers.get('content-type')||'';
  return ct.indexOf('json')>=0?r.json():r.text();
}

async function signIn(){
  if(!CFG.clientId){alert('الإعداد ناقص: لازم Client ID من Google Cloud.');return;}
  await loadScript('https://accounts.google.com/gsi/client');
  return new Promise((res,rej)=>{
    const tc=google.accounts.oauth2.initTokenClient({
      client_id:CFG.clientId, scope:SCOPE,
      callback:async r=>{
        if(r.error){rej(new Error(r.error));return;}
        tok=r.access_token;tokExp=Date.now()+(r.expires_in||3600)*1000-60000;
        try{const u=await api('/oauth2/v3/userinfo');me={email:u.email,name:u.name||u.email};res(me);}catch(e){rej(e);}
      }
    });
    try{tc.requestAccessToken();}catch(e){rej(e);}
  });
}
const needTok=async()=>{if(!tok||Date.now()>tokExp){await signIn();}};

async function findFile(){
  const q=encodeURIComponent("name='"+FNAME+"' and trashed=false and mimeType='application/json'");
  const r=await api('/drive/v3/files?q='+q+'&spaces=drive&fields=files(id,name,modifiedTime,webViewLink)');
  const f=(r.files||[])[0];
  return f?f:null;
}
async function readFile(id){
  const t=await api('/drive/v3/files/'+id+'?alt=media');
  try{const o=typeof t==='string'?JSON.parse(t):t;return o&&o.requests?o:{v:1,requests:[]};}catch(e){return {v:1,requests:[]};}
}
async function writeFile(){
  const body=JSON.stringify(db,null,1);
  if(!fileId){
    const f=await api('/drive/v3/files?fields=id,webViewLink',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:FNAME,mimeType:'application/json'})});
    fileId=f.id;
  }
  await api('/upload/drive/v3/files/'+fileId+'?uploadType=media',{method:'PATCH',headers:{'Content-Type':'application/json'},body});
  const meta=await api('/drive/v3/files/'+fileId+'?fields=id,webViewLink');
  return meta;
}
async function load(){
  const f=await findFile();
  if(!f){fileId=null;db={v:1,owner:me.email,requests:[]};return {created:true};}
  fileId=f.id;db=await readFile(f.id);
  if(!db.owner)db.owner=me.email;
  return {created:false,link:f.webViewLink};
}
async function shareWith(email,role){
  if(!fileId||!email)return;
  await api('/drive/v3/files/'+fileId+'/permissions?sendNotificationEmail=false',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role:role||'writer',type:'user',emailAddress:email})});
}

/* حالة الطلب: المعتمدون بالترتيب */
function statusOf(r){
  const dec=r.decisions||[];
  const rej=dec.find(d=>d.d==='r');
  if(rej)return {k:'rejected',by:rej};
  const done=dec.filter(d=>d.d==='a').map(d=>String(d.by||'').toLowerCase());
  const next=(r.approvers||[]).find(a=>done.indexOf(String(a).toLowerCase())<0);
  if(!next)return {k:'approved'};
  return {k:'pending',next:next};
}
const canAct=r=>{const s=statusOf(r);return s.k==='pending'&&String(s.next).toLowerCase()===String(me&&me.email).toLowerCase();};

/* ===== رسم الواجهة ===== */
function shell(inner){
  $('dr-root').innerHTML=`
  <div class="card"><h2>موافقات بحساب جوجل (Drive)</h2>
  ${inner}
  </div>`;
}
function notConfigured(){
  shell(`<div class="warn"><b>الوضع ده لسه مش مفعّل:</b> محتاج OAuth Client ID من مشروع Google Cloud. لحد ما يتحط في <code>config.js</code> استخدم وضع الروابط تحت.</div>
  <p class="note">لما يتفعّل: تسجيل دخول بجوجل، وملف JSON واحد باسم <code>${E(FNAME)}</code> في درايف صاحب الطلب، وكل طلب وقراراته جواه. الإيميل هو هوية المعتمد.</p>`);
}
function signedOut(){
  shell(`<p class="note">سجّل بحساب جوجل عشان تنشئ طلباتك في درايفك وتشوف الطلبات المعلقة اللي وصلتك.</p>
  <div id="gbtn"></div>
  <p class="note" id="dr-msg"></p>
  <div class="warn" style="margin-top:10px"><b>الخصوصية والحدود:</b> الموقع بيطلب صلاحية <code>drive.file</code> بس: يشوف الملفات اللي هو أنشأها والملفات اللي تختارها بنفسك. مفيش سيرفر عندنا ومفيش بيانات بتتخزن عندنا. البيانات في درايف صاحب الطلب، وأي حد عنده صلاحية تعديل على الملف يقدر يغيّره، فده مش سجل اعتماد موثّق زي نظام HRFlow.</div>`);
  renderGsi();
}
function renderGsi(){
  if(!CFG.clientId)return;
  loadScript('https://accounts.google.com/gsi/client').then(()=>{
    const el=$('gbtn');if(!el||!window.google||!google.accounts||!google.accounts.id)return;
    google.accounts.id.initialize({client_id:CFG.clientId,callback:async resp=>{
      try{
        // نستخدم الـ ID token للهوية، وبعده access token للدرايف
        const p=JSON.parse(atob(resp.credential.split('.')[1]));
        me={email:p.email,name:p.name||p.email};
        await signIn();
        await boot();
      }catch(e){msg('تعذر تسجيل الدخول: '+e.message);}
    }});
    google.accounts.id.renderButton(el,{theme:'outline',size:'large',text:'signin_with',locale:'ar'});
  }).catch(()=>{});
}
function msg(t){const m=$('dr-msg');if(m)m.textContent=t;}

async function boot(){
  busy=true;home();busy=false;
}
function home(){
  const rs=(db&&db.requests)||[];
  const mine=rs.filter(r=>String(r.email||'').toLowerCase()===String(me.email).toLowerCase());
  const forMe=rs.filter(canAct);
  const rows=rs.slice().sort((a,b)=>b.created-a.created).map(r=>{
    const s=statusOf(r),label=s.k==='approved'?'معتمد':s.k==='rejected'?'مرفوض':'معلق عند '+E(s.next||'');
    return `<tr><td>${E(TYPES[r.type]||r.type)}</td><td>${E(r.name||'')}</td><td>${E(label)}</td><td>${new Date(r.created).toLocaleDateString('ar-EG')}</td></tr>`;
  }).join('');
  shell(`
   <p class="note">مسجّل كـ <b>${E(me.email)}</b> · الملف: ${fileId?'<a href="#" id="dr-open">مفتوح في درايفك</a>':'لسه ما اتعملش'}</p>
   <div class="qz-stats" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0">
     <div style="background:#eef5f4;border-radius:10px;padding:8px;text-align:center"><b>${forMe.length}</b><span style="display:block;font-size:11.5px;color:#5b6b70">بانتظار قرارك</span></div>
     <div style="background:#eef5f4;border-radius:10px;padding:8px;text-align:center"><b>${mine.length}</b><span style="display:block;font-size:11.5px;color:#5b6b70">طلباتي</span></div>
     <div style="background:#eef5f4;border-radius:10px;padding:8px;text-align:center"><b>${rs.filter(r=>statusOf(r).k==='pending').length}</b><span style="display:block;font-size:11.5px;color:#5b6b70">معلقة</span></div>
   </div>
   <div class="qz-act"><button class="btn" id="dr-new" type="button">طلب جديد</button><button class="btn alt" id="dr-pick" type="button">افتح طلبًا مشاركًا</button></div>
   ${forMe.length?'<h2 style="margin-top:14px;font-size:15px">بانتظار قرارك</h2>'+forMe.map(card).join(''):''}
   <h2 style="margin-top:14px;font-size:15px">كل الطلبات في الملف</h2>
   ${rows?'<table class="at"><tr><th>النوع</th><th>مقدم الطلب</th><th>الحالة</th><th>التاريخ</th></tr>'+rows+'</table>':'<p class="note">مفيش طلبات لسه.</p>'}
   ${mine.length?'<h2 style="margin-top:14px;font-size:15px">طلباتي</h2>'+mine.slice().sort((a,b)=>b.created-a.created).map(card).join(''):''}
   <p class="note">لو المعتمد مش شايف الطلب: صاحب الطلب يشارك الملف معاه من درايف، وبعدها المعتمد يفتحه من زر «افتح طلبًا مشاركًا» مرة واحدة.</p>
   <div class="warn" style="margin-top:10px">الحدود: الإيميل هو الهوية، لكن مفيش تحقق من صلاحية المعتمد ولا توقيع رقمي، وأي حد عنده صلاحية تعديل على الملف يقدر يغيّر القرارات. ده مش بديل لنظام موافقات مؤمّن (HRFlow).</div>`);
  const o=$('dr-open');if(o)o.onclick=async e=>{e.preventDefault();const m=await api('/drive/v3/files/'+fileId+'?fields=webViewLink');window.open(m.webViewLink,'_blank','noopener');};
  $('dr-new').onclick=form;
  $('dr-pick').onclick=pick;
}

function card(r){
  const s=statusOf(r);
  const det=r.type==='leave'?('من '+E(r.a||'')+' إلى '+E(r.b||'')):r.type==='exp'?('المبلغ: '+E(r.a||'')+' جنيه'):E(r.a||'');
  const dec=(r.decisions||[]).map(d=>`<div class="qz-hist"><span>${E(d.by)} · ${d.d==='a'?'موافقة':'رفض'}</span><b>${fdt(d.ts)}</b></div>`).join('');
  return `<div class="card" style="background:#fafcfc"><b>${E(TYPES[r.type]||r.type)} — ${E(r.name||'')}</b>
   <div class="note">${det}${r.reason?' · '+E(r.reason):''}</div>
   <div class="note">الحالة: ${s.k==='approved'?'معتمد':s.k==='rejected'?'مرفوض بواسطة '+E(s.by.by):'بانتظار '+E(s.next||'')}</div>
   ${dec}
   ${canAct(r)?`<label>ملاحظة (اختياري)</label><input id="n-${r.id}" placeholder="سبب القرار أو ملاحظة">
     <div class="qz-act"><button class="btn" data-ok="${r.id}" type="button">موافقة</button><button class="btn alt" data-no="${r.id}" type="button">رفض</button></div>`:''}
  </div>`;
}

function form(){
  shell(`<h2 style="font-size:16px">طلب جديد</h2>
  <label>نوع الطلب</label><select id="d-type"><option value="leave">إجازة</option><option value="exp">مصروفات</option><option value="gen">طلب عام</option></select>
  <label>اسمك</label><input id="d-name" value="${E(me.name||'')}">
  <div class="row"><div><label id="d-f1l">من تاريخ</label><input id="d-f1" type="date"></div><div><label id="d-f2l">إلى تاريخ</label><input id="d-f2" type="date"></div></div>
  <label>السبب / التفاصيل</label><textarea id="d-reason" rows="3"></textarea>
  <label>إيميلات المعتمدين بالترتيب (كل إيميل في سطر، حتى 5)</label><textarea id="d-aps" rows="3" placeholder="manager@example.com&#10;hr@example.com"></textarea>
  <button class="btn" id="d-save" type="button">حفظ الطلب في درايفي</button>
  <button class="btn alt" id="d-back" type="button">رجوع</button>
  <p class="note" id="d-msg"></p>`);
  const t=$('d-type');
  t.onchange=()=>{const v=t.value;$('d-f1l').textContent=v==='leave'?'من تاريخ':v==='exp'?'المبلغ (جنيه)':'الموضوع';$('d-f2l').textContent=v==='leave'?'إلى تاريخ':v==='exp'?'التاريخ':'تاريخ مطلوب (اختياري)';$('d-f1').type=v==='leave'?'date':v==='exp'?'number':'text';$('d-f2').type=v==='exp'||v==='leave'?'date':'text';};
  t.onchange();
  $('d-back').onclick=home;
  $('d-save').onclick=async()=>{
    const aps=$('d-aps').value.split(/[\n,;]+/).map(x=>x.trim()).filter(Boolean).slice(0,5);
    if(!$('d-name').value.trim()||!aps.length||!$('d-reason').value.trim()){$('d-msg').textContent='اكتب اسمك والسبب وإيميل معتمد واحد على الأقل.';return;}
    $('d-save').disabled=true;$('d-msg').textContent='بيتحفظ...';
    try{
      await needTok();
      if(!db)await load();
      const r={id:uid(),type:t.value,name:$('d-name').value.trim(),email:me.email,a:$('d-f1').value,b:$('d-f2').value,reason:$('d-reason').value.trim(),approvers:aps,created:Date.now(),decisions:[]};
      db.requests.push(r);
      const meta=await writeFile();
      for(const e of aps){try{await shareWith(e,'writer')}catch(err){}}
      const link=meta.webViewLink||'';
      const txt='طلب موافقة ('+(TYPES[r.type])+') من '+r.name+'\n'+(r.type==='leave'?('من '+r.a+' إلى '+r.b):r.type==='exp'?('المبلغ '+r.a+' جنيه'):r.a)+'\nالسبب: '+r.reason+'\n\nافتح الملف من درايفك ووافق من صفحة «موافقات جوجل»:\n'+link;
      $('dr-root').innerHTML=`<div class="card"><h2>اتحفظ الطلب</h2><p class="note">الملف في درايفك واتشارك مع المعتمدين بصلاحية تعديل. ابعتلهم الرسالة:</p>
      <a class="btn lnk" id="d-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">إرسال على واتساب</a>
      <label>أو انسخ الرابط</label><input readonly value="${E(link)}">
      <button class="btn alt" id="d-home" type="button">رجوع للطلبات</button></div>`;
      $('d-home').onclick=home;
    }catch(e){$('d-save').disabled=false;$('d-msg').textContent='فشل الحفظ: '+e.message;}
  };
}

async function pick(){
  if(!CFG.pickerKey){alert('محتاج Picker API key في الإعدادات عشان تفتح ملفًا مشاركًا.');return;}
  await loadScript('https://apis.google.com/js/api.js');
  await new Promise(res=>gapi.load('picker',res));
  const view=new google.picker.DocsView(google.picker.ViewId.DOCS).setMimeTypes('application/json');
  const p=new google.picker.PickerBuilder().setOAuthToken(tok).setDeveloperKey(CFG.pickerKey).addView(view)
    .setCallback(async d=>{if(d.action!==google.picker.Action.PICKED)return;const id=d.docs[0].id;
      try{fileId=id;db=await readFile(id);if(!db.owner)db.owner=me.email;home();}catch(e){alert('تعذر فتح الملف: '+e.message);}
    }).build();
  p.setVisible(true);
}

/* الأزرار داخل الكروت (موافقة/رفض) */
document.addEventListener('click',async e=>{
  const ok=e.target.closest('[data-ok]'),no=e.target.closest('[data-no]');
  if(!ok&&!no)return;
  const id=(ok||no).dataset[ok?'ok':'no'];
  const r=(db.requests||[]).find(x=>x.id===id);if(!r)return;
  const note=($('n-'+id)||{}).value||'';
  const d={by:me.email,d:ok?'a':'r',note:note.trim(),ts:Date.now()};
  r.decisions=(r.decisions||[]).concat([d]);
  try{await needTok();await writeFile();home();}catch(err){alert('فشل حفظ القرار: '+err.message);}
});

/* تشغيل */
if($('dr-root')){
  if(!CFG.clientId)notConfigured();
  else{
    // استرجاع الجلسة إن كانت موجودة (GIS token مش بيتخزن، فبنعرض زر الدخول)
    signedOut();
  }
}
window.HRDrive={signIn:async()=>{try{await signIn();await boot();}catch(e){msg(e.message);}}};
})();
