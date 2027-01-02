/* Games */
(function(){
const {$,IMG,store,sfx,say,cheer,shell,setView,setLeave}=CORE;
const R=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const AR=['٠','١','٢','٣','٤','٥','٦','٧','٨','٩','١٠'];
const NUMW=['صفر','واحد','اتنين','تلاتة','أربعة','خمسة','ستة','سبعة','تمانية','تسعة','عشرة'];
const chips=(list,cur,id)=>`<div class="chips" id="${id}">${list.map(([v,t])=>`<button class="chip${v===cur?' on':''}" data-v="${v}">${t}</button>`).join('')}</div>`;
const wireChips=(id,fn)=>document.querySelectorAll(`#${id} .chip`).forEach(b=>b.onclick=()=>{sfx.tap();fn(b.dataset.v);});
const G={};

/* ---------- memory ---------- */
G.memory=function(level){
  setView('game');level=+(level||store.get('mem',3));store.set('mem',level);
  const faces=shuffle([`<img src="${IMG('sasa_a')}">`,`<img src="${IMG('sasa_b')}">`,`<img src="${IMG('sasa_c')}">`,`<img src="${IMG('didi_a')}">`,`<img src="${IMG('didi_b')}">`,`<img src="${IMG('didi_c')}">`,'🎈','🍎','⭐','🌻','🐟','🚀']).slice(0,level);
  const deck=shuffle([...faces,...faces].map((f,i)=>({f,id:faces.indexOf(f)})));
  const cols=level<=3?3:level<=6?4:4;
  const m=shell('لعبة الذاكرة',`<div class="panel">${chips([['3','سهلة'],['6','متوسطة'],['8','صعبة']],String(level),'lv')}<div class="prompt">اقلب كارتين... ودوّر على الصور اللي شبه بعض!</div><div class="mem" id="mem" style="grid-template-columns:repeat(${level===3?6:level===6?6:8},minmax(0,1fr));max-width:${level===3?'900px':'1200px'}">${deck.map((c,i)=>`<div class="card" data-i="${i}"><div class="bk">؟</div><div class="fr">${c.f}</div></div>`).join('')}</div></div>`);
  wireChips('lv',v=>G.memory(v));
  say('لعبة الذاكرة! اقلب كارتين ودوّر على الصور اللي شبه بعض');
  let open=[],lock=false,pairs=0;
  m.querySelectorAll('.card').forEach(el=>el.onclick=()=>{
    if(lock||el.classList.contains('open')||el.classList.contains('done'))return;
    sfx.flip();el.classList.add('open');open.push(el);
    if(open.length===2){lock=true;const[a,b]=open;
      if(deck[a.dataset.i].id===deck[b.dataset.i].id){setTimeout(()=>{a.classList.add('done');b.classList.add('done');sfx.ok();open=[];lock=false;pairs++;if(pairs===level)setTimeout(()=>{cheer('كسبت! ذاكرتك حديد!',1);NEXT(()=>G.memory(level),2800);},400);},350);}
      else setTimeout(()=>{a.classList.remove('open');b.classList.remove('open');open=[];lock=false;},900);
    }
  });
};

/* ---------- counting ---------- */
G.count=function(max){
  setView('game');max=+(max||store.get('cnt',5));store.set('cnt',max);
  const items=['🍎','🎈','⭐','🐟','🌸','🚗','🍌','🐥'];
  const it=PICK('g1',items),n=1+R(max);
  const m=shell('نعدّ سوا',`<div class="panel">${chips([['5','لحد ٥'],['10','لحد ١٠']],String(max),'lv')}<div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span id="pr">دوس على كل واحدة وعدّ معايا!</span></div><div class="play" id="play"></div><div class="nums" id="nums"></div></div>`);
  wireChips('lv',v=>G.count(v));
  const play=$('#play');const pos=[];
  for(let i=0;i<n;i++){let x,y,t=0;do{x=10+R(80);y=15+R(70);t++;}while(t<60&&pos.some(p=>Math.abs(p[0]-x)<13&&Math.abs(p[1]-y)<20));pos.push([x,y]);}
  play.innerHTML=pos.map(([x,y],i)=>`<div class="item" style="left:${x}%;top:${y}%">${it}</div>`).join('');
  let c=0;
  play.querySelectorAll('.item').forEach(el=>el.onclick=()=>{if(el.classList.contains('done'))return;el.classList.add('done');c++;el.insertAdjacentHTML('beforeend',`<span class="n">${AR[c]}</span>`);sfx.tap();say(NUMW[c]);if(c===n)ask();});
  say('دوس على كل واحدة وعدّ معايا');
  function ask(){
    const opts=shuffle([n,...shuffle([...Array(max+1).keys()].slice(1).filter(v=>v!==n)).slice(0,2)]);
    $('#pr').textContent='كام واحدة؟';setTimeout(()=>say('كام واحدة؟'),700);
    $('#nums').innerHTML=opts.map(v=>`<button data-v="${v}">${AR[v]}</button>`).join('');
    $('#nums').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(+b.dataset.v===n){cheer(NUMW[n]+'! برافو!');NEXT(()=>G.count(max),1900);}else{sfx.no();say('لأ، عدّ تاني');b.style.opacity='.3';}});
  }
};

/* ---------- colours ---------- */
const COLS=[['#E8453C','الأحمر'],['#2F7BE0','الأزرق'],['#3DBB6C','الأخضر'],['#FFC928','الأصفر'],['#FF6FA8','البمبي'],['#FF8A1F','البرتقاني'],['#9B6BFF','البنفسجي'],['#8a5a3c','البني']];
const balloonSVG=(c,w=110)=>`<svg viewBox="0 0 120 220" width="${w}"><path d="M60 140 q-10 30 6 50 q10 20 -4 30" stroke="#555" stroke-width="3" fill="none"/><ellipse cx="60" cy="70" rx="52" ry="62" fill="${c}"/><ellipse cx="40" cy="45" rx="12" ry="20" fill="#fff" opacity=".45" transform="rotate(-25 40 45)"/><path d="M52 131 h16 l-8 -10Z" fill="${c}"/></svg>`;
G.colors=function(){
  setView('game');
  const pick=shuffle(COLS).slice(0,4),t=pick[R(4)];
  const m=shell('الألوان',`<div class="panel"><div class="prompt"><img src="${IMG('didi_b')}" alt=""><span>دوس على اللون <b style="color:${t[0]}">${t[1]}</b></span></div><div class="play" style="display:flex;align-items:center;justify-content:space-around;flex-wrap:wrap">${pick.map((c,i)=>`<button class="bob" data-i="${i}" style="background:none;animation-delay:${i*.3}s">${balloonSVG(c[0],Math.min(150,window.innerWidth/6))}</button>`).join('')}</div></div>`);
  say('دوس على اللون '+t[1]);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const c=pick[+b.dataset.i];if(c===t){sfx.pop();b.style.visibility='hidden';cheer('ده '+t[1]+'! برافو!');NEXT(G.colors,1800);}else{sfx.no();say('ده '+c[1]+'، دوّر على '+t[1]);}});
};

/* ---------- letters ---------- */
const LET=[['أ','أرنب','🐰'],['ب','بطة','🦆'],['ت','تفاحة','🍎'],['ث','ثعلب','🦊'],['ج','جمل','🐫'],['ح','حصان','🐴'],['خ','خروف','🐑'],['د','دب','🐻'],['ذ','ذرة','🌽'],['ر','رز','🍚'],['ز','زرافة','🦒'],['س','سمكة','🐟'],['ش','شمس','☀️'],['ص','صاروخ','🚀'],['ض','ضفدع','🐸'],['ط','طيارة','✈️'],['ظ','ظرف','✉️'],['ع','عصفور','🐦'],['غ','غيمة','☁️'],['ف','فيل','🐘'],['ق','قطة','🐱'],['ك','كلب','🐶'],['ل','ليمون','🍋'],['م','موز','🍌'],['ن','نحلة','🐝'],['ه','هدية','🎁'],['و','وردة','🌹'],['ي','يد','✋']];
const LNAME={'أ':'ألف','ب':'باء','ت':'تاء','ث':'ثاء','ج':'جيم','ح':'حاء','خ':'خاء','د':'دال','ذ':'ذال','ر':'راء','ز':'زاي','س':'سين','ش':'شين','ص':'صاد','ض':'ضاد','ط':'طاء','ظ':'ظاء','ع':'عين','غ':'غين','ف':'فاء','ق':'قاف','ك':'كاف','ل':'لام','م':'ميم','ن':'نون','ه':'هاء','و':'واو','ي':'ياء'};
const LC=['#E8453C','#2F7BE0','#3DBB6C','#FF8A1F','#9B6BFF','#FF6FA8','#1aa3b8'];
G.letters=function(mode){
  setView('game');mode=mode||'learn';
  const m=shell('الحروف',`<div class="panel">${chips([['learn','نتعلّم'],['quiz','نلعب']],mode,'md')}<div id="lz"></div></div>`);
  wireChips('md',v=>G.letters(v));
  const box=$('#lz');
  if(mode==='learn'){
    box.innerHTML=`<div class="letters">${LET.map((l,i)=>`<button data-i="${i}" style="background:${LC[i%LC.length]}">${l[0]}</button>`).join('')}</div>`;
    box.querySelectorAll('button').forEach(b=>b.onclick=()=>{const l=LET[+b.dataset.i];sfx.tap();
      const d=document.createElement('div');d.className='modal';d.innerHTML=`<div class="box"><div class="L">${l[0]}</div><div class="E">${l[2]}</div><div class="W">${l[0]} ... ${l[1]}</div></div>`;document.body.appendChild(d);d.onclick=()=>d.remove();
      say(LNAME[l[0]]+'... '+l[1]);CORE.addStar(0);});
    say('دوس على أي حرف واسمعه');
  }else{
    const pick=shuffle(LET).slice(0,4),t=pick[R(4)];
    box.innerHTML=`<div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>فين حرف <b>${LNAME[t[0]]}</b>؟ زي ${t[1]} ${t[2]}</span></div><div class="letters" style="grid-template-columns:repeat(4,minmax(0,1fr));max-width:700px;margin:auto">${pick.map((l,i)=>`<button data-i="${i}" style="background:${LC[i]};font-size:72px">${l[0]}</button>`).join('')}</div>`;
    say('فين حرف '+LNAME[t[0]]+'؟ زي '+t[1]);
    box.querySelectorAll('button').forEach(b=>b.onclick=()=>{const l=pick[+b.dataset.i];if(l===t){cheer('صح! ده حرف '+LNAME[t[0]]);NEXT(()=>G.letters('quiz'),1900);}else{sfx.no();say('ده حرف '+LNAME[l[0]]);b.style.opacity='.35';}});
  }
};

/* ---------- shapes ---------- */
const SH=[['circle','الدايرة','<circle cx="50" cy="50" r="42"/>'],['square','المربع','<rect x="10" y="10" width="80" height="80" rx="6"/>'],['tri','المثلث','<path d="M50 8 L94 90 H6Z"/>'],['star','النجمة','<path d="M50 6 l12 28 30 3 -23 20 7 30 -26 -16 -26 16 7 -30 -23 -20 30 -3Z"/>'],['heart','القلب','<path d="M50 88 C10 60 4 34 22 20 C36 10 48 18 50 30 C52 18 64 10 78 20 C96 34 90 60 50 88Z"/>'],['rect','المستطيل','<rect x="4" y="26" width="92" height="48" rx="6"/>']];
G.shapes=function(){
  setView('game');
  const pick=shuffle(SH).slice(0,4),t=pick[R(4)];
  const cs=shuffle(COLS).slice(0,4);
  const m=shell('الأشكال',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>دوس على <b>${t[1]}</b></span></div><div class="play" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:center;justify-items:center;padding:20px">${pick.map((s,i)=>`<button data-i="${i}" class="bob" style="background:none;width:85%;animation-delay:${i*.25}s"><svg viewBox="0 0 100 100" fill="${cs[i][0]}" style="width:100%;filter:drop-shadow(0 6px 0 rgba(0,0,0,.15))">${s[2]}</svg></button>`).join('')}</div></div>`);
  say('دوس على '+t[1]);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const s=pick[+b.dataset.i];if(s===t){cheer('ده '+t[1]+'! شاطر!');NEXT(G.shapes,1900);}else{sfx.no();say('ده '+s[1]+'، دوّر على '+t[1]);}});
};

/* ---------- balloon pop ---------- */
G.pop=function(){
  setView('game');
  const m=shell('فرقع البلالين',`<div class="panel"><div class="prompt"><img src="${IMG('didi_c')}" alt=""><span>فرقعت: <b id="sc">٠</b> بالونة</span></div><div class="play" id="sky" style="height:min(66vh,600px)"></div></div>`);
  say('يلا نفرقع البلالين!');
  const sky=$('#sky');let score=0,alive=true,last=0,bs=[];
  function add(){const c=COLS[R(COLS.length)];const el=document.createElement('div');el.className='balloon';const w=Math.max(70,Math.min(120,sky.clientWidth/8));el.innerHTML=balloonSVG(c[0],w);const b={el,x:5+R(85),y:sky.clientHeight+20,v:.6+Math.random()*.9,dx:Math.random()*2*Math.PI};el.style.left=b.x+'%';sky.appendChild(el);bs.push(b);
    el.addEventListener('pointerdown',()=>{if(b.dead)return;b.dead=1;sfx.pop();el.style.transition='transform .15s,opacity .15s';el.style.transform+=' scale(1.4)';el.style.opacity='0';setTimeout(()=>el.remove(),160);score++;$('#sc').textContent=String(score).replace(/\d/g,d=>AR[d]);if(score%10===0)cheer(score+' بالونة! جامد!');});}
  function loop(t){if(!alive)return;if(t-last>900){add();last=t;}bs.forEach(b=>{if(b.dead)return;b.y-=b.v*2.2;b.dx+=.03;b.el.style.transform=`translate(${Math.sin(b.dx)*12}px,${b.y}px)`;if(b.y<-260){b.dead=1;b.el.remove();}});bs=bs.filter(b=>!b.dead);requestAnimationFrame(loop);}
  requestAnimationFrame(loop);
  setLeave(()=>{alive=false;});
};

/* ---------- puzzle ---------- */
G.puzzle=function(size,pic){
  setView('game');size=+(size||store.get('pz',2));store.set('pz',size);pic=pic||store.get('pzp','sasa_sheet');store.set('pzp',pic);
  const N=size*size;let order;do{order=shuffle([...Array(N).keys()]);}while(order.every((v,i)=>v===i));
  const m=shell('البازل',`<div class="panel">${chips([['2','٤ قطع'],['3','٩ قطع'],['4','١٦ قطعة']],String(size),'lv')}${chips([['sasa_sheet','صاصا'],['didi_sheet','ديدي']],pic,'pc')}<div class="prompt">دوس على قطعتين عشان تبدّلهم، ورجّع الصورة زي ما كانت!</div><div class="puz" id="pz" style="grid-template-columns:repeat(${size},minmax(0,1fr))"></div></div>`);
  wireChips('lv',v=>G.puzzle(v,pic));wireChips('pc',v=>G.puzzle(size,v));
  say('رجّع الصورة زي ما كانت');
  const pz=$('#pz');let sel=null;
  const draw=()=>{pz.innerHTML=order.map((v,i)=>{const x=v%size,y=Math.floor(v/size);return `<div data-i="${i}" style="background-image:url(img/${pic}.jpg);background-size:${size*100}% ${size*100}%;background-position:${size>1?x*100/(size-1):0}% ${size>1?y*100/(size-1):0}%"></div>`;}).join('');
    pz.querySelectorAll('div').forEach(d=>d.onclick=()=>{const i=+d.dataset.i;if(sel===null){sel=i;d.classList.add('sel');sfx.tap();}else{[order[sel],order[i]]=[order[i],order[sel]];sel=null;sfx.flip();draw();if(order.every((v,k)=>v===k)){cheer('رجّعت الصورة! برافو!',1);NEXT(()=>G.puzzle(size,pic),2800);}}});};
  draw();
};

/* ---------- colouring ---------- */
const PICS=[
 ['البيت','<rect class="r" x="200" y="300" width="400" height="300" fill="#fff"/><path class="r" d="M160 310 L400 120 L640 310Z" fill="#fff"/><rect class="r" x="350" y="440" width="100" height="160" rx="10" fill="#fff"/><rect class="r" x="240" y="360" width="80" height="80" fill="#fff"/><rect class="r" x="480" y="360" width="80" height="80" fill="#fff"/><circle class="r" cx="680" cy="110" r="60" fill="#fff"/><rect class="r" x="0" y="600" width="800" height="100" fill="#fff"/>'],
 ['الوردة','<path class="r" d="M395 380 h10 v300 h-10Z" fill="#fff"/><path class="r" d="M400 560 Q300 480 260 540 Q320 600 400 560Z" fill="#fff"/><path class="r" d="M400 500 Q500 420 540 480 Q480 540 400 500Z" fill="#fff"/>'+[0,60,120,180,240,300].map(a=>`<ellipse class="r" cx="400" cy="180" rx="60" ry="100" fill="#fff" transform="rotate(${a} 400 280)"/>`).join('')+'<circle class="r" cx="400" cy="280" r="70" fill="#fff"/>'],
 ['السمكة','<rect class="r" x="0" y="0" width="800" height="700" fill="#fff"/><path class="r" d="M150 350 Q350 130 560 350 Q350 570 150 350Z" fill="#fff"/><path class="r" d="M550 350 L700 230 L680 350 L700 470Z" fill="#fff"/><path class="r" d="M300 220 Q360 150 420 230Z" fill="#fff"/><circle cx="240" cy="330" r="22" fill="#2a1e14"/><path class="r" d="M330 300 q30 50 0 100 q60 -50 0 -100Z" fill="#fff"/><circle class="r" cx="120" cy="200" r="24" fill="#fff"/><circle class="r" cx="90" cy="130" r="16" fill="#fff"/>'],
 ['البلالين','<rect class="r" x="0" y="0" width="800" height="700" fill="#fff"/>'+[[220,250],[400,190],[580,260]].map(([x,y])=>`<path d="M${x} ${y+110} q-14 90 10 200" stroke="#2a1e14" stroke-width="4" fill="none"/><ellipse class="r" cx="${x}" cy="${y}" rx="90" ry="110" fill="#fff"/>`).join('')+'<path class="r" d="M0 620 Q400 560 800 620 V700 H0Z" fill="#fff"/>']
];
const PAL=['#E8453C','#FF8A1F','#FFC928','#3DBB6C','#5FD3F0','#2F7BE0','#9B6BFF','#FF6FA8','#8a5a3c','#2a1e14','#ffffff','#bfe9ff'];
G.paint=function(i){
  setView('game');i=+(i||0);let col=PAL[0];
  const m=shell('التلوين',`<div class="panel">${chips(PICS.map((p,k)=>[String(k),p[0]]),String(i),'pk')}<div class="colorwrap"><svg viewBox="0 0 800 700" id="cv" stroke="#2a1e14" stroke-width="6" stroke-linejoin="round">${PICS[i][1]}</svg><div><div class="pal">${PAL.map((c,k)=>`<button data-c="${c}" class="${k?'':'on'}" style="background:${c}"></button>`).join('')}</div><button class="chip" id="done" style="margin-top:12px;width:100%">خلّصت! ⭐</button></div></div></div>`);
  wireChips('pk',v=>G.paint(v));
  say('اختار لون ودوس على الرسمة');
  m.querySelectorAll('.pal button').forEach(b=>b.onclick=()=>{col=b.dataset.c;m.querySelectorAll('.pal button').forEach(x=>x.classList.remove('on'));b.classList.add('on');sfx.tap();});
  m.querySelectorAll('#cv .r').forEach(r=>r.addEventListener('click',()=>{r.setAttribute('fill',col);sfx.pop();}));
  $('#done').onclick=()=>cheer('رسمة تحفة يا فنان!',1);
};
/* ---------- pattern ---------- */
G.pattern=function(){
  setView('game');
  const SETS=[['🍎','🍌','🍇'],['🔴','🔵','🟡'],['⭐','🌙','☀️'],['🐶','🐱','🐰'],['🚗','✈️','🚀'],['🌸','🍀','🌻']];
  const T=[[0,1],[0,0,1],[0,1,2],[0,1,1]];
  const set=PICK('g2',SETS),tp=PICK('g3',T);
  const len=tp.length*2+ (tp.length<3?2:1);
  const seq=Array.from({length:len},(_,i)=>set[tp[i%tp.length]]);
  const ans=seq[len-1];
  const opts=shuffle([...new Set([ans,...set])]).slice(0,3);if(!opts.includes(ans))opts[0]=ans;
  const m=shell('كمّل الصف',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_a')}" alt=""><span>بص على الصف... إيه اللي ييجي بعد كده؟</span></div><div class="play" style="height:auto;padding:24px 12px;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center">${seq.map((e,i)=>i===len-1?`<div id="slot" style="width:clamp(64px,9vw,100px);height:clamp(64px,9vw,100px);border-radius:20px;border:5px dashed #9B6BFF;display:grid;place-items:center;font:400 54px L;color:#9B6BFF;background:#fff">؟</div>`:`<div style="font-size:clamp(46px,7vw,80px);line-height:1">${e}</div>`).join('')}</div><div class="nums" id="po">${opts.map((o,i)=>`<button data-i="${i}" style="font-size:52px;width:110px;height:110px">${o}</button>`).join('')}</div></div>`);
  say('بص على الصف، إيه اللي ييجي بعد كده؟');
  m.querySelectorAll('#po button').forEach(b=>b.onclick=()=>{const o=opts[+b.dataset.i];
    if(o===ans){const s=$('#slot');s.textContent=ans;s.style.fontSize='54px';s.style.borderStyle='solid';s.style.borderColor='#3DBB6C';cheer('صح! كمّلت الصف!');NEXT(G.pattern,2000);}
    else{sfx.no();say('لأ، بص على الصف تاني');b.style.opacity='.35';}});
};
/* ---------- shadows ---------- */
G.shadow=function(){
  setView('game');
  const ALL=[['img','sasa_a','صاصا'],['img','sasa_b','صاصا البطل'],['img','didi_a','ديدي'],['img','didi_c','ديدي والبالونة'],['e','🐘','الفيل'],['e','🦒','الزرافة'],['e','🐰','الأرنب'],['e','🚗','العربية'],['e','✈️','الطيارة'],['e','🍌','الموزة'],['e','⭐','النجمة'],['e','🐟','السمكة']];
  const pick=shuffle(ALL).slice(0,3),t=pick[R(3)];
  const pic=(x,sh)=>x[0]==='img'?`<img src="${IMG(x[1])}" style="height:${sh?'min(36vh,260px)':'120px'};${sh?'filter:brightness(0) opacity(.8)':''}">`:`<span style="font-size:${sh?'min(26vh,190px)':'90px'};line-height:1;${sh?'filter:brightness(0) opacity(.8)':''}">${x[1]}</span>`;
  const m=shell('مين ده؟',`<div class="panel"><div class="prompt"><img src="${IMG('didi_a')}" alt=""><span>ده ضل مين؟ دوّر على صاحبه!</span></div><div class="play" style="height:auto;min-height:280px;display:grid;place-items:center;padding:16px">${pic(t,1)}</div><div class="nums" id="so">${pick.map((x,i)=>`<button data-i="${i}" style="width:150px;height:150px;display:grid;place-items:center;overflow:hidden">${pic(x,0)}</button>`).join('')}</div></div>`);
  say('ده ضل مين؟ دوّر على صاحبه');
  m.querySelectorAll('#so button').forEach(b=>b.onclick=()=>{const x=pick[+b.dataset.i];
    if(x===t){const sh=m.querySelector('.play').firstElementChild;sh.style.filter='none';sh.style.transition='filter .5s';cheer('صح! ده '+t[2]+'!');NEXT(G.shadow,2100);}
    else{sfx.no();say('لأ، ده '+x[2]+'. بص على الضل تاني');b.style.opacity='.35';}});
};
/* ---------- number order ---------- */
G.order=function(max){
  setView('game');max=+(max||store.get('ord',5));store.set('ord',max);
  const m=shell('رتّب الأرقام',`<div class="panel">${chips([['5','لحد ٥'],['10','لحد ١٠']],String(max),'lv')}<div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span id="pr">دوس على الأرقام بالترتيب: ١، ٢، ٣...</span></div><div class="play" id="play"></div></div>`);
  wireChips('lv',v=>G.order(v));
  const play=$('#play');const pos=[];
  for(let i=1;i<=max;i++){let x,y,t=0;do{x=10+R(80);y=14+R(72);t++;}while(t<80&&pos.some(p=>Math.abs(p[0]-x)<14&&Math.abs(p[1]-y)<22));pos.push([x,y]);}
  const C=['#E8453C','#2F7BE0','#3DBB6C','#FF8A1F','#9B6BFF','#FF6FA8','#1aa3b8','#FFC928','#8a5a3c','#E8453C'];
  play.innerHTML=pos.map(([x,y],i)=>`<button class="item" data-n="${i+1}" style="left:${x}%;top:${y}%;width:clamp(70px,10vw,100px);height:clamp(70px,10vw,100px);border-radius:50%;background:${C[i]};color:#fff;font:400 clamp(40px,6vw,58px)/1 L;box-shadow:0 6px 0 rgba(0,0,0,.18)">${AR[i+1]}</button>`).join('');
  let next=1;say('دوس على الأرقام بالترتيب. ابدأ بواحد');
  play.querySelectorAll('.item').forEach(b=>b.onclick=()=>{const n=+b.dataset.n;
    if(n===next){b.classList.add('done');b.style.opacity='.4';sfx.tap();say(NUMW[n]);next++;if(next>max){cheer('رتّبتهم كلهم! برافو!');NEXT(()=>G.order(max),2000);}else $('#pr').textContent='اللي بعده: '+AR[next];}
    else{sfx.no();say('لأ، دوّر على '+NUMW[next]);}});
};
/* ---------- big / small ---------- */
G.size=function(){
  setView('game');
  const ITEMS=['🐘','🍎','⭐','🚗','🐟','🎈','🐻','🌻','🏠','🐥'];
  const it=PICK('g4',ITEMS);const big=Math.random()<.5;
  const n=3;const sizes=shuffle([60,110,170]).slice(0,n);
  const target=big?Math.max(...sizes):Math.min(...sizes);
  const word=big?'الأكبر':'الأصغر';
  const m=shell('كبير وصغير',`<div class="panel"><div class="prompt"><img src="${IMG(big?'sasa_b':'didi_a')}" alt=""><span>دوس على <b>${word}</b>!</span></div><div class="play" style="display:flex;align-items:flex-end;justify-content:space-around;padding:30px 10px">${sizes.map((s,i)=>`<button data-i="${i}" style="background:none;font-size:${s}px;line-height:1;transition:transform .2s">${it}</button>`).join('')}</div></div>`);
  say('دوس على '+word);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const s=sizes[+b.dataset.i];
    if(s===target){b.style.transform='scale(1.2)';cheer('صح! ده '+word+'!');NEXT(G.size,2000);}
    else{sfx.no();say(s>target?'ده كبير، دوّر على '+word:'ده صغير، دوّر على '+word);b.style.opacity='.4';}});
};
/* ---------- odd one out ---------- */
G.odd=function(){
  setView('game');
  const PAIRS=[['🍎','🍌'],['🐱','🐶'],['🚗','🚌'],['⭐','🌙'],['🐟','🐥'],['🌻','🌳'],['⚽','🎈'],['🐘','🐭'],['🍓','🍇'],['🏠','🚀']];
  const [a,b]=shuffle(PICK('g5',PAIRS).slice());
  const n=4;const k=R(n);
  const m=shell('مين المختلف؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>دوس على الحاجة <b>المختلفة</b>!</span></div><div class="play" style="display:grid;grid-template-columns:repeat(2,1fr);gap:18px;padding:20px">${Array.from({length:n},(_,i)=>`<button data-i="${i}" style="background:#fff;border-radius:28px;box-shadow:0 6px 0 rgba(0,0,0,.12);transition:transform .2s;padding:10px"><span style="font-size:min(18vh,110px);line-height:1.1;display:block">${i===k?b:a}</span></button>`).join('')}</div></div>`);
  say('مين المختلف؟ دوس على الحاجة المختلفة');
  m.querySelectorAll('.play button').forEach(bt=>bt.onclick=()=>{
    if(+bt.dataset.i===k){bt.style.transform='scale(1.15)';bt.style.background='#d8ffe0';cheer('صح! دي مختلفة عن الباقي!');NEXT(G.odd,2000);}
    else{sfx.no();say('دي زي اللي جنبها، دوّر تاني');bt.style.opacity='.4';}});
};
/* ---------- animal sounds (real recordings) ---------- */
G.sounds=function(){
  setView('game');
  const A=[['🐮','البقرة','cow'],['🐱','القطة','cat'],['🐶','الكلب','dog'],['🐑','الخروف','sheep'],['🐔','الفرخة','hen'],['🐓','الديك','rooster'],['🐸','الضفدع','frog'],['🐝','النحلة','bee'],['🐦‍⬛','الغراب','crow'],['🐦','العصفور','bird']];
  const opts=shuffle(A.slice()).slice(0,3);const t=opts[R(3)];
  const m=shell('مين بيقول كده؟',`<div class="panel"><div class="prompt"><img src="${IMG('didi_b')}" alt=""><span>اسمع الصوت... مين بيعمل كده؟</span><button id="again" style="font-size:34px;background:#fff;border-radius:50%;width:70px;height:70px;margin-inline-start:10px">🔊</button></div><div class="play" style="display:flex;gap:18px;justify-content:center;align-items:center;padding:24px;flex-wrap:wrap">${opts.map((o,i)=>`<button data-i="${i}" style="background:#fff;border-radius:28px;box-shadow:0 6px 0 rgba(0,0,0,.12);padding:14px 20px;transition:transform .2s"><span style="font-size:min(20vh,120px);line-height:1.1;display:block">${o[0]}</span></button>`).join('')}</div></div>`);
  let cur=null;const play=()=>{try{if(cur)cur.pause();}catch(e){}cur=CORE.snd(t[2]);};
  say('اسمع الصوت. مين بيعمل كده؟');setTimeout(play,1900);
  m.querySelector('#again').onclick=play;
  CORE.setLeave(()=>{try{if(cur)cur.pause();}catch(e){}});
  m.querySelectorAll('.play button').forEach(bt=>bt.onclick=()=>{const o=opts[+bt.dataset.i];
    if(o===t){bt.style.transform='scale(1.15)';bt.style.background='#d8ffe0';cheer('صح! ده صوت '+o[1]);setTimeout(()=>{cur=CORE.snd(o[2]);},1800);NEXT(G.sounds,4500);}
    else{sfx.no();try{if(cur)cur.pause();}catch(e){}cur=CORE.snd(o[2],.7);setTimeout(()=>say('ده صوت '+o[1]+'. اسمع تاني'),1600);bt.style.opacity='.4';}});
};
/* ---------- feelings ---------- */
G.feelings=function(){
  setView('game');
  const F=[['😊','مبسوط'],['😢','زعلان'],['😠','متضايق'],['😨','خايف'],['😮','مستغرب'],['😴','نعسان'],['🤒','عيّان'],['😂','بيضحك']];
  const opts=shuffle(F.slice()).slice(0,3),t=opts[R(3)];
  const m=shell('إزاي حاسس؟',`<div class="panel"><div class="prompt"><img src="${IMG('didi_a')}" alt=""><span>فين الوش اللي <b>${t[1]}</b>؟</span></div><div class="play" style="display:flex;gap:18px;justify-content:center;align-items:center;padding:24px;flex-wrap:wrap">${opts.map((o,i)=>`<button data-i="${i}" style="background:#fff;border-radius:28px;box-shadow:0 6px 0 rgba(0,0,0,.12);padding:14px 20px;transition:transform .2s"><span style="font-size:min(22vh,130px);line-height:1.1;display:block">${o[0]}</span></button>`).join('')}</div></div>`);
  say('فين الوش اللي '+t[1]+'؟');
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const o=opts[+b.dataset.i];
    if(o===t){b.style.transform='scale(1.15)';b.style.background='#d8ffe0';cheer('صح! ده '+t[1]+'. وإنت حاسس بإيه النهارده؟');NEXT(G.feelings,3200);}
    else{sfx.no();say('ده '+o[1]+'. دوّر على '+t[1]);b.style.opacity='.4';}});
};
/* ---------- things that go together ---------- */
G.pairs=function(){
  setView('game');
  const PR=[['👟','🧦','الجزمة مع الشراب'],['🪥','🦷','الفرشة مع السنان'],['🔑','🚪','المفتاح مع الباب'],['🐝','🍯','النحلة مع العسل'],['🐄','🥛','البقرة مع اللبن'],['🐔','🥚','الفرخة مع البيضة'],['✏️','📒','القلم مع الكراسة'],['🌧️','☂️','المطر مع الشمسية'],['🐟','🌊','السمكة مع البحر'],['🐒','🍌','القرد مع الموز'],['🍽️','🥄','الطبق مع المعلقة'],['🛏️','🧸','السرير مع الدبدوب'],['☀️','🕶️','الشمس مع النضارة'],['⚽','🥅','الكورة مع الجول']];
  const p=PICK('g6',PR);const others=shuffle(PR.filter(x=>x!==p)).slice(0,2).map(x=>x[1]);
  const opts=shuffle([p[1],...others]);
  const m=shell('حاجات مع بعض',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>إيه اللي بيروح مع دي؟</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1">${p[0]}</div><div class="play" style="display:flex;gap:18px;justify-content:center;align-items:center;padding:14px;flex-wrap:wrap">${opts.map((o,i)=>`<button data-i="${i}" style="background:#fff;border-radius:28px;box-shadow:0 6px 0 rgba(0,0,0,.12);padding:12px 20px;transition:transform .2s"><span style="font-size:min(18vh,110px);line-height:1.1;display:block">${o}</span></button>`).join('')}</div></div>`);
  say('إيه اللي بيروح مع دي؟');
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const o=opts[+b.dataset.i];
    if(o===p[1]){b.style.transform='scale(1.15)';b.style.background='#d8ffe0';cheer('صح! '+p[2]);NEXT(G.pairs,2600);}
    else{sfx.no();say('مش دي، فكّر تاني');b.style.opacity='.4';}});
};
/* ---------- day or night ---------- */
G.daynight=function(){
  setView('game');
  const IT=[['☀️','الشمس','d'],['🌙','القمر','n'],['⭐','النجوم','n'],['🦉','البومة بتصحى','n'],['🐓','الديك بيصحّي الناس','d'],['🏫','نروح الحضانة','d'],['🛏️','ننام في السرير','n'],['🍳','الفطار','d'],['🌈','قوس قزح','d'],['🦇','الوطواط','n'],['🩳','نلعب في الجنينة','d'],['🌃','النور مطفي والسما ضلمة','n']];
  const t=PICK('g7',IT);
  const m=shell('نهار ولا ليل؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>${t[1]}... بالنهار ولا بالليل؟</span></div><div style="text-align:center;font-size:min(24vh,150px);line-height:1.1">${t[0]}</div><div class="play" style="display:flex;gap:24px;justify-content:center;padding:14px">${[['d','☀️','النهار','linear-gradient(#8fd8ff,#fff3b0)'],['n','🌙','الليل','linear-gradient(#1c2a5a,#4a3c8c)']].map(([k,e,n,bg])=>`<button data-k="${k}" style="background:${bg};border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.18);padding:14px 30px;color:${k==='n'?'#fff':'#2a1e14'};font-size:30px;min-width:200px"><span style="display:block;font-size:min(16vh,100px);line-height:1.1">${e}</span>${n}</button>`).join('')}</div></div>`);
  say(t[1]+'... بالنهار ولا بالليل؟');
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{
    if(b.dataset.k===t[2]){b.style.transform='scale(1.1)';cheer('صح! '+t[1]+' '+(t[2]==='d'?'بالنهار':'بالليل'));NEXT(G.daynight,2600);}
    else{sfx.no();say('فكّر تاني');b.style.opacity='.5';}});
};
/* ---------- more or less ---------- */
G.more=function(){
  setView('game');
  const E=['🍎','⭐','🐟','🎈','🍓','🚗','🐥','🌸'];
  const e=PICK('g8',E);let a=1+R(6),b=1+R(6);while(b===a)b=1+R(6);
  const askMore=Math.random()<.6;const win=askMore?(a>b?0:1):(a<b?0:1);
  const box=(n,k)=>`<button data-k="${k}" style="background:#fff;border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.14);padding:16px;min-height:min(46vh,340px);display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:6px;font-size:min(9vh,64px);line-height:1.1">${Array(n).fill(e).join(' ')}</button>`;
  const w=askMore?'أكتر':'أقل';
  const m=shell('أكتر ولا أقل؟',`<div class="panel"><div class="prompt"><img src="${IMG('didi_b')}" alt=""><span>فين <b>${w}</b>؟</span></div><div class="play" style="display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:10px">${box(a,0)}${box(b,1)}</div></div>`);
  say('فين '+w+'؟');
  m.querySelectorAll('.play button').forEach(bt=>bt.onclick=()=>{const k=+bt.dataset.k;
    if(k===win){bt.style.background='#d8ffe0';cheer('صح! '+(k?b:a)+' '+w+' من '+(k?a:b));NEXT(G.more,2600);}
    else{sfx.no();say('عدّهم تاني: هنا '+(k?b:a)+' وهنا '+(k?a:b));bt.style.opacity='.5';}});
};
/* ---------- copy the colors (simon) ---------- */
G.simon=function(len){
  setView('game');len=+(len||2);
  const PADS=[['#E8453C','الأحمر',523],['#2F7BE0','الأزرق',659],['#3DBB6C','الأخضر',784],['#FFC928','الأصفر',880]];
  const seq=Array.from({length:len},()=>R(4));let pos=-1,busy=true;
  const m=shell('قلّد الألوان',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span id="sm">بص كويس على الألوان اللي بتنوّر...</span><b style="margin-inline-start:auto">مستوى ${len-1}</b></div><div class="play" style="display:grid;grid-template-columns:1fr 1fr;gap:18px;max-width:640px;margin:auto;padding:10px">${PADS.map((p,i)=>`<button data-i="${i}" style="background:${p[0]};border-radius:36px;aspect-ratio:1.4;opacity:.45;box-shadow:0 8px 0 rgba(0,0,0,.2);transition:opacity .15s,transform .15s"></button>`).join('')}</div></div>`);
  const bs=[...m.querySelectorAll('.play button')];
  const flash=i=>{bs[i].style.opacity='1';bs[i].style.transform='scale(1.06)';CORE.sfx.tap();setTimeout(()=>{bs[i].style.opacity='.45';bs[i].style.transform='none';},420);};
  say('بص كويس واعمل زيي');
  seq.forEach((v,k)=>setTimeout(()=>flash(v),1600+k*750));
  setTimeout(()=>{busy=false;pos=0;$('#sm').textContent='دورك! دوس على نفس الألوان';say('دورك');},1600+len*750);
  bs.forEach((b,i)=>b.onclick=()=>{if(busy)return;flash(i);
    if(i===seq[pos]){pos++;if(pos===seq.length){busy=true;cheer(len>=4?'ذاكرة حديد!':'برافو! كمّل');NEXT(()=>G.simon(Math.min(len+1,6)),2300);}}
    else{busy=true;sfx.no();say('ولا يهمك، نجرب تاني');NEXT(()=>G.simon(Math.max(2,len-1)),1800);}});
};
/* ---------- where does it live? ---------- */
G.home2=function(){
  setView('game');
  const H=[['sea','🌊','البحر','linear-gradient(#7fd3ff,#2F7BE0)'],['farm','🏡','المزرعة','linear-gradient(#bff0a8,#3DBB6C)'],['sky','☁️','السما','linear-gradient(#e8f6ff,#9fd3ff)'],['jungle','🌴','الغابة','linear-gradient(#9be29b,#1f7a3a)']];
  const A=[['🐟','السمكة','sea'],['🐙','الأخطبوط','sea'],['🐬','الدولفين','sea'],['🦀','الكابوريا','sea'],['🐄','البقرة','farm'],['🐑','الخروف','farm'],['🐔','الفرخة','farm'],['🐴','الحصان','farm'],['🦅','النسر','sky'],['🐦','العصفور','sky'],['🦋','الفراشة','sky'],['🦁','الأسد','jungle'],['🐒','القرد','jungle'],['🐘','الفيل','jungle'],['🦓','الحمار الوحشي','jungle']];
  const a=PICK('g9',A);const opts=shuffle(H).slice(0,3);if(!opts.find(h=>h[0]===a[2]))opts[R(3)]=H.find(h=>h[0]===a[2]);
  const m=shell('فين بيته؟',`<div class="panel"><div class="prompt"><img src="${IMG('didi_b')}" alt=""><span>${a[1]} عايش فين؟</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1">${a[0]}</div><div class="play" style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;padding:12px">${opts.map((h,i)=>`<button data-i="${i}" style="background:${h[3]};border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:12px;font-size:28px;color:#14304a"><span style="display:block;font-size:min(14vh,90px);line-height:1.1">${h[1]}</span>${h[2]}</button>`).join('')}</div></div>`);
  say(a[1]+' عايش فين؟');
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const h=opts[+b.dataset.i];
    if(h[0]===a[2]){b.style.transform='scale(1.08)';cheer('صح! '+a[1]+' عايش في '+h[2]);NEXT(G.home2,2600);}
    else{sfx.no();say('لأ، '+a[1]+' مش عايش في '+h[2]);b.style.opacity='.5';}});
};
/* ---------- fruit or vegetable ---------- */
G.fruitveg=function(){
  setView('game');
  const IT=[['🍎','التفاحة','f'],['🍌','الموزة','f'],['🍇','العنب','f'],['🍓','الفراولة','f'],['🍊','البرتقانة','f'],['🍉','البطيخة','f'],['🍐','الكمّثرى','f'],['🥭','المانجة','f'],['🥕','الجزرة','v'],['🥒','الخيارة','v'],['🍅','الطماطماية','v'],['🥔','البطاطساية','v'],['🧅','البصلة','v'],['🥦','البروكلي','v'],['🌽','الدرة','v'],['🫑','الفلفلاية','v']];
  const t=PICK('g10',IT);
  const m=shell('فاكهة ولا خضار؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>${t[1]}... فاكهة ولا خضار؟</span></div><div style="text-align:center;font-size:min(24vh,150px);line-height:1.1">${t[0]}</div><div class="play" style="display:flex;gap:24px;justify-content:center;padding:14px">${[['f','🍎🍌','فاكهة','linear-gradient(#ffd1dc,#ff8fa3)'],['v','🥕🥦','خضار','linear-gradient(#d4f7c5,#6fcf73)']].map(([k,e,n,bg])=>`<button data-k="${k}" style="background:${bg};border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.18);padding:14px 30px;color:#2a1e14;font-size:30px;min-width:200px"><span style="display:block;font-size:min(14vh,90px);line-height:1.1">${e}</span>${n}</button>`).join('')}</div></div>`);
  say(t[1]+'... فاكهة ولا خضار؟');
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{
    if(b.dataset.k===t[2]){b.style.transform='scale(1.1)';cheer('صح! '+t[1]+' '+(t[2]==='f'?'فاكهة':'خضار'));NEXT(G.fruitveg,2600);}
    else{sfx.no();say('فكّر تاني');b.style.opacity='.5';}});
};
/* ---------- hot or cold ---------- */
G.hotcold=function(){
  setView('game');
  const IT=[['☀️','الشمس','h'],['🔥','النار','h'],['☕','الشاي','h'],['🍲','الشوربة','h'],['🌋','البركان','h'],['🍳','الطاسة على النار','h'],['🧊','التلج','c'],['🍦','الآيس كريم','c'],['⛄','راجل التلج','c'],['❄️','ندفة التلج','c'],['🐧','البطريق عايش في مكان','c'],['🥶','الجو في الشتا','c']];
  const t=PICK('g11',IT);
  const m=shell('سخن ولا ساقع؟',`<div class="panel"><div class="prompt"><img src="${IMG('didi_a')}" alt=""><span>${t[1]}... سخن ولا ساقع؟</span></div><div style="text-align:center;font-size:min(24vh,150px);line-height:1.1">${t[0]}</div><div class="play" style="display:flex;gap:24px;justify-content:center;padding:14px">${[['h','🔥','سخن','linear-gradient(#ffd27a,#ff6a3d)'],['c','❄️','ساقع','linear-gradient(#e6f7ff,#7cc8ff)']].map(([k,e,n,bg])=>`<button data-k="${k}" style="background:${bg};border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.18);padding:14px 30px;color:#2a1e14;font-size:30px;min-width:200px"><span style="display:block;font-size:min(14vh,90px);line-height:1.1">${e}</span>${n}</button>`).join('')}</div></div>`);
  say(t[1]+'... سخن ولا ساقع؟');
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{
    if(b.dataset.k===t[2]){b.style.transform='scale(1.1)';cheer('صح! '+t[1]+' '+(t[2]==='h'?'سخن':'ساقع'));NEXT(G.hotcold,2600);}
    else{sfx.no();say('فكّر تاني');b.style.opacity='.5';}});
};
/* ---------- jobs ---------- */
G.jobs=function(){
  setView('game');
  const J=[['👨‍⚕️','الدكتور','🩺','بيعالج العيانين'],['👨‍🚒','المطافي','🚒','بيطفي النار'],['👨‍🍳','الطبّاخ','🍳','بيطبخ الأكل'],['👨‍🌾','الفلاح','🌾','بيزرع الأرض'],['👮','الشرطي','🚓','بيحمي الناس'],['👨‍🏫','المدرّس','📚','بيعلّم الأولاد'],['👨‍✈️','الطيّار','✈️','بيسوق الطيارة'],['🧑‍🔧','الميكانيكي','🔧','بيصلّح العربيات']];
  const j=PICK('g12',J);const opts=shuffle(J.filter(x=>x!==j)).slice(0,2).concat([j]);const o=shuffle(opts);
  const m=shell('مين بيشتغل كده؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_a')}" alt=""><span>مين ${j[3]}؟</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1">${j[2]}</div><div class="play" style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;padding:12px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff6d8,#ffd27a);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:12px;font-size:28px;color:#14304a"><span style="display:block;font-size:min(14vh,90px);line-height:1.1">${x[0]}</span>${x[1]}</button>`).join('')}</div></div>`);
  say('مين '+j[3]+'؟');
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x===j){b.style.transform='scale(1.08)';cheer('صح! '+j[1]+' '+j[3]);NEXT(G.jobs,2600);}
    else{sfx.no();say('لأ، '+x[1]+' '+x[3]);b.style.opacity='.5';}});
};
/* ---------- what to wear ---------- */
G.wear=function(){
  setView('game');
  const W=[['☀️','الجو حر والشمس جامدة',['🧢','🩳','🕶️']],['🌧️','الجو بيمطر',['☂️','🥾']],['❄️','الجو برد أوي',['🧥','🧣','🧤']],['🏖️','رايحين البحر',['👙','🩴']],['🌙','وقت النوم',['🩲','🛌']]];
  const N={'🧢':'الكاب','🩳':'الشورت','🕶️':'النضارة الشمس','☂️':'الشمسية','🥾':'البوت','🧥':'الجاكيت','🧣':'الكوفية','🧤':'الجوانتي','👙':'المايوه','🩴':'الشبشب','🩲':'البيجامة','🛌':'البطانية'};
  const w=PICK('g13',W);const good=PICK('g14',w[2]);
  const bad=shuffle(W.filter(x=>x!==w).flatMap(x=>x[2]).filter(e=>!w[2].includes(e))).slice(0,2);
  const o=shuffle([good].concat(bad));
  const m=shell('نلبس إيه؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>${w[1]}... نلبس إيه؟</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1">${w[0]}</div><div class="play" style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;padding:12px">${o.map((e,i)=>`<button data-i="${i}" style="background:linear-gradient(#ffffff,#d9ecff);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:12px;font-size:28px;color:#14304a"><span style="display:block;font-size:min(14vh,90px);line-height:1.1">${e}</span>${N[e]}</button>`).join('')}</div></div>`);
  say(w[1]+'... نلبس إيه؟');
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const e=o[+b.dataset.i];
    if(e===good){b.style.transform='scale(1.08)';cheer('صح! نلبس '+N[e]);NEXT(G.wear,2600);}
    else{sfx.no();say('لأ، '+N[e]+' مش مناسب دلوقتي');b.style.opacity='.5';}});
};
/* ---------- where is it? (on / under / next to) ---------- */
G.where=function(){
  setView('game');
  const T=[['🐱','القطة'],['⚽','الكورة'],['🐶','الكلب'],['🧸','الدبدوب'],['🐥','الكتكوت']];
  const B=[['📦','الكرتونة'],['🪑','الكرسي'],['🛏️','السرير'],['🚗','العربية']];
  const POS=[['up','فوق','left:50%;top:10%'],['down','تحت','left:50%;top:90%'],['side','جنب','left:80%;top:50%']];
  const t=PICK('g15',T),b=PICK('g16',B),p=POS[R(3)];
  const m=shell('فين؟',`<div class="panel"><div class="prompt"><img src="${IMG('didi_b')}" alt=""><span>${t[1]} فين؟</span></div><div style="position:relative;height:min(42vh,300px);margin:6px auto;width:min(70vw,520px)"><span style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:min(20vh,150px);line-height:1">${b[0]}</span><span style="position:absolute;${p[2]};transform:translate(-50%,-50%);font-size:min(11vh,80px);line-height:1">${t[0]}</span></div><div class="play" style="display:flex;gap:18px;justify-content:center;align-items:flex-start;padding:10px">${POS.map(([k,n])=>`<button data-k="${k}" style="background:linear-gradient(#fff6d8,#ffd27a);border-radius:28px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:14px 26px;font-size:30px;min-width:150px;height:auto;flex:0 0 auto;color:#14304a">${{up:'⬆️',down:'⬇️',side:'↔️'}[k]} ${n}</button>`).join('')}</div></div>`);
  say(t[1]+' فين؟ فوق '+b[1]+'، ولا تحت، ولا جنب؟');
  m.querySelectorAll('.play button').forEach(x=>x.onclick=()=>{
    if(x.dataset.k===p[0]){x.style.transform='scale(1.1)';cheer('صح! '+t[1]+' '+p[1]+' '+b[1]);NEXT(G.where,2600);}
    else{sfx.no();say('بص كويس، فكّر تاني');x.style.opacity='.5';}});
};
/* ---------- what comes first? ---------- */
G.first=function(){
  setView('game');
  const P2=[['🥚','البيضة','🐥','الكتكوت'],['🌱','الزرعة الصغيرة','🌻','الوردة الكبيرة'],['🧼','نغسل إيدينا','🍽️','ناكل'],['🌧️','المطر','🌈','قوس قزح'],['🛏️','نصحى من النوم','🎒','نروح الحضانة'],['🌾','القمح','🍞','العيش'],['🐛','الدودة','🦋','الفراشة'],['🧦','الشراب','👟','الجزمة'],['👶','البيبي الصغير','🧒','الولد الكبير']];
  const p=PICK('g17',P2);const o=shuffle([[p[0],p[1],1],[p[2],p[3],0]]);
  const m=shell('إيه الأول؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_a')}" alt=""><span>إيه اللي بيحصل الأول؟</span></div><div class="play" style="display:flex;gap:28px;justify-content:center;align-items:flex-start;padding:18px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#ffffff,#ffe7b0);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:14px 26px;font-size:28px;min-width:220px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(22vh,140px);line-height:1.1">${x[0]}</span>${x[1]}</button>`).join('')}</div></div>`);
  say('إيه اللي بيحصل الأول؟ '+o[0][1]+' ولا '+o[1][1]+'؟');
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x[2]){b.style.transform='scale(1.08)';cheer('صح! الأول '+p[1]+'، وبعدين '+p[3]);NEXT(G.first,2800);}
    else{sfx.no();say('لأ، '+p[3]+' بييجي بعدين');b.style.opacity='.5';}});
};
/* ---------- listen and count the drum ---------- */
G.beats=function(){
  setView('game');
  const n=PICK('beats',[1,2,3,4,5]);let busy=true;
  const opts=shuffle([n].concat(shuffle([1,2,3,4,5].filter(x=>x!==n)).slice(0,2)));
  const m=shell('اسمع وعِدّ',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>الطبلة خبطت كام مرة؟</span></div><div style="text-align:center"><button id="drum" style="font-size:min(24vh,150px);line-height:1.1;background:none;box-shadow:none;transition:transform .12s">🥁</button><div style="font-size:22px;color:#5a6a7a">دوس على الطبلة عشان تسمع تاني</div></div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${opts.map(v=>`<button data-v="${v}" style="background:linear-gradient(#fff6d8,#ffb84d);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:10px 34px;font-size:min(12vh,72px);min-width:130px;height:auto;flex:0 0 auto;color:#14304a">${AR[v]}</button>`).join('')}</div></div>`);
  const drum=m.querySelector('#drum');
  const play=()=>{busy=true;for(let i=0;i<n;i++)setTimeout(()=>{sfx.pop();drum.style.transform='scale(1.25)';setTimeout(()=>drum.style.transform='',150);},i*700);setTimeout(()=>busy=false,n*700);};
  say('اسمع كويس، الطبلة هتخبط كام مرة؟');setTimeout(play,2600);
  drum.onclick=()=>{if(!busy)play();};
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{if(busy)return;
    if(+b.dataset.v===n){b.style.transform='scale(1.1)';cheer('صح! '+NUMW[n]+(n>2?' مرات':n===2?' مرتين':' مرة'));NEXT(G.beats,2800);}
    else{sfx.no();say('اسمع تاني');b.style.opacity='.5';setTimeout(play,900);}});
};
/* ---------- baby animals: who is mama? ---------- */
G.mama=function(){
  setView('game');
  const A=[['🐥','الكتكوت','🐔','الفرخة'],['🐮','العجل الصغير','🐄','البقرة'],['🐱','القطّوطة الصغيرة','🐈','القطة'],['🐶','الجرو','🐕','الكلبة'],['🐛','اليرقة','🦋','الفراشة'],['🐴','المهر','🐎','الفرسة'],['🐵','القرد الصغير','🐒','القردة'],['🐰','الأرنب الصغير','🐇','الأرنبة'],['🐯','النمر الصغير','🐅','النمرة']];
  const a=PICK('mama',A);const o=shuffle([a].concat(shuffle(A.filter(x=>x[3]!==a[3])).slice(0,2)));
  const m=shell('مين ماما؟',`<div class="panel"><div class="prompt"><img src="${IMG('didi_c')}" alt=""><span>${a[1]}... مين مامته؟</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1">${a[0]}</div><div class="play" style="display:flex;gap:18px;justify-content:center;align-items:flex-start;padding:12px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff0f5,#ffc2d6);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:12px 22px;font-size:26px;min-width:170px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(16vh,100px);line-height:1.1">${x[2]}</span>${x[3]}</button>`).join('')}</div></div>`);
  say(a[1]+'... مين مامته؟');
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x===a){b.style.transform='scale(1.08)';cheer('صح! ماما '+a[1]+' هي '+a[3]);NEXT(G.mama,2800);}
    else{sfx.no();say('لأ، دي '+x[3]+'. دوّر تاني');b.style.opacity='.5';}});
};
/* ---------- hear the number, tap the digit ---------- */
G.numhear=function(){
  setView('game');
  const n=PICK('numhear',[1,2,3,4,5,6,7,8,9,10]);
  const o=shuffle([n].concat(shuffle([1,2,3,4,5,6,7,8,9,10].filter(x=>x!==n)).slice(0,2)));
  const m=shell('اسمع الرقم',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>فين رقم ${NUMW[n]}؟</span></div><div style="text-align:center"><button id="ear" style="font-size:min(14vh,90px);background:none;box-shadow:none">🔊</button></div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:14px">${o.map(v=>`<button data-v="${v}" style="background:linear-gradient(#e6f7ff,#7cc8ff);border-radius:32px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:6px 30px;font:400 min(20vh,130px)/1.2 L;min-width:170px;height:auto;flex:0 0 auto;color:#14304a">${AR[v]}</button>`).join('')}</div></div>`);
  const ask=()=>say('فين رقم '+NUMW[n]+'؟');ask();m.querySelector('#ear').onclick=ask;
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{
    if(+b.dataset.v===n){b.style.transform='scale(1.1)';cheer('صح! ده رقم '+NUMW[n]);NEXT(G.numhear,2600);}
    else{sfx.no();say('ده رقم '+NUMW[+b.dataset.v]+'. دوّر على '+NUMW[n]);b.style.opacity='.5';}});
};
/* ---------- what's missing? (one of three disappears) ---------- */
G.missing=function(){
  setView('game');
  const POOL=['🍎','🚗','⚽','🐱','🌟','🎈','🐟','🧸','🍌','🌷','🐶','🚲'];
  const three=shuffle(POOL).slice(0,3);const gone=PICK('missing',[0,1,2]);
  const NM={'🍎':'التفاحة','🚗':'العربية','⚽':'الكورة','🐱':'القطة','🌟':'النجمة','🎈':'البالونة','🐟':'السمكة','🧸':'الدبدوب','🍌':'الموزة','🌷':'الوردة','🐶':'الكلب','🚲':'العجلة'};
  const m=shell('إيه اللي اختفى؟',`<div class="panel"><div class="prompt"><img src="${IMG('didi_b')}" alt=""><span id="ms">بص كويس واحفظهم!</span></div><div id="row" style="display:flex;gap:26px;justify-content:center;font-size:min(20vh,130px);line-height:1.2;padding:10px;min-height:min(24vh,160px)">${three.map((e,i)=>`<span data-i="${i}">${e}</span>`).join('')}</div><div class="play" style="display:flex;gap:18px;justify-content:center;align-items:flex-start;padding:10px;visibility:hidden"></div></div>`);
  say('بص كويس واحفظهم!');
  const opts=shuffle([three[gone]].concat(shuffle(POOL.filter(e=>!three.includes(e))).slice(0,2)));
  setTimeout(()=>{if(!document.body.contains(m))return;
    const sp=m.querySelector(`#row span[data-i="${gone}"]`);sp.style.visibility='hidden';
    m.querySelector('#ms').textContent='إيه اللي اختفى؟';say('غمّض... واحد اختفى! إيه اللي اختفى؟');
    const pl=m.querySelector('.play');pl.style.visibility='visible';
    pl.innerHTML=opts.map(e=>`<button data-e="${e}" style="background:linear-gradient(#fff6d8,#ffd27a);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:8px 26px;font-size:min(14vh,90px);height:auto;flex:0 0 auto">${e}</button>`).join('');
    pl.querySelectorAll('button').forEach(b=>b.onclick=()=>{
      if(b.dataset.e===three[gone]){sp.style.visibility='visible';b.style.transform='scale(1.1)';cheer('صح! '+NM[three[gone]]+' هي اللي اختفت');NEXT(G.missing,2800);}
      else{sfx.no();say('لأ، فكّر تاني');b.style.opacity='.5';}});
  },3500);
};
/* ---------- simple adding with pictures ---------- */
G.addup=function(){
  setView('game');
  const PAIRS=[[1,1],[1,2],[2,1],[2,2],[1,3],[3,1],[2,3],[3,2],[1,4],[4,1]];
  const [a,b]=PICK('addup',PAIRS);const n=a+b;const it=PICK('addup_it',['🍎','🍌','⭐','🐟','🎈','🍪']);
  const o=shuffle([n].concat(shuffle([2,3,4,5,6].filter(x=>x!==n)).slice(0,2)));
  const grp=k=>`<span style="display:inline-flex;flex-wrap:wrap;gap:4px;max-width:min(30vw,260px);justify-content:center">${it.repeat(k).match(/./gu).join('')}</span>`;
  const m=shell('اجمع',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>${NUMW[a]} و${NUMW[b]}... يبقوا كام؟</span></div><div style="display:flex;align-items:center;justify-content:center;gap:18px;font-size:min(12vh,76px);line-height:1.1;padding:8px">${grp(a)}<b style="color:#2F7BE0">+</b>${grp(b)}</div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${o.map(v=>`<button data-v="${v}" style="background:linear-gradient(#fff6d8,#ffd27a);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:6px 30px;font:400 min(16vh,100px)/1.2 L;min-width:140px;height:auto;flex:0 0 auto;color:#14304a">${AR[v]}</button>`).join('')}</div></div>`);
  say(NUMW[a]+' و'+NUMW[b]+'، يبقوا كام؟');
  m.querySelectorAll('.play button').forEach(x=>x.onclick=()=>{
    if(+x.dataset.v===n){x.style.transform='scale(1.1)';cheer('صح! '+NUMW[a]+' و'+NUMW[b]+' يبقوا '+NUMW[n]);NEXT(G.addup,3000);}
    else{sfx.no();say('عِدّهم كلهم مع بعض');x.style.opacity='.5';}});
};
/* ---------- who eats what ---------- */
G.eats=function(){
  setView('game');
  const A=[['🐰','الأرنب','🥕','الجزر'],['🐒','القرد','🍌','الموز'],['🐱','القطة','🐟','السمك'],['🐄','البقرة','🌾','البرسيم'],['🐝','النحلة','🌸','الورد'],['🐶','الكلب','🦴','العضمة'],['🐦','العصفور','🌻','اللب'],['🐭','الفار','🧀','الجبنة'],['🐼','الباندا','🎋','البامبو']];
  const a=PICK('eats',A);const o=shuffle([a].concat(shuffle(A.filter(x=>x!==a)).slice(0,2)));
  const m=shell('بياكل إيه؟',`<div class="panel"><div class="prompt"><img src="${IMG('didi_b')}" alt=""><span>${a[1]} بياكل إيه؟</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1">${a[0]}</div><div class="play" style="display:flex;gap:18px;justify-content:center;align-items:flex-start;padding:12px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#f2ffe6,#b8ea8f);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:12px 22px;font-size:26px;min-width:170px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(14vh,90px);line-height:1.1">${x[2]}</span>${x[3]}</button>`).join('')}</div></div>`);
  say(a[1]+' بياكل إيه؟');
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x===a){b.style.transform='scale(1.08)';cheer('صح! '+a[1]+' بيحب '+a[3]);NEXT(G.eats,2800);}
    else{sfx.no();say('لأ، '+x[3]+' بياكله '+x[1]);b.style.opacity='.5';}});
};
/* ---------- mixing colours ---------- */
G.mix=function(){
  setView('game');
  const C={r:['#E8453C','الأحمر'],y:['#FFC928','الأصفر'],b:['#2F7BE0','الأزرق'],o:['#FF8A1F','البرتقاني'],g:['#3DBB6C','الأخضر'],p:['#9B6BFF','البنفسجي'],w:['#ffffff','الأبيض'],k:['#ff9ec7','البمبي']};
  const M=[['r','y','o'],['b','y','g'],['r','b','p'],['r','w','k']];
  const [a,b,c]=PICK('mix',M);const o=shuffle([c].concat(shuffle(['o','g','p','k'].filter(x=>x!==c)).slice(0,2)));
  const dot=(k,sz)=>`<span style="display:inline-block;width:${sz};height:${sz};border-radius:50%;background:${C[k][0]};box-shadow:inset 0 -8px 0 rgba(0,0,0,.12),0 4px 10px rgba(0,0,0,.15);vertical-align:middle;border:3px solid #fff"></span>`;
  const m=shell('امزج الألوان',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>${C[a][1]} و${C[b][1]}... يطلعوا إيه؟</span></div><div style="display:flex;align-items:center;justify-content:center;gap:18px;font:400 min(10vh,64px) L;color:#2F7BE0;padding:10px">${dot(a,'min(16vh,110px)')}+${dot(b,'min(16vh,110px)')}=<span style="font-size:min(14vh,90px)">❓</span></div><div class="play" style="display:flex;gap:24px;justify-content:center;align-items:flex-start;padding:12px">${o.map(k=>`<button data-k="${k}" style="background:#fff;border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:12px 20px;font-size:24px;min-width:150px;height:auto;flex:0 0 auto;color:#14304a">${dot(k,'min(13vh,84px)')}<div>${C[k][1]}</div></button>`).join('')}</div></div>`);
  say(C[a][1]+' و'+C[b][1]+'، لما نخلطهم يطلعوا لون إيه؟');
  m.querySelectorAll('.play button').forEach(x=>x.onclick=()=>{
    if(x.dataset.k===c){x.style.transform='scale(1.1)';cheer('صح! '+C[a][1]+' و'+C[b][1]+' يطلعوا '+C[c][1]);NEXT(G.mix,3000);}
    else{sfx.no();say('لأ، فكّر تاني');x.style.opacity='.5';}});
};
/* ---------- how many legs? ---------- */
G.legs=function(){
  setView('game');
  const A=[['🐔','الفرخة',2],['🦆','البطة',2],['🐦','العصفور',2],['🐧','البطريق',2],['🐶','الكلب',4],['🐱','القطة',4],['🐄','البقرة',4],['🐘','الفيل',4],['🐢','السلحفاة',4],['🐜','النملة',6],['🐝','النحلة',6],['🐞','الدعسوقة',6]];
  const a=PICK('legs',A);const o=[2,4,6];
  const m=shell('كام رجل؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_a')}" alt=""><span>كام رجل عند ${a[1]}؟</span></div><div style="text-align:center;font-size:min(24vh,150px);line-height:1.1">${a[0]}</div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${o.map(v=>`<button data-v="${v}" style="background:linear-gradient(#fff6d8,#ffb84d);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:6px 30px;font:400 min(16vh,100px)/1.2 L;min-width:140px;height:auto;flex:0 0 auto;color:#14304a">${AR[v]}</button>`).join('')}</div></div>`);
  say('كام رجل عند '+a[1]+'؟');
  m.querySelectorAll('.play button').forEach(x=>x.onclick=()=>{
    if(+x.dataset.v===a[2]){x.style.transform='scale(1.1)';cheer('صح! '+(a[2]===2?'رجلين':NUMW[a[2]]+' رجلين')+' عند '+a[1]);NEXT(G.legs,2800);}
    else{sfx.no();say('عِدّ الرجلين تاني');x.style.opacity='.5';}});
};
/* ---------- which is heavier? ---------- */
G.heavy=function(){
  setView('game');
  const P2=[['🐘','الفيل','🐭','الفار'],['🚚','العربية النقل','🚲','العجلة'],['🍉','البطيخة','🍓','الفراولاية'],['🐄','البقرة','🐔','الفرخة'],['🪨','الصخرة','🪶','الريشة'],['🐻','الدب','🐰','الأرنب'],['🛏️','السرير','🧸','الدبدوب'],['🐋','الحوت','🐟','السمكة']];
  const p=PICK('heavy',P2);const ask=PICK('heavy_q',['t','l']);
  const o=shuffle([[p[0],p[1],'t'],[p[2],p[3],'l']]);const q=ask==='t'?'مين الأتقل؟':'مين الأخف؟';
  const m=shell('تقيل ولا خفيف؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>${q}</span></div><div class="play" style="display:flex;gap:28px;justify-content:center;align-items:flex-start;padding:18px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#ffffff,${ask==='t'?'#ffcf9e':'#d9f2ff'});border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:14px 26px;font-size:28px;min-width:220px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(24vh,150px);line-height:1.1">${x[0]}</span>${x[1]}</button>`).join('')}</div></div>`);
  say(q+' '+o[0][1]+' ولا '+o[1][1]+'؟');
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x[2]===ask){b.style.transform='scale(1.08)';cheer('صح! '+x[1]+(ask==='t'?' أتقل':' أخف'));NEXT(G.heavy,2800);}
    else{sfx.no();say('فكّر تاني');b.style.opacity='.5';}});
};
/* ---------- give Didi N things ---------- */
G.give=function(){
  setView('game');
  const n=PICK('give',[1,2,3,4,5]);const it=PICK('give_it',[['🍎','تفاحة','تفاحات','تفاحتين'],['🍪','بسكوتة','بسكوتات','بسكوتتين'],['🍓','فراولاية','فراولايات','فراولايتين'],['🎈','بالونة','بالونات','بالونتين']]);
  const word=n===1?(it[1]+' واحدة'):n===2?it[3]:NUMW[n]+' '+it[2];let got=0,done=false;
  const m=shell('ادّي ديدي',`<div class="panel"><div class="prompt"><img src="${IMG('didi_b')}" alt=""><span>ديدي عايزة ${word}</span></div><div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;padding:8px" id="pool">${Array.from({length:7},(_,i)=>`<button data-i="${i}" style="font-size:min(12vh,76px);background:none;box-shadow:none;padding:4px;height:auto">${it[0]}</button>`).join('')}</div><div style="margin:8px auto;width:min(70vw,520px);min-height:min(16vh,110px);background:linear-gradient(#fff,#ffe2ef);border-radius:999px;box-shadow:inset 0 -8px 0 rgba(0,0,0,.08);display:flex;align-items:center;justify-content:center;gap:6px;font-size:min(10vh,64px)" id="plate"></div><div style="text-align:center;font:400 min(10vh,64px) L;color:#2F7BE0" id="cnt">٠</div></div>`);
  say('ديدي عايزة '+word+'. دوس عليهم وحطهم في الطبق');
  m.querySelectorAll('#pool button').forEach(b=>b.onclick=()=>{if(done)return;
    b.style.visibility='hidden';got++;sfx.pop();m.querySelector('#plate').insertAdjacentHTML('beforeend',`<span>${it[0]}</span>`);m.querySelector('#cnt').textContent=AR[got];say(NUMW[got]);
    if(got===n){done=true;setTimeout(()=>{cheer('شكراً يا صاصا! '+word+' بالظبط');NEXT(G.give,2800);},500);}});
};
/* ---------- which room does it belong to? ---------- */
G.rooms=function(){
  setView('game');
  const RM=[['kit','🍳','المطبخ','linear-gradient(#fff3d6,#ffc46b)'],['bed','🛏️','أوضة النوم','linear-gradient(#efe6ff,#b59cff)'],['bath','🛁','الحمام','linear-gradient(#e6f7ff,#7cc8ff)']];
  const IT=[['🍳','الطاسة','kit'],['🥄','المعلقة','kit'],['🍽️','الطبق','kit'],['🧊','التلج','kit'],['🛏️','المخدة','bed'],['🧸','الدبدوب','bed'],['🩲','البيجامة','bed'],['🧦','الشراب','bed'],['🪥','فرشة السنان','bath'],['🧼','الصابونة','bath'],['🧴','الشامبو','bath'],['🛁','البانيو','bath']];
  const t=PICK('rooms',IT.filter(x=>x[0]!=='🛏️'&&x[0]!=='🛁'));
  const m=shell('مكانها فين؟',`<div class="panel"><div class="prompt"><img src="${IMG('didi_a')}" alt=""><span>${t[1]}... مكانها فين؟</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1">${t[0]}</div><div class="play" style="display:flex;gap:18px;justify-content:center;align-items:flex-start;padding:12px">${RM.map(r=>`<button data-k="${r[0]}" style="background:${r[3]};border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:12px 22px;font-size:26px;min-width:170px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(14vh,90px);line-height:1.1">${r[1]}</span>${r[2]}</button>`).join('')}</div></div>`);
  say(t[1]+'... مكانها فين؟');
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{
    if(b.dataset.k===t[2]){b.style.transform='scale(1.08)';cheer('صح! '+t[1]+' مكانها '+RM.find(r=>r[0]===t[2])[2]);NEXT(G.rooms,2800);}
    else{sfx.no();say('فكّر تاني');b.style.opacity='.5';}});
};
/* ---------- where does it travel? land / sea / sky ---------- */
G.travel=function(){
  setView('game');
  const W=[['land','🛣️','على الأرض','linear-gradient(#fff3d6,#d9b27a)'],['sea','🌊','في البحر','linear-gradient(#d9f2ff,#2F7BE0)'],['sky','☁️','في السما','linear-gradient(#ffffff,#9fd3ff)']];
  const V=[['🚗','العربية','land'],['🚌','الأتوبيس','land'],['🚲','العجلة','land'],['🚂','القطر','land'],['🚑','الإسعاف','land'],['⛵','المركب الشراعي','sea'],['🚢','السفينة','sea'],['🛶','القارب','sea'],['✈️','الطيارة','sky'],['🚁','الهليكوبتر','sky'],['🎈','البالونة الطايرة','sky'],['🚀','الصاروخ','sky']];
  const t=PICK('travel',V);
  const m=shell('بيمشي فين؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>${t[1]} بيمشي فين؟</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1">${t[0]}</div><div class="play" style="display:flex;gap:18px;justify-content:center;align-items:flex-start;padding:12px">${W.map(w=>`<button data-k="${w[0]}" style="background:${w[3]};border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:12px 22px;font-size:26px;min-width:170px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(14vh,90px);line-height:1.1">${w[1]}</span>${w[2]}</button>`).join('')}</div></div>`);
  say(t[1]+' بيمشي فين؟');
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{
    if(b.dataset.k===t[2]){b.style.transform='scale(1.08)';cheer('صح! '+t[1]+' بيمشي '+W.find(w=>w[0]===t[2])[2]);NEXT(G.travel,2800);}
    else{sfx.no();say('فكّر تاني');b.style.opacity='.5';}});
};
/* ---------- sort by colour into baskets ---------- */
G.sortcol=function(){
  setView('game');
  const B=[['r','#E8453C','الأحمر'],['y','#FFC928','الأصفر'],['g','#3DBB6C','الأخضر'],['b','#2F7BE0','الأزرق']];
  const IT=[['🍎','التفاحة','r'],['🍓','الفراولاية','r'],['🚒','عربية المطافي','r'],['🍌','الموزة','y'],['🌻','عباد الشمس','y'],['🐥','الكتكوت','y'],['🥒','الخيارة','g'],['🐸','الضفدعة','g'],['🍀','ورقة الشجر','g'],['🐳','الحوت','b'],['💙','القلب الأزرق','b'],['🫐','التوت','b']];
  const t=PICK('sortcol',IT);
  const m=shell('حطها في لونها',`<div class="panel"><div class="prompt"><img src="${IMG('didi_c')}" alt=""><span>${t[1]}... نحطها في أنهي سلة؟</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1">${t[0]}</div><div class="play" style="display:flex;gap:16px;justify-content:center;align-items:flex-start;padding:12px">${B.map(b=>`<button data-k="${b[0]}" style="background:${b[1]};border-radius:28px 28px 44px 44px;box-shadow:0 7px 0 rgba(0,0,0,.2);padding:12px 18px;font-size:24px;min-width:130px;height:auto;flex:0 0 auto;color:#fff;text-shadow:0 2px 3px rgba(0,0,0,.35)"><span style="display:block;font-size:min(12vh,76px);line-height:1.1">🧺</span>${b[2]}</button>`).join('')}</div></div>`);
  say(t[1]+'، نحطها في أنهي سلة؟');
  m.querySelectorAll('.play button').forEach(x=>x.onclick=()=>{
    if(x.dataset.k===t[2]){x.style.transform='scale(1.1)';cheer('صح! '+t[1]+' لونها '+B.find(b=>b[0]===t[2])[2]);NEXT(G.sortcol,2800);}
    else{sfx.no();say('لأ، بص على اللون تاني');x.style.opacity='.5';}});
};
/* ---------- body parts ---------- */
G.body=function(){
  setView('game');
  const BP=[['👁️','العين','بنشوف بيها'],['👂','الودن','بنسمع بيها'],['👃','المناخير','بنشم بيها'],['👄','البُق','بناكل ونتكلم بيه'],['✋','الإيد','بنمسك بيها'],['🦶','الرجل','بنمشي بيها'],['🦷','السنان','بنمضغ بيها']];
  const t=PICK('body',BP);const o=shuffle([t].concat(shuffle(BP.filter(x=>x!==t)).slice(0,2)));
  const asks=PICK('body_q',[0,1]);const q=asks?('إحنا '+t[2]+'. دي إيه؟'):('فين '+t[1]+'؟');
  const m=shell('جسمي',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>${q}</span></div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:24px 12px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff,#ffe1c7);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:14px 26px;font-size:26px;min-width:170px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(20vh,130px);line-height:1.1">${x[0]}</span>${x[1]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x===t){b.style.transform='scale(1.08)';cheer('صح! '+t[1]+'، '+t[2]);NEXT(G.body,2800);}
    else{sfx.no();say('دي '+x[1]+'. '+x[2]);b.style.opacity='.5';}});
};
/* ---------- what number comes next? ---------- */
G.nextnum=function(){
  setView('game');
  const st=PICK('nextnum',[1,2,3,4,5,6,7]);const seq=[st,st+1,st+2],ans=st+3;
  const o=shuffle([ans].concat(shuffle([1,2,3,4,5,6,7,8,9,10].filter(x=>x!==ans&&!seq.includes(x))).slice(0,2)));
  const box=(v,q)=>`<span style="display:inline-flex;align-items:center;justify-content:center;width:min(16vh,100px);height:min(16vh,100px);border-radius:24px;background:${q?'#fff6d8':'#fff'};box-shadow:0 6px 0 rgba(0,0,0,.12);font:400 min(12vh,76px)/1 L;color:#2F7BE0;border:${q?'4px dashed #ffb84d':'none'}">${q?'؟':AR[v]}</span>`;
  const m=shell('الرقم اللي بعده',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_a')}" alt=""><span>${NUMW[seq[0]]}، ${NUMW[seq[1]]}، ${NUMW[seq[2]]}... وبعدين؟</span></div><div style="display:flex;gap:14px;justify-content:center;padding:14px">${seq.map(v=>box(v)).join('')}${box(0,1)}</div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${o.map(v=>`<button data-v="${v}" style="background:linear-gradient(#e6f7ff,#7cc8ff);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:6px 30px;font:400 min(14vh,90px)/1.2 L;min-width:130px;height:auto;flex:0 0 auto;color:#14304a">${AR[v]}</button>`).join('')}</div></div>`);
  say(NUMW[seq[0]]+'، '+NUMW[seq[1]]+'، '+NUMW[seq[2]]+'... وبعدين؟');
  m.querySelectorAll('.play button').forEach(x=>x.onclick=()=>{
    if(+x.dataset.v===ans){x.style.transform='scale(1.1)';cheer('صح! بعد '+NUMW[seq[2]]+' ييجي '+NUMW[ans]);NEXT(G.nextnum,2800);}
    else{sfx.no();say('عِدّ تاني من الأول');x.style.opacity='.5';}});
};
/* ---------- where does the animal live? ---------- */
G.homes=function(){
  setView('game');
  const HM=[['🐟','السمكة','🌊','البحر'],['🐦','العصفورة','🪺','العش'],['🐒','القرد','🌳','الشجرة'],['🐪','الجمل','🏜️','الصحرا'],['🐧','البطريق','🧊','التلج'],['🐄','البقرة','🏡','المزرعة'],['🐝','النحلة','🌻','الورد']];
  const t=PICK('homes',HM);const o=shuffle([t].concat(shuffle(HM.filter(x=>x!==t)).slice(0,2)));
  const q=t[1]+' بتعيش فين؟';
  const m=shell('بيت مين؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>${q}</span></div><div style="text-align:center;font-size:min(22vh,150px);line-height:1.1;padding:6px">${t[0]}</div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff,#d8f5e0);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:10px 26px;font-size:26px;min-width:160px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(16vh,110px);line-height:1.1">${x[2]}</span>${x[3]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x===t){b.style.transform='scale(1.08)';cheer('صح! '+t[1]+' بتعيش في '+t[3]);NEXT(G.homes,2800);}
    else{sfx.no();say('لأ، دي '+x[3]+'. '+t[1]+' بتعيش فين؟');b.style.opacity='.5';}});
};
/* ---------- which tool do we use? ---------- */
G.tools=function(){
  setView('game');
  const TL=[['✂️','المقص','نقص الورق'],['✏️','القلم','نكتب ونرسم'],['🥄','المعلقة','ناكل الشوربة'],['🪥','فرشة السنان','نغسل سناننا'],['🧹','المقشة','نكنس الأرض'],['🔑','المفتاح','نفتح الباب'],['☂️','الشمسية','نستخبى من المطر'],['🧽','السفنجة','نغسل الأطباق']];
  const t=PICK('tools',TL);const o=shuffle([t].concat(shuffle(TL.filter(x=>x!==t)).slice(0,2)));
  const q='عايزين '+t[2]+'. نستعمل إيه؟';
  const m=shell('نستعمل إيه؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_a')}" alt=""><span>${q}</span></div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:24px 12px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff,#ffe9b0);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:14px 26px;font-size:26px;min-width:170px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(20vh,130px);line-height:1.1">${x[0]}</span>${x[1]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x===t){b.style.transform='scale(1.08)';cheer('صح! بـ'+t[1]+' '+t[2]);NEXT(G.tools,2800);}
    else{sfx.no();say('ده '+x[1]+'، بيه '+x[2]);b.style.opacity='.5';}});
};
/* ---------- dice dots: how many? ---------- */
G.dice=function(){
  setView('game');
  const n=PICK('dice',[1,2,3,4,5,6]);
  const L={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[n];
  const face=`<div style="position:relative;width:min(34vh,220px);height:min(34vh,220px);background:#fff;border-radius:30px;box-shadow:0 8px 0 rgba(0,0,0,.15);margin:8px auto">${L.map(i=>`<i style="position:absolute;left:${[22,50,78][i%3]}%;top:${[22,50,78][Math.floor(i/3)]}%;width:19%;height:19%;transform:translate(-50%,-50%);border-radius:50%;background:#E8453C"></i>`).join('')}</div>`;
  const o=shuffle([n].concat(shuffle([1,2,3,4,5,6].filter(x=>x!==n)).slice(0,2)));
  const m=shell('الزهر',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>الزهر فيه كام نقطة؟</span></div>${face}<div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${o.map(v=>`<button data-v="${v}" style="background:linear-gradient(#fff3f0,#ffb3a8);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:6px 30px;font:400 min(14vh,90px)/1.2 L;min-width:130px;height:auto;flex:0 0 auto;color:#14304a">${AR[v]}</button>`).join('')}</div></div>`);
  say('الزهر فيه كام نقطة؟');
  m.querySelectorAll('.play button').forEach(x=>x.onclick=()=>{
    if(+x.dataset.v===n){x.style.transform='scale(1.1)';cheer('صح! '+NUMW[n]);NEXT(G.dice,2800);}
    else{sfx.no();say('عُدّ النقط تاني');x.style.opacity='.5';}});
};
/* ---------- who is faster / slower? ---------- */
G.fast=function(){
  setView('game');
  const SP=[['🐌','الحلزونة',1],['🐢','السلحفاية',2],['🚶','الماشي',3],['🐇','الأرنب',5],['🐎','الحصان',6],['🚗','العربية',7],['🐆','الفهد',8],['✈️','الطيارة',9],['🚀','الصاروخ',10]];
  const pair=PICK('fast',[[0,4],[1,6],[2,8],[1,3],[0,7],[3,5],[2,6],[4,7],[1,5],[0,8],[3,6]]).map(i=>SP[i]);
  const askFast=PICK('fast_q',[1,0]);const o=shuffle(pair.slice());
  const t=askFast?(pair[0][2]>pair[1][2]?pair[0]:pair[1]):(pair[0][2]<pair[1][2]?pair[0]:pair[1]);
  const q=askFast?'مين أسرع؟':'مين أبطأ؟';
  const m=shell('سريع ولا بطيء',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>${q}</span></div><div class="play" style="display:flex;gap:30px;justify-content:center;align-items:flex-start;padding:24px 12px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff,#d6ecff);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:14px 30px;font-size:28px;min-width:200px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(24vh,150px);line-height:1.1">${x[0]}</span>${x[1]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x===t){b.style.transform='scale(1.08)';cheer('صح! '+t[1]+(askFast?' أسرع':' أبطأ'));NEXT(G.fast,2800);}
    else{sfx.no();say(askFast?'لأ، '+x[1]+' أبطأ':'لأ، '+x[1]+' أسرع');b.style.opacity='.5';}});
};
/* ---------- sink or float? ---------- */
G.float=function(){
  setView('game');
  const IT=[['🦆','البطة',1],['🪨','الحجر',0],['⚽','الكورة',1],['🔑','المفتاح',0],['🍃','الورقة',1],['🪙','العملة',0],['🔨','الشاكوش',0],['🛶','المركب',1],['🥄','المعلقة',0]];
  const t=PICK('float',IT);const q=t[1]+' في المية... تطفو ولا تغطس؟';
  const B=[[1,'🛟','تطفو','#d6f5ff,#7cc8ff'],[0,'⚓','تغطس','#e8e2ff,#a99bff']];
  const m=shell('تطفو ولا تغطس؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>${q}</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1;padding:6px">${t[0]}</div><div class="play" style="display:flex;gap:30px;justify-content:center;align-items:flex-start;padding:12px">${B.map(b=>`<button data-v="${b[0]}" style="background:linear-gradient(${b[3]});border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:10px 30px;font-size:30px;min-width:190px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(14vh,90px);line-height:1.1">${b[1]}</span>${b[2]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{
    if(+b.dataset.v===t[2]){b.style.transform='scale(1.08)';cheer('صح! '+t[1]+(t[2]?' خفيفة وبتطفو':' تقيلة وبتغطس'));NEXT(G.float,2800);}
    else{sfx.no();say('فكّر تاني');b.style.opacity='.5';}});
};
/* ---------- above / below / next to ---------- */
G.updown=function(){
  setView('game');
  const OB=[['⚽','الكورة'],['🐱','القطة'],['🧸','الدبدوب'],['🐦','العصفورة']];
  const pos=PICK('updown',[['فوق',0],['تحت',1],['جنب',2]]);const ob=PICK('updown_o',OB);
  const scene=k=>{const S='line-height:1;position:absolute;';const box=`<span style="${S}font-size:min(16vh,100px);left:40%;top:56%;transform:translate(-50%,-50%)">🪑</span>`;
    const p=[`font-size:min(9vh,56px);left:40%;top:3%;transform:translateX(-50%)`,`font-size:min(6vh,38px);left:40%;top:70%;transform:translateX(-50%)`,`font-size:min(9vh,56px);left:86%;top:56%;transform:translate(-50%,-50%)`][k];
    return `<div style="position:relative;width:min(38vh,230px);height:min(38vh,230px);background:#fff;border-radius:26px;box-shadow:0 6px 0 rgba(0,0,0,.12)">${box}<span style="${S}${p}">${ob[0]}</span></div>`;};
  const q=ob[1]+' '+pos[0]+' الكرسي... فين؟';
  const o=shuffle([0,1,2]);
  const m=shell('فوق ولا تحت',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>${q}</span></div><div class="play" style="display:flex;gap:20px;justify-content:center;align-items:flex-start;padding:24px 12px">${o.map(k=>`<button data-k="${k}" style="background:linear-gradient(#e6f7ff,#b8e2ff);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:12px;height:auto;flex:0 0 auto">${scene(k)}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;
    if(k===pos[1]){b.style.transform='scale(1.08)';cheer('صح! '+ob[1]+' '+pos[0]+' الكرسي');NEXT(G.updown,2800);}
    else{sfx.no();say('دي '+['فوق','تحت','جنب'][k]+' الكرسي');b.style.opacity='.5';}});
};
/* ---------- healthy or not? ---------- */
G.healthy=function(){
  setView('game');
  const FD=[['🥕','الجزر',1],['🍎','التفاحة',1],['🥦','البروكلي',1],['🥛','اللبن',1],['🍌','الموزة',1],['🥚','البيضة',1],['💧','المية',1],['🍭','المصاصة',0],['🍟','البطاطس المحمرة',0],['🥤','الحاجة الساقعة',0],['🍬','البونبون',0],['🍩','الدونات',0]];
  const t=PICK('healthy',FD);const q=t[1]+'... أكل صحي ولا قليل منه بس؟';
  const B=[[1,'💪','صحي، ناكل منه كتير','#dff7e4,#7ee0a0'],[0,'🤏','قليل منه بس','#fff0dc,#ffc27a']];
  const m=shell('صحي ولا لأ؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>${q}</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1;padding:6px">${t[0]}</div><div class="play" style="display:flex;gap:30px;justify-content:center;align-items:flex-start;padding:12px">${B.map(b=>`<button data-v="${b[0]}" style="background:linear-gradient(${b[3]});border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:10px 26px;font-size:24px;min-width:190px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(14vh,90px);line-height:1.1">${b[1]}</span>${b[2]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{
    if(+b.dataset.v===t[2]){b.style.transform='scale(1.08)';cheer(t[2]?'صح! '+t[1]+' صحي وبيقوّينا':'صح! '+t[1]+' حتة صغيرة بس');NEXT(G.healthy,2800);}
    else{sfx.no();say('فكّر تاني');b.style.opacity='.5';}});
};
/* ---------- fly, swim or walk? ---------- */
G.moves=function(){
  setView('game');
  const AN=[['🦅','النسر',0],['🦋','الفراشة',0],['🐦','العصفورة',0],['🐝','النحلة',0],['🐟','السمكة',1],['🐬','الدلفين',1],['🐙','الأخطبوط',1],['🐳','الحوت',1],['🐘','الفيل',2],['🐄','البقرة',2],['🦒','الزرافة',2],['🐕','الكلب',2]];
  const t=PICK('moves',AN);const q=t[1]+' بيتحرك إزاي؟';
  const B=[[0,'🪽','بيطير','#e6f7ff,#9fd8ff'],[1,'🌊','بيعوم','#dff4ff,#7cb8ff'],[2,'🦶','بيمشي','#fff3dc,#ffd08a']];
  const m=shell('بيطير ولا بيعوم؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>${q}</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1;padding:6px">${t[0]}</div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${B.map(b=>`<button data-v="${b[0]}" style="background:linear-gradient(${b[3]});border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:10px 24px;font-size:28px;min-width:160px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(14vh,90px);line-height:1.1">${b[1]}</span>${b[2]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{
    if(+b.dataset.v===t[2]){b.style.transform='scale(1.08)';cheer('صح! '+t[1]+' '+['بيطير في السما','بيعوم في المية','بيمشي على الأرض'][t[2]]);NEXT(G.moves,2800);}
    else{sfx.no();say('فكّر تاني. '+q);b.style.opacity='.5';}});
};
/* ---------- what shape is it? ---------- */
G.shapeof=function(){
  setView('game');
  const IT=[['⚽','الكورة',0],['🍩','الدونات',0],['🕐','الساعة',0],['🍪','البسكوتة',0],['🍕','حتة البيتزا',1],['📐','المسطرة المثلثة',1],['⛺','الخيمة',1],['🎁','الهدية',2],['🧊','مكعب التلج',2]];
  const t=PICK('shapeof',IT);const q=t[1]+' شكلها إيه؟';
  const SH=[[0,'<span style="display:block;width:min(13vh,84px);height:min(13vh,84px);border-radius:50%;background:#2F7BE0;margin:auto"></span>','دايرة'],[1,'<span style="display:block;width:0;height:0;border-left:min(7vh,46px) solid transparent;border-right:min(7vh,46px) solid transparent;border-bottom:min(12vh,80px) solid #E8453C;margin:auto"></span>','مثلث'],[2,'<span style="display:block;width:min(12vh,78px);height:min(12vh,78px);background:#3DBB6C;border-radius:8px;margin:auto"></span>','مربع']];
  const o=shuffle(SH.slice());
  const m=shell('شكلها إيه؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_a')}" alt=""><span>${q}</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1;padding:6px">${t[0]}</div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${o.map(s=>`<button data-v="${s[0]}" style="background:linear-gradient(#fff,#eef3ff);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:16px 26px 10px;font-size:28px;min-width:160px;height:auto;flex:0 0 auto;color:#14304a">${s[1]}<span style="display:block;margin-top:8px">${s[2]}</span></button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{
    if(+b.dataset.v===t[2]){b.style.transform='scale(1.08)';cheer('صح! '+t[1]+' شكلها '+SH[t[2]][2]);NEXT(G.shapeof,2800);}
    else{sfx.no();say('ده '+SH[+b.dataset.v][2]+'. بص تاني');b.style.opacity='.5';}});
};
/* ---------- longest / shortest ---------- */
G.long=function(){
  setView('game');
  const C2=['#E8453C','#2F7BE0','#3DBB6C','#FFB020','#9B6BFF'];
  const L=shuffle(PICK('long',[[30,60,90],[40,70,95],[25,55,85],[35,65,100],[20,50,80]]).slice());
  const askLong=PICK('long_q',[1,0]);const win=L.indexOf(askLong?Math.max(...L):Math.min(...L));
  const q=askLong?'أنهي قلم أطول؟':'أنهي قلم أقصر؟';const cs=shuffle(C2.slice()).slice(0,3);
  const pen=(w,c)=>`<span style="display:flex;align-items:center;width:${w}%;height:min(7vh,44px);margin:0 auto 0 0"><span style="flex:1;height:100%;background:${c};border-radius:10px 0 0 10px"></span><span style="width:0;height:0;border-top:min(3.5vh,22px) solid transparent;border-bottom:min(3.5vh,22px) solid transparent;border-left:min(5vh,32px) solid #f2c48d"></span></span>`;
  const m=shell('أطول ولا أقصر',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_a')}" alt=""><span>${q}</span></div><div class="play" style="display:flex;flex-direction:column;gap:16px;align-items:stretch;padding:18px 6%">${L.map((w,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff,#eef3ff);border-radius:24px;box-shadow:0 6px 0 rgba(0,0,0,.14);padding:14px 18px;height:auto;flex:0 0 auto;direction:ltr">${pen(w,cs[i])}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{
    if(+b.dataset.i===win){b.style.transform='scale(1.04)';cheer(askLong?'صح! ده الأطول':'صح! ده الأقصر');NEXT(G.long,2800);}
    else{sfx.no();say('بص كويس. '+q);b.style.opacity='.5';}});
};
/* ---------- living or not? ---------- */
G.alive=function(){
  setView('game');
  const IT=[['🐶','الكلب',1],['🌳','الشجرة',1],['🐟','السمكة',1],['🐥','الكتكوت',1],['🌻','الوردة',1],['🐢','السلحفاية',1],['🪨','الحجر',0],['🚗','العربية',0],['🪑','الكرسي',0],['⚽','الكورة',0],['🧸','الدبدوب',0],['📺','التليفزيون',0]];
  const t=PICK('alive',IT);const q=t[1]+'... حي ولا مش حي؟';
  const B=[[1,'🌱','حي، بيكبر','#dff7e4,#7ee0a0'],[0,'🪨','مش حي','#eceff3,#c3ccd8']];
  const m=shell('حي ولا مش حي؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>${q}</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1;padding:6px">${t[0]}</div><div class="play" style="display:flex;gap:30px;justify-content:center;align-items:flex-start;padding:12px">${B.map(b=>`<button data-v="${b[0]}" style="background:linear-gradient(${b[3]});border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:10px 26px;font-size:26px;min-width:190px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(14vh,90px);line-height:1.1">${b[1]}</span>${b[2]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{
    if(+b.dataset.v===t[2]){b.style.transform='scale(1.08)';cheer(t[2]?'صح! '+t[1]+' حي، بياكل ويشرب ويكبر':'صح! '+t[1]+' مش حي، ما بياكلش ولا بيكبر');NEXT(G.alive,3000);}
    else{sfx.no();say('فكّر: هو بياكل ويكبر؟');b.style.opacity='.5';}});
};
/* ---------- weather words ---------- */
G.weather=function(){
  setView('game');
  const W=[['☀️','الشمس','الجو مشمس'],['🌧️','المطر','الدنيا بتمطر'],['❄️','التلج','الجو ساقع وفي تلج'],['💨','الهوا','في هوا جامد'],['⛈️','الرعد','في رعد وبرق'],['🌈','قوس قزح','طلع قوس قزح'],['☁️','السحاب','الدنيا مغيّمة']];
  const t=PICK('weather',W);const o=shuffle([t].concat(shuffle(W.filter(x=>x!==t)).slice(0,2)));
  const q='فين '+t[1]+'؟';
  const m=shell('الجو',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>${q}</span></div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:24px 12px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#e9f6ff,#bfe3ff);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:16px 26px;min-width:170px;height:auto;flex:0 0 auto"><span style="display:block;font-size:min(22vh,140px);line-height:1.1">${x[0]}</span></button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x===t){b.style.transform='scale(1.08)';cheer('صح! '+t[2]);NEXT(G.weather,2800);}
    else{sfx.no();say('ده '+x[1]+'. '+q);b.style.opacity='.5';}});
};
/* ---------- which one has wheels? ---------- */
G.wheels=function(){
  setView('game');
  const YES=[['🚲','العجلة'],['🚗','العربية'],['🚌','الأتوبيس'],['🛴','السكوتر'],['🚜','الجرار'],['🛒','عربية السوبر ماركت'],['🚂','القطر']];
  const NO=[['🐴','الحصان'],['🪑','الكرسي'],['⛵','المركب'],['🦆','البطة'],['🛏️','السرير'],['🐘','الفيل'],['🎈','البلونة'],['🌳','الشجرة']];
  const t=PICK('wheels',YES);const o=shuffle([t].concat(shuffle(NO.slice()).slice(0,2)));
  const q='مين فيهم عنده عجل؟';
  const m=shell('مين عنده عجل؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>${q}</span></div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:24px 12px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff,#ffe9c4);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:14px 26px;font-size:26px;min-width:170px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(20vh,130px);line-height:1.1">${x[0]}</span>${x[1]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x===t){b.style.transform='scale(1.08)';cheer('صح! '+t[1]+' عنده عجل بيلف');NEXT(G.wheels,2800);}
    else{sfx.no();say(x[1]+' ما عندوش عجل');b.style.opacity='.5';}});
};
/* ---------- which picture starts with this letter? ---------- */
G.starts=function(){
  setView('game');
  const t=PICK('starts',LET);const o=shuffle([t].concat(shuffle(LET.filter(x=>x!==t)).slice(0,2)));
  const q='أنهي صورة بتبدأ بحرف '+LNAME[t[0]]+'؟';
  const m=shell('بيبدأ بالحرف',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>${q}</span></div><div style="text-align:center;font:400 min(20vh,130px)/1.1 L;color:#9B6BFF;padding:4px">${t[0]}</div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff,#efe6ff);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:14px 26px;min-width:160px;height:auto;flex:0 0 auto"><span style="display:block;font-size:min(17vh,110px);line-height:1.1">${x[2]}</span></button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x===t){b.style.transform='scale(1.08)';cheer('صح! '+t[0]+'... '+t[1]);NEXT(G.starts,2800);}
    else{sfx.no();say('ده '+x[1]+'، بيبدأ بحرف '+LNAME[x[0]]);b.style.opacity='.5';}});
};
/* ---------- first / second / third ---------- */
G.ordinal=function(){
  setView('game');
  const AN=[['🐶','الكلب'],['🐱','القطة'],['🐰','الأرنب'],['🐻','الدب'],['🐸','الضفدعة'],['🦁','الأسد'],['🐧','البطريق'],['🐵','القرد']];
  const row=shuffle(AN.slice()).slice(0,3);const k=PICK('ordinal',[0,1,2]);
  const ON=['الأول','التاني','التالت'];const q='مين '+ON[k]+' في الطابور؟';
  const m=shell('الأول والتاني',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_a')}" alt=""><span>${q}</span></div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${row.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff,#e6f7ff);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:14px 22px;min-width:150px;height:auto;flex:0 0 auto"><span style="display:block;font-size:min(5vh,28px);line-height:1.3;min-height:1.3em;margin-bottom:6px;color:#2F7BE0">${i===0?'🏁 البداية':''}</span><span style="display:block;font-size:min(18vh,116px);line-height:1.1">${x[0]}</span></button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;
    if(i===k){b.style.transform='scale(1.08)';cheer('صح! '+row[k][1]+' هو '+ON[k]);NEXT(G.ordinal,2800);}
    else{sfx.no();say('ده '+ON[i]+'. عِدّ من البداية');b.style.opacity='.5';}});
};
/* ---------- take away: how many are left? ---------- */
G.takeaway=function(){
  setView('game');
  const [a,b]=PICK('takeaway',[[2,1],[3,1],[3,2],[4,1],[4,2],[4,3],[5,1],[5,2],[5,3],[5,4]]);const n=a-b;
  const it=PICK('takeaway_it',['🍎','🍌','🍪','🍓','🧁','🍊']);
  const o=shuffle([n].concat(shuffle([0,1,2,3,4].filter(x=>x!==n)).slice(0,2)));
  const items=Array.from({length:a},(_,i)=>`<span style="position:relative;display:inline-block;${i>=n?'opacity:.35':''}">${it}${i>=n?'<span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#E8453C;font-size:.9em">✖</span>':''}</span>`).join('');
  const q='كان في '+NUMW[a]+'، ديدي كلت '+NUMW[b]+'... فضل كام؟';
  const m=shell('فضل كام؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>${q}</span></div><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;font-size:min(13vh,84px);line-height:1.1;padding:10px">${items}</div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${o.map(v=>`<button data-v="${v}" style="background:linear-gradient(#fff3e0,#ffc27a);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:6px 30px;font:400 min(14vh,90px)/1.2 L;min-width:130px;height:auto;flex:0 0 auto;color:#14304a">${AR[v]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(x=>x.onclick=()=>{
    if(+x.dataset.v===n){x.style.transform='scale(1.1)';cheer('صح! فضل '+NUMW[n]);NEXT(G.takeaway,2800);}
    else{sfx.no();say('عِدّ اللي من غير علامة');x.style.opacity='.5';}});
};
/* ---------- tap from smallest to biggest ---------- */
G.sizeorder=function(){
  setView('game');
  const it=PICK('sizeorder',['🐻','🍎','⭐','🐟','🎈','🌻','🚗','🐥']);
  const SZ=[[0,'min(9vh,56px)'],[1,'min(15vh,96px)'],[2,'min(22vh,140px)']];
  const o=shuffle(SZ.slice());let next=0;
  const q='دوس من الصغير للكبير';
  const m=shell('من الصغير للكبير',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>${q}</span></div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:24px 12px">${o.map(s=>`<button data-k="${s[0]}" style="background:linear-gradient(#fff,#e6f7ff);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:8px;width:min(26vh,170px);height:min(30vh,190px);flex:0 0 auto;position:relative;display:flex;align-items:flex-end;justify-content:center"><span style="display:block;font-size:${s[1]};line-height:1.1">${it}</span><b class="n" style="position:absolute;top:-14px;right:-10px;background:#3DBB6C;color:#fff;border-radius:50%;width:44px;height:44px;line-height:44px;font-size:26px;display:none"></b></button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;if(b.dataset.done)return;
    if(k===next){b.dataset.done=1;const n=b.querySelector('.n');n.textContent=AR[next+1];n.style.display='block';sfx.pop();say(['الصغير','اللي بعده','الكبير'][next]);next++;
      if(next===3){cheer('برافو! من الصغير للكبير');NEXT(G.sizeorder,2800);}}
    else{sfx.no();say(next===0?'دوّر على الأصغر':'دوّر على اللي أكبر منه شوية');}});
};
/* ---------- open or closed? ---------- */
G.openclose=function(){
  setView('game');
  const IT=[['📖','الكتاب',1],['📕','الكتاب',0],['🔓','القفل',1],['🔒','القفل',0],['☂️','الشمسية',1],['🌂','الشمسية',0],['😮','البُق',1],['🤐','البُق',0],['📬','صندوق البريد',1],['📪','صندوق البريد',0]];
  const t=PICK('openclose',IT);const q=t[1]+'... مفتوح ولا مقفول؟';
  const B=[[1,'👐','مفتوح','#dff7e4,#7ee0a0'],[0,'✊','مقفول','#ffe6e3,#ff9e8f']];
  const m=shell('مفتوح ولا مقفول؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_a')}" alt=""><span>${q}</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1;padding:6px">${t[0]}</div><div class="play" style="display:flex;gap:30px;justify-content:center;align-items:flex-start;padding:12px">${B.map(b=>`<button data-v="${b[0]}" style="background:linear-gradient(${b[3]});border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:10px 30px;font-size:30px;min-width:180px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(12vh,76px);line-height:1.1">${b[1]}</span>${b[2]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{
    if(+b.dataset.v===t[2]){b.style.transform='scale(1.08)';cheer('صح! '+t[1]+(t[2]?' مفتوح':' مقفول'));NEXT(G.openclose,2600);}
    else{sfx.no();say('بص تاني كويس');b.style.opacity='.5';}});
};
/* ---------- where is the ball? (cups) ---------- */
G.cups=function(){
  setView('game');
  const swaps=PICK('cups',[1,2,2,3]);let ball=R(3);let busy=true;
  const X=['10%','40%','70%'];let pos=[0,1,2];
  const m=shell('الكورة فين؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>ركّز! الكورة تحت أنهي كوباية؟</span></div><div id="cz" style="position:relative;height:min(42vh,260px);max-width:720px;margin:10px auto">${[0,1,2].map(i=>`<button data-c="${i}" style="position:absolute;left:${X[i]};top:0;width:20%;height:100%;background:none;box-shadow:none;border:none;padding:0;transition:left .45s,transform .35s;display:flex;flex-direction:column;align-items:center;justify-content:flex-end"><span class="cup" style="font-size:min(20vh,128px);line-height:1;transition:transform .35s;display:block">🥤</span><span class="bl" style="font-size:min(9vh,56px);line-height:1;visibility:hidden">⚽</span></button>`).join('')}</div></div>`);
  const btn=i=>m.querySelector(`[data-c="${i}"]`);
  const lift=(i,up)=>{btn(i).querySelector('.cup').style.transform=up?'translateY(-45%)':'';btn(i).querySelector('.bl').style.visibility=(up&&i===ball)?'visible':'hidden';};
  say('شوف الكورة فين');
  lift(ball,true);
  setTimeout(()=>{lift(ball,false);let k=0;
    const doSwap=()=>{if(!document.contains(m))return;if(k>=swaps){busy=false;say('الكورة فين؟');return;}
      let a=R(3),b=(a+1+R(2))%3;const pa=pos[a];pos[a]=pos[b];pos[b]=pa;btn(a).style.left=X[pos[a]];btn(b).style.left=X[pos[b]];sfx.flip();k++;setTimeout(doSwap,800);};
    setTimeout(doSwap,600);},1600);
  m.querySelectorAll('#cz button').forEach(b=>b.onclick=()=>{if(busy)return;const i=+b.dataset.c;
    if(i===ball){busy=true;lift(i,true);cheer('برافو! لقيت الكورة');NEXT(G.cups,2600);}
    else{sfx.no();lift(i,true);setTimeout(()=>lift(i,false),700);say('مش هنا، جرّب تاني');}});
};
/* ---------- which number is bigger? ---------- */
G.bignum=function(){
  setView('game');
  const [a,b]=PICK('bignum',[[1,2],[2,4],[3,5],[1,4],[2,5],[3,4],[4,6],[2,3],[5,7],[1,3],[6,8],[3,6]]);
  const o=shuffle([a,b]);const big=Math.max(a,b);
  const dots=n=>`<span style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-width:160px;margin:4px auto 0">${Array.from({length:n},()=>'<span style="font-size:min(4.5vh,28px);line-height:1">🔵</span>').join('')}</span>`;
  const q='أنهي رقم أكبر؟';
  const m=shell('أنهي أكبر؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>${q}</span></div><div class="play" style="display:flex;gap:40px;justify-content:center;align-items:flex-start;padding:20px 12px">${o.map(v=>`<button data-v="${v}" style="background:linear-gradient(#fff,#ffe1f0);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:8px 30px 14px;min-width:170px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font:400 min(20vh,130px)/1.15 L;color:#E8458B">${AR[v]}</span>${dots(v)}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(x=>x.onclick=()=>{const v=+x.dataset.v;
    if(v===big){x.style.transform='scale(1.1)';cheer('صح! '+NUMW[big]+' أكبر من '+NUMW[a+b-big]);NEXT(G.bignum,2800);}
    else{sfx.no();say(NUMW[v]+' أصغر. عِدّ النقط');x.style.opacity='.5';}});
};
/* ---------- what colour is it? ---------- */
G.whatcolor=function(){
  setView('game');
  const IT=[['🍌','الموزة','#FFC928'],['🍓','الفراولة','#E8453C'],['🥒','الخيارة','#3DBB6C'],['🍊','البرتقانة','#FF8A1F'],['🍆','الباذنجانة','#9B6BFF'],['🐸','الضفدعة','#3DBB6C'],['🐷','الخنزير الصغير','#FF6FA8'],['🌻','عباد الشمس','#FFC928'],['🍅','الطماطماية','#E8453C'],['🥕','الجزراية','#FF8A1F'],['🌸','الوردة','#FF6FA8'],['🐻','الدبدوب','#8a5a3c'],['💧','نقطة المية','#2F7BE0'],['🍇','العنب','#9B6BFF']];
  const t=PICK('whatcolor',IT.filter(x=>x[0]!=='🐷'));const right=COLS.find(c=>c[0]===t[2]);
  const o=shuffle([right].concat(shuffle(COLS.filter(c=>c[0]!==t[2])).slice(0,2)));
  const q='لون '+t[1]+' إيه؟';
  const m=shell('لونه إيه؟',`<div class="panel"><div class="prompt"><img src="${IMG('didi_b')}" alt=""><span>${q}</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1;padding:6px">${t[0]}</div><div class="play" style="display:flex;gap:30px;justify-content:center;align-items:flex-start;padding:12px">${o.map((c,i)=>`<button data-i="${i}" aria-label="${c[1]}" style="background:${c[0]};border:6px solid #fff;border-radius:50%;box-shadow:0 7px 0 rgba(0,0,0,.16);width:min(20vh,130px);height:min(20vh,130px);padding:0;flex:0 0 auto"></button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const c=o[+b.dataset.i];
    if(c===right){b.style.transform='scale(1.12)';cheer('صح! اللون '+right[1]);NEXT(G.whatcolor,2800);}
    else{sfx.no();say('ده '+c[1]+'. بص على '+t[1]+' تاني');b.style.opacity='.5';}});
};
/* ---------- numeral -> pick the group with that many ---------- */
G.groupnum=function(){
  setView('game');
  const n=PICK('groupnum',[1,2,3,4,5,6]);const it=PICK('groupnum_it',['🍎','⭐','🐟','🎈','🐥','🌸','🍓','🚗']);
  const o=shuffle([n].concat(shuffle([1,2,3,4,5,6].filter(x=>x!==n)).slice(0,2)));
  const q='فين '+NUMW[n]+'؟ دوس على المجموعة اللي فيها '+NUMW[n];
  const m=shell('فين الرقم ده؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>${q}</span></div><div style="text-align:center;font:400 min(18vh,116px)/1.1 L;color:#2F7BE0;padding:2px">${AR[n]}</div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${o.map(v=>`<button data-v="${v}" style="background:linear-gradient(#fff,#e6f7ff);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:14px;width:min(34vh,210px);min-height:min(22vh,140px);height:auto;flex:0 0 auto;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-content:center">${Array.from({length:v},()=>`<span style="font-size:min(8vh,50px);line-height:1">${it}</span>`).join('')}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(x=>x.onclick=()=>{const v=+x.dataset.v;
    if(v===n){x.style.transform='scale(1.08)';cheer('صح! دول '+NUMW[n]);NEXT(G.groupnum,2800);}
    else{sfx.no();say('دول '+NUMW[v]+'. دوّر على '+NUMW[n]);x.style.opacity='.5';}});
};
/* ---------- full / half / empty glass ---------- */
G.fullempty=function(){
  setView('game');
  const L=[[1,'المليانة'],[0.5,'اللي فيها نُص'],[0,'الفاضية']];
  const t=PICK('fullempty',L);const o=shuffle(L.slice());
  const glass=f=>{const top=30,bot=210,lv=bot-(bot-top)*f*0.92;return `<svg viewBox="0 0 160 230" style="width:min(24vh,150px);height:auto;display:block"><clipPath id="gc${f*10}"><path d="M20 20 L140 20 L124 214 L36 214 Z"/></clipPath>${f>0?`<rect x="0" y="${lv}" width="160" height="230" fill="#58b8ff" clip-path="url(#gc${f*10})"/><rect x="0" y="${lv}" width="160" height="8" fill="#9ed8ff" clip-path="url(#gc${f*10})"/>`:''}<path d="M20 20 L140 20 L124 214 L36 214 Z" fill="none" stroke="#5a7a95" stroke-width="7" stroke-linejoin="round"/></svg>`;};
  const q='فين الكوباية '+t[1]+'؟';
  const m=shell('مليانة ولا فاضية؟',`<div class="panel"><div class="prompt"><img src="${IMG('didi_b')}" alt=""><span>${q}</span></div><div class="play" style="display:flex;gap:26px;justify-content:center;align-items:flex-start;padding:24px 12px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff,#eaf6ff);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:16px 22px;height:auto;flex:0 0 auto">${glass(x[0])}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x===t){b.style.transform='scale(1.08)';cheer('صح! دي الكوباية '+t[1]);NEXT(G.fullempty,2800);}
    else{sfx.no();say('دي الكوباية '+x[1]+'. '+q);b.style.opacity='.5';}});
};
/* ---------- find the exact same picture ---------- */
G.twins=function(){
  setView('game');
  const SETS=[['🐶','🐕','🦊','🐺'],['🍎','🍅','🍒','🍓'],['🚗','🚕','🚙','🚓'],['🐱','🐈','🐯','🦁'],['🌸','🌺','🌷','🌹'],['⭐','🌟','✨','💫'],['🐻','🐼','🐨','🐹'],['🍋','🍌','🌽','🍐'],['🐟','🐠','🐡','🐬'],['🎈','🔴','🍎','🏀']];
  const set=PICK('twins',SETS);const t=set[R(set.length)];const o=shuffle(set.slice()).slice(0,3);if(!o.includes(t))o[R(3)]=t;
  const q='دوّر على الصورة اللي زي دي بالظبط';
  const m=shell('لاقي التوأم',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_a')}" alt=""><span>${q}</span></div><div style="text-align:center"><span style="display:inline-block;font-size:min(18vh,116px);line-height:1.1;background:#fff7d6;border:5px dashed #FFC928;border-radius:26px;padding:6px 18px">${t}</span></div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:14px 12px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff,#e6f7ff);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:12px 24px;min-width:150px;height:auto;flex:0 0 auto"><span style="display:block;font-size:min(18vh,116px);line-height:1.1">${x}</span></button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x===t){b.style.transform='scale(1.08)';cheer('برافو! لقيت التوأم');NEXT(G.twins,2600);}
    else{sfx.no();say('قريبة، بس مش زيها بالظبط. بص كويس');b.style.opacity='.5';}});
};
/* ---------- safe to touch or dangerous? ---------- */
G.safeornot=function(){
  setView('game');
  const IT=[['🔥','النار',0],['🔌','الفيشة',0],['🔪','السكينة',0],['💊','الدوا',0],['✂️','المقص الكبير',0],['🧴','الكلور',0],['🍳','الطاسة السخنة',0],['🧸','الدبدوب',1],['📚','الكتاب',1],['⚽','الكورة',1],['🍎','التفاحة',1],['🧩','البازل',1],['🖍️','الألوان',1],['🎈','البلونة',1]];
  const t=PICK('safeornot',IT);const q=t[1]+'... ألعب بيه ولا خطر؟';
  const B=[[1,'✅','ألعب بيه','#dff7e4,#7ee0a0'],[0,'⛔','خطر! ما تمسكش','#ffe6e3,#ff9e8f']];
  const m=shell('آمن ولا خطر؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_a')}" alt=""><span>${q}</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1;padding:6px">${t[0]}</div><div class="play" style="display:flex;gap:30px;justify-content:center;align-items:flex-start;padding:12px">${B.map(b=>`<button data-v="${b[0]}" style="background:linear-gradient(${b[3]});border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:10px 30px;font-size:28px;min-width:190px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(12vh,76px);line-height:1.1">${b[1]}</span>${b[2]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{
    if(+b.dataset.v===t[2]){b.style.transform='scale(1.08)';cheer(t[2]?'صح! '+t[1]+' نلعب بيه عادي':'صح! '+t[1]+' خطر، ما نلمسهوش ونقول لماما');NEXT(G.safeornot,3000);}
    else{sfx.no();say(t[2]?'لأ، ده آمن، نلعب بيه':'لأ! ده خطر، ما نلمسهوش');b.style.opacity='.5';}});
};
/* ---------- which one gives light? ---------- */
G.light=function(){
  setView('game');
  const YES=[['💡','اللمبة'],['🔦','الكشاف'],['🕯️','الشمعة'],['☀️','الشمس'],['🌙','القمر'],['⭐','النجمة'],['🚦','إشارة المرور'],['🏮','الفانوس']];
  const NO=[['🪨','الحجر'],['🧸','الدبدوب'],['🍎','التفاحة'],['📚','الكتاب'],['🥄','المعلقة'],['👟','الجزمة'],['🪑','الكرسي'],['🧦','الشراب']];
  const t=PICK('light',YES);const o=shuffle([t].concat(shuffle(NO.slice()).slice(0,2)));
  const q='مين فيهم بينوّر؟';
  const m=shell('مين بينوّر؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>${q}</span></div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:24px 12px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff,#fff3c4);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.25);padding:14px 26px;font-size:26px;min-width:170px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(20vh,130px);line-height:1.1">${x[0]}</span>${x[1]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x===t){b.style.transform='scale(1.08)';b.style.boxShadow='0 0 40px 14px #ffe66d';cheer('صح! '+t[1]+' بتنوّر');NEXT(G.light,2800);}
    else{sfx.no();say(x[1]+' ما بينوّرش');b.style.opacity='.5';}});
};
/* ---------- tap the numbers in order ---------- */
G.tap123=function(){
  setView('game');
  const N=PICK('tap123',[3,4,5,5,6]);let next=1;
  const nums=shuffle(Array.from({length:N},(_,i)=>i+1));
  const C=['#E8453C','#2F7BE0','#3DBB6C','#FF8A1F','#9B6BFF','#FF6FA8'];
  const q='دوس على الأرقام بالترتيب: واحد، اتنين، تلاتة...';
  const m=shell('رتّب الأرقام',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>${q}</span></div><div class="play" style="display:flex;flex-wrap:wrap;gap:18px;justify-content:center;align-items:flex-start;padding:20px 12px;max-width:760px;margin:auto">${nums.map(v=>`<button data-v="${v}" style="background:${C[v-1]};border:6px solid #fff;border-radius:50%;box-shadow:0 7px 0 rgba(0,0,0,.18);width:min(19vh,120px);height:min(19vh,120px);padding:0;flex:0 0 auto;font:400 min(12vh,76px)/1 L;color:#fff;transition:transform .2s,opacity .3s">${AR[v]}</button>`).join('')}</div></div>`);
  say('دوس على رقم واحد');
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const v=+b.dataset.v;if(b.dataset.done)return;
    if(v===next){b.dataset.done=1;b.style.transform='scale(.8)';b.style.opacity='.35';sfx.pop();say(NUMW[v]);next++;
      if(next>N){cheer('برافو! عدّيت لحد '+NUMW[N]);NEXT(G.tap123,2800);}}
    else{sfx.no();say('دوّر على رقم '+NUMW[next]);}});
};
/* ---------- sweet, salty or sour? ---------- */
G.taste=function(){
  setView('game');
  const IT=[['🍰','التورتة',0],['🍫','الشوكولاتة',0],['🍯','العسل',0],['🍬','البونبون',0],['🍦','الآيس كريم',0],['🍉','البطيخ',0],['🍋','اللمونة',2],['🍏','التفاحة الخضرا',2],['🧂','الملح',1],['🥨','البريتزل',1],['🍟','البطاطس المقلية',1],['🧀','الجبنة',1]];
  const t=PICK('taste',IT);const q='طعم '+t[1]+' إيه؟';
  const B=[[0,'😋','حلو','#ffe1f0,#ff8fb8'],[1,'🧂','مالح','#e6f1ff,#9fc6ff'],[2,'😖','حامض','#fff6c4,#ffd166']];
  const m=shell('طعمه إيه؟',`<div class="panel"><div class="prompt"><img src="${IMG('didi_b')}" alt=""><span>${q}</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1;padding:6px">${t[0]}</div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${B.map(b=>`<button data-v="${b[0]}" style="background:linear-gradient(${b[3]});border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:10px 26px;font-size:28px;min-width:150px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(11vh,70px);line-height:1.1">${b[1]}</span>${b[2]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{
    if(+b.dataset.v===t[2]){b.style.transform='scale(1.08)';cheer('صح! '+t[1]+' طعمها '+B[t[2]][2]);NEXT(G.taste,2800);}
    else{sfx.no();say('دوق تاني بخيالك... '+q);b.style.opacity='.5';}});
};
/* ---------- who is peeking? (half picture) ---------- */
G.peek=function(){
  setView('game');
  const AN=[['🐶','الكلب'],['🐱','القطة'],['🐰','الأرنب'],['🐻','الدب'],['🦁','الأسد'],['🐸','الضفدعة'],['🐵','القرد'],['🐷','الخنزير الصغير'],['🐮','البقرة'],['🐔','الفرخة'],['🐧','البطريق'],['🐘','الفيل'],['🦒','الزرافة'],['🐟','السمكة']].filter(x=>x[0]!=='🐷');
  const t=PICK('peek',AN);const o=shuffle([t].concat(shuffle(AN.filter(x=>x!==t)).slice(0,2)));
  const side=R(2)?'inset(0 50% 0 0)':'inset(0 0 0 50%)';
  const q='مين بيستخبّى ورا الحيطة؟';
  const m=shell('مين بيستخبّى؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>${q}</span></div><div style="display:flex;justify-content:center;padding:6px"><div id="pk" style="position:relative;width:min(26vh,170px);height:min(26vh,170px);border-radius:24px;background:#fff7d6;overflow:hidden;box-shadow:inset 0 0 0 5px #FFC928"><span id="pe" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:min(21vh,136px);line-height:1;clip-path:${side};transition:clip-path .5s">${t[0]}</span></div></div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff,#e6f7ff);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:10px 22px;font-size:24px;min-width:150px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(13vh,84px);line-height:1.1">${x[0]}</span>${x[1]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x===t){b.style.transform='scale(1.08)';m.querySelector('#pe').style.clipPath='inset(0 0 0 0)';cheer('صح! ده '+t[1]);NEXT(G.peek,2800);}
    else{sfx.no();say('لأ، مش '+x[1]+'. بص كويس');b.style.opacity='.5';}});
};
/* ---------- little piano (free play + a short song) ---------- */
G.piano=function(){
  setView('game');
  const K=[['دو',262,'#E8453C'],['ري',294,'#FF8A1F'],['مي',330,'#FFC928'],['فا',349,'#3DBB6C'],['صول',392,'#2F7BE0'],['لا',440,'#9B6BFF'],['سي',494,'#FF6FA8']];
  const SONG=[0,0,4,4,5,5,4,3,3,2,2,1,1,0];
  const m=shell('البيانو',`<div class="panel"><div class="prompt"><img src="${IMG('didi_b')}" alt=""><span>العب مزيكا! دوس على الألوان</span></div><div class="play" style="direction:ltr;display:flex;gap:10px;justify-content:center;align-items:flex-start;padding:18px 8px">${K.map((k,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff 0%,${k[2]} 70%);border:4px solid #fff;border-radius:0 0 22px 22px;box-shadow:0 7px 0 rgba(0,0,0,.18);width:min(11vw,92px);height:min(34vh,220px);padding:0 0 12px;flex:0 0 auto;display:flex;align-items:flex-end;justify-content:center;font-size:24px;color:#fff;text-shadow:0 2px 3px rgba(0,0,0,.35);transition:transform .1s">${k[0]}</button>`).join('')}</div><div style="text-align:center"><button id="song" style="background:linear-gradient(#fff3c4,#ffd166);border-radius:30px;box-shadow:0 6px 0 rgba(0,0,0,.16);padding:10px 30px;font-size:26px;height:auto;color:#14304a">🎵 اسمع أغنية</button></div></div>`);
  const keys=[...m.querySelectorAll('.play button')];
  const play=i=>{CORE.tone([[K[i][1],0,.45]],'triangle',.25);const b=keys[i];b.style.transform='translateY(6px) scale(.97)';setTimeout(()=>b.style.transform='',160);};
  let n=0;
  keys.forEach(b=>b.onclick=()=>{play(+b.dataset.i);n++;if(n===12){cheer('الله! مزيكا حلوة يا فنان');n=0;}});
  m.querySelector('#song').onclick=()=>{SONG.forEach((i,k)=>setTimeout(()=>{if(document.contains(m))play(i);},k*380));};
  say('العب مزيكا! دوس على الألوان');
};
/* ---------- catch the falling fruit ---------- */
G.catchfruit=function(){
  setView('game');
  const F=['🍎','🍌','🍓','🍊','🍇','🍐','🍉','🍒'];const GOAL=5;let got=0,done=false;
  const m=shell('لقّط الفاكهة',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>لقّط ${NUMW[GOAL]} فاكهات قبل ما يقعوا!</span></div><div id="sky" style="position:relative;height:min(50vh,320px);max-width:980px;margin:6px auto;border-radius:24px;background:linear-gradient(#bfe6ff,#eaf8ff);overflow:hidden"><div id="bk" style="position:absolute;bottom:6px;left:50%;transform:translateX(-50%);font-size:min(13vh,84px);line-height:1;background:rgba(255,255,255,.7);border-radius:24px;padding:2px 14px">🧺 <b id="ct" style="font:400 min(10vh,64px)/1 L;color:#2F7BE0">٠</b></div></div></div>`);
  const sky=m.querySelector('#sky'),ct=m.querySelector('#ct');
  say('لقّط '+NUMW[GOAL]+' فاكهات');
  const spawn=()=>{if(done||!document.contains(m))return;
    const b=document.createElement('button');b.textContent=F[R(F.length)];
    b.style.cssText=`position:absolute;top:-90px;left:${8+R(78)}%;font-size:min(13vh,84px);line-height:1;background:none;border:none;box-shadow:none;padding:6px;height:auto;transition:top 4.2s linear`;
    sky.appendChild(b);requestAnimationFrame(()=>requestAnimationFrame(()=>{b.style.top='calc(100% + 10px)';}));
    b.onclick=()=>{if(done||b.dataset.c)return;b.dataset.c=1;got++;ct.textContent=AR[got];sfx.pop();say(NUMW[got]);b.style.transition='transform .3s,opacity .3s';b.style.transform='scale(1.4)';b.style.opacity='0';setTimeout(()=>b.remove(),300);
      if(got>=GOAL){done=true;cheer('برافو! لقّطت '+NUMW[GOAL]+' فاكهات');NEXT(G.catchfruit,3000);}};
    setTimeout(()=>b.remove(),4400);setTimeout(spawn,1100+R(600));};
  setTimeout(spawn,900);
};
/* ---------- move the bunny to the carrot (arrows) ---------- */
G.bunny=function(){
  setView('game');
  const W=4,H=3;let bx,by,cx,cy;
  do{bx=R(W);by=R(H);cx=R(W);cy=R(H);}while(Math.abs(bx-cx)+Math.abs(by-cy)<2);
  const cell=`min(15vh,100px)`;
  const m=shell('وصّل الأرنب',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>وصّل الأرنب للجزرة بالأسهم!</span></div><div style="display:flex;gap:26px;justify-content:center;align-items:center;flex-wrap:wrap;padding:8px;direction:ltr"><div id="bg" style="display:grid;grid-template-columns:repeat(${W},${cell});grid-template-rows:repeat(${H},${cell});gap:6px;background:#bfe8a6;padding:8px;border-radius:22px"></div><div style="display:grid;grid-template-columns:repeat(3,min(13vh,84px));grid-template-rows:repeat(3,min(13vh,84px));gap:6px">${[['',''],['u','⬆️'],['',''],['l','⬅️'],['',''],['r','➡️'],['',''],['d','⬇️'],['','']].map(([d,e])=>d?`<button data-d="${d}" style="background:linear-gradient(#fff,#e6f7ff);border-radius:20px;box-shadow:0 5px 0 rgba(0,0,0,.16);padding:0;font-size:min(8vh,52px);height:auto">${e}</button>`:'<span></span>').join('')}</div></div></div>`);
  const grid=m.querySelector('#bg');let done=false;
  const draw=()=>{grid.innerHTML='';for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=document.createElement('div');d.style.cssText='background:#d9f2c7;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:min(10vh,64px);line-height:1';d.textContent=(x===bx&&y===by)?'🐰':(x===cx&&y===cy)?'🥕':'';grid.appendChild(d);}};
  draw();say('وصّل الأرنب للجزرة');
  const NM={u:'فوق',d:'تحت',l:'شمال',r:'يمين'};
  m.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{if(done)return;const d=b.dataset.d;
    const nx=bx+(d==='r')-(d==='l'),ny=by+(d==='d')-(d==='u');
    if(nx<0||ny<0||nx>=W||ny>=H){sfx.no();say('مفيش مكان، جرّب سهم تاني');return;}
    bx=nx;by=ny;sfx.tap();say(NM[d]);draw();
    if(bx===cx&&by===cy){done=true;cheer('برافو! الأرنب لقى الجزرة');NEXT(G.bunny,2800);}});
};
/* ---------- what's silly in the picture? ---------- */
G.silly=function(){
  setView('game');
  const BG={sky:'linear-gradient(#8fd3ff,#d8f1ff)',sea:'linear-gradient(#5bb8f0,#1f78c2)',grass:'linear-gradient(#bfe8a6,#6fbf55)'};
  const RIGHT={sky:['🐦','☁️','✈️','🦋','🎈'],sea:['🐟','🐙','🐬','🦀','⛵'],grass:['🐄','🐑','🌻','🐰','🌳']};
  const WRONG=[['🐟','sky','السمكة في السما'],['🐄','sky','البقرة بتطير في السما'],['🚗','sea','العربية في البحر'],['🐘','sea','الفيل في البحر'],['🐬','grass','الدولفين في الجنينة'],['⛵','grass','المركب على الحشيش'],['🐙','grass','الأخطبوط في الجنينة'],['🏠','sky','البيت في السما']];
  const w=PICK('silly',WRONG);const places=shuffle(['sky','sea','grass']);
  const cards=places.map(p=>p===w[1]?[p,w[0],1]:[p,RIGHT[p][R(5)],0]);
  const q='فين الحاجة الغلط؟';
  const m=shell('إيه الغلط؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_a')}" alt=""><span>${q} 🤪</span></div><div class="play" style="display:flex;gap:20px;justify-content:center;align-items:flex-start;padding:20px 12px">${cards.map((c,i)=>`<button data-i="${i}" style="background:${BG[c[0]]};border:6px solid #fff;border-radius:28px;box-shadow:0 7px 0 rgba(0,0,0,.16);width:min(30vh,190px);height:min(30vh,190px);padding:0;flex:0 0 auto;font-size:min(16vh,100px);line-height:1">${c[1]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const c=cards[+b.dataset.i];
    if(c[2]){b.style.transform='scale(1.08) rotate(-4deg)';cheer('هههه صح! '+w[2]+'؟ ده غلط!');NEXT(G.silly,3000);}
    else{sfx.no();say('لأ، ده في مكانه الصح');b.style.opacity='.5';}});
};
/* ---------- where do we wear it? head / hands / feet ---------- */
G.wearwhere=function(){
  setView('game');
  const IT=[['🧢','الكاب',0],['👒','البرنيطة',0],['🎩','البرنيطة العالية',0],['⛑️','الخوذة',0],['🧤','الجوانتي',1],['💍','الخاتم',1],['⌚','الساعة',1],['🧦','الشراب',2],['👟','الكوتشي',2],['🩴','الشبشب',2],['🥾','البوت',2],['👢','الجزمة الطويلة',2]];
  const t=PICK('wearwhere',IT);const q='بنلبس '+t[1]+' فين؟';
  const B=[[0,'🙂','في الراس'],[1,'✋','في الإيد'],[2,'🦶','في الرجل']];
  const m=shell('بنلبسها فين؟',`<div class="panel"><div class="prompt"><img src="${IMG('didi_a')}" alt=""><span>${q}</span></div><div style="text-align:center;font-size:min(22vh,140px);line-height:1.1;padding:6px">${t[0]}</div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${B.map(b=>`<button data-v="${b[0]}" style="background:linear-gradient(#fff,#ffe9c4);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:10px 24px;font-size:26px;min-width:150px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(12vh,76px);line-height:1.1">${b[1]}</span>${b[2]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{
    if(+b.dataset.v===t[2]){b.style.transform='scale(1.08)';cheer('صح! '+t[1]+' بنلبسه '+B[t[2]][2]);NEXT(G.wearwhere,2800);}
    else{sfx.no();say('لأ، فكّر تاني. '+q);b.style.opacity='.5';}});
};
/* ---------- where was the star? (spatial memory) ---------- */
G.starspot=function(){
  setView('game');
  const N=PICK('starspot',[4,6,6,9]);const cols=N===4?2:3;const k=R(N);let busy=true;
  const m=shell('فين كانت النجمة؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span id="pq">بص كويس على النجمة!</span></div><div style="display:flex;justify-content:center;padding:10px"><div class="play" style="display:grid;justify-content:center;align-content:start;grid-template-columns:repeat(${cols},min(17vh,110px));gap:12px">${Array.from({length:N},(_,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff,#e6f7ff);border-radius:22px;box-shadow:0 6px 0 rgba(0,0,0,.16);width:min(17vh,110px);height:min(17vh,110px);padding:0;font-size:min(11vh,70px);line-height:1">${i===k?'⭐':''}</button>`).join('')}</div></div></div>`);
  say('بص كويس على النجمة');
  const bs=[...m.querySelectorAll('.play button')];
  setTimeout(()=>{if(!document.contains(m))return;bs[k].textContent='';bs.forEach(b=>b.style.background='linear-gradient(#ffe9a8,#ffc928)');busy=false;m.querySelector('#pq').textContent='النجمة كانت فين؟';say('النجمة كانت فين؟');},2200);
  bs.forEach(b=>b.onclick=()=>{if(busy)return;const i=+b.dataset.i;
    if(i===k){busy=true;b.textContent='⭐';b.style.transform='scale(1.1)';cheer('برافو! ذاكرتك قوية');NEXT(G.starspot,2600);}
    else{sfx.no();b.style.opacity='.45';say('مش هنا، جرّب تاني');}});
};
/* ---------- opposites ---------- */
G.opposite=function(){
  setView('game');
  const P=[[['🐘','كبير'],['🐭','صغير']],[['😄','فرحان'],['😢','زعلان']],[['☀️','نهار'],['🌙','ليل']],[['🔥','سخن'],['🧊','ساقع']],[['🚀','سريع'],['🐢','بطيء']],[['🦒','طويل'],['🐧','قصير']],[['🔊','صوت عالي'],['🤫','صوت واطي']],[['🧼','نضيف'],['💩','وسخ']],[['⬆️','فوق'],['⬇️','تحت']],[['🔓','مفتوح'],['🔒','مقفول']]];
  const pr=PICK('opposite',P);const flip=R(2);const a=pr[flip],t=pr[1-flip];
  const others=shuffle(P.filter(x=>x!==pr).map(x=>x[R(2)])).slice(0,2);
  const o=shuffle([t].concat(others));
  const q='عكس '+a[1]+' إيه؟';
  const m=shell('العكس',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>${q}</span></div><div style="text-align:center;padding:4px"><span style="display:inline-block;background:#fff7d6;border-radius:26px;padding:6px 26px;font-size:28px;color:#14304a"><span style="display:block;font-size:min(16vh,104px);line-height:1.1">${a[0]}</span>${a[1]}</span></div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff,#e6f7ff);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:10px 24px;min-width:150px;height:auto;flex:0 0 auto"><span style="display:block;font-size:min(15vh,96px);line-height:1.1">${x[0]}</span></button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x===t){b.style.transform='scale(1.08)';cheer('صح! عكس '+a[1]+'... '+t[1]);NEXT(G.opposite,2800);}
    else{sfx.no();say('ده '+x[1]+'. عكس '+a[1]+' إيه؟');b.style.opacity='.5';}});
};
/* ---------- what does this vehicle do? ---------- */
G.vehjob=function(){
  setView('game');
  const V=[['🚑','عربية الإسعاف','🤕','بتودّي العيان المستشفى'],['🚒','عربية المطافي','🔥','بتطفي النار'],['🚓','عربية البوليس','👮','بتحافظ على أماننا'],['🚌','أتوبيس المدرسة','🎒','بيودّي الولاد المدرسة'],['🚜','الجرار','🌾','بيساعد الفلاح في الغيط'],['🚚','عربية النقل','📦','بتنقل الحاجات'],['🗑️','عربية الزبالة','🧹','بتنضّف الشارع'],['🚂','القطر','🧳','بيودّي الناس السفر']].filter(x=>x[0]!=='🗑️');
  const t=PICK('vehjob',V);const o=shuffle([t].concat(shuffle(V.filter(x=>x!==t)).slice(0,2)));
  const q=t[1]+'... بتعمل إيه؟';
  const m=shell('العربية بتعمل إيه؟',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_b')}" alt=""><span>${q}</span></div><div style="text-align:center;font-size:min(20vh,128px);line-height:1.1;padding:4px">${t[0]}</div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${o.map((x,i)=>`<button data-i="${i}" style="background:linear-gradient(#fff,#ffe9c4);border-radius:30px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:10px 24px;min-width:150px;height:auto;flex:0 0 auto"><span style="display:block;font-size:min(14vh,90px);line-height:1.1">${x[2]}</span></button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{const x=o[+b.dataset.i];
    if(x===t){b.style.transform='scale(1.08)';cheer('صح! '+t[1]+' '+t[3]);NEXT(G.vehjob,3000);}
    else{sfx.no();say('لأ، فكّر تاني');b.style.opacity='.5';}});
};
/* ---------- recycling sort: paper / plastic / food ---------- */
G.recycle=function(){
  setView('game');
  const IT=[['📰','الجرنال',0],['📦','الكرتونة',0],['📄','الورقة',0],['🛍️','الكيس الورق',0],['🧴','الإزازة البلاستيك',1],['🥤','الكوباية البلاستيك',1],['🧃','علبة العصير',1],['🍌','قشر الموز',2],['🍎','بواقي التفاحة',2],['🥚','قشر البيض',2],['🍉','قشر البطيخ',2]];
  const t=PICK('recycle',IT);const q=t[1]+'... تروح أنهي صندوق؟';
  const B=[[0,'📄','ورق','#e6f1ff,#7cc8ff'],[1,'🧴','بلاستيك','#fff6c4,#ffd166'],[2,'🍂','بواقي أكل','#dff7e4,#7ee0a0']];
  const m=shell('فرز الزبالة',`<div class="panel"><div class="prompt"><img src="${IMG('sasa_c')}" alt=""><span>${q}</span></div><div style="text-align:center;font-size:min(20vh,128px);line-height:1.1;padding:4px">${t[0]}</div><div class="play" style="display:flex;gap:22px;justify-content:center;align-items:flex-start;padding:12px">${B.map(b=>`<button data-v="${b[0]}" style="background:linear-gradient(${b[3]});border-radius:22px 22px 34px 34px;box-shadow:0 7px 0 rgba(0,0,0,.16);padding:10px 24px;font-size:26px;min-width:150px;height:auto;flex:0 0 auto;color:#14304a"><span style="display:block;font-size:min(10vh,64px);line-height:1.1">🗑️${b[1]}</span>${b[2]}</button>`).join('')}</div></div>`);
  say(q);
  m.querySelectorAll('.play button').forEach(b=>b.onclick=()=>{
    if(+b.dataset.v===t[2]){b.style.transform='scale(1.08)';cheer('صح! '+t[1]+' في صندوق '+B[t[2]][2]);NEXT(G.recycle,2800);}
    else{sfx.no();say('لأ، فكّر تاني. '+q);b.style.opacity='.5';}});
};
window.GAMES=G;
})();
