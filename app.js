const $=id=>document.getElementById(id),C=window.HR_CONFIG;
const fmt=n=>(Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+' ج';
const num=id=>parseFloat($(id).value)||0;
const rows=a=>a.map(([k,v,t])=>`<div class="${t?'t':''}"><span>${k}</span><b>${v}</b></div>`).join('');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// nav
[['t-net','صافي المرتب'],['t-ot','الإضافي'],['t-lv','الإجازات'],['t-doc','مستندات']].forEach(([id,l],i)=>{const b=document.createElement('button');b.textContent=l;if(!i)b.className='on';b.onclick=()=>{document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.id===id));document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x===b));};$('nav').appendChild(b);});
$('c1').href=C.hrflowUrl;$('c2').href='https://wa.me/'+C.whatsapp+'?text='+encodeURIComponent('عاوز أعرف أكتر عن HRFlow');
// income tax (Law 7/2024 brackets, personal exemption 20,000)
function tax
