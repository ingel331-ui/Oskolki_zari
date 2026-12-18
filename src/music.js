'use strict';
// Original score. Scale degrees start at 1. 8 9 a b c are the upper register,
// 0 and L are the lower leading note and fifth. Each cell lasts one eighth.
// A dash extends the previous note, a dot is a rest. Two 8-bar phrases are
// followed by a second orchestration of each, ending on the opening tonic.
const score=(()=>{
 const rate=24000, TAU=2*Math.PI;
 const modes={ion:[0,2,4,5,7,9,11],aeo:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],
  mix:[0,2,4,5,7,9,10],phr:[0,1,3,5,7,8,10],lyd:[0,2,4,6,7,9,11]};
 const tracks=[];
 function song(title,place,root,key,bpm,lead,reply,bed,pluck,rhythm,chords,melody){
  let bars=melody.trim().split(/\s+/),beats=bars[0].length/2;
  tracks.push({title,place,root,key,bpm,lead,reply,bed,pluck,rhythm,chords:chords.replace(/ /g,''),bars,beats,duration:32*beats*60/bpm})
 }
 song('Свет за перевалом','Главное меню',57,'aeo',76,'horn','flute','strings','harp','march','1637 4615 3647 6411',
  '1--35-78 6---5-3- 5-3-2-3- 7---.023 4--56-54 3---1-3- 2-13.2-1 L-----.. 5-78a--9 8--65-3- 4-68b-a8 9---7-54 6--58-63 4-3-21-0 1---3-21 1-----..')
 song('Дым над крышами','Тихий стан',60,'ion',90,'flute','lute','strings','lute','waltz','1451 6451 3645 2451',
  '3-5321 4--6-8 7-5254 3---.5 6-8565 4-2312 5-32-0 1---.. 5-79a9 8--6-5 6-4586 7---75 4-6321 6-54-3 2-35-0 1---..')
 song('Тропой следопыта','Мшистое редколесье',55,'dor',84,'lute','flute','strings','harp','trail','1471 3671 4367 2471',
  '1-35.532 4--5.643 2-70.2-4 3---1--. 5-3-2357 8-6-.531 7-4-2-70 1----.35 6--45-68 7-5-3-25 8--65-31 2---.247 4-21.24- 6-543-21 0-24.2-0 1-----..')
 song('Танец листьев','Янтарная роща',57,'mix',108,'lute','flute','strings','pizz','waltz','1714 6271 4536 4711',
  '1-3585 7-4245 8-53-1 4---.5 6-8685 4-2124 7-4202 1---.3 4-68ba 9-7579 a-9753 6---65 4-65-4 2-47-2 3-5-32 1---..')
 song('Синее стекло','Лазурные скалы',60,'lyd',66,'bells','flute','air','harp','snow','1251 6251 3526 2511',
  '8---.532 4--69--- 7--59-75 3-----.. 8-6-5-38 9---6-42 5----.32 1-----.. a--79--5 9--57-95 6--49-64 3-----58 9--6b-98 7---5-32 3---2--- 1-----..')
 song('Нить сумерек','Сумеречный дол',55,'aeo',69,'reed','bells','choir','lute','hush','1651 4371 6543 6751',
  '5--43-21 3---1--. 2--305-2 1-----.. 4-6-.854 5--73--- 2-4-7-20 1----.35 8---6-53 7--52-30 4--68-64 3---5-32 1---3-65 4-2-0--. L-0-2--- 1-----..')
 song('Пепел короны','Чёрный престол',50,'phr',78,'cello','horn','choir','pizz','ritual','1217 4211 3642 7121',
  '1---2-31 2---4--- 5--31--2 0-----.. 4---65-4 2--43-21 3--21--- L-----.. 5---7-98 6--53-1- 4---8654 2-----.. 4--20--- 1-3-5-31 2--42--- 1-----..')
 song('Ивовый огонь','Топи Эльна',53,'dor',74,'reed','lute','air','pizz','swamp','1741 7241 3174 6271',
  '1--.3-45 7-.42--- 6--54-23 1-----.. 2-4-.7-4 6--4.21- 4--6.853 1-----.. 5--7.9-a 8-.53--- 7-4-.207 6--54--- 8--653-1 4-2-.42- 0--2.4-2 1-----..')
 song('Белая бездна','Белый карст',59,'aeo',82,'piano','bells','air','harp','snow','1376 4151 6731 6411',
  '8--.53 7-5397 4--207 6---.. 4-6864 3-5321 2--0-L 1---.. 6-8a98 7-92-4 5-73-2 3---15 8-6531 4--2-4 3-21-0 1---..')
 song('За кромкой моря','Южные утёсы',55,'ion',96,'flute','horn','strings','harp','sail','1564 1251 4635 2451',
  '5-3-1-35 7---5-27 8-6-.356 4----.12 3-5-8-53 4-2-6-42 5-70.2-0 1-----.. 6--8b-a9 8---6-53 5-79a-97 5----.32 4-6-9-86 4--65-43 2-35.2-0 1-----..')
 song('Чёрная кузня','Пепельный венец',52,'aeo',94,'horn','cello','strings','pizz','forge','1615 4611 7376 4511',
  '1--1.351 3---6-53 1-35.8-5 2-----.. 4--4.684 3-16.5-3 1---5-31 1-----.. 7--74-27 5---3-57 9--74-20 6------- 4--46-54 5-2-.30- 1--31-0L 1-----..')
 song('Колокола забвения','Забытая часовня',57,'dor',60,'bells','choir','choir','piano','hush','1471 3471 6547 4211',
  '5---.. 6--54- 2---0- 1---.. 3---5- 8--64- 7---2- 1---.. 8---6- 5--79- 8-64-- 7---.. 4--65- 2--40- 3--2-- 1---..')
 song('Волчий след','Схватка в долине',57,'dor',124,'strings','horn','strings','pizz','chase','1714 3711 4173 4711',
  '1-153-12 4-247-42 3-15.853 4---6-54 53577-53 4-20.247 8-533-21 1---.135 6-486-45 3-158-53 7-429-74 5---3-57 8-646-54 2-470-24 3-521-0L 1---.L01')
 song('Огненный рубеж','Схватка в дальних землях',52,'aeo',133,'horn','strings','strings','lute','gallop','1617 4361 6475 4611',
  '1-1351 3-1631 5-8353 2---.0 4-4684 5-3753 6-5313 1---.5 8-68a8 b-8684 7-4974 5---32 4-6542 3-8653 1-3210 1---..')
 song('Клятва стражей','Стражи и цели охоты',50,'dor',116,'horn','choir','choir','pizz','siege','1147 6371 4617 2411',
  '1--5.853 1---3-51 4-68b-a8 7---.427 8-686-53 5---3-57 4-272-40 1----.13 4-6-8-6b a--89-83 5-8-3-15 7---4-20 2--46-42 4-865-43 1--35-20 1-----..')
 song('Король без солнца','Последняя битва',52,'phr',128,'choir','horn','strings','pizz','final','1212 4611 2476 4211',
  '1-1-5-31 2-24.642 8--53-21 2---.42- 4-48b-64 6-183-65 1-315-83 1---..12 4--26-42 8--46-8b 7-479-74 6---8-53 4-648-64 2-461-42 3--15-21 1-----..')
 song('Заря возвращается','Победа',60,'ion',94,'horn','flute','strings','harp','sail','1451 6451 1635 2451',
  '1-358--5 6-8-b-86 7--59-75 8-----.. 8-653-16 4--68--6 5-279-75 8-----.. a-8-c-a8 6--8a-98 7-5-3-57 9---5-32 4-69b-96 8-64.568 7-9-5-32 1-----..')
 song('До нового огня','Поражение',57,'aeo',58,'piano','cello','strings','harp','hush','1651 4371 3617 4511',
  '3--2-- 1---L- 0--2-- 1---.. 4--6-4 3--5-3 2---0- 1---.. 5--7-- 8--653 3--5-3 2---0- 4--6-4 2--0-- 1---L- 1---..')

 // Build the note list once per piece. All parts use their own seeded timing,
 // independent of monster behaviour, loot and the rendering frame rate.
 function random(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 }
 const parts=new Map();
 function arrange(id){
  if(parts.has(id))return parts.get(id);
  let t=tracks[id],s=modes[t.key],e=30/t.bpm,N=t.beats*2,notes=[],rnd=random(317+id*713);
  const pitch=d=>t.root+12*Math.floor((d-1)/7)+s[((d-1)%7+7)%7];
  const battle=id>=12&&id<=15,slow=['snow','hush','swamp'].includes(t.rhythm);
  let pulses={
   march:'K...r.k.',trail:'k..s..r.',waltz:'k.s.rs',sail:'K.s.r.ks',ritual:'T...k.r.',swamp:'k..r..s.',
   forge:'T.kkR.kt',chase:'K.skRksr',gallop:'Kk.Rsk',siege:'Tk.KR.kt',final:'TK.kRTkk'
  };
  let picks={march:'01213212',trail:'012.321.',waltz:'012321',sail:'02123214',ritual:'0.1.2.1.',swamp:'0..2.13.',
   forge:'001.2021',chase:'01023012',gallop:'012302',siege:'0.102032',final:'00120103',snow:'0.123.12',hush:'0..21.3.'};
  for(let bar=0;bar<32;bar++){
   const n=bar%16,section=bar>>3,degree=+t.chords[n],root=pitch(degree);
   const chord=[0,2,4,7,9,11].map(i=>pitch(degree+i));
   if(chord[0]>t.root+6)for(let i=0;i<chord.length;i++)chord[i]-=12;
   const bass=chord[0]-12,bridge=section===2,full=section===1||section===3;
   let level=[.91,1,.84,1.05][section]*(bar===31?.83:1);
   function add(when,instrument,midi,length,vol,pan=0){
    let at=(bar*N+when)*e+(when===0?0:rnd()*.013);
    notes.push({at:Math.round(at*rate),instrument,midi,length:e*length,amp:vol*level*(.94+.1*rnd()),pan})
   }
   // Two voices trade the melody. Slower sections give the second voice the answer.
   let line=t.bars[n],lead=bridge||section===1&&n>=12?t.reply:t.lead;
   for(let i=0;i<line.length;i++){
    let ch=line[i];if(ch==='.'||ch==='-')continue;
    let d=ch==='L'?-2:parseInt(ch,16),len=1;
    while(line[i+len]==='-')len++;
    let note=pitch(d)+(lead==='flute'&&t.root<58?12:0);
    let amp=lead==='bells'?.125:lead==='piano'||lead==='lute'?.175:.14;
    if(lead==='reed'&&t.root<=55)note+=12;
    add(i,lead,note,len*(battle?.91:.99),amp*(i===0?1.09:1),-.08);
    if(section===3&&len>=2&&n!==15)add(i+.035,t.reply,pitch(d)+(t.reply==='cello'?-12:12),len*.91,.052,.22);
    if(bridge&&len>2&&i+len<N-1)add(i+len-.46,'harp',pitch(d+1)+12,.42,.050,.35)
   }
   let last=bar===31,percussion=pulses[t.rhythm]||'';
   add(0,'low',bass-(bass>47?12:0),battle?2.6:N-.17,battle?.17:.125,0);
   if((full||battle)&&!last)add(N/2,'low',bass+(bar%2?7:0),N/2-.15,.093,0);
   for(let i=0;i<3;i++){
    let high=chord[i]+(i===0&&chord[0]<52?12:0);
    if(i===2&&bridge&&!battle)continue;
    add(.026*i,t.bed,high,N+.14,(slow?.061:.053)*(full?1.08:1),[-.42,.12,.49][i])
   }
   // Rolling harps and lutes, or short bowed figures during combat.
   let pattern=picks[t.rhythm];
   for(let i=0;i<N;i++){
    if(pattern[i]==='.'||last&&i>=3)continue;
    if(bridge&&i%2&&!battle)continue;
    let k=+pattern[i];
    if(bar%4===3&&i>=N/2)k=4-k;
    let nn=chord[k]+(bridge&&i%4===2?12:0);
    add(i+.034,t.pluck,nn,1.14,(i===0?.093:.071)*(slow?.81:1),i%2?.37:-.39);
    if(battle&&!bridge&&(i===0||i===3||i===N-2))add(i,'bow',chord[0]-5,.7,.108,-.18)
   }
   // Instrumental fills occupy the gaps at the ends of phrases.
   if((n%4===3||full&&n%2===1)&&!last){
    let fill=n%4===3?[3,4,2]:[1,2,3];
    for(let j=0;j<3;j++)add(N-2+j*.62,t.rhythm==='snow'?'bells':'harp',chord[fill[j]]+12,1.44,.055-j*.008,.33)
   }
   if(full&&bar%2===0)add(.04,'bells',chord[2]+12,2.6,.044,-.57);
   if(!last&&(!bridge||battle||bar%2===0)){
    for(let i=0;i<N;i++){
     let hit=percussion[i];
     if(!hit||hit==='.'||bridge&&i>1&&i%2)continue;
     let [inst,vol]={T:['deep',.234],K:['drum',.201],k:['drum',.12],R:['snare',.117],r:['rim',.079],s:['sand',.046],t:['rim',.090]}[hit];
     add(i,inst,60,1,vol*(battle?1:full?.83:.69),inst==='rim'?-.28:inst==='sand'?.48:.02);
     if(battle&&full)add(i+.51,'sand',60,.55,.048,.35)
    }
    if(battle&&n%4===3)for(let i=0;i<4;i++)add(N-2+i*.5,'snare',60,.44,.044+i*.024,-.1+i*.08)
   }
   if(!last&&bar%8===0&&(battle||full))add(0,'wash',60,3,.07,.33)
  }
  let part={notes:notes.sort((a,b)=>a.at-b.at),length:Math.round(t.duration*rate)};
  parts.set(id,part);return part
 }

 // Compact wavetable orchestra. Each voice changes colour during the note.
 // [attack seconds, release, decay constant, vibrato, cents of unison, partials]
 const presets={
  low:[.032,.34,2.75,0,2,[1,.36,.24,.12,.07,.02]],
  cello:[.073,.35,3.8,.0037,5,[1,.56,.37,.21,.19,.11,.11,.08,.08,.04,.03,.019]],
  bow:[.021,.12,.20,.001,8,[1,.51,.3,.34,.21,.10,.06,.09,.07,.02]],
  horn:[.09,.25,3.7,.0018,6,[1,.65,.32,.19,.13,.09,.05,.03,.007]],
  strings:[.156,.56,5.1,.0034,11,[1,.43,.34,.27,.23,.16,.15,.09,.08,.055,.041,.04,.033,.029,.02,.018]],
  choir:[.248,.67,5,.0025,9,[1,.29,.52,.17,.24,.08,.04,.047,.008]],
  air:[.34,.92,4.4,.0018,13,[1,.14,.29,.08,.023,.03,.012]],
  flute:[.054,.21,2.45,.0034,2,[1,.123,.068,.032,.017,.01]],
  reed:[.039,.19,2.2,.0038,3,[1,.19,.45,.117,.145,.035,.07,.022,.03]],
  harp:[.004,1.9,.54,0,4,[1,.52,.21,.08,.043,.053,.021,.017]],
  lute:[.003,.75,.32,0,5,[1,.53,.14,.35,.143,.025,.09,.031,.023,.03,.008]],
  pizz:[.006,.29,.164,0,6,[1,.42,.31,.15,.19,.065,.075,.04]],
  piano:[.006,1.6,.73,0,4,[1,.53,.24,.14,.18,.067,.046,.014,.017,.011]],
  bells:[.004,2.3,.98,0,3,[1,.24,.13,.14,.061,.023]]
 };
 const size=2048,mask=size-1,sine=new Float32Array(size),bank={},drums={};
 for(let i=0;i<size;i++)sine[i]=Math.sin(TAU*i/size);
 function instrument(name){
  if(bank[name])return bank[name];
  let [attack,release,decay,vib,spread,amps]=presets[name];
  let wave=new Float32Array(size),soft=new Float32Array(size);
  for(let h=1;h<=amps.length;h++)for(let j=0;j<size;j++){
   let a=sine[(j*h+h*h*13)&mask]*amps[h-1];
   wave[j]+=a;soft[j]+=a/(1+(h-1)*1.8)
  }
  let gain=1/Math.sqrt(amps.reduce((acc,v)=>acc+v*v,0));
  return bank[name]={attack,release,decay,vib,spread,wave,soft,gain}
 }
 function percussion(name){
  if(drums[name])return drums[name];
  let noise=random(71),p=0,l=0,m=0;
  const [base,sweep,drop,tail,hiss,body]={
   drum:[79,104,24,.26,.14,.84],deep:[53,80,17,.52,.19,.96],
   rim:[272,49,65,.085,.59,.52],snare:[179,130,48,.137,.98,.35],
   sand:[0,0,1,.058,1,0],wash:[0,0,1,.77,1,0]
  }[name];
  let buf=new Float32Array(Math.ceil(rate*tail*5));
  for(let i=0;i<buf.length;i++){
   let t=i/rate,x=noise()*2-1;l+=(x-l)*.25;m+=(l-m)*.21;
   p+=TAU/rate*(base+sweep*Math.exp(-drop*t));
   let membrane=Math.sin(p)+.28*Math.sin(1.586*p)+.17*Math.sin(2.13*p);
   let grit=base>0&&base<100?m*2.7:base?x-l:x-1.5*l+.5*m;
   let env=Math.min(1,t/(name==='wash'?.055:.0025))*Math.exp(-t/tail);
   buf[i]=env*(body*membrane+hiss*grit*(base?Math.exp(-t*8):1))
  }
  drums[name]=buf;return buf
 }
 function voice(note){
  let {instrument:name,midi,amp,length,pan}=note,ins=presets[name]?instrument(name):null;
  let base=440*2**((midi-69)/12),step=base*size/rate;
  if(ins)amp*=ins.gain;
  let v={pos:0,ins,amp,l:amp*Math.sqrt(.5-pan*.5),r:amp*Math.sqrt(.5+pan*.5)};
  if(!ins){v.noise=percussion(name);v.end=v.noise.length;return v}
  let atk=Math.min(ins.attack,length*.41),gate=Math.round(length*rate);
  return Object.assign(v,{atk:1/(atk*rate),gate,step,unison:step*ins.spread*.000578,
   modStep:(4.6+(midi%5)*.134)*size/rate,mod:note.at%size,phase:0,phase2:52,phase3:-21,
   decay:Math.exp(-1/(ins.decay*rate)),release:Math.exp(-5.35/(ins.release*rate)),
   tint:1,fall:Math.exp(-1/((ins.vib?.72:.115)*rate)),env:1,
   end:Math.min(gate+Math.ceil(rate*ins.release),Math.ceil(rate*ins.decay*6.8)),
   overtone:name==='bells'?2.397:name==='piano'?3.009:0})
 }
 function mixVoice(v,L,R,from){
  let until=Math.min(L.length,from+v.end-v.pos),p=v.pos;
  if(!v.ins){
   for(let i=from;i<until;i++){let f=v.noise[p++];L[i]+=v.l*f;R[i]+=v.r*f}
  }else{
   let {phase:a,phase2:b,phase3:c,mod,env,tint,step,unison,modStep}=v;
   let {soft,wave,vib}=v.ins;
   for(let i=from;i<until;i++,p++){
    let inc=step*(1+vib*sine[mod&mask]*Math.min(1,p*.00023));
    let l=a&mask,q=b&mask,j=c&mask;
    let bright=vib?.46+tint*.54:tint;
    let f=soft[l]+(wave[l]-soft[l])*bright;
    let g=soft[q]+(wave[q]-soft[q])*bright;
    let h=soft[j]+(wave[j]-soft[j])*bright;
    let bell=v.overtone?sine[(a*v.overtone)&mask]*.42*tint:0;
    let gain=env*Math.min(1,p*v.atk);
    L[i]+=v.l*gain*(.48*f+.4*g+.12*h+bell);
    R[i]+=v.r*gain*(.48*f+.12*g+.4*h+bell);
    env*=p<v.gate?v.decay:v.decay*v.release;tint*=v.fall;
    a+=inc;b+=inc+unison;c+=inc-unison;mod+=modStep
   }
   v.phase=a;v.phase2=b;v.phase3=c;v.mod=mod;v.env=env;v.tint=tint
  }
  v.pos=p;return p<v.end
 }
 // Four diffuse feedback lines, two early reflections and a soft output limiter.
 function hall(id){
  let delay=[1051,1289,1553,1823,2897,4271].map(n=>new Float32Array(n)),p=[0,0,0,0,0,0];
  let [a,b,c,d,e,f]=delay,x=0,y=0,z=0,w=0;
  let wet=id>=12&&id<=15?.18:.26;
  return (L,R)=>{
   for(let i=0;i<L.length;i++){
    let u=L[i],v=R[i],mono=(u+v)*.5;
    x+=.53*(a[p[0]]-x);y+=.52*(b[p[1]]-y);
    z+=.58*(c[p[2]]-z);w+=.51*(d[p[3]]-w);
    let left=e[p[4]],right=f[p[5]];
    a[p[0]]=mono+.38*(x-y+z-w);b[p[1]]=u+.38*(x+y-z-w);
    c[p[2]]=v+.38*(x-y-z+w);d[p[3]]=mono+.38*(x+y+z+w);
    e[p[4]]=u+right*.21;f[p[5]]=v+left*.23;
    for(let j=0;j<6;j++)if(++p[j]===delay[j].length)p[j]=0;
    L[i]=Math.tanh((u+wet*(x+z+.65*right))*1.09);
    R[i]=Math.tanh((v+wet*(y-w+.64*left))*1.09)
   }
  }
 }
 // Stream small stereo blocks so the entire score never occupies audio memory.
 function open(id,bar=0){
  let song=tracks[id],part=arrange(id),offset=Math.round((bar%32)*part.length/32);
  let active=[],position=offset,room=hall(id),next=part.notes.findIndex(n=>n.at>=offset);
  if(next===-1)next=0;
  function read(L,R){
   for(;;){
    let n=part.notes[next],at=n.at+offsetBase;
    if(at>=position+L.length)break;
    let v=voice(n);v.delay=Math.max(0,at-position);active.push(v);
    if(++next===part.notes.length){next=0;offsetBase+=part.length}
   }
   active=active.filter(v=>{let keep=mixVoice(v,L,R,v.delay);v.delay=0;return keep});
   room(L,R);position+=L.length
  }
  let offsetBase=0;
  return {read,duration:song.duration}
 }
 return {tracks,open,rate};
})();
