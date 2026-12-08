/* BI-Weg · Power BI trainer. Static, no server, no accounts. */
const IC={
 home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 flame:'<path d="M12 22c4 0 7-3 7-7 0-3-2-5-3-8-2 2-2 3-3 3 0-3-1-6-4-8 0 4-4 6-4 12 0 4 3 8 7 8z"/>',
 bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
 book:'<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6"/><path d="M20 4v14h-6"/>',
 bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 0 0-4-10z"/>',
 check:'<path d="M4 12l6 6L20 6"/>',
 arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 play:'<path d="M7 4l13 8-13 8z"/>'
};
const ico=n=>`<svg class="ic" viewBox="0 0 24 24">${IC[n]}</svg>`;
const $=(s,e=document)=>e.querySelector(s);
const $$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KEY='biweg.v1';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dayKey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const addDaysN=n=>{const d=new Date();d.setDate(d.getDate()+n);return dayKey(d)};

let S=load();
function load(){try{const j=JSON.parse(localStorage.getItem(KEY));if(j&&j.v===1){j.set=Object.assign({goal:5,snd:true},j.set||{});j.rev=j.rev||{};j.items=j.items||{};j.days=j.days||{};return j}}catch(e){}
 return {v:1,xp:0,streak:0,last:'',days:{},items:{},rev:{},best:0,cur:null,set:{goal:5,snd:true}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

const unitById=id=>UNITS.find(u=>u.id===id);
const iid=(u,i)=>u+':'+i;
const itemState=(u,i)=>S.items[iid(u,i)]||{n:0,ok:0,m:0};
const unitDone=u=>unitById(u).items.filter((_,i)=>itemState(u,i).m>=1).length;
const stageUnits=(st,trk)=>UNITS.filter(u=>u.st===st&&u.trk===trk);

/* ---------- review queue: 0 / 1 / 3 / 7 / 21 days ---------- */
const RSTEPS=[0,1,3,7,21];
function revAdd(u,i){const k=iid(u,i),c=S.rev[k]||{st:0};S.rev[k]={st:0,due:today()};save()}
function revGood(k){const c=S.rev[k];if(!c)return;const st=Math.min((c.st||0)+1,RSTEPS.length-1);S.rev[k]={st,due:addDaysN(RSTEPS[st])};save()}
function revBad(k){if(!S.rev[k])return;S.rev[k]={st:0,due:today()};save()}
function revList(){const t=today();return Object.entries(S.rev).filter(([k,v])=>v.due<=t).map(([k])=>k.split(':')).filter(a=>a.length===2&&unitById(a[0])&&unitById(a[0]).items[+a[1]]).map(a=>[a[0],+a[1]])}
const revCount=()=>revList().length;

/* ---------- progress ---------- */
function bump(){const t=today();S.days[t]=(S.days[t]||0)+1;
 if(S.last!==t){S.streak=(S.last===addDaysN(-1))?(S.streak||0)+1:1;S.last=t;if(S.streak>(S.best||0))S.best=S.streak}
 save()}
function curStreak(){if(S.last===today())return S.streak||0;if(S.last===addDaysN(-1))return S.streak||0;return 0}

/* ---------- sound ---------- */
let AC=null;
function tone(f,t0,d,type='sine',v=.1){if(!S.set.snd)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;o.connect(g);g.connect(AC.destination);const t=AC.currentTime+t0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.02)}catch(e){}}
const sfx={good(){tone(659,0,.13);tone(988,.1,.2)},bad(){tone(196,0,.16,'triangle',.08);tone(147,.13,.24,'triangle',.08)},tap(){tone(520,0,.05,'sine',.05)},win(){[523,659,784,1046].forEach((f,i)=>tone(f,i*.1,.22))}};
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
function toast(m){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}t.textContent=m;requestAnimationFrame(()=>t.classList.add('on'));clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),2100)}

/* ---------- arabic helpers ---------- */
function arH(t){return esc(t).split(/(&#?\w+;)/).map((p,k)=>k%2?p:p.replace(/[A-Za-z0-9_\[\](){}.,'"=<>*+\/:\-]+/g,m=>/[A-Za-z]/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m.replace(/\d+(?:[.,:]\d+)?/g,'<bdi dir="ltr">$&</bdi>'))).join('')}
const arLine=t=>t?`<div class="ar" dir="rtl" lang="ar">${arH(t)}</div>`:'';
const bi=(en,ar)=>`<span class="bi"><span class="bi-ar" dir="rtl" lang="ar">${arH(ar)}</span><span class="bi-en">${esc(en)}</span></span>`;

/* ---------- routing ---------- */
let route='home', trk='drill', L=null, RV=null;

function go(r){route=r;stopAll();render();scrollTo({top:0,behavior:'instant'})}
function stopAll(){try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}}

function nextTarget(){
 if(S.cur){const u=unitById(S.cur.u);if(u&&S.cur.i<u.items.length&&!itemState(u.id,S.cur.i).m)return{u,i:S.cur.i}}
 for(const u of UNITS){for(let i=0;i<u.items.length;i++){if(!itemState(u.id,i).m)return{u,i}}}
 return null;
}

/* ---------- render ---------- */
function render(){
 const v=route==='home'?home():route==='path'?pathView():route==='loop'?loopView():route==='rev'?revView():home();
 $('#app').innerHTML=header()+`<main class="view" id="v">${v}</main>`;
 dockRender(); wire(); animRings();
}
function dockRender(){const n=$('nav.dock');if(!n)return;const rc=revCount();
 const dl=(ar,en,extra)=>`<b><span class="d-ar">${ar}${extra||''}</span> · <span class="d-en">${en}</span></b>`;
 n.innerHTML=`<button data-r="home" class="${route==='home'?'on':''}"><span>${ico('home')}</span>${dl('الرئيسية','Home')}</button>
 <button data-r="path" class="${route==='path'?'on':''}"><span>${ico('target')}</span>${dl('المسار','Path')}</button>
 <button data-r="rev" class="${route==='rev'?'on':''}"><span>${ico('check')}</span>${dl('مراجعة','Review',rc?' '+rc:'')}</button>`;
 $$('button',n).forEach(b=>b.onclick=()=>{sfx.tap();if(b.dataset.r==='rev')RV=null;go(b.dataset.r)})}
function animRings(){requestAnimationFrame(()=>requestAnimationFrame(()=>$$('.ring .fg').forEach(e=>e.style.strokeDashoffset=e.dataset.to)))}
function header(){const st=curStreak();
 return `<header class="top">
  <div class="logo"><span class="mark">BI</span><div>BI-Weg<small>Power BI trainer</small></div></div>
  <div class="sp"></div>
  <div class="chip fire" title="streak">${ico('flame')}<span>${st}</span></div>
  <button class="icon-b" id="setb" aria-label="settings">⋯</button>
 </header>`}

/* ---------- home ---------- */
function home(){
 const td=S.days[today()]||0, goal=S.set.goal, t=nextTarget();
 const days=[...Array(7)].map((_,k)=>{const d=new Date();d.setDate(d.getDate()-(6-k));const n=S.days[dayKey(d)]||0;return{n,l:['ح','ن','ت','ر','خ','ج','س'][d.getDay()]}});
 const mx=Math.max(goal,...days.map(d=>d.n),1);
 const tot=UNITS.reduce((a,u)=>a+u.items.length,0);
 const dn=UNITS.reduce((a,u)=>a+unitDone(u.id),0);
 const rc=revCount();
 const rings=STAGES.map(s=>{const us=UNITS.filter(u=>u.st===s.id);const t2=us.reduce((a,u)=>a+u.items.length,0);const d2=us.reduce((a,u)=>a+unitDone(u.id),0);
  return `<div>${ringSVG(t2?d2/t2:0,60,7,s.id==='B'?'B':s.id.slice(1))}<div style="margin-top:4px">${d2}/${t2}</div></div>`}).join('');
 const hrs=new Date().getHours();
 const greet=hrs<11?'صباح الخير':hrs<18?'أهلاً':'مساء الخير';
 return `<div class="grid">
  <div class="card">
   <div class="hero">${ringSVG(Math.min(1,td/goal),104,10,'<bdi>'+td+'</bdi>','من <bdi>'+goal+'</bdi> النهارده')}
    <div><h1><span class="gt">${greet}</span></h1>
     <p class="mut sm" dir="rtl" lang="ar" style="margin:0 0 6px;text-align:right">${td>=goal?'خلصت هدف النهارده. أي جولة زيادة بتتحسب.':'هدف النهارده <bdi>'+goal+'</bdi> أسئلة، عملت <bdi>'+td+'</bdi>.'}</p>
     <div class="row" style="gap:6px"><span class="chip">${ico('bolt')}${S.xp} XP</span><span class="chip">${ico('flame')}${curStreak()}</span></div>
    </div></div>
   ${t?`<button class="cont" id="cont"><div class="k">${esc(unitById(t.u.id).t)}</div><div class="t">${esc(unitById(t.u.id).tAr)}</div><div class="mut sm">${itemLabel(unitById(t.u.id).items[t.i])}</div></button>`
     :`<button class="cont" id="cont"><div class="k">كل الوحدات</div><div class="t">خلصت كل اللي مكتوب</div><div class="mut sm">الباقي في المسار</div></button>`}
   ${rc?`<button class="btn ghost block" id="revb" style="margin-top:10px">${bi('Review '+rc+' question'+(rc>1?'s':'')+' you missed',rc===1?'راجع سؤال غلطت فيه':'راجع '+rc+' أسئلة غلطت فيها')}</button>`:''}
  </div>
  <div class="card"><h2>${bi('Your path','مسارك')}</h2><div class="lv">${rings}</div>
   <div class="bar"><i style="width:${tot?dn/tot*100:0}%"></i></div>
   <div class="sm mut">${bi(dn+' of '+tot+' questions done once','خلصت '+dn+' من '+tot+' سؤال مرة واحدة')}</div>
   <button class="btn ghost block" id="pathb" style="margin-top:12px">${bi('Open the path','افتح المسار')}</button>
  </div>
  <div class="card"><h2>${bi('This week','الأسبوع ده')}</h2><div class="week">${days.map((d,k)=>`<div><i class="${d.n?'on':''}" style="height:${Math.max(6,d.n/mx*58)}px;animation-delay:${k*70}ms"></i>${d.l}</div>`).join('')}</div>
   <div class="stat"><div><b>${curStreak()}</b><span>${bi('day streak','يوم ورا بعض')}</span></div><div><b>${S.best||0}</b><span>${bi('best','أحسن سلسلة')}</span></div><div><b>${S.xp}</b><span>XP</span></div></div>
  </div>
  <div class="card"><h2>${bi('How a question works','السؤال بيشتغل إزاي')}</h2>
   <ul class="pl sm">
    <li>${bi('Read the study card first. Nothing is hidden and nothing plays until you press.','اقرا كارت الشرح الأول. مفيش حاجة مخبية ومفيش حاجة بتشتغل لحد ما تدوس.')}</li>
    <li>${bi('Answer. If it is wrong, the app tells you what your answer did and why it is wrong, not just that it is wrong.','جاوب. لو غلط، التطبيق يقولك إجابتك عملت ايه وليه غلط، مش بس إنه غلط.')}</li>
    <li>${bi('What you miss comes back in review after 1, 3, 7 and 21 days.','اللي بتغلط فيه بيرجع في المراجعة بعد يوم و3 و7 و21 يوم.')}</li>
    <li>${bi('Your progress lives in this browser. Save the code in Settings and keep it in a note.','تقدمك محفوظ في المتصفح ده. احفظ الكود من الإعدادات وخليه في نوتة.')}</li>
   </ul>
   <button class="linkbtn" id="infob" style="margin-top:6px">${ico('info')} ${bi('What this can and cannot judge','بيعرف يحكم على ايه ومش على ايه')}</button>
  </div>
 </div>`;
}
function filesHTML(fs){
 return `<div class="files"><div class="fhead">${bi('The four files','الملفات الأربعة')}</div><div class="fwrap">`+
  fs.map(f=>`<a class="fchip" href="${f[0]}" download><b>${f[0]}</b><i>${f[1]}</i><span class="dl">↓</span></a>`).join('')+
  `</div><div class="fnote">${bi('Tap a file to download it. Keep all four in one folder, then point Power BI at that folder.','دوس على الملف تنزّله. خلي الأربعة في فولدر واحد، وبعدها وجّه Power BI على الفولدر ده.')}</div></div>`;
}
function itemLabel(it){return it.k==='dax'?'اكتب DAX':it.k==='num'?'توقّع الرقم':'اختيار من متعدد'}
function ringSVG(p,size=96,w=9,lab='',sub=''){const r=(size-w)/2,c=2*Math.PI*r;
 return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}"><circle class="bg" cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke-width="${w}"/><circle class="fg" cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke-width="${w}" stroke="url(#g)" data-to="${c*(1-Math.max(0,Math.min(1,p)))}" stroke-dasharray="${c}" stroke-dashoffset="${c}"/></svg><div class="c"><b>${lab}</b><span>${sub}</span></div></div>`}

/* ---------- path ---------- */
function pathView(){
 let h='';
 const node=(u,cls)=>{
  const dn=unitDone(u.id), tt=u.items.length, cur=nextTarget()&&nextTarget().u.id===u.id;
  return `<button class="node ${cls} ${dn>=tt?'done':''} ${cur?'cur':''}" data-u="${u.id}">
    <div class="nrow"><span class="k" style="flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:800;background:rgba(140,170,255,.16)">${dn>=tt?'✓':(u.step||u.id.slice(0,2).toUpperCase())}</span>
     <div class="ntx"><div class="t">${esc(u.t)}</div><div class="s">${esc(u.sub||'')}</div></div>
     <span class="skipb">${dn}/${tt}</span></div></button>`};
 STAGES.filter(s=>s.id!=='B').forEach(s=>{
  const us=stageUnits(s.id,'drill'); if(!us.length)return;
  const t=us.reduce((a,u)=>a+u.items.length,0), d=us.reduce((a,u)=>a+unitDone(u.id),0);
  h+=`<div class="lvhead"><b>${esc(s.t)}</b><span class="mut sm">${esc(s.tAr)}</span><span class="sp"></span><span class="mut sm">${d}/${t}</span></div>`;
  h+=`<div class="path">`+us.map(u=>node(u,'')).join('')+`</div>`;
 });
 const bu=stageUnits('B','build');
 if(bu.length){
  const t=bu.reduce((a,u)=>a+u.items.length,0), d=bu.reduce((a,u)=>a+unitDone(u.id),0);
  h+=`<div class="bsep"><span class="bl">${bi('Build the dashboard','ابني الداشبورد')}</span><span class="br"></span><span class="mut sm">${d}/${t}</span></div>`;
  h+=`<div class="card bcard"><div class="sm">${bi('This is what the drills are for. One dashboard, built in Power BI Desktop, on anonymised hospital data. Each step has a question you can only answer if you actually did it. When the dashboard exists, that is what makes a Power BI line on your CV true.','ده اللي التمارين بتوصلك له. داشبورد واحد، تتبني في ⁦Power BI Desktop⁩، على بيانات مستشفى مجهولة. كل خطوة فيها سؤال مش هتعرف تجاوبه إلا لو عملتها فعلاً. لما الداشبورد يبقى موجود، ساعتها بس سطر Power BI في الـ CV يبقى حقيقة.')}</div></div>`;
  h+=`<div class="path">`+bu.map(u=>node(u,'bnode')).join('')+`</div>`;
 }
 return h;
}

/* ---------- loop ---------- */
function startItem(u,i,queue,isRev){const un=unitById(u);S.cur={u,i};save();
 L={u,i,q:queue||null,rev:!!isRev,ph:'q',picked:null,ok:null,typed:'',shown:false};
 if(!isRev&&!itemState(u,i).m&&i===0)L.ph='lesson';
 go('loop')}
function startUnit(id){const u=unitById(id);if(!u)return;let i=0;while(i<u.items.length&&itemState(u.id,i).m)i++;if(i>=u.items.length)i=0;startItem(u.id,i)}

function loopView(){
 if(!L)return home();
 const u=unitById(L.u), it=u.items[L.i], n=u.items.length;
 if(!it){L=null;return home()}
 const head=`<div class="pmeta"><div class="pmrow"><span class="punit">${esc(u.t)}</span>${L.rev?'<span class="rvt">مراجعة · Review</span>':''}<span class="pnum">${L.i+1} / ${n}</span></div><div class="pbar"><i style="width:${Math.round((L.i+1)/n*100)}%"></i></div></div>`;
 if(L.ph==='lesson'){
  const body=u.lesson.map(([en,ar])=>`<div style="margin-bottom:14px"><div style="font-size:15.5px;line-height:1.6">${esc(en)}</div>${arLine(ar)}</div>`).join('');
  return `<div class="pwrap">${head}<div class="pcenter"><div class="pcard">
   <div class="lhead">${ico('book')} ${bi('Read this first','اقرا ده الأول')}</div>
   <div style="margin-top:16px">${body}</div>
   ${u.files?filesHTML(u.files):''}
  </div></div>
  <div class="pbottom"><button class="bigbtn bnext" id="startq"><span class="bl"><b>${u.items.length} أسئلة</b><i>Start the questions</i></span><span>→</span></button></div></div>`;
 }
 return `<div class="pwrap">${head}<div class="pcenter"><div class="pcard ${L.picked!=null?'answered':''}" id="qcard">${itemHTML(it)}</div></div>
  <div class="pbottom" id="pbot">${bottomHTML(it)}</div></div>`;
}

function itemHTML(it){
 const q=`<div class="q">${esc(it.q)}</div>${arLine(it.qAr)}`;
 if(it.k==='pick'){
  const keep=L.picked==null?null:[...new Set([L.picked,it.a])];
  const idx=keep||it.o.map((_,i)=>i);
  return q+`<div class="opts">${idx.map(oi=>{const o=it.o[oi];
   let c='';if(L.picked!=null){if(oi===it.a)c='ok';else if(oi===L.picked)c='bad'}
   return `<button class="opt ${c}" data-o="${oi}" ${L.picked!=null?'disabled':''}><span class="k">${L.picked!=null?(oi===it.a?'✓':'✕'):('ABCD'[oi]||oi+1)}</span><span>${esc(o[0])}</span></button>`}).join('')}</div>`+feedbackHTML(it);
 }
 if(it.k==='num'){
  return q+`<div class="pwrite" style="margin-top:14px"><div class="whead"><span class="lab">${bi('Your number','رقمك')}</span></div>
   <input class="in" id="num" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(L.typed)}" ${L.picked!=null?'disabled':''}>
   </div>`+feedbackHTML(it);
 }
 if(it.k==='dax'){
  return q+`<div class="pwrite" style="margin-top:14px"><div class="whead"><span class="lab">${bi('Your DAX','الـ DAX بتاعك')}</span><span class="wacts"><button class="linkbtn" id="reveal">${bi('Show the shape','ورّيني الشكل')}</button></span></div>
   <textarea class="in" id="dax" spellcheck="false" autocapitalize="off" autocomplete="off" lang="en" placeholder="CALCULATE( ... )" ${L.picked!=null?'disabled':''}>${esc(L.typed)}</textarea>
   ${L.shown?`<div class="note">${bi('What this measure needs:','المقياس ده محتاج:')} <code>${esc((it.must||[]).map(m=>m[1]).join('  ·  '))}</code></div>`:''}
   </div>`+feedbackHTML(it);
 }
 return q;
}

function feedbackHTML(it){
 if(L.picked==null)return '';
 if(L.ok){
  return `<div class="fb ok"><div class="fbt">${ico('check')} ${bi('Correct','صح')}</div>
   <div class="fbx">${esc(it.ex)}</div>${arLine(it.exAr)}</div>`;
 }
 if(it.k==='pick'){
  const chosen=it.o[L.picked];
  return `<div class="fb bad"><div class="fbt">${bi('What your answer does','إجابتك بتعمل ايه')}</div>
   <div class="fbx">${esc(chosen[1]||'That is not it.')}</div>
   <div class="fbrow"><span class="lab2">${bi('The right one','الصح')}</span><span>${esc(it.o[it.a][0])}</span></div>
   <div class="fbx" style="margin-top:8px">${esc(it.ex)}</div>${arLine(it.exAr)}</div>`;
 }
 if(it.k==='num'){
  return `<div class="fb bad"><div class="fbt">${bi('You wrote '+esc(L.typed)+', the answer is '+it.a,'كتبت '+esc(L.typed)+'، والإجابة '+it.a)}</div>
   <div class="fbx">${esc(it.ex)}</div>${arLine(it.exAr)}</div>`;
 }
 if(it.k==='dax'){
  const r=daxCheck(it,L.typed);
  const rows=[];
  r.missing.forEach(m=>rows.push(`<div class="ex"><b>${esc(m.label)}</b>${esc(m.why)}${arLine(m.whyAr)}</div>`));
  r.bad.forEach(m=>rows.push(`<div class="ex"><b>${esc(m.label)}</b>${esc(m.why)}${arLine(m.whyAr)}</div>`));
  if(!rows.length)rows.push(`<div class="ex"><b>${bi('Not the shape I expected','مش الشكل اللي متوقع')}</b>${bi('The pieces are there but they are not put together the way this measure needs. Compare yours with the line below.','الأجزاء موجودة بس مش متركبة بالشكل اللي المقياس ده محتاجه. قارن بتاعك بالسطر اللي تحت.')}</div>`);
  return `<div class="fb bad"><div class="fbt">${bi('What is wrong','اللي غلط')}</div>${rows.join('')}
   <div class="fbrow"><span class="lab2">${bi('What it should look like','شكلها الصح')}</span><code class="code">${esc(it.a[0])}</code></div>
   <div class="fbx" style="margin-top:8px">${esc(it.ex)}</div>${arLine(it.exAr)}
   <button class="linkbtn" id="mineok" style="margin-top:8px">${bi('Mine was right, count it','أنا كتبتها صح، احسبها')}</button></div>`;
 }
 return '';
}

function bottomHTML(it){
 if(L.picked==null){
  if(it.k==='dax')return `<div style="display:grid;gap:9px"><button class="btn good block" id="checkdax">${bi('Check my DAX','صحّح الـ DAX')}</button><button class="linkbtn" id="skip" style="justify-self:center">${bi('Skip','عدّي')}</button></div>`;
  if(it.k==='num')return `<div style="display:grid;gap:9px"><button class="btn good block" id="checknum">${bi('Check my number','صحّح الرقم')}</button><button class="linkbtn" id="skip" style="justify-self:center">${bi('Skip','عدّي')}</button></div>`;
  return `<div style="display:grid;gap:9px"><button class="linkbtn" id="skip" style="justify-self:center">${bi('Skip this one','عدّي السؤال')}</button></div>`;
 }
 return `<button class="bigbtn bnext" id="nxt"><span class="bl"><b>${L.i+1<unitById(L.u).items.length?'السؤال اللي بعده':'خلّص'}</b><i>${L.i+1<unitById(L.u).items.length?'Next':'Finish'}</i></span><span>→</span></button>`;
}

/* ---------- DAX checking ---------- */
function normDAX(s){return String(s||'').replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"')
 .replace(/\s+/g,' ').replace(/\s*([(),])\s*/g,'$1').replace(/;\s*$/,'').trim().toLowerCase()
 .replace(/'/g,'')}
function daxCheck(it,typed){
 const raw=String(typed||''), n=normDAX(raw);
 const accepted=(it.a||[]).map(normDAX);
 if(accepted.includes(n))return{ok:true,missing:[],bad:[]};
 const missing=(it.must||[]).filter(([re])=>!re.test(raw)).map(([,label,why,whyAr])=>({label,why,whyAr}));
 const bad=(it.not||[]).filter(([re])=>re.test(raw)).map(([,label,why,whyAr])=>({label,why,whyAr}));
 return{ok:false,missing,bad};
}

/* ---------- answering ---------- */
function answerPick(oi){
 const u=unitById(L.u), it=u.items[L.i];
 if(L.picked!=null)return;
 L.picked=oi; L.ok=oi===it.a;
 grade(L.ok);
 render();
}
function grade(ok){
 const k=iid(L.u,L.i), st=itemState(L.u,L.i);
 st.n=(st.n||0)+1;
 if(ok){st.ok=(st.ok||0)+1;st.m=1;S.xp+=10;sfx.good();buzz(20);revGood(k)}
 else{S.xp+=0;sfx.bad();buzz(40);revAdd(L.u,L.i)}
 S.items[k]=st; bump(); save();
}
function checkDax(){
 const u=unitById(L.u), it=u.items[L.i];
 L.typed=$('#dax').value;
 const r=daxCheck(it,L.typed);
 if(!L.typed.trim()){const t=$('#dax');t.classList.remove('shake');void t.offsetWidth;t.classList.add('shake');return}
 L.picked=1; L.ok=r.ok; grade(r.ok); render();
}
function checkNum(){
 const u=unitById(L.u), it=u.items[L.i];
 L.typed=$('#num').value.trim();
 if(!L.typed){const t=$('#num');t.classList.remove('shake');void t.offsetWidth;t.classList.add('shake');return}
 const v=parseFloat(L.typed.replace(/,/g,''));
 L.picked=1; L.ok=(Math.abs(v-it.a)<0.001); grade(L.ok); render();
}
function nextQ(){
 const u=unitById(L.u);
 if(L.q&&L.q.length){const nx=L.q.shift();return startItem(nx[0],nx[1],L.q,L.rev)}
 if(L.rev){L=null;if(revCount())return go('rev');return go('home')}
 if(L.i+1<u.items.length)return startItem(u.id,L.i+1);
 unitFinished(u);
}
function skipQ(){const u=unitById(L.u);if(L.i+1<u.items.length)return startItem(u.id,L.i+1);unitFinished(u)}
function unitFinished(u){
 stopAll();
 const nx=UNITS.find(x=>x.trk===u.trk&&x.st===u.st&&x.id!==u.id&&UNITS.indexOf(x)>UNITS.indexOf(u));
 const done=unitDone(u.id)>=u.items.length;
 sfx.win();S.cur=nx?{u:nx.id,i:0}:null;save();
 const m=document.createElement('div');m.className='modal';
 m.innerHTML=`<div class="card" style="text-align:center"><div style="font-size:48px">${done?'🎉':'✅'}</div>
  <h1 style="font-size:22px">${done?bi('Unit done','خلصت الوحدة'):bi('That is the unit','دي الوحدة')}</h1>
  <p class="mut sm">${bi(unitDone(u.id)+' of '+u.items.length+' right','صحّحت '+unitDone(u.id)+' من '+u.items.length)}</p>
  <div class="row" style="justify-content:center;margin-top:14px;gap:8px">
   ${nx?`<button class="btn good" id="m-n">${bi('Next unit','الوحدة اللي بعدها')}</button>`:''}
   <button class="btn ghost" id="m-h">${bi('Home','الرئيسية')}</button></div></div>`;
 document.body.appendChild(m);
 const cl=()=>m.remove();
 if(nx)$('#m-n',m).onclick=()=>{cl();startUnit(nx.id)};
 $('#m-h',m).onclick=()=>{cl();go('home')};
}

/* ---------- review ---------- */
function revView(){
 if(!RV){const list=revList();if(!list.length)return `<div class="card"><h1 style="font-size:22px">${bi('Nothing to review','مفيش حاجة تراجعها')}</h1><p class="mut sm">${bi('What you miss comes back here after 1, 3, 7 and 21 days.','اللي بتغلط فيه بيرجع هنا بعد يوم و3 و7 و21 يوم.')}</p><button class="btn ghost block" id="homeb">${bi('Home','الرئيسية')}</button></div>`;
  RV={list,idx:0};L={u:list[0][0],i:list[0][1],q:list.slice(1),rev:true,ph:'q',picked:null,ok:null,typed:'',shown:false};}
 const u=unitById(L.u), it=u.items[L.i], n=(L.q?L.q.length:0)+1;
 const head=`<div class="pmeta"><div class="pmrow"><span class="punit">${esc(u.t)}</span><span class="rvt">مراجعة · Review</span><span class="pnum">${Math.max(1,(RV?RV.list.length:1)-n+1)} / ${RV?RV.list.length:1}</span></div><div class="pbar"><i style="width:${RV?Math.round((RV.list.length-n+1)/RV.list.length*100):0}%"></i></div></div>`;
 return `<div class="pwrap">${head}<div class="pcenter"><div class="pcard ${L.picked!=null?'answered':''}" id="qcard">${itemHTML(it)}</div></div><div class="pbottom" id="pbot">${bottomHTML(it)}</div></div>`;
}

/* ---------- wiring ---------- */
function wire(){
 $('#setb').onclick=openSettings;
 if(route==='home'){const c=$('#cont');if(c)c.onclick=()=>{const t=nextTarget();if(t)startItem(t.u.id,t.i);else go('path')};
  const r=$('#revb');if(r)r.onclick=()=>{RV=null;go('rev')};
  const p=$('#pathb');if(p)p.onclick=()=>go('path');
  const i=$('#infob');if(i)i.onclick=infoModal;}
 if(route==='path'){$$('.node').forEach(n=>n.onclick=()=>startUnit(n.dataset.u))}
 if(route==='loop'||route==='rev'){
  const st=$('#startq');if(st)st.onclick=()=>{L.ph='q';render()};
  $$('.opt').forEach(b=>b.onclick=()=>answerPick(+b.dataset.o));
  const cd=$('#checkdax');if(cd)cd.onclick=checkDax;
  const cn=$('#checknum');if(cn)cn.onclick=checkNum;
  const rv=$('#reveal');if(rv)rv.onclick=()=>{L.typed=$('#dax').value;L.shown=true;render()};
  const mo=$('#mineok');if(mo)mo.onclick=()=>{L.ok=true;const k=iid(L.u,L.i),s2=itemState(L.u,L.i);s2.m=1;S.items[k]=s2;revAdd(L.u,L.i);save();render()};
  const nx=$('#nxt');if(nx)nx.onclick=nextQ;
  const sk=$('#skip');if(sk)sk.onclick=skipQ;
  const da=$('#dax');if(da)da.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();checkDax()}});
  const nu=$('#num');if(nu)nu.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();checkNum()}});
 }
 const hb=$('#homeb');if(hb)hb.onclick=()=>go('home');
}

/* ---------- settings + info ---------- */
function openSettings(){
 const m=document.createElement('div');m.className='modal';
 m.innerHTML=`<div class="card"><h1 style="font-size:22px">${bi('Settings','الإعدادات')}</h1>
  <div class="row" style="margin-top:12px;gap:8px">
   <button class="chip" id="s-snd">${bi('Sound','الصوت')}: ${S.set.snd?'on':'off'}</button>
   <button class="chip" id="s-goal">${bi('Daily goal','هدف النهارده')}: ${S.set.goal}</button>
  </div>
  <h2 style="margin-top:20px">${bi('Save and restore','حفظ واسترجاع')}</h2>
  <p class="sm mut">${bi('Your progress lives in this browser only. Save the code and keep it in a note, then paste it here on another phone.','تقدمك في المتصفح ده بس. احفظ الكود وخليه في نوتة، وارجع الصقه هنا على تليفون تاني.')}</p>
  <div class="row" style="gap:8px"><button class="btn ghost sm" id="sv-go">${bi('Save a code','احفظ كود')}</button><button class="btn ghost sm" id="sv-rs">${bi('Restore','استرجع')}</button></div>
  <div id="svbox" hidden style="margin-top:10px"><textarea class="in" id="svtx" spellcheck="false" style="min-height:70px;font-size:12px"></textarea><div class="row" style="margin-top:8px"><button class="btn good sm" id="sv-act">${bi('Done','تم')}</button></div><div class="sm mut" id="svmsg" style="margin-top:6px"></div></div>
  <h2 style="margin-top:20px">${bi('Reset','امسح التقدم')}</h2>
  <div class="row"><button class="btn ghost sm" id="m-r">${bi('Erase everything','امسح كل حاجة')}</button></div>
  <div class="row" style="margin-top:18px"><button class="btn ghost block" id="m-c">${bi('Close','اقفل')}</button></div></div>`;
 document.body.appendChild(m);
 const c=()=>m.remove();
 $('#m-c',m).onclick=c;
 $('#s-snd',m).onclick=e=>{S.set.snd=!S.set.snd;save();e.currentTarget.innerHTML=bi('Sound','الصوت')+': '+(S.set.snd?'on':'off');sfx.tap()};
 $('#s-goal',m).onclick=e=>{S.set.goal=S.set.goal>=12?3:S.set.goal+3;save();e.currentTarget.innerHTML=bi('Daily goal','هدف النهارده')+': '+S.set.goal};
 $('#sv-go',m).onclick=()=>{const b=$('#svbox',m),t=$('#svtx',m);b.hidden=false;t.value=btoa(unescape(encodeURIComponent(JSON.stringify(S))));t.select();$('#sv-act',m).textContent='Copy';$('#sv-act',m).onclick=()=>{t.select();try{document.execCommand('copy')}catch(e){}toast('اتنسخ · copied')}};
 $('#sv-rs',m).onclick=()=>{const b=$('#svbox',m),t=$('#svtx',m);b.hidden=false;t.value='';t.focus();$('#svmsg',m).textContent='';$('#sv-act',m).textContent='Restore';
  $('#sv-act',m).onclick=()=>{try{const j=JSON.parse(decodeURIComponent(escape(atob(t.value.trim()))));if(!j||j.v!==1)throw 0;S=j;save();c();go('home');toast('اتسترجع · restored')}catch(e){$('#svmsg',m).textContent='الكود مش مقروء · that code did not read'}}};
 $('#m-r',m).onclick=e=>{if(e.target.dataset.s){localStorage.removeItem(KEY);S=load();c();go('home')}else{e.target.dataset.s=1;e.target.textContent=bi('Tap again to erase','دوس تاني عشان تمسح')}};
}
function infoModal(){
 const tot=UNITS.reduce((a,u)=>a+u.items.length,0);
 const m=document.createElement('div');m.className='modal';
 m.innerHTML=`<div class="card"><h1 style="font-size:22px">BI-Weg</h1>
  <h2 style="margin-top:16px">${bi('What it can and cannot judge','بيعرف يحكم على ايه ومش على ايه')}</h2>
  <ul class="pl sm">
   <li>${bi('Choice and number questions are checked exactly, and the reason you get back is the reason for the option you picked.','أسئلة الاختيار والأرقام بتتصحح بالظبط، والسبب اللي بيرجعلك هو سبب الاختيار اللي انت اخترته.')}</li>
   <li>${bi('Typed DAX is checked against the pieces the measure needs and the pieces that break it. A different but valid way of writing the same measure can be marked wrong: if that happens, press "Mine was right, count it" and the question comes back in review anyway.','الـ DAX اللي بتكتبه بيتشيك على الأجزاء اللي المقياس محتاجها والأجزاء اللي بتكسره. ممكن طريقة تانية صحيحة تتحسب غلط: لو حصل، دوس "أنا كتبتها صح، احسبها"، والسؤال هيرجع في المراجعة برضه.')}</li>
   <li>${bi('Nothing in here is a Power BI course certificate, and nothing in here says you use Power BI at work. The dashboard you build is what makes that true.','مفيش هنا شهادة كورس، ومفيش هنا حاجة بتقول إنك بتستخدم Power BI في الشغل. الداشبورد اللي هتبنيه هو اللي يخلي الكلام ده حقيقة.')}</li>
  </ul>
  <h2 style="margin-top:16px">${bi('Content','المحتوى')}</h2>
  <p class="sm mut">${bi(tot+' questions in '+UNITS.length+' units, on a hospital model: admissions, emergency boarding, outpatient waiting, bed occupancy and record quality.',tot+' سؤال في '+UNITS.length+' وحدة، على موديل مستشفى: الدخول، تكدس الطوارئ، انتظار العيادات، إشغال الأسرّة، وجودة السجلات.')}</p>
  <div class="row" style="margin-top:16px"><button class="btn ghost block" id="m-c">${bi('Close','اقفل')}</button></div></div>`;
 document.body.appendChild(m);
 $('#m-c',m).onclick=()=>m.remove();
}

/* ---------- boot ---------- */
function deepLink(){
 const h=location.hash.replace(/^#/,'');if(!h)return false;
 const p={};h.split('&').forEach(kv=>{const [k,v]=kv.split('=');p[k]=v});
 if(p.r==='path'){go('path');if(p.b){setTimeout(function(){const e=document.querySelector('.bsep');if(e)window.scrollTo(0,e.getBoundingClientRect().top+window.scrollY-40)},250)}return true}
 if(p.u&&unitById(p.u)){const i=Math.max(0,Math.min(unitById(p.u).items.length-1,+(p.i||0)));startItem(p.u,i);return true}
 return false;
}
document.addEventListener('DOMContentLoaded',()=>{
 if(!deepLink()){render()}
});
