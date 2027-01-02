/* Core: navigation, sound, voice, stars, home, stories */
(function(){
window.APP_VERSION=78;
const $=s=>document.querySelector(s);
const app=$('#app');
const IMG=k=>`img/${k}.webp`;
const ICON={
  back:'<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" stroke="#2a1e14" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  prev:'<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  spk:'<svg viewBox="0 0 24 24" fill="#2F7BE0"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#2F7BE0" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
  again:'<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5" stroke="#2a1e14" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
/* ---- storage ---- */
const store={get(k,d){try{const v=localStorage.getItem('sasa.'+k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem('sasa.'+k,JSON.stringify(v));}catch(e){}}};
let stars=store.get('stars',0);
function addStar(n=1){stars+=n;store.set('stars',stars);const el=$('#starN');if(el)el.textContent=stars;}
/* ---- sound ---- */
let ac=null;
function tone(seq,type='triangle',vol=.22){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const t=ac.currentTime;seq.forEach(([f,at,d])=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t+at);g.gain.setValueAtTime(.0001,t+at);g.gain.exponentialRampToValueAtTime(vol,t+at+.02);g.gain.exponentialRampToValueAtTime(.0001,t+at+d);o.connect(g).connect(ac.destination);o.start(t+at);o.stop(t+at+d+.05);});}catch(e){}}
/* real recorded sounds (snd/*.mp3), tones as fallback */
const SND={};
function snd(name,vol=1){try{let a=SND[name];if(!a){a=SND[name]=new Audio('snd/'+name+'.mp3');a.preload='auto';}
  if(!a.paused){a=a.cloneNode();}a.volume=vol;a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>{});return a;}catch(e){return null;}}
['fx_ok','fx_no','fx_pop','fx_win'].forEach(n=>{try{SND[n]=new Audio('snd/'+n+'.mp3');SND[n].preload='auto';}catch(e){}});
/* ---- no-repeat picker: goes through every item once, in random order, before repeating ---- */
window.PICK=(k,a)=>{const D=PICK.d||(PICK.d={});let q=D[k];if(!q||!q.n||q.n!==a.length||!q.q.length){const ix=a.map((_,i)=>i);for(let i=ix.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ix[i],ix[j]]=[ix[j],ix[i]];}const last=q?q.last:-1;if(ix.length>1&&ix[ix.length-1]===last){[ix[0],ix[ix.length-1]]=[ix[ix.length-1],ix[0]];}q=D[k]={q:ix,n:a.length,last};}const i=q.q.pop();q.last=i;return a[i];};
/* ---- go to the next round once: blocks double taps and does nothing if the child already left the game ---- */
window.NEXT=(fn,ms)=>{const m=document.getElementById('main');if(!m||m.dataset.nx)return;m.dataset.nx=1;m.style.pointerEvents='none';setTimeout(()=>{if(document.getElementById('main')===m)fn();},ms);};
const sfx={
  ok:()=>{if(!snd('fx_ok',.8))tone([[523,0,.25],[659,.1,.25],[784,.2,.35]]);},
  no:()=>{if(!snd('fx_no',.5))tone([[300,0,.2],[240,.15,.3]],'sine');},
  tap:()=>tone([[880,0,.12]],'sine',.15),
  pop:()=>{if(!snd('fx_pop',.9))tone([[1200,0,.06],[500,.02,.12]],'square',.12);},
  flip:()=>tone([[660,0,.1]],'sine',.12),
  win:()=>{if(!snd('fx_win',.8))tone([[523,0,.2],[659,.12,.2],[784,.24,.2],[1047,.36,.5]]);}
};
/* ---- voice (Android TTS bridge, else Web Speech) ---- */
function cleanSpeech(text){
  return String(text).replace(/<[^>]+>/g,' ').replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F\u200D]/gu,'')
    .replace(/\.\.\.|…/g,'، ').replace(/[!؟?]+/g,m=>m[0]).replace(/[«»"()]/g,' ').replace(/\s+/g,' ').trim();
}
let bestV=null;
function pickVoice(){try{const vs=speechSynthesis.getVoices().filter(v=>/^ar/i.test(v.lang));if(!vs.length)return null;
  const sc=v=>(/EG/i.test(v.lang)?50:0)+(/google|natural|neural|online|premium|enhanced/i.test(v.name)?100:0)+(v.localService?5:0);
  vs.sort((a,b)=>sc(b)-sc(a));return vs[0];}catch(e){return null;}}
try{speechSynthesis.onvoiceschanged=()=>{bestV=pickVoice();};}catch(e){}
function say(text){
  const t=cleanSpeech(text);
  if(!t)return;
  try{if(window.Android&&Android.speak){Android.speak(t);return;}}catch(e){}
  try{const S=window.speechSynthesis;if(!S)return;S.cancel();const u=new SpeechSynthesisUtterance(t);const v=bestV||(bestV=pickVoice());if(v)u.voice=v;u.lang=v?v.lang:'ar-EG';u.rate=.88;u.pitch=1.1;S.speak(u);}catch(e){}
}
function hush(){try{if(window.Android&&Android.stop){Android.stop();return;}}catch(e){}try{speechSynthesis.cancel();}catch(e){}}
/* ---- cheer ---- */
const PRAISE=['برافو يا صاصا!','شاطر يا بطل!','جامد جداً!','الله عليك!','هايل يا صاصا!'];
function confetti(n=60){const C=['#E8453C','#2F7BE0','#FFC928','#3DBB6C','#FF6FA8','#9B6BFF'];for(let i=0;i<n;i++){const b=document.createElement('i');b.className='conf';b.style.left=Math.random()*100+'vw';b.style.background=C[i%C.length];b.style.animationDelay=Math.random()*.7+'s';document.body.appendChild(b);setTimeout(()=>b.remove(),3400);}}
function cheer(msg,big){
  msg=msg||PRAISE[Math.floor(Math.random()*PRAISE.length)];
  sfx.win();say(msg);addStar(big?3:1);
  const k=Math.random()<.5?'sasa_b':'didi_b';
  const d=document.createElement('div');d.className='cheer';d.innerHTML=`<div class="c"><img src="${IMG(k)}" alt=""><div class="t">${msg}</div></div>`;
  document.body.appendChild(d);if(big)confetti();setTimeout(()=>d.remove(),big?2600:1700);
}
/* ---- shell ---- */
let view='home',onLeave=null;
const VERNUM=String(window.APP_VERSION).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
function shell(title,body,opts={}){
  if(onLeave){try{onLeave();}catch(e){}onLeave=null;}
  hush();
  app.innerHTML=`<div class="bar">${opts.home?'':`<button class="round" id="back" aria-label="رجوع">${ICON.back}</button>`}<h1>${title}</h1>${opts.home?'<button class="chip" id="upd" style="font-size:18px">🔄 تحديث <b style="background:#2F7BE0;color:#fff;border-radius:99px;padding:0 10px;margin-inline-start:4px">رقم '+VERNUM+'</b> <b dir="ltr" style="background:#3DBB6C;color:#fff;border-radius:99px;padding:0 10px;font-family:B">Update '+window.APP_VERSION+'</b></button>':''}<div class="stars"><i>⭐</i><span id="starN">${stars}</span></div></div><div class="main" id="main">${body}</div>`;
  const b=$('#back');if(b)b.onclick=()=>{sfx.tap();(opts.up||home)();};
  return $('#main');
}
let backFn=null;
window.appBack=function(){if(view==='home'){try{Android.exit();}catch(e){}return;}const b=$('#back');if(b)b.click();};
/* ---- home ---- */
const TILES=[
 ['stories','القصص','linear-gradient(135deg,#FF7A59,#E8453C)',`<img src="${IMG('sasa_c')}">`],
 ['memory','لعبة الذاكرة','linear-gradient(135deg,#6aa8ff,#2F7BE0)',`<img src="${IMG('didi_b')}">`],
 ['count','نعدّ سوا','linear-gradient(135deg,#5ad68a,#28a55a)','🍎'],
 ['colors','الألوان','linear-gradient(135deg,#ffcf4d,#f5a300)','🎨'],
 ['harakat','مدرسة الحروف','linear-gradient(135deg,#ffd86b,#ff7a1a)','بَ بُ بِ'],
 ['english','مدرسة الإنجليزي','linear-gradient(135deg,#6aa8ff,#9B6BFF)','<span dir="ltr" style="font-family:B">ABC</span>'],
 ['letters','الحروف','linear-gradient(135deg,#c28bff,#8a52f0)','أ ب'],
 ['shapes','الأشكال','linear-gradient(135deg,#4dd6e0,#1aa3b8)','⭐'],
 ['pop','فرقع البلالين','linear-gradient(135deg,#ff8fc0,#ff5a9e)','🎈'],
 ['puzzle','البازل','linear-gradient(135deg,#ffa25a,#ff7a1a)','🧩'],
 ['paint','التلوين','linear-gradient(135deg,#7fd36b,#3fae3a)','🖍️'],
 ['pattern','كمّل الصف','linear-gradient(135deg,#ff9ec4,#9B6BFF)','🍎🍌'],
 ['shadow','مين ده؟','linear-gradient(135deg,#5b6b8a,#2f3a57)',`<img src="${IMG('sasa_b')}" style="filter:brightness(0) opacity(.75)">`],
 ['order','رتّب الأرقام','linear-gradient(135deg,#ffb14d,#E8453C)','١٢٣'],
 ['size','كبير وصغير','linear-gradient(135deg,#6be0c0,#1aa38a)','🐘🐭'],
 ['odd','مين المختلف؟','linear-gradient(135deg,#c79bff,#7a4bd6)','🍎🍌'],
 ['sounds','مين بيقول كده؟','linear-gradient(135deg,#ffd86b,#f0a020)','🐮🔊'],
 ['feelings','إزاي حاسس؟','linear-gradient(135deg,#ff9ec4,#ff5a9e)','😊😢'],
 ['pairs','حاجات مع بعض','linear-gradient(135deg,#7fd3ff,#2F7BE0)','👟🧦'],
 ['daynight','نهار ولا ليل؟','linear-gradient(135deg,#ffd86b,#3b3f8f)','☀️🌙'],
 ['more','أكتر ولا أقل؟','linear-gradient(135deg,#5ad68a,#1aa3b8)','🍎🍎🍎'],
 ['simon','قلّد الألوان','linear-gradient(135deg,#E8453C,#2F7BE0)','🔴🔵🟢'],
 ['home2','فين بيته؟','linear-gradient(135deg,#7fd3ff,#3DBB6C)','🐟🌊'],
 ['fruitveg','فاكهة ولا خضار؟','linear-gradient(135deg,#ff8fa3,#6fcf73)','🍎🥕'],
 ['hotcold','سخن ولا ساقع؟','linear-gradient(135deg,#ff6a3d,#7cc8ff)','🔥❄️'],
 ['jobs','مين بيشتغل كده؟','linear-gradient(135deg,#ffd27a,#2F7BE0)','👨‍🚒🩺'],
 ['wear','نلبس إيه؟','linear-gradient(135deg,#7cc8ff,#FFC928)','🧥☂️'],
 ['where','فوق ولا تحت؟','linear-gradient(135deg,#FFC928,#9B6BFF)','🐱📦'],
 ['first','إيه الأول؟','linear-gradient(135deg,#ffe7b0,#3DBB6C)','🥚🐥'],
 ['beats','اسمع وعِدّ','linear-gradient(135deg,#ffb84d,#E8453C)','🥁👂'],
 ['mama','مين ماما؟','linear-gradient(135deg,#ffc2d6,#FFC928)','🐥🐔'],
 ['numhear','اسمع الرقم','linear-gradient(135deg,#7cc8ff,#9B6BFF)','🔊٥'],
 ['missing','إيه اللي اختفى؟','linear-gradient(135deg,#ffd27a,#3DBB6C)','🙈❓'],
 ['addup','اجمع','linear-gradient(135deg,#FFC928,#2F7BE0)','🍎➕'],
 ['eats','بياكل إيه؟','linear-gradient(135deg,#b8ea8f,#FFC928)','🐰🥕'],
 ['mix','امزج الألوان','linear-gradient(135deg,#E8453C,#FFC928,#2F7BE0)','🎨🖌️'],
 ['legs','كام رجل؟','linear-gradient(135deg,#ffb84d,#3DBB6C)','🐔🐜'],
 ['heavy','تقيل ولا خفيف؟','linear-gradient(135deg,#ffcf9e,#d9f2ff)','🐘🪶'],
 ['give','ادّي ديدي','linear-gradient(135deg,#ffe2ef,#ff8fa3)','🍎👧'],
 ['rooms','مكانها فين؟','linear-gradient(135deg,#ffc46b,#b59cff,#7cc8ff)','🛏️🍳'],
 ['travel','بيمشي فين؟','linear-gradient(135deg,#d9b27a,#2F7BE0,#9fd3ff)','🚗⛵✈️'],
 ['sortcol','حطها في لونها','linear-gradient(135deg,#E8453C,#FFC928,#3DBB6C,#2F7BE0)','🧺🍎'],
 ['body','جسمي','linear-gradient(135deg,#ffe1c7,#ff8fa3)','👁️✋'],
 ['nextnum','الرقم اللي بعده','linear-gradient(135deg,#7cc8ff,#ffb84d)','١٢٣؟'],
 ['homes','بيت مين؟','linear-gradient(135deg,#7ee0a0,#7cc8ff)','🐦🪺'],
 ['tools','نستعمل إيه؟','linear-gradient(135deg,#ffd166,#ff8fb8)','✂️✏️'],
 ['dice','الزهر','linear-gradient(135deg,#ff8f7a,#ffd166)','🎲'],
 ['fast','سريع ولا بطيء','linear-gradient(135deg,#7cc8ff,#7ee0a0)','🐆🐢'],
 ['float','تطفو ولا تغطس؟','linear-gradient(135deg,#7cc8ff,#a99bff)','🦆⚓'],
 ['updown','فوق ولا تحت','linear-gradient(135deg,#ffd166,#7cc8ff)','⬆️⬇️'],
 ['healthy','صحي ولا لأ؟','linear-gradient(135deg,#7ee0a0,#ffc27a)','🥕🍭'],
 ['moves','بيطير ولا بيعوم؟','linear-gradient(135deg,#9fd8ff,#ffd08a)','🦋🐟'],
 ['shapeof','شكلها إيه؟','linear-gradient(135deg,#7cc8ff,#ff8fb8)','🍕🔺'],
 ['long','أطول ولا أقصر','linear-gradient(135deg,#ffd166,#9b6bff)','✏️📏'],
 ['alive','حي ولا مش حي؟','linear-gradient(135deg,#7ee0a0,#c3ccd8)','🌱🪨'],
 ['weather','الجو','linear-gradient(135deg,#9fd8ff,#ffd166)','☀️🌧️'],
 ['wheels','مين عنده عجل؟','linear-gradient(135deg,#ffd166,#ff8f7a)','🚲🛞'],
 ['starts','بيبدأ بالحرف','linear-gradient(135deg,#c28bff,#ffd166)','ب🦆'],
 ['ordinal','الأول والتاني','linear-gradient(135deg,#7cc8ff,#ffd166)','🥇🥈'],
 ['takeaway','فضل كام؟','linear-gradient(135deg,#ffc27a,#ff8fb8)','🍎➖'],
 ['sizeorder','من الصغير للكبير','linear-gradient(135deg,#7ee0a0,#ffd166)','🐥🐔'],
 ['openclose','مفتوح ولا مقفول؟','linear-gradient(135deg,#7ee0a0,#ff9e8f)','📖📕'],
 ['cups','الكورة فين؟','linear-gradient(135deg,#ff8f7a,#7cc8ff)','🥤⚽'],
 ['bignum','أنهي أكبر؟','linear-gradient(135deg,#ff8fb8,#ffd166)','٣>٢'],
 ['whatcolor','لونه إيه؟','linear-gradient(135deg,#ffd166,#7ee0a0)','🍌🎨'],
 ['groupnum','فين الرقم ده؟','linear-gradient(135deg,#7cc8ff,#c28bff)','٣🍎'],
 ['fullempty','مليانة ولا فاضية؟','linear-gradient(135deg,#7cc8ff,#dff7e4)','🥛'],
 ['twins','لاقي التوأم','linear-gradient(135deg,#ffd166,#ff8fb8)','🐶🐶'],
 ['safeornot','آمن ولا خطر؟','linear-gradient(135deg,#7ee0a0,#ff9e8f)','✅⛔'],
 ['light','مين بينوّر؟','linear-gradient(135deg,#3b4d9a,#ffd166)','💡🔦'],
 ['tap123','رتّب الأرقام','linear-gradient(135deg,#ff8f7a,#c28bff)','١٢٣'],
 ['taste','طعمه إيه؟','linear-gradient(135deg,#ff8fb8,#ffd166)','🍋🍰'],
 ['peek','مين بيستخبّى؟','linear-gradient(135deg,#ffd166,#7cc8ff)','🙈🐰'],
 ['piano','البيانو','linear-gradient(135deg,#c28bff,#ff8fb8)','🎹🎵'],
 ['catchfruit','لقّط الفاكهة','linear-gradient(135deg,#7ee0a0,#ffd166)','🧺🍎'],
 ['bunny','وصّل الأرنب','linear-gradient(135deg,#7ee0a0,#7cc8ff)','🐰🥕'],
 ['silly','إيه الغلط؟','linear-gradient(135deg,#7cc8ff,#ff8fb8)','🤪🐟'],
 ['wearwhere','بنلبسها فين؟','linear-gradient(135deg,#ffd166,#c28bff)','🧢🧦'],
 ['starspot','فين كانت النجمة؟','linear-gradient(135deg,#ffd166,#7cc8ff)','⭐❓'],
 ['opposite','العكس','linear-gradient(135deg,#ff9e8f,#7cc8ff)','🐘🐭'],
 ['vehjob','العربية بتعمل إيه؟','linear-gradient(135deg,#ff8f7a,#ffd166)','🚒🔥'],
 ['recycle','فرز الزبالة','linear-gradient(135deg,#7ee0a0,#7cc8ff)','♻️🗑️']
];
function home(){
  view='home';
  const m=shell('عالم صاصا',`<div class="hero"><img class="bob" src="${IMG('sasa_c')}" alt=""><div class="bub">أهلاً يا صاصا! تحب نلعب إيه النهارده؟</div><img src="${IMG('didi_b')}" alt="" style="height:min(22vh,140px)"></div>
  <div class="grid">${TILES.map(([id,t,bg,ic])=>`<button class="tile" data-id="${id}" style="background:${bg}"><span class="ic">${ic}</span>${t}</button>`).join('')}</div>`,{home:1});
  const u=$('#upd');if(u)u.onclick=()=>{sfx.tap();checkUpdate(true);};
  m.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{sfx.tap();const id=b.dataset.id;say(b.textContent.trim());if(id==='stories')storyList();else window.GAMES[id]();});
}
/* ---- self update ---- */
const ONLINE=location.protocol==='https:';
const SITE='https://ayaalaaelkrdawy22-max.github.io/sasa-world/';
async function goOnline(manual){
  /* opened from the copy inside the app (no internet at start): jump to the online version when it is reachable */
  try{const r=await fetch(SITE+'version.json?t='+Date.now(),{cache:'no-store'});if(r.ok){toast('فيه نت! بنفتح أحدث نسخة...');setTimeout(()=>location.href=SITE+'?t='+Date.now(),700);return;}}catch(e){}
  if(manual){say('وصّل النت ودوس تحديث تاني');toast('وصّل النت ودوس تحديث تاني');}
}
async function checkUpdate(manual){
  if(!ONLINE)return goOnline(manual);
  try{
    const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});const j=await r.json();
    if(j.v>window.APP_VERSION){
      const tried=+(sessionStorage.getItem('updTry')||0);
      if(tried>=j.v&&!manual)return;
      sessionStorage.setItem('updTry',j.v);
      toast('فيه حاجات جديدة! بنحدّث...');
      try{const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)));}catch(e){}
      try{const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(x=>x.update().catch(()=>{})));}catch(e){}
      try{await Promise.all(['app.js','games.js','stories.js','scenes.js','harakat.js','english.js','index.html'].map(f=>fetch(f,{cache:'reload'}).catch(()=>{})));}catch(e){}
      setTimeout(()=>location.replace(SITE+'?v='+j.v),600);
    }
    else if(manual){toast('عندك أحدث نسخة! رقم '+VERNUM);say('عندك أحدث نسخة');}
  }catch(e){if(manual)toast('مفيش نت دلوقتي');}
}
let lastCheck=0;
window.appResume=()=>{if(Date.now()-lastCheck<60000)return;lastCheck=Date.now();checkUpdate(false);};
function toast(t){const d=document.createElement('div');d.className='cheer';d.innerHTML=`<div class="c"><div class="t" style="margin:0">${t}</div></div>`;document.body.appendChild(d);setTimeout(()=>d.remove(),1800);}
/* ---- scenes ---- */
function scene(spec,{cover}={}){
  const bg=SC.BG[spec.bg[0]](spec.bg[1]||{});
  const props=spec.props?spec.props():'';
  const ch=(spec.chars||[]).map(c=>{
    const st=`left:${c.x}%;bottom:${c.b}%;height:${c.h}%`;
    let s=`<img class="ch${c.flip?' flip':''}${c.bob?' bob':''}" src="${IMG(c.k)}" style="${st}" alt="">`;
    if(c.emo)s+=`<div class="emo" style="left:${c.x}%;bottom:${c.b+c.h-2}%">${c.emo}</div>`;
    return s;
  }).join('');
  return `<div class="scene">${spec.img?`<img class="bgimg" src="img/${spec.img}" alt="">`:bg}${spec.img?'':ch}<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">${props}</svg>${cover?`<div style="position:absolute;inset:auto 0 0 0;padding:14px;background:linear-gradient(transparent,rgba(0,0,0,.5));color:#fff;font:400 clamp(24px,3.2vw,40px)/1.1 L;text-align:center">${cover}</div>`:''}</div>`;
}
/* ---- stories ---- */
function storyList(){
  view='list';
  const m=shell('القصص',`<div class="shelf">${STORIES.map((s,i)=>`<button class="book" data-i="${i}"><div class="cv">${scene(s.cover)}</div><b>${s.title}${store.get('done.'+s.id,0)?' ✅':''}</b></button>`).join('')}</div>`);
  m.querySelectorAll('.book').forEach(b=>b.onclick=()=>{sfx.tap();reader(STORIES[+b.dataset.i],-1);});
}
function reader(S,p){
  view='story';
  const total=S.pages.length;
  const main=shell(S.title,'',{up:storyList});
  const draw=()=>{
    hush();
    if(p<0){
      main.innerHTML=`<div class="reader"><div>${scene(S.cover,{cover:S.title})}</div><div class="side"><div class="txt">قصة جديدة لصاصا وديدي! الدرس: ${S.lesson}.<br>دوس على السهم ويلا نبدأ.</div><div class="pager"><span></span><button class="big" id="nx">${ICON.next}</button></div></div></div>`;
      $('#nx').onclick=()=>{sfx.flip();p=0;draw();};
      say(S.title);return;
    }
    const P=S.pages[p];
    main.innerHTML=`<div class="reader"><div>${scene(P)}</div><div class="side"><div class="txt"><button class="round" id="spk" style="float:left;width:50px;height:50px;margin:0 10px 4px 0">${ICON.spk}</button>${P.text}</div><div class="qbox"><h3 id="qt"></h3><div class="opts" id="opts"></div><div class="fb" id="fb"></div></div><div class="pager"><button class="big" id="pv">${ICON.prev}</button><div class="dots">${S.pages.map((_,i)=>`<i class="${i===p?'on':''}"></i>`).join('')}</div><button class="big" id="nx">${ICON.next}</button></div></div></div>`;
    $('#pv').onclick=()=>{sfx.flip();p--;draw();};
    const nx=$('#nx');
    if(p===total-1){nx.innerHTML='🏠';nx.onclick=()=>{store.set('done.'+S.id,1);storyList();};}
    else nx.onclick=()=>{sfx.flip();p++;draw();};
    $('#spk').onclick=()=>say(P.text+' ... '+($('#qt').textContent||''));
    question(P.q,main);
    say(P.text);
  };
  draw();
}
function question(q,root){
  const qt=$('#qt'),opts=$('#opts'),fb=$('#fb');
  const good=m=>{fb.textContent=m;cheer(m,q.party);};
  const bad=m=>{fb.textContent=m;fb.style.color='#c0632b';sfx.no();say(m);setTimeout(()=>fb.style.color='',800);};
  qt.textContent=q.t||'';
  if(q.type==='choice'||q.type==='open'){
    let got=0;const need=q.multi?q.o.filter(o=>o[1]).length:1;
    opts.innerHTML=q.o.map((o,i)=>`<button class="opt" data-i="${i}">${o[0]}</button>`).join('');
    opts.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
      const o=q.o[+b.dataset.i];
      if(b.classList.contains('ok'))return;
      if(q.type==='open'||o[1]){b.classList.add('ok');got++;if(q.type==='open'||got>=need)good(q.ok);else{sfx.ok();say(o[0]+'، صح! وكمان إيه؟');}}
      else{b.classList.remove('no');void b.offsetWidth;b.classList.add('no');bad(q.no);}
    });
  }
  const taps=[...root.querySelectorAll('.scene .tap')];
  if(q.type==='count'){
    let n=0;const W=['واحد','اتنين','تلاتة','أربعة','خمسة','ستة','سبعة'];
    taps.forEach(g=>g.addEventListener('click',()=>{
      if(g.dataset.done)return;g.dataset.done=1;n++;
      const bb=g.getBBox();const cx=bb.x+bb.width/2,cy=bb.y+bb.height/2;
      g.insertAdjacentHTML('beforeend',`<circle cx="${cx}" cy="${cy}" r="${Math.max(bb.width,bb.height)/2+8}" fill="none" stroke="#fff" stroke-width="8"/><circle cx="${cx+30}" cy="${cy-30}" r="30" fill="#E8453C"/><text x="${cx+30}" y="${cy-16}" text-anchor="middle" font-family="L" font-size="42" fill="#fff">${n}</text>`);
      if(n<q.n){sfx.tap();fb.textContent=W[n-1]+'...';say(W[n-1]);}else{good(q.ok);}
    }));
  }
  if(q.type==='find'){
    let k=0;const names={yellow:'دي الصفرا',green:'دي الخضرا',blue:'دي الزرقا',purple:'دي البنفسجي',red:'دي الحمرا'};const item=q.item||'البالونة';
    qt.textContent=`دوس على ${item} ${q.seq[0][1]}!`;
    taps.forEach(g=>g.addEventListener('click',()=>{
      if(k>=q.seq.length)return;
      if(g.dataset.c===q.seq[k][0]){k++;g.style.opacity='.35';
        if(k<q.seq.length){sfx.ok();qt.textContent=`صح! دلوقتي دوس على ${item} ${q.seq[k][1]}!`;say(qt.textContent);}
        else{qt.textContent='خلّصتهم كلهم!';good(q.ok);}
      }else bad(names[g.dataset.c]+'... دوّر على '+q.seq[k][1]);
    }));
  }
}
/* ---- exports ---- */
window.CORE={reader,$,IMG,ICON,store,sfx,snd,tone,say,hush,cheer,confetti,addStar,shell,home,setView:v=>view=v,setLeave:f=>onLeave=f};
window.boot=function(){
  document.addEventListener('contextmenu',e=>e.preventDefault());
  try{speechSynthesis.getVoices();}catch(e){}
  if(ONLINE&&'serviceWorker' in navigator){try{navigator.serviceWorker.register('sw.js');}catch(e){}}
  home();
  setTimeout(()=>checkUpdate(false),2500);
  try{const h=location.hash.slice(1);let m;
    if((m=h.match(/^s(\d+)p(-?\d+)$/)))CORE.reader(STORIES[+m[1]],+m[2]);
    else if((m=h.match(/^g-(\w+)$/)))window.GAMES[m[1]]();
    else if(h==='stories')storyList();}catch(e){}
};
})();
