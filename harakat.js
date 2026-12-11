/* مدرسة الحروف: الحركات + التنوين + الشدة + المدود + ربط الحروف */
(function(){
const {$,IMG,store,sfx,say,cheer,shell,setView}=CORE;
const G=window.GAMES;
const R=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const chips=(list,cur,id)=>`<div class="chips" id="${id}">${list.map(([v,t])=>`<button class="chip${v===cur?' on':''}" data-v="${v}">${t}</button>`).join('')}</div>`;
const wireChips=(id,fn)=>document.querySelectorAll(`#${id} .chip`).forEach(b=>b.onclick=()=>{sfx.tap();fn(b.dataset.v);});
const LC=['#E8453C','#2F7BE0','#3DBB6C','#FF8A1F','#9B6BFF','#FF6FA8','#1aa3b8'];

const F='َ',D='ُ',K='ِ',SK='ْ',TF='ً',TD='ٌ',TK='ٍ',SH='ّ';
const HN={[F]:'فتحة',[D]:'ضمة',[K]:'كسرة',[SK]:'سكون',[TF]:'تنوين فتح',[TD]:'تنوين ضم',[TK]:'تنوين كسر',[SH]:'شدة'};
const HC={[F]:'#E8453C',[D]:'#2F7BE0',[K]:'#3DBB6C',[SK]:'#9B6BFF',[TF]:'#FF8A1F',[TD]:'#1aa3b8',[TK]:'#FF6FA8',[SH]:'#8a5a3c'};
const ABC='أبتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
const LN={'ا':'ألف','أ':'ألف','إ':'ألف','آ':'ألف مد','ب':'باء','ت':'تاء','ث':'ثاء','ج':'جيم','ح':'حاء','خ':'خاء','د':'دال','ذ':'ذال','ر':'راء','ز':'زاي','س':'سين','ش':'شين','ص':'صاد','ض':'ضاد','ط':'طاء','ظ':'ظاء','ع':'عين','غ':'غين','ف':'فاء','ق':'قاف','ك':'كاف','ل':'لام','م':'ميم','ن':'نون','ه':'هاء','و':'واو','ي':'ياء','ة':'تاء مربوطة','ء':'همزة','ئ':'همزة على ياء','ؤ':'همزة على واو','ى':'ألف مقصورة'};

/* ---- word bank: كلمات مشكّلة مع صورة ---- */
const WB=`أَرْنَبٌ🐰 أَسَدٌ🦁 أُذُنٌ👂 إِصْبَعٌ☝️ أَنْفٌ👃 أُمٌّ👩 أَنَانَاسٌ🍍 أَخٌ👦
بَابٌ🚪 بَطَّةٌ🦆 بَيْتٌ🏠 بَقَرَةٌ🐄 بُرْتُقَالٌ🍊 بِطِّيخٌ🍉 بَيْضَةٌ🥚 بَحْرٌ🌊 بُومَةٌ🦉 بَصَلٌ🧅
تُفَّاحَةٌ🍎 تَاجٌ👑 تِمْسَاحٌ🐊 تَمْرٌ🌴 تِلْفَازٌ📺 تَنِّينٌ🐉
ثَعْلَبٌ🦊 ثَوْرٌ🐂 ثَلْجٌ❄️ ثَوْبٌ👗 ثُومٌ🧄 ثَلَاثَةٌ3️⃣
جَمَلٌ🐫 جَزَرٌ🥕 جُبْنٌ🧀 جَبَلٌ⛰️ جَرَسٌ🔔 جَوْرَبٌ🧦 جَدَّةٌ👵
حِصَانٌ🐴 حُوتٌ🐋 حَلِيبٌ🥛 حِذَاءٌ👟 حَمَامَةٌ🕊️ حَدِيقَةٌ🌳 حَقِيبَةٌ🎒
خَرُوفٌ🐑 خُبْزٌ🍞 خِيَارٌ🥒 خَاتَمٌ💍 خَيْمَةٌ⛺ خَسٌّ🥬
دُبٌّ🐻 دَجَاجَةٌ🐔 دِيكٌ🐓 دُلْفِينٌ🐬 دَرَّاجَةٌ🚲 دَفْتَرٌ📒 دُودَةٌ🐛
ذُرَةٌ🌽 ذِئْبٌ🐺 ذَهَبٌ🏅 ذُبَابَةٌ🪰 ذِرَاعٌ💪
رِيشَةٌ🪶 رِجْلٌ🦵 رَعْدٌ⛈️ رَادْيُو📻 رَمْلٌ🏖️ رَقْمٌ🔢 رَسْمٌ🎨
زَرَافَةٌ🦒 زَهْرَةٌ🌸 زَيْتُونٌ🫒 زِرٌّ🔘 زُجَاجَةٌ🍼
سَمَكَةٌ🐟 سَيَّارَةٌ🚗 سَاعَةٌ⌚ سِكِّينٌ🔪 سُلَحْفَاةٌ🐢 سَرِيرٌ🛏️ سَحَابَةٌ☁️
شَمْسٌ☀️ شَجَرَةٌ🌳 شَمْعَةٌ🕯️ شُبَّاكٌ🪟 شَوْكَةٌ🍴 شَايٌ🍵
صَارُوخٌ🚀 صُنْدُوقٌ📦 صَقْرٌ🦅 صَابُونٌ🧼 صَحْنٌ🍽️ صُورَةٌ🖼️
ضِفْدَعٌ🐸 ضَوْءٌ💡 ضِرْسٌ🦷 ضَبَابٌ🌫️
طَائِرَةٌ✈️ طَبْلَةٌ🥁 طَمَاطِمُ🍅 طِفْلٌ👶 طَاوُوسٌ🦚 طَبِيبٌ🩺 طَرِيقٌ🛣️
ظَرْفٌ✉️ ظِلٌّ👤 ظُفْرٌ💅 ظَبْيٌ🦌
عُصْفُورٌ🐦 عِنَبٌ🍇 عَيْنٌ👁️ عَسَلٌ🍯 عَلَمٌ🚩 عَنْكَبُوتٌ🕷️ عَجَلَةٌ🛞
غَيْمَةٌ☁️ غَزَالٌ🦌 غُرَابٌ🐦 غَابَةٌ🌲 غُصْنٌ🌿
فِيلٌ🐘 فَرَاشَةٌ🦋 فَأْرٌ🐭 فُسْتَانٌ👗 فَرَاوِلَةٌ🍓 فُرْشَاةٌ🪥 فَمٌ👄 فُطْرٌ🍄
قِطَّةٌ🐱 قَمَرٌ🌙 قَلَمٌ✏️ قِرْدٌ🐒 قَلْبٌ❤️ قُبَّعَةٌ🎩 قِطَارٌ🚂 قَارِبٌ⛵
كَلْبٌ🐶 كُرَةٌ⚽ كِتَابٌ📖 كَعْكَةٌ🎂 كُوبٌ🥤 كُرْسِيٌّ🪑 كَرَزٌ🍒
لَيْمُونٌ🍋 لِسَانٌ👅 لُعْبَةٌ🧸 لَحْمٌ🥩 لَبَنٌ🥛
مَوْزٌ🍌 مِفْتَاحٌ🔑 مِظَلَّةٌ☂️ مَاءٌ💧 مَدْرَسَةٌ🏫 مِقَصٌّ✂️ مِصْبَاحٌ🔦
نَحْلَةٌ🐝 نَجْمَةٌ⭐ نَمِرٌ🐯 نَظَّارَةٌ👓 نَارٌ🔥 نَخْلَةٌ🌴 نَمْلَةٌ🐜
هَدِيَّةٌ🎁 هِلَالٌ🌙 هَاتِفٌ📱 هَرَمٌ🔺 هَوَاءٌ💨
وَرْدَةٌ🌹 وَلَدٌ👦 وَجْهٌ😊 وَرَقَةٌ🍃 وَطْوَاطٌ🦇
يَدٌ✋ يَمَامَةٌ🕊️ يَقْطِينٌ🎃 يَاقُوتٌ💎 يَخْتٌ🛥️`.split(/\s+/).filter(Boolean).map(s=>{const m=s.match(/^([؀-ۿ]+)(.*)$/);return {w:m[1],e:m[2]};});
window.WORDBANK=WB;

const MARKS=/[ً-ْٰ]/;
const graph=w=>w.match(/[^ً-ْٰ][ً-ْٰ]*/g)||[];
const base=g=>g[0];
const NOLEFT='اأإآدذرزوؤءة';
/* شكل الحرف جوّه الكلمة (أول/وسط/آخر) باستخدام ZWJ */
function forms(w){const gs=graph(w);return gs.map((g,i)=>{const p=gs[i-1],n=gs[i+1];
  const jp=p&&!NOLEFT.includes(base(p))&&base(g)!=='ء';const jn=n&&!NOLEFT.includes(base(g))&&base(g)!=='ء'&&base(n)!=='ء';
  return (jp?'‍':'')+g+(jn?'‍':'');});}
const gName=g=>{const b=base(g);let t=LN[b]||b;for(const c of g.slice(1))if(HN[c])t+=' '+HN[c];return t;};
const strip=w=>w.replace(/[ً-ْٰ]/g,'');

/* syllable set for a letter */
function syl(l){
  const h=l==='أ';
  const v=m=>h?(m===K||m===TK?'إ':'أ')+m:l+m;
  return {
    short:[[v(F),F],[v(D),D],[v(K),K]],
    sukun:[[v(SK),SK,(l==='أ'?'فَأْ':'أَ'+l+SK)]],
    tanween:[[v(TF)+(h||l==='ة'?'':'ا'),TF],[v(TD),TD],[v(TK),TK]],
    shadda:h?[]:[[l+SH+F,SH],[l+SH+D,SH],[l+SH+K,SH]],
    madd:[[h?'آ':l+F+'ا',F],[v(D)+'و',D],[v(K)+'ي',K]]
  };
}

const css=`<style>
.hub{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:16px}
.hub button{border-radius:30px;padding:18px 10px;color:#fff;font-size:28px;box-shadow:0 7px 0 rgba(0,0,0,.18);display:flex;flex-direction:column;align-items:center;gap:6px}
.hub button .bg2{font:800 64px/1.4 B}
.sy{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:8px}
.sy button,.wc{background:#fff;border-radius:24px;box-shadow:0 5px 0 rgba(0,0,0,.12);padding:4px 6px 8px;border:5px solid #ddd}
.sy button .s{display:block;font:800 clamp(64px,11vw,120px)/1.5 B;color:#2a1e14}
.sy button .n{display:block;font-size:20px}
.sec{font-size:26px;margin:14px 6px 6px;color:#2f3a57}
.wgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px}
.wc{font:800 38px/1.6 B;border-color:#fff}.wc i{font-style:normal;display:block;font-size:46px;line-height:1.1}
.split{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;direction:rtl;margin:6px 0}
.split button{background:#fff;border-radius:20px;min-width:96px;padding:0 10px;font:800 clamp(56px,9vw,96px)/1.9 B;box-shadow:0 5px 0 rgba(0,0,0,.12);border:4px solid #ddd}
.split .plus{font:800 40px/1 B;align-self:center;color:#9aa}
.joined{font:800 clamp(80px,14vw,150px)/1.9 B;text-align:center;color:#2F7BE0}
.lstrip{display:flex;gap:6px;overflow-x:auto;padding:4px 2px 10px}
.lstrip button{flex:0 0 auto;width:58px;height:58px;border-radius:16px;color:#fff;font:400 32px/1 L}
.lstrip button.on{outline:5px solid #2a1e14}
.shake{animation:shk .4s}@keyframes shk{25%{transform:translateX(-10px)}75%{transform:translateX(10px)}}
.lbl{font-size:22px;color:#556;text-align:center}
</style>`;

const up=()=>G.harakat();
/* ================= hub ================= */
G.harakat=function(){
  setView('game');
  const T=[['hk_path','الدروس بالترتيب','١ ٢ ٣','linear-gradient(135deg,#ffd86b,#e8a400)'],['hk_learn','الحركات','بَ بُ بِ','linear-gradient(135deg,#ff8a6b,#E8453C)'],
    ['hk_join','ربط الحروف','بـ ـا','linear-gradient(135deg,#6aa8ff,#2F7BE0)'],
    ['hk_listen','اسمع واختار','🔊 بُ','linear-gradient(135deg,#5ad68a,#28a55a)'],
    ['hk_which','إيه الحركة؟','ـَ ـُ ـِ','linear-gradient(135deg,#c28bff,#8a52f0)'],
    ['hk_build','ركّب الكلمة','🧩','linear-gradient(135deg,#ffb14d,#f07a00)'],
    ['hk_words','قاموس الصور','🐱📖','linear-gradient(135deg,#4dd6e0,#1aa3b8)']];
  const m=shell('مدرسة الحروف',css+`<div class="panel" style="width:100%"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>يلا نتعلّم التشكيل ونشبّك الحروف مع صاصا وديدي!</span></div><div class="hub">${T.map(([id,t,b,bg])=>`<button data-id="${id}" style="background:${bg}"><span class="bg2">${b}</span>${t}</button>`).join('')}</div></div>`);
  say('مدرسة الحروف! يلا نتعلّم التشكيل');
  m.querySelectorAll('.hub button').forEach(b=>b.onclick=()=>{sfx.tap();G[b.dataset.id]();});
};

/* ================= 1. الحركات لكل حرف ================= */
G.hk_learn=function(l){
  setView('game');
  if(!l){
    const m=shell('الحركات',css+`<div class="panel" style="width:100%"><div class="prompt"><img src="${IMG('didi_b')}" alt=""><span>اختار حرف ونتعلّم حركاته</span></div><div class="letters">${ABC.map((c,i)=>`<button data-c="${c}" style="background:${LC[i%LC.length]}">${c}</button>`).join('')}</div></div>`,{up});
    say('اختار حرف');
    m.querySelectorAll('.letters button').forEach(b=>b.onclick=()=>{sfx.tap();G.hk_learn(b.dataset.c);});
    return;
  }
  const s=syl(l),i=ABC.indexOf(l);
  const card=([t,mk,ex])=>`<button data-s="${ex||t}" data-n="${LN[l]} ${HN[mk]||''}" style="border-color:${HC[mk]}"><span class="s">${t}</span><span class="n" style="color:${HC[mk]}">${HN[mk]||''}${ex?' : '+ex:''}</span></button>`;
  const row=(title,list)=>list.length?`<div class="sec">${title}</div><div class="sy">${list.map(card).join('')}</div>`:'';
  const words=WB.filter(x=>strip(x.w)[0]===l||(l==='أ'&&'إأ'.includes(strip(x.w)[0])));
  const nav=`<div class="chips"><button class="chip" id="pv">◀ الحرف اللي قبله</button><button class="chip on" id="all">🔊 اسمع الكل</button><button class="chip" id="nx">الحرف اللي بعده ▶</button></div>`;
  const m=shell('حرف '+LN[l],css+`<div class="panel" style="width:100%">${nav}
    ${row('الحركات القصيرة',s.short)}${row('السكون',s.sukun)}${row('المدود (الحركات الطويلة)',s.madd)}${row('التنوين',s.tanween)}${row('الشدة',s.shadda)}
    <div class="sec">كلمات بتبدأ بحرف ${LN[l]}</div><div class="wgrid">${words.map(x=>`<button class="wc" data-w="${x.w}"><i>${x.e}</i>${x.w}</button>`).join('')}</div></div>`,{up:()=>G.hk_learn()});
  say('حرف '+LN[l]+'. '+s.short.map(x=>x[0]).join('، '));
  m.querySelectorAll('.sy button').forEach(b=>b.onclick=()=>{sfx.tap();say(b.dataset.s);b.animate([{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:350});CORE.addStar(0);});
  m.querySelectorAll('.wc').forEach(b=>b.onclick=()=>{sfx.tap();say(b.dataset.w);animSnd(b.dataset.w);});
  $('#all').onclick=()=>say([...s.short,...s.madd,...s.tanween].map(x=>x[0]).join('، '));
  $('#pv').onclick=()=>G.hk_learn(ABC[(i+ABC.length-1)%ABC.length]);
  $('#nx').onclick=()=>G.hk_learn(ABC[(i+1)%ABC.length]);
};

/* ================= 2. ربط الحروف ================= */
G.hk_join=function(idx,filt){
  setView('game');
  filt=filt||store.get('hjf','');store.set('hjf',filt);
  const list=filt?WB.filter(x=>strip(x.w).includes(filt)):WB;
  if(idx==null||idx>=list.length)idx=R(list.length);
  const x=list[idx],gs=graph(x.w),fs=forms(x.w);
  const strip2=`<div class="lstrip"><button data-c="" style="background:#2a1e14;width:auto;padding:0 12px;font:400 22px/1 B" class="${filt?'':'on'}">الكل</button>${ABC.map((c,i)=>`<button data-c="${c}" class="${filt===c?'on':''}" style="background:${LC[i%LC.length]}">${c}</button>`).join('')}</div>`;
  const m=shell('ربط الحروف',css+`<div class="panel" style="width:100%">${strip2}
    <div style="text-align:center;font-size:clamp(50px,8vw,80px);line-height:1.1">${x.e}</div>
    <div class="joined" id="jw" style="opacity:0">${x.w}</div>
    <div class="lbl">الحروف لوحدها (دوس على أي حرف):</div>
    <div class="split">${gs.map((g,k)=>`${k?'<span class="plus">+</span>':''}<button data-k="${k}">${g}</button>`).join('')}</div>
    <div class="lbl">الحروف وهي بتتشبك:</div>
    <div class="split" id="fm">${fs.map((g,k)=>`<button data-k="${k}" style="border-color:${LC[k%LC.length]};color:${LC[k%LC.length]};opacity:.25">${g}</button>`).join('')}</div>
    <div class="chips" style="justify-content:center"><button class="chip" id="pv">◀ اللي قبلها</button><button class="chip on" id="go">🔗 شبّك الحروف</button><button class="chip" id="nx">اللي بعدها ▶</button></div>
    <div class="lbl">${idx+1} من ${list.length} كلمة</div></div>`,{up});
  const run=()=>{const bs=[...m.querySelectorAll('#fm button')];bs.forEach(b=>b.style.opacity=.25);$('#jw').style.opacity=0;
    bs.forEach((b,k)=>setTimeout(()=>{b.style.opacity=1;sfx.tap();b.animate([{transform:'translateY(-14px)'},{transform:'none'}],{duration:300});},500*k+200));
    setTimeout(()=>{$('#jw').style.opacity=1;$('#jw').animate([{transform:'scale(.6)'},{transform:'scale(1.1)'},{transform:'scale(1)'}],{duration:500});say(x.w);animSnd(x.w);CORE.addStar(0);},500*bs.length+400);};
  run();
  m.querySelectorAll('.split button').forEach(b=>b.onclick=()=>{sfx.tap();say(gName(gs[+b.dataset.k]));});
  $('#go').onclick=run;
  $('#pv').onclick=()=>G.hk_join((idx+list.length-1)%list.length,filt);
  $('#nx').onclick=()=>G.hk_join((idx+1)%list.length,filt);
  m.querySelectorAll('.lstrip button').forEach(b=>b.onclick=()=>{sfx.tap();G.hk_join(0,b.dataset.c);});
};

/* ================= 3. اسمع واختار ================= */
G.hk_listen=function(lv){
  setView('game');lv=lv||store.get('hkl','short');store.set('hkl',lv);
  const l=ABC[R(ABC.length)],s=syl(l);
  const set=lv==='mix'?shuffle([...s.short,...s.madd,...s.tanween]).slice(0,3):s[lv];
  const opts=shuffle(set),t=opts[R(opts.length)];
  const m=shell('اسمع واختار',css+`<div class="panel" style="width:100%">${chips([['short','فتحة وضمة وكسرة'],['madd','المدود'],['tanween','التنوين'],['mix','كله مع بعض']],lv,'lv')}
    <div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>اسمع كويس ودوس على الصح</span><button class="chip on" id="again" style="font-size:30px">🔊 تاني</button></div>
    <div class="sy">${opts.map((o,k)=>`<button data-k="${k}" style="border-color:${LC[k]}"><span class="s">${o[0]}</span></button>`).join('')}</div></div>`,{up});
  wireChips('lv',v=>G.hk_listen(v));
  const ask=()=>say(t[0]);setTimeout(ask,300);$('#again').onclick=ask;
  m.querySelectorAll('.sy button').forEach(b=>b.onclick=()=>{const o=opts[+b.dataset.k];
    if(o===t){b.style.background='#d8ffe0';cheer('صح! '+o[0]);setTimeout(()=>G.hk_listen(lv),2000);}
    else{sfx.no();b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400);say('ده '+o[0]+'. اسمع تاني: '+t[0]);}});
};

/* ================= 4. إيه الحركة؟ ================= */
G.hk_which=function(lv){
  setView('game');lv=lv||store.get('hkw','3');store.set('hkw',lv);
  const pool=lv==='3'?[F,D,K]:[F,D,K,SK,SH];
  const l=ABC.filter(c=>c!=='أ')[R(27)],mk=pool[R(pool.length)];
  const t=mk===SH?l+SH+[F,D,K][R(3)]:l+mk;
  const opts=shuffle([mk,...shuffle(pool.filter(p=>p!==mk)).slice(0,2)]);
  const sym={[F]:'ـَ',[D]:'ـُ',[K]:'ـِ',[SK]:'ـْ',[SH]:'ـّ'};
  const m=shell('إيه الحركة؟',css+`<div class="panel" style="width:100%">${chips([['3','فتحة وضمة وكسرة'],['5','+ السكون والشدة']],lv,'lv')}
    <div class="prompt"><img src="${IMG('didi_a')}" alt=""><span>الحرف ده عليه حركة إيه؟</span></div>
    <div class="joined" style="color:#2a1e14">${t}</div>
    <div class="sy">${opts.map((o,k)=>`<button data-k="${k}" style="border-color:${HC[o]}"><span class="s" style="font-size:clamp(50px,8vw,80px);color:${HC[o]}">${sym[o]}</span><span class="n" style="font-size:26px">${HN[o]}</span></button>`).join('')}</div></div>`,{up});
  wireChips('lv',v=>G.hk_which(v));
  say('الحرف ده عليه حركة إيه؟ '+t);
  m.querySelectorAll('.sy button').forEach(b=>b.onclick=()=>{const o=opts[+b.dataset.k];
    if(o===mk){b.style.background='#d8ffe0';cheer('صح! '+HN[mk]+'. '+t);setTimeout(()=>G.hk_which(lv),2100);}
    else{sfx.no();b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400);say('دي '+HN[o]+'، بص تاني');}});
};

/* ================= 5. ركّب الكلمة ================= */
G.hk_build=function(lv){
  setView('game');lv=lv||store.get('hkb','s');store.set('hkb',lv);
  const pool=WB.filter(x=>{const n=graph(x.w).length;return lv==='s'?n<=3:lv==='m'?n===4:n>=5;});
  const x=pool[R(pool.length)],gs=graph(x.w);
  const order=shuffle(gs.map((g,k)=>k));
  let step=0;
  const m=shell('ركّب الكلمة',css+`<div class="panel" style="width:100%">${chips([['s','كلمات قصيرة'],['m','متوسطة'],['l','طويلة']],lv,'lv')}
    <div style="text-align:center;font-size:clamp(70px,12vw,120px);line-height:1.1">${x.e}</div>
    <div class="joined" style="color:#ccd;font-size:clamp(50px,8vw,80px)">${x.w}</div>
    <div class="joined" id="bw" style="min-height:1.5em">&nbsp;</div>
    <div class="lbl">دوس على الحروف بالترتيب من اليمين للشمال</div>
    <div class="split" id="pc">${order.map(k=>`<button data-k="${k}">${gs[k]}</button>`).join('')}</div></div>`,{up});
  wireChips('lv',v=>G.hk_build(v));
  say('ركّب كلمة '+x.w);
  m.querySelectorAll('#pc button').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;
    if(gs[k]===gs[step]){b.style.visibility='hidden';step++;sfx.tap();$('#bw').textContent=gs.slice(0,step).join('');say(gName(gs[k]));
      if(step===gs.length){setTimeout(()=>{cheer('برافو! '+x.w);},500);setTimeout(()=>G.hk_build(lv),2800);}}
    else{sfx.no();b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400);say('مش ده، دوّر على '+gName(gs[step]));}});
};

/* ================= 6. قاموس الصور ================= */
G.hk_words=function(){
  setView('game');
  const m=shell('قاموس الصور',css+`<div class="panel" style="width:100%"><div class="prompt"><img src="${IMG('didi_c')}" alt=""><span>${WB.length} كلمة مشكّلة! دوس على أي صورة واسمعها</span></div><div class="wgrid">${WB.map((x,k)=>`<button class="wc" data-k="${k}"><i>${x.e}</i>${x.w}</button>`).join('')}</div></div>`,{up});
  say('قاموس الصور. دوس على أي صورة واسمعها');
  m.querySelectorAll('.wc').forEach(b=>b.onclick=()=>{sfx.tap();const x=WB[+b.dataset.k];say(x.w);animSnd(x.w);b.animate([{transform:'scale(1)'},{transform:'scale(1.1)'},{transform:'scale(1)'}],{duration:350});});
  m.querySelectorAll('.wc').forEach(b=>b.ondblclick=()=>{const i=WB.findIndex(x=>x.w===WB[+b.dataset.k].w);G.hk_join(i,'');});
};
/* ================= 0. الدروس بالترتيب (على طريقة القاعدة النورانية / نور البيان) ================= */
const W=t=>t.split(/\s+/).filter(Boolean);
const LESSONS=[
 {t:'الحروف لوحدها',d:'نتعرّف على شكل كل حرف واسمه',type:'abc'},
 {t:'شكل الحرف في الكلمة',d:'الحرف بيتغيّر شكله: في الأول وفي النص وفي الآخر',type:'pos'},
 {t:'الفتحة',d:'الفتحة شَرطة فوق الحرف، بنفتح بُقّنا: بَ',type:'grid',f:l=>syl(l).short[0][0],w:W('كَتَبَ ذَهَبَ جَلَسَ رَسَمَ فَتَحَ أَكَلَ سَأَلَ رَكَضَ وَقَفَ نَزَلَ خَرَجَ دَخَلَ زَرَعَ حَمَلَ غَسَلَ قَفَزَ سَبَحَ صَعَدَ')},
 {t:'الضمة',d:'الضمة واو صغيرة فوق الحرف، بنضم شفايفنا: بُ',type:'grid',f:l=>syl(l).short[1][0],w:W('كُتُبُ أُذُنُ طُرُقُ مُدُنُ سُفُنُ عُنُقُ حُلُمُ لُعَبُ صُوَرُ كُرَةُ')},
 {t:'الكسرة',d:'الكسرة شَرطة تحت الحرف، بنكسر صوتنا لتحت: بِ',type:'grid',f:l=>syl(l).short[2][0],w:W('شَرِبَ لَعِبَ فَرِحَ رَكِبَ سَمِعَ عَمِلَ فَهِمَ حَزِنَ تَعِبَ عَلِمَ حَفِظَ إِبِلٌ')},
 {t:'تدريب على الحركات التلاتة',d:'نقرا الحروف بالفتحة والضمة والكسرة مع بعض',type:'grid',f:l=>syl(l).short.map(x=>x[0]).join(' '),w:W('بَقَرَةٌ شَجَرَةٌ سَمَكَةٌ وَرَقَةٌ ذُرَةٌ كُرَةٌ عِنَبٌ نَمِرٌ قَمَرٌ قَلَمٌ جَمَلٌ أَسَدٌ')},
 {t:'التنوين',d:'التنوين حركتين على الحرف، بنقول في الآخر صوت "نْ"',type:'grid',f:l=>syl(l).tanween.map(x=>x[0]).join(' '),w:W('قَلَمٌ قَلَمًا قَلَمٍ بَابٌ بَابًا بَابٍ وَلَدٌ وَلَدًا وَلَدٍ كِتَابٌ كِتَابًا كِتَابٍ قِطَّةٌ قِطَّةً قِطَّةٍ')},
 {t:'المد بالألف',d:'فتحة وبعدها ألف = صوت طويل: بَا',type:'grid',f:l=>syl(l).madd[0][0],w:W('نَارٌ تَاجٌ بَابٌ مَاءٌ سَاعَةٌ خَاتَمٌ صَارُوخٌ تِمْسَاحٌ غَزَالٌ قِطَارٌ')},
 {t:'المد بالواو',d:'ضمة وبعدها واو = صوت طويل: بُو',type:'grid',f:l=>syl(l).madd[1][0],w:W('حُوتٌ ثُومٌ نُورٌ كُوبٌ تُوتٌ سُورٌ بُومَةٌ دُودَةٌ صُورَةٌ صَابُونٌ لَيْمُونٌ عُصْفُورٌ')},
 {t:'المد بالياء',d:'كسرة وبعدها ياء = صوت طويل: بِي',type:'grid',f:l=>syl(l).madd[2][0],w:W('فِيلٌ دِيكٌ تِينٌ عِيدٌ رِيشَةٌ سِكِّينٌ بِطِّيخٌ حَلِيبٌ سَرِيرٌ طَبِيبٌ دُلْفِينٌ يَقْطِينٌ')},
 {t:'حروف اللين',d:'واو أو ياء ساكنة بعد فتحة: بَوْ ، بَيْ',type:'grid',f:l=>l==='أ'?'أَوْ أَيْ':l+F+'وْ '+l+F+'يْ',w:W('بَيْتٌ يَوْمٌ ثَوْبٌ لَوْنٌ عَيْنٌ مَوْزٌ خَيْمَةٌ ضَوْءٌ زَيْتٌ صَيْفٌ ثَوْرٌ جَوْرَبٌ')},
 {t:'السكون',d:'السكون دايرة صغيرة فوق الحرف، الحرف بيقف ومالوش حركة: أَبْ',type:'grid',f:l=>syl(l).sukun[0][2],w:W('شَمْسٌ بَحْرٌ قَلْبٌ كَلْبٌ نَجْمَةٌ نَحْلَةٌ ثَلْجٌ وَرْدَةٌ جُبْنٌ خُبْزٌ قِرْدٌ مِشْمِشٌ')},
 {t:'الشدة',d:'الشدة زي سنّة صغيرة، الحرف بيتنطق مرتين: أَبَّ',type:'grid',f:l=>l==='أ'?'':l+SH+F+' '+l+SH+D+' '+l+SH+K,w:W('بَطَّةٌ قِطَّةٌ دُبٌّ أُمٌّ تُفَّاحَةٌ سُكَّرٌ شُبَّاكٌ سَيَّارَةٌ دَرَّاجَةٌ مِظَلَّةٌ نَظَّارَةٌ زِرٌّ')},
 {t:'اللام القمرية',d:'اللام بتتنطق: الْقَمَرُ',type:'words',w:W('الْقَمَرُ الْبَابُ الْكَلْبُ الْفِيلُ الْأَسَدُ الْجَمَلُ الْعِنَبُ الْحُوتُ الْمَوْزُ الْوَرْدَةُ الْيَدُ الْخُبْزُ الْغَيْمَةُ الْهَدِيَّةُ')},
 {t:'اللام الشمسية',d:'اللام بتستخبى والحرف اللي بعدها عليه شدة: الشَّمْسُ',type:'words',w:W('الشَّمْسُ النَّجْمَةُ السَّمَكَةُ الدُّبُّ الرُّزُّ التُّفَّاحَةُ الزَّرَافَةُ الصَّارُوخُ الطَّائِرَةُ اللَّيْمُونُ الثَّعْلَبُ الذُّرَةُ الضِّفْدَعُ النَّحْلَةُ')},
 {t:'جمل قصيرة مع صاصا وديدي',d:'دوس على أي كلمة، أو اسمع الجملة كلها',type:'sent',w:['صَاصَا وَلَدٌ شُجَاعٌ','دِيدِي بِنْتٌ جَمِيلَةٌ','صَاصَا يُحِبُّ أُخْتَهُ دِيدِي','الشَّمْسُ كَبِيرَةٌ','الْقِطَّةُ تَشْرَبُ الْحَلِيبَ','دِيدِي تَلْعَبُ بِالْكُرَةِ','صَاصَا يَأْكُلُ التُّفَّاحَةَ','الْبَطَّةُ تَسْبَحُ فِي الْمَاءِ','بَابَا يَقْرَأُ الْكِتَابَ','مَامَا تَطْبُخُ الطَّعَامَ','الْعُصْفُورُ فَوْقَ الشَّجَرَةِ','صَاصَا يَغْسِلُ يَدَيْهِ','دِيدِي تَنَامُ مُبَكِّرًا','السَّمَاءُ زَرْقَاءُ','الْقَمَرُ يُضِيءُ فِي اللَّيْلِ','نُحِبُّ بَابَا وَمَامَا']}
];
G.hk_path=function(){
  setView('game');
  const done=store.get('hkdone',[]);
  const m=shell('الدروس بالترتيب',css+`<div class="panel" style="width:100%"><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>نمشي درس درس زي كتاب نور البيان!</span></div><div class="hub">${LESSONS.map((L,i)=>`<button data-i="${i}" style="background:${done.includes(i)?'linear-gradient(135deg,#5ad68a,#28a55a)':`linear-gradient(135deg,${LC[i%LC.length]},#2f3a57)`}"><span class="bg2" style="font-size:44px">${done.includes(i)?'⭐':i+1}</span>${L.t}</button>`).join('')}</div></div>`,{up});
  say('اختار الدرس');
  m.querySelectorAll('.hub button').forEach(b=>b.onclick=()=>{sfx.tap();G.hk_lesson(+b.dataset.i);});
};
const POS=l=>{const nl=NOLEFT.includes(l),t='ـ';return [l, nl?l:l+t, nl?t+l:t+l+t, t+l];};
G.hk_lesson=function(i){
  setView('game');const L=LESSONS[i];let body='',tap=[];
  const lb=ABC;
  if(L.type==='abc'){body=`<div class="letters">${lb.map((c,k)=>`<button data-s="${LN[c]}" style="background:${LC[k%LC.length]}">${c}</button>`).join('')}</div>`;}
  else if(L.type==='pos'){body=`<div class="lbl">لوحده • في الأول • في النص • في الآخر</div><div style="display:grid;gap:10px">${lb.map((c,k)=>`<div class="sy" style="grid-template-columns:repeat(4,minmax(0,1fr));margin:0">${POS(c==='أ'?'ا':c).map(f=>`<button data-s="${LN[c]}" style="border-color:${LC[k%LC.length]}"><span class="s" style="font-size:clamp(44px,8vw,80px)">${f}</span></button>`).join('')}</div>`).join('')}</div>`;}
  else if(L.type==='grid'){body=`<div class="sy" style="grid-template-columns:repeat(auto-fill,minmax(${L.f('ب').length>4?260:150}px,1fr))">${lb.map((c,k)=>{const t=L.f(c);return t?`<button data-s="${t}" style="border-color:${LC[k%LC.length]}"><span class="s" style="font-size:clamp(46px,7vw,84px)">${t}</span></button>`:'';}).join('')}</div>`;}
  if(L.w&&L.type!=='sent'){body+=`<div class="sec">${L.type==='words'?'':'نقرا كلمات:'}</div><div class="wgrid">${L.w.map(w=>{const e=WB.find(x=>strip(x.w)===strip(w).replace(/^ال/,''));return `<button class="wc" data-s="${w}">${e?`<i>${e.e}</i>`:''}${w}</button>`;}).join('')}</div>`;}
  if(L.type==='sent'){body=L.w.map(s=>`<div class="wc" style="display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin-bottom:10px;padding:8px 14px"><button class="chip on" data-s="${s}">🔊</button>${s.split(' ').map(w=>`<button data-s="${w}" style="background:none;font:800 clamp(40px,6vw,64px)/1.6 B">${w}</button>`).join('')}</div>`).join('');}
  const nav=`<div class="chips"><button class="chip" id="pv">◀ الدرس اللي فات</button><button class="chip on" id="ok">✅ خلّصت الدرس</button><button class="chip" id="nx">الدرس الجاي ▶</button></div>`;
  const m=shell('الدرس '+(i+1)+': '+L.t,css+`<div class="panel" style="width:100%"><div class="prompt"><img src="${IMG(i%2?'didi_b':'sasa_c')}" alt=""><span>${L.d}</span></div>${body}${nav}</div>`,{up:G.hk_path});
  say(L.t+'. '+L.d.replace(/[":]/g,' '));
  m.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{sfx.tap();say(b.dataset.s);animSnd(b.dataset.s);if(b.animate)b.animate([{transform:'scale(1)'},{transform:'scale(1.1)'},{transform:'scale(1)'}],{duration:300});});
  $('#pv').onclick=()=>G.hk_lesson((i+LESSONS.length-1)%LESSONS.length);
  $('#nx').onclick=()=>G.hk_lesson((i+1)%LESSONS.length);
  $('#ok').onclick=()=>{const d=store.get('hkdone',[]);if(!d.includes(i))d.push(i);store.set('hkdone',d);CORE.addStar(0);cheer('برافو! خلّصت درس '+L.t,1);setTimeout(()=>i+1<LESSONS.length?G.hk_lesson(i+1):G.hk_path(),2600);};
};
window.HK_LESSONS=LESSONS;

})();
