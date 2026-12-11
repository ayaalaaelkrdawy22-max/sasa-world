/* مدرسة الإنجليزي: ABC + كلمات بالصور + جمل + ألعاب */
(function(){
const {$,IMG,store,sfx,say,cheer,shell,setView}=CORE;
const G=window.GAMES;
const R=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const chips=(list,cur,id)=>`<div class="chips" id="${id}">${list.map(([v,t])=>`<button class="chip${v===cur?' on':''}" data-v="${v}">${t}</button>`).join('')}</div>`;
const wireChips=(id,fn)=>document.querySelectorAll(`#${id} .chip`).forEach(b=>b.onclick=()=>{sfx.tap();fn(b.dataset.v);});
const LC=['#E8453C','#2F7BE0','#3DBB6C','#FF8A1F','#9B6BFF','#FF6FA8','#1aa3b8'];

/* English voice: Android bridge (new APK) or Web Speech */
let enV=null;
function pickEn(){try{const vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));const sc=v=>(/en[-_]US/i.test(v.lang)?20:0)+(/google|natural|neural|premium|enhanced/i.test(v.name)?100:0)+(/female|samantha|zira|aria|jenny/i.test(v.name)?10:0);vs.sort((a,b)=>sc(b)-sc(a));return vs[0]||null;}catch(e){return null;}}
function sayEn(t){
  try{if(window.Android&&Android.speakEn){Android.speakEn(t);return;}}catch(e){}
  try{const S=window.speechSynthesis;if(!S){say(t);return;}S.cancel();const u=new SpeechSynthesisUtterance(t);const v=enV||(enV=pickEn());if(v)u.voice=v;u.lang=v?v.lang:'en-US';u.rate=.8;u.pitch=1.1;S.speak(u);}catch(e){say(t);}
}
window.sayEn=sayEn;
let tmr=null;
function enAr(en,ar,gap=1500){clearTimeout(tmr);sayEn(en);if(ar)tmr=setTimeout(()=>say(ar),gap);}
const animSnd={cat:'cat',dog:'dog',cow:'cow',sheep:'sheep',hen:'hen',frog:'frog',bee:'bee',bird:'bird',rooster:'rooster'};
const playAnim=en=>{const n=animSnd[en];if(n&&CORE.snd)setTimeout(()=>CORE.snd(n),2900);};

/* ---- data ---- */
const ABC=[['A','apple','🍎','تفاحة'],['B','ball','⚽','كورة'],['C','cat','🐱','قطة'],['D','dog','🐶','كلب'],['E','egg','🥚','بيضة'],['F','fish','🐟','سمكة'],['G','grapes','🍇','عنب'],['H','house','🏠','بيت'],['I','ice cream','🍦','آيس كريم'],['J','juice','🧃','عصير'],['K','kite','🪁','طيارة ورق'],['L','lion','🦁','أسد'],['M','moon','🌙','قمر'],['N','nose','👃','مناخير'],['O','orange','🍊','برتقانة'],['P','pencil','✏️','قلم'],['Q','queen','👸','ملكة'],['R','rabbit','🐰','أرنب'],['S','sun','☀️','شمس'],['T','tree','🌳','شجرة'],['U','umbrella','☂️','شمسية'],['V','van','🚐','عربية فان'],['W','watch','⌚','ساعة'],['X','fox','🦊','ثعلب'],['Y','yo-yo','🪀','يويو'],['Z','zebra','🦓','حمار وحشي']];
const P=s=>s.trim().split('\n').map(l=>{const [e,en,ar]=l.split('|').map(x=>x.trim());return {e,en,ar};});
const CATS=[
 ['animals','الحيوانات','🐶',P(`🐱|cat|قطة
🐶|dog|كلب
🐮|cow|بقرة
🐑|sheep|خروف
🐔|hen|فرخة
🦆|duck|بطة
🐴|horse|حصان
🦁|lion|أسد
🐘|elephant|فيل
🐒|monkey|قرد
🐟|fish|سمكة
🐦|bird|عصفور
🐰|rabbit|أرنب
🐻|bear|دب
🐸|frog|ضفدع
🐝|bee|نحلة
🦒|giraffe|زرافة
🐫|camel|جمل
🐢|turtle|سلحفاة
🦋|butterfly|فراشة
🐯|tiger|نمر
🐭|mouse|فار
🦊|fox|ثعلب
🐍|snake|تعبان`)],
 ['food','الأكل والفاكهة','🍎',P(`🍎|apple|تفاحة
🍌|banana|موزة
🍊|orange|برتقانة
🍇|grapes|عنب
🍓|strawberry|فراولة
🍉|watermelon|بطيخ
🍋|lemon|ليمون
🍐|pear|كمترى
🥕|carrot|جزرة
🍅|tomato|طماطماية
🥚|egg|بيضة
🍞|bread|عيش
🧀|cheese|جبنة
🥛|milk|لبن
💧|water|ميّه
🍚|rice|رز
🍰|cake|كيكة
🍦|ice cream|آيس كريم`)],
 ['colors','الألوان','🎨',P(`🔴|red|أحمر
🔵|blue|أزرق
🟢|green|أخضر
🟡|yellow|أصفر
🟠|orange|برتقاني
🟣|purple|بنفسجي
🩷|pink|بمبي
🟤|brown|بني
⚫|black|أسود
⚪|white|أبيض`)],
 ['numbers','الأرقام','🔢',P(`1️⃣|one|واحد
2️⃣|two|اتنين
3️⃣|three|تلاتة
4️⃣|four|أربعة
5️⃣|five|خمسة
6️⃣|six|ستة
7️⃣|seven|سبعة
8️⃣|eight|تمانية
9️⃣|nine|تسعة
🔟|ten|عشرة`)],
 ['body','جسمي','🙂',P(`👁️|eye|عين
👂|ear|ودن
👃|nose|مناخير
👄|mouth|بُق
✋|hand|إيد
🦶|foot|رجل
🦷|tooth|سنّة
💇|hair|شعر
😊|face|وش
💪|arm|دراع`)],
 ['family','العيلة','👨‍👩‍👧‍👦',P(`👨|father|بابا
👩|mother|ماما
👦|brother|أخ
👧|sister|أخت
👴|grandpa|جدو
👵|grandma|تيتة
👶|baby|بيبي`)],
 ['things','حاجات البيت','🏠',P(`🏠|house|بيت
🚪|door|باب
🪟|window|شباك
🛏️|bed|سرير
🪑|chair|كرسي
📖|book|كتاب
✏️|pencil|قلم
⚽|ball|كورة
🧸|teddy bear|دبدوب
🎈|balloon|بالونة
🕐|clock|ساعة
🔑|key|مفتاح
☂️|umbrella|شمسية
👟|shoes|جزمة
👕|shirt|قميص
🎒|bag|شنطة
🎁|gift|هدية`)],
 ['transport','المواصلات','🚗',P(`🚗|car|عربية
🚌|bus|أتوبيس
✈️|plane|طيارة
🚂|train|قطر
🚲|bike|عجلة
⛵|boat|مركب
🚀|rocket|صاروخ
🚒|fire truck|عربية مطافي`)],
 ['nature','الطبيعة','🌳',P(`☀️|sun|شمس
🌙|moon|قمر
⭐|star|نجمة
☁️|cloud|سحابة
🌧️|rain|مطر
🌳|tree|شجرة
🌸|flower|وردة
🌊|sea|بحر
⛰️|mountain|جبل
🔥|fire|نار`)],
 ['shapes','الأشكال','🔺',P(`🔴|circle|دايرة
🟥|square|مربع
🔺|triangle|مثلث
⭐|star|نجمة
❤️|heart|قلب
💎|diamond|معيّن`)]
];
const ALLW=CATS.flatMap(c=>c[3].filter(w=>c[0]!=='colors'&&c[0]!=='numbers'||true).map(w=>({...w,cat:c[0]})));
const SENT=[['👋','Hello! I am Sasa.','أهلاً! أنا صاصا.'],['👧','This is my sister Didi.','دي أختي ديدي.'],['❤️','I love my mom and dad.','أنا بحب ماما وبابا.'],['🌞','Good morning!','صباح الخير!'],['🌙','Good night!','تصبح على خير!'],['🙏','Thank you!','شكراً!'],['🍎','The apple is red.','التفاحة لونها أحمر.'],['🐘','The elephant is big.','الفيل كبير.'],['🐭','The mouse is small.','الفار صغير.'],['🍌','I like bananas.','أنا بحب الموز.'],['⚽','Let\'s play!','يلا نلعب!'],['🐱','I have a cat.','عندي قطة.'],['🔢','One, two, three!','واحد، اتنين، تلاتة!'],['😊','I am happy.','أنا مبسوط.'],['🦸','I am strong.','أنا قوي.'],['💧','I want water, please.','عايز ميّه من فضلك.']];

const css=`<style>
.enhub{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px}
.enhub button{border-radius:30px;padding:18px 10px;color:#fff;font-size:26px;box-shadow:0 7px 0 rgba(0,0,0,.18);display:flex;flex-direction:column;align-items:center;gap:6px}
.enhub .bx{font:700 54px/1.3 B,sans-serif;direction:ltr}
.abc{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;direction:ltr}
.abc button{border-radius:22px;color:#fff;box-shadow:0 5px 0 rgba(0,0,0,.18);font:700 52px/1.2 B,sans-serif;padding:6px 0}
.abc button small{display:block;font-size:30px}
.encard{background:#fff;border-radius:30px;box-shadow:0 8px 0 rgba(0,0,0,.12);padding:16px;text-align:center;max-width:640px;margin:10px auto}
.encard .bl{display:block;font:700 clamp(90px,16vw,170px)/1.1 B,sans-serif;color:#2F7BE0;direction:ltr}
.encard .emo{font-size:clamp(80px,14vw,130px);line-height:1.1}
.encard .w{font:700 clamp(40px,7vw,64px)/1.3 B,sans-serif;direction:ltr;color:#2a1e14}
.encard .ar{font-size:30px;color:#667}
.vgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}
.vgrid button{background:#fff;border-radius:22px;box-shadow:0 5px 0 rgba(0,0,0,.12);padding:6px}
.vgrid button i{font-style:normal;display:block;font-size:56px;line-height:1.2}
.vgrid button b{display:block;font:700 30px/1.3 B,sans-serif;direction:ltr;color:#2F7BE0}
.vgrid button span{display:block;font-size:20px;color:#667}
.opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;max-width:900px;margin:auto}
.opts button{background:#fff;border-radius:26px;box-shadow:0 6px 0 rgba(0,0,0,.12);padding:10px;border:5px solid #fff}
.opts button .e{display:block;font-size:min(16vh,100px);line-height:1.15}
.opts button .l{display:block;font:700 min(16vh,96px)/1.2 B,sans-serif;direction:ltr;color:#2a1e14}
.spell{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;direction:ltr;margin:10px 0}
.spell button{background:#fff;border-radius:18px;min-width:84px;font:700 64px/1.3 B,sans-serif;box-shadow:0 5px 0 rgba(0,0,0,.12)}
.slots{display:flex;justify-content:center;gap:8px;direction:ltr;margin:6px 0}
.slots span{min-width:70px;border-bottom:6px solid #2F7BE0;font:700 60px/1.3 B,sans-serif;text-align:center;color:#3DBB6C}
.sent{display:flex;align-items:center;gap:14px;background:#fff;border-radius:24px;box-shadow:0 5px 0 rgba(0,0,0,.12);padding:10px 16px;margin-bottom:10px;width:100%;text-align:start}
.sent i{font-style:normal;font-size:52px}.sent b{display:block;font:700 34px/1.3 B,sans-serif;direction:ltr;text-align:left;color:#2F7BE0}.sent span{display:block;font-size:22px;color:#556}
.shake{animation:shk .4s}@keyframes shk{25%{transform:translateX(-10px)}75%{transform:translateX(10px)}}
</style>`;
const up=()=>G.english();
const W100='style="width:100%"';

/* ===== hub ===== */
G.english=function(){
  setView('game');
  const T=[['en_abc','الحروف ABC','A B C','linear-gradient(135deg,#ff8a6b,#E8453C)'],
    ['en_words','كلمات بالصور','🐱 cat','linear-gradient(135deg,#6aa8ff,#2F7BE0)'],
    ['en_sent','جمل قصيرة','Hello!','linear-gradient(135deg,#ffd86b,#e8a400)'],
    ['en_listen','Listen! اسمع واختار','🔊','linear-gradient(135deg,#5ad68a,#28a55a)'],
    ['en_letter','فين الحرف؟','B ? b','linear-gradient(135deg,#c28bff,#8a52f0)'],
    ['en_spell','Spell! ركّب الكلمة','c-a-t','linear-gradient(135deg,#ffb14d,#f07a00)']];
  const m=shell('مدرسة الإنجليزي',css+`<div class="panel" ${W100}><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>Hello! يلا نتعلّم إنجليزي مع صاصا وديدي!</span></div><div class="enhub">${T.map(([id,t,b,bg])=>`<button data-id="${id}" style="background:${bg}"><span class="bx">${b}</span>${t}</button>`).join('')}</div></div>`);
  say('مدرسة الإنجليزي!');setTimeout(()=>sayEn("Hello Sasa! Let's learn English!"),1300);
  m.querySelectorAll('.enhub button').forEach(b=>b.onclick=()=>{sfx.tap();G[b.dataset.id]();});
};

/* ===== ABC ===== */
G.en_abc=function(i){
  setView('game');
  if(i==null){
    const m=shell('الحروف ABC',css+`<div class="panel" ${W100}><div class="prompt"><img src="${IMG('didi_b')}" alt=""><span>دوس على أي حرف</span><button class="chip on" id="song">🎵 A to Z</button></div><div class="abc">${ABC.map((l,k)=>`<button data-k="${k}" style="background:${LC[k%LC.length]}">${l[0]}<small>${l[0].toLowerCase()} ${l[2]}</small></button>`).join('')}</div></div>`,{up});
    sayEn('A B C');
    m.querySelectorAll('.abc button').forEach(b=>b.onclick=()=>{sfx.tap();G.en_abc(+b.dataset.k);});
    $('#song').onclick=()=>sayEn(ABC.map(l=>l[0]).join(', '));
    return;
  }
  const l=ABC[i];
  const m=shell('Letter '+l[0],css+`<div class="panel" ${W100}><div class="chips" style="direction:ltr"><button class="chip" id="pv">◀ ${ABC[(i+25)%26][0]}</button><button class="chip on" id="ag">🔊 تاني</button><button class="chip" id="nx">${ABC[(i+1)%26][0]} ▶</button></div>
   <div class="encard"><span class="bl">${l[0]} ${l[0].toLowerCase()}</span><div class="emo">${l[2]}</div><div class="w">${l[1].replace(new RegExp(l[0],'i'),m=>`<u style="color:#E8453C">${m}</u>`)}</div><div class="ar">${l[3]}</div></div></div>`,{up:()=>G.en_abc()});
  const sp=()=>enAr(`${l[0]}. ${l[0]} is for ${l[1]}.`,l[3],2600);sp();
  $('#ag').onclick=sp;$('#pv').onclick=()=>G.en_abc((i+25)%26);$('#nx').onclick=()=>G.en_abc((i+1)%26);
  m.querySelector('.emo').onclick=sp;
};

/* ===== vocabulary ===== */
G.en_words=function(c){
  setView('game');
  if(!c){
    const m=shell('كلمات بالصور',css+`<div class="panel" ${W100}><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>اختار مجموعة (${ALLW.length} كلمة)</span></div><div class="enhub">${CATS.map(([id,t,e],k)=>`<button data-id="${id}" style="background:linear-gradient(135deg,${LC[k%LC.length]},#2f3a57)"><span class="bx">${e}</span>${t}</button>`).join('')}</div></div>`,{up});
    say('اختار مجموعة');
    m.querySelectorAll('.enhub button').forEach(b=>b.onclick=()=>{sfx.tap();G.en_words(b.dataset.id);});
    return;
  }
  const C=CATS.find(x=>x[0]===c);
  const m=shell(C[1],css+`<div class="panel" ${W100}><div class="prompt"><img src="${IMG('didi_c')}" alt=""><span>دوس على الصورة واسمع الكلمة بالإنجليزي</span></div><div class="vgrid">${C[3].map((w,k)=>`<button data-k="${k}"><i>${w.e}</i><b>${w.en}</b><span>${w.ar}</span></button>`).join('')}</div></div>`,{up:()=>G.en_words()});
  sayEn(C[0]==='colors'?'Colors':C[0]==='numbers'?'Numbers':C[0]);
  m.querySelectorAll('.vgrid button').forEach(b=>b.onclick=()=>{const w=C[3][+b.dataset.k];sfx.tap();enAr(w.en,w.ar);playAnim(w.en);CORE.addStar(0);b.animate([{transform:'scale(1)'},{transform:'scale(1.1)'},{transform:'scale(1)'}],{duration:300});});
};

/* ===== sentences ===== */
G.en_sent=function(){
  setView('game');
  const m=shell('جمل قصيرة',css+`<div class="panel" ${W100}><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>دوس على الجملة واسمعها، وبعدين قولها مع صاصا!</span></div>${SENT.map((s,k)=>`<button class="sent" data-k="${k}"><i>${s[0]}</i><div><b>${s[1]}</b><span>${s[2]}</span></div></button>`).join('')}</div>`,{up});
  m.querySelectorAll('.sent').forEach(b=>b.onclick=()=>{const s=SENT[+b.dataset.k];sfx.tap();enAr(s[1],s[2],2700);});
};

/* ===== listen & pick ===== */
G.en_listen=function(c){
  setView('game');c=c||store.get('enl','animals');store.set('enl',c);
  const C=CATS.find(x=>x[0]===c)||CATS[0];
  const opts=shuffle(C[3]).slice(0,3),t=opts[R(3)];
  const m=shell('Listen! اسمع واختار',css+`<div class="panel" ${W100}>${chips(CATS.map(x=>[x[0],x[2]+' '+x[1]]),C[0],'ct')}<div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>اسمع الكلمة بالإنجليزي ودوس على الصورة</span><button class="chip on" id="ag" style="font-size:30px">🔊</button></div>
   <div class="opts">${opts.map((o,k)=>`<button data-k="${k}"><span class="e">${o.e}</span></button>`).join('')}</div></div>`,{up});
  wireChips('ct',v=>G.en_listen(v));
  const ask=()=>sayEn(t.en);setTimeout(ask,400);$('#ag').onclick=ask;
  m.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{const o=opts[+b.dataset.k];
    if(o===t){b.style.borderColor='#3DBB6C';b.style.background='#d8ffe0';cheer('صح! '+o.ar);setTimeout(()=>sayEn('Yes! '+o.en),1700);setTimeout(()=>G.en_listen(c),3600);}
    else{sfx.no();b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400);setTimeout(()=>enAr('This is '+o.en,'دي '+o.ar,1300),300);}});
};

/* ===== find the letter (capital / small) ===== */
G.en_letter=function(lv){
  setView('game');lv=lv||store.get('enlt','cap');store.set('enlt',lv);
  const pick=shuffle(ABC).slice(0,4),t=pick[R(4)];
  const show=l=>lv==='small'||lv==='match'?l[0].toLowerCase():l[0];
  const m=shell('فين الحرف؟',css+`<div class="panel" ${W100}>${chips([['cap','A B C كابيتال'],['small','a b c سمول'],['match','وصّل الكبير بالصغير']],lv,'lv')}
   <div class="prompt"><img src="${IMG('didi_a')}" alt=""><span>${lv==='match'?`فين الحرف الصغير بتاع <b style="font-family:B,sans-serif;font-size:1.6em;color:#2F7BE0">${t[0]}</b>؟`:'اسمع الحرف ودوس عليه'}</span><button class="chip on" id="ag" style="font-size:30px">🔊</button></div>
   <div class="opts" style="grid-template-columns:repeat(4,minmax(0,1fr))">${pick.map((l,k)=>`<button data-k="${k}" style="border-color:${LC[k]}"><span class="l" style="color:${LC[k]}">${show(l)}</span></button>`).join('')}</div></div>`,{up});
  wireChips('lv',v=>G.en_letter(v));
  const ask=()=>sayEn(lv==='match'?`Find small ${t[0]}`:`${t[0]}`);setTimeout(ask,300);$('#ag').onclick=ask;
  m.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{const l=pick[+b.dataset.k];
    if(l===t){b.style.background='#d8ffe0';cheer('صح! ده حرف '+t[0]);setTimeout(()=>sayEn(`${t[0]}, ${t[1]}`),1700);setTimeout(()=>G.en_letter(lv),3500);}
    else{sfx.no();b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400);setTimeout(()=>sayEn('This is '+l[0]),300);}});
};

/* ===== spell ===== */
const SPW=ALLW.filter(w=>/^[a-z]{3,5}$/.test(w.en)&&!['colors','numbers'].includes(w.cat));
G.en_spell=function(){
  setView('game');
  const w=SPW[R(SPW.length)],L=w.en.toUpperCase().split('');
  const extra=shuffle('ABCDEFGHIJKLMNOPRSTUW'.split('').filter(c=>!L.includes(c))).slice(0,2);
  const pool=shuffle([...L,...extra]);let step=0;
  const m=shell('Spell! ركّب الكلمة',css+`<div class="panel" ${W100}><div class="encard" style="padding:8px"><div class="emo">${w.e}</div><div class="ar">${w.ar}</div></div>
   <div class="slots">${L.map(()=>'<span>&nbsp;</span>').join('')}</div>
   <div class="prompt" style="justify-content:center"><span>دوس على الحروف بالترتيب: <b dir="ltr" style="font-family:B,sans-serif;color:#bbb">${w.en}</b></span><button class="chip on" id="ag" style="font-size:28px">🔊</button></div>
   <div class="spell">${pool.map((c,k)=>`<button data-k="${k}">${c}</button>`).join('')}</div></div>`,{up});
  const sl=m.querySelectorAll('.slots span');
  const ask=()=>sayEn(w.en+'. '+L.join(', '));setTimeout(ask,300);$('#ag').onclick=ask;
  m.querySelectorAll('.spell button').forEach(b=>b.onclick=()=>{const c=pool[+b.dataset.k];
    if(c===L[step]){sl[step].textContent=c;step++;b.style.visibility='hidden';sfx.tap();sayEn(c);
      if(step===L.length){setTimeout(()=>{cheer('برافو! '+w.ar);},500);setTimeout(()=>sayEn(w.en+'! Great job!'),2100);setTimeout(G.en_spell,4300);}}
    else{sfx.no();b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400);}});
};
window.EN_WORDS=ALLW;
})();
