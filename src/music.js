'use strict';
// Осколки зари 4.3. A pulse lead, FM keys and a small stereo drum machine.
// Score cells are scale degrees on an eighth-note grid. '-' sustains, '.' rests.
// The arranger builds a third section from the harmony and then reprises the hook.
const score=(()=>{
 const rate=24000, TAU=2*Math.PI;
 const modes={ion:[0,2,4,5,7,9,11],aeo:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],
  mix:[0,2,4,5,7,9,10],phr:[0,1,3,5,7,8,10],lyd:[0,2,4,6,7,9,11],har:[0,2,3,5,7,8,11]};
 const tracks=[];
 function song(title,place,root,key,bpm,lead,reply,groove,chords,melody){
  const bars=melody.trim().split(/\s+/);
  tracks.push({title,place,root,key,bpm,lead,reply,groove,chords:chords.replace(/ /g,''),bars,beats:4,duration:32*240/bpm})
 }
 song('Пока не взошло солнце','Главное меню',62,'lyd',114,'pulse','glass','sky','1524 6155 4261 2515',
 '3.5-8-93 7-5.2-57 6.9-6-42 4--.6542 6-8.a-98 5--321.3 2.57.975 2---.012 4-68b-98 9-6.4-24 6-531-35 8---.321 2-4.6-89 7--.5752 1-3.5-32 0--.2357')
 song('Чай у костра','Тихий стан',60,'ion',106,'keys','pipe','skip','1465 1625 3416 2451',
 '3-5.32.1 4-6.54-3 1.356-83 2--..023 5-35.318 6-53.1-3 2-461-24 0---..12 3-578-75 6.854-21 3-5.3-21 6--..135 4-26.421 4-686-42 2.0-2352 1---.023')
 song('По мокрой траве','Мшистое редколесье',62,'mix',120,'pipe','square','bounce','1741 4735 6417 2415',
 '.35-8.53 4-20.247 6.86-421 3--.1.23 4-68.654 2.47-420 3-578975 5---..35 6.8-a-98 6--4.246 8-53.521 4--.7024 2.46.987 6-42.123 5.35-321 2---.023')
 song('Жёлуди вприпрыжку','Янтарная роща',65,'ion',128,'square','wood','skip','1645 1365 4126 4515',
 '5.31.358 6-3.1.35 4.64-214 5--.20.2 3.53-158 7-53.357 6.86-a98 9--..579 8-6.46.8 5.83-521 2.42-468 6---.135 4.68-642 5.72.0-2 1.35-318 7---.235')
 song('Капли в хрустале','Лазурные скалы',61,'lyd',91,'glass','pulse','drift','1251 2351 6245 2651',
 '8--.5.31 9---.642 7-.52-79 8---..35 6--.4296 7--.53.7 5.29-752 3-----.. a--.8-65 9--.6.42 8--64-68 7---..52 6.42-468 6-31.356 7-5.2-30 1----.35')
 song('Светлячки по двое','Сумеречный дол',57,'dor',102,'bubble','keys','night','1471 4736 5174 2431',
 '5-7.5-31 4.68-642 0--.2.47 3----.12 4-68.654 7-.42.07 5-3.5-79 8---.653 5.79-753 8-5.3213 7-42-0.2 4---.648 9.64-246 8--.6-42 3.57-532 1----.35')
 song('Грозовой маяк','Врата грозы',55,'phr',110,'razor','bell','iron','1217 4121 6324 2171',
 '1.15-312 4-2.42.0 1--.5-31 0---.024 4.48-642 3-1.5-32 2.64-201 1----.35 6.68-a86 7-5.3-57 6.42-4.6 8--.b-86 9-6.4-20 8.53-121 4-2.0-42 1---..50')
 song('Лягушачий джаз','Топи Эльна',58,'dor',99,'bubble','wood','swamp','1714 7271 4361 2741',
 '.13.5-31 0.24-720 .35.8-53 6--4..21 4.20-247 6.4.2-46 7-42.402 1---.135 4.68-864 7.53-3.5 6-8.a-98 5---..31 2.46.4-2 0.24-720 4.6.8-42 3-1-..01')
 song('Подледная река','Белый карст',64,'aeo',96,'bell','pipe','drift','1637 6415 3741 6751',
 '5--.31.5 6---.831 7-.95-73 4----.20 6--.8-63 4-6.8-64 5.38-531 2------. 7-9.a-97 9--.7.42 6.8-b-86 8---.53. 6-8.3-16 7--.5420 2-57-520 1-----..')
 song('Ветер в карманах','Южные утёсы',60,'mix',126,'pulse','pipe','sky','1541 2741 6453 4711',
 '1.358-35 7-9.75.2 4-68.642 3--.1353 2.46-842 7-42.047 6.86.421 5---..35 6-8.a-98 b-86.468 9-57.975 3--.3575 4-68.654 7.42-402 8.53-321 1---.053')
 song('Искры из-под ног','Пепельный венец',57,'aeo',130,'saw','wood','iron','1617 3165 4613 4761',
 '1.315.31 6.386.31 1.315-38 7-42.0.2 3.573.57 8-53.123 6.831.65 2---..35 4-68b-86 6.8a6.83 5.315-38 7--.9753 4.684.21 7.42-024 6-31.632 1----.01')
 song('Эхо глубины','Забытая часовня',58,'har',82,'glass','bubble','night','1564 3511 6342 6451',
 '5---..31 0-25-..0 1---3.56 4-----.. 7-5.3-57 9---.752 3--.5-32 1-----.. 8-6.3-16 7---.359 8.64-2.4 6-----.. 6--.8-65 4--.6-42 5-20-2.0 1-----..')
 song('Врассыпную','Схватка в долине',62,'dor',144,'square','saw','run','1741 3715 1463 4711',
 '1.553.15 7.442.04 4-68.642 3-131.35 3.557.39 7.442.47 8-531353 2--.0257 8-58a.98 b-864246 6-83a-86 7-535.73 4.686.42 7.427.40 1-353.21 1---5012')
 song('За последним мостом','Дальние земли',57,'har',154,'saw','pulse','drive','1615 4615 3614 2651',
 '1-151.35 6.316.83 1-158.53 2-025.20 4-484.68 6.836.8a 8-535.31 0--.2052 3-579.75 a.86a.98 8-531.35 4-68b.86 9-642.46 8.631.63 5-205-20 1---.135')
 song('Охота на закате','Цели охоты',59,'aeo',146,'razor','square','breaks','1176 4315 6764 3751',
 '1.15-358 3-131-53 0.24-720 6-836-31 4.48-648 3-575-39 5.83-521 2---.025 6.68-a86 7-949-72 6.83-168 4-686-42 3.57-957 7.420-24 5.75-320 1--.5310')
 song('Медная буря','Громокрыл',57,'phr',158,'saw','razor','drive','1217 4612 6374 2171',
 '1.151.31 2.642.42 1.158.53 7.420-24 4.848.64 6.836.8a 8-535-31 2--.4264 a-86a-83 7-537-95 9-749-72 8-648-42 6.429-64 8.531.35 7.420-20 1---5312')
 song('Заря в ладонях','Победа',65,'ion',122,'pulse','keys','sky','1451 6415 4263 4511',
 '1-358--5 6.8-b-86 7-579.75 8---.358 a-86.3-6 8.64-246 5-31.358 9---..75 8.68b-a8 9-642.46 a.863-68 7---.579 8-64.246 7.95-720 8-535321 1----.35')
 song('Тлеющий уголёк','Поражение',60,'aeo',76,'keys','glass','still','1641 3745 6417 4651',
 '3--.21.. 6---.3-1 4--.6-42 3-----.. 5--.7-53 4--.20.. 6---.4-2 2-----.. 8-6.3-16 4---.6-4 5--.3-51 0-----.. 4--.2-14 3---.6-3 5.20-2.0 1-----..')
 song('Колючий хоровод','Хранитель рощи',62,'mix',142,'square','wood','run','1417 2741 6341 4751',
 '3.158-53 4.648-64 3.151.35 4-207.42 2.469-64 7.420.24 6-486542 3---.135 6.8a6.83 7.597.53 8.6b8.64 5-315-38 4.686.42 7.420.24 5.275.20 1--.3153')
 song('Ломается лёд','Ледяной исполин',59,'dor',138,'glass','razor','breaks','1471 3475 1647 4511',
 '8-5.3-58 6-4.2-46 7-4.2-47 5--.8313 7-5.3-57 8-6.4-68 9-7.4-20 2--.0579 8.53a-98 6.83a-86 8.64b-86 7--.9420 4.688.64 5.795.20 1-531-35 8--.5357')
 song('Затмение','Владычица сумерек',60,'har',152,'pulse','bell','iron','1564 2151 6341 2651',
 '5-358.53 0.257.52 6-386.83 4.68b-86 9-646.42 8.535.31 7-520.25 1--.1358 a.86a.98 7-359-75 8.64b.86 5-135-31 2.469.64 6.838.63 5-702-50 1--.0353')
 song('На пределе','Громокрыл • III',57,'phr',174,'razor','saw','rush','1121 7621 4327 6171',
 '15131583 1.151.31 26424264 1.158-53 74202472 6.836.8a 96424642 1--.5358 864248b8 7.537.95 9-646.42 74207420 6831a868 8.53a.98 7.424-20 1-531.12')
 function random(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 }
 // Kick/snare map on a 16th grid, walking bass and broken-chord indices.
 // The numbers after each map control swing, hi-hat density and bass gate.
 const grooves={
   sky:   ['K...S.K.K..kS...','0..212.4','0.13.231',.035,2,1.38],
   skip:  ['K..kR...K.k.R..r','0.2.3.2.','0.21.324',.24,2,1.10],
   bounce:['K...S.k..K..S.k.','0.320.21','013.213.',.08,2,1.18],
   drift: ['K.......R....k..','0...2...','0.123.41',0,4,3.10],
   night: ['K.....k.S.....r.','0..2.1..','0.2.1.34',.16,4,2.55],
   iron:  ['K.k.S..kK..KS.K.','003.2023','02031032',0,2,.83],
   swamp: ['K..kR..k..K.R..r','0.2.13.2','0..21.3.',.30,2,1.24],
   run:   ['K..kS.K.K.k.S..k','00320213','02132431',.02,2,.85],
   drive: ['K.k.S.KkK.k.S.kK','02030302','00320132',0,2,.89],
   breaks:['K..kS.K..kK.S.kk','0.230.32','021.4321',.08,2,1.02],
   still: ['................','0.......','0..1.2..',0,0,5.9],
   rush:  ['KK.kS.kkK.KKS.Kk','00302032','03210321',0,2,.88]
 };
 const parts=new Map();
 function arrange(id){
  if(parts.has(id))return parts.get(id);
  const t=tracks[id],s=modes[t.key],e=30/t.bpm,notes=[],rnd=random(4117+id*587);
  const pitch=d=>t.root+12*Math.floor((d-1)/7)+s[((d-1)%7+7)%7];
  const battle=id>=12&&id<=15||id>=18,quiet=['drift','night','still'].includes(t.groove);
  const [beat,bline,arp,swing,hat,gate]=grooves[t.groove];
  const isBeat=hat>0,rootBass=n=>n>47?n-12:n<32?n+12:n;
  const soloPatterns=['03524312','23012432','43213102','01324321','01204312'];
  for(let bar=0;bar<32;bar++){
   const section=bar>>3,bridge=section===2,full=section%2===1;
   const n=bar%8+(section===1||bridge&&bar%8<4?8:0),degree=+t.chords[n];
   const chord=[0,2,4,7,9,11,14].map(i=>pitch(degree+i));
   if(chord[0]>t.root+5)for(let j=0;j<chord.length;j++)chord[j]-=12;
   const bass=rootBass(chord[0]-24),end=bar%8===7;
   const level=[.98,1,.92,1][section],punch=battle?1:quiet?.59:.84;
   function add(when,instrument,midi,length,vol,pan=0){
    let delay=Number.isInteger(when)&&when%2===1?swing:0;
    const at=(bar*8+when+delay)*e;
    notes.push({at:Math.round(at*rate),instrument,midi,length:e*length,amp:vol*level*(.96+.08*rnd()),pan})
   }
   let lead=section===1&&n<12||section===3&&bar%4===2?t.reply:t.lead;
   if(!bridge){
    let line=t.bars[n];
    for(let i=0;i<8;i++){
     let ch=line[i];if(ch==='.'||ch==='-')continue;
     let degree=parseInt(ch,16),len=1;
     while(line[i+len]==='-')len++;
     const key=pitch(degree),dur=(len-(i%2?swing:0))*(len===1?.78:.93);
     add(i,lead,key,dur,(i===0?.168:.15)*(lead==='keys'||lead==='wood'?1.12:1),-.055);
     if(section===3&&len>1&&bar%4!==3)add(i+.02,'pipe',pitch(degree-2),dur*.93,.055,.24);
     if(!battle&&line[i+len]==='.'&&len>1&&i+len<7)
      add(i+len+.22,'bubble',pitch(degree)+12,.49,.037,.43);
     if(battle&&len>=2&&i+len<8&&bar%2)
      add(i+len-.42,'square',pitch(degree+1),.31,.068,.24)
    }
   }else{
    // A contrasting synthesizer solo leaves space for bass and percussion.
    const solo=soloPatterns[(bar+id)%soloPatterns.length];
    for(let i=0;i<8;i++){
     if((end&&i>=3)||quiet&&i%2||(!battle&&i===3))continue;
     let key=chord[+solo[i]];
     if(key<t.root-2)key+=12;
     add(i,t.reply,key,quiet?1.62:i===2?.96:.79,i%2?.084:.124,i%2?.25:-.26);
     if(i%4===1&&battle)add(i+.5,'bell',chord[3]+12,.37,.049,-.28)
    }
   }
   const bassVol=quiet?.143:battle?.178:.164;
   const pad=quiet?'cloud':battle?'brass':'veil';
   for(let k=0;k<3;k++){
    const key=chord[k]-(chord[k]>65?12:0);
    add(.02*k,pad,key,7.68,quiet?.049:battle?.032:.038,[-.55,.14,.55][k]);
    if(full&&!quiet){
     for(let beat of battle?[0,3,4,7]:[1,5])
      add(beat,battle?'chug':'keys',key,beat===0?1:.68,battle?.041:.044,[-.45,.18,.46][k])
    }
   }
   for(let i=0;i<8;i++){
    if(end&&i>=6)break;
    if(bline[i]!=='.'){
     let key=bass+chord[+bline[i]]-chord[0];
     if(key>53)key-=12;
     add(i,battle?'growl':'bass',key,gate*(i%2?.83:1),bassVol*(i?.87:1));
     if(battle&&i%4===0&&section!==2)add(i+.5,'chug',key+12,.4,.09,-.24)
    }
    if(arp[i]==='.'||bridge&&i%2)continue;
    const a=+arp[i],key=chord[a]+(bar%4===2&&i%2?12:0);
    add(i,quiet?'glass':battle?'chip':id%2?'wood':'bubble',key,quiet?1.39:.73,quiet?.047:.062,i%2?-.46:.44);
    if((battle&&full||!quiet&&bar%4===1)&&i%2===0){
     const high=chord[1+(a+2)%4]+(battle?0:12);
     add(i+.5,'chip',high,.4,battle?.047:.033,i%4===0?.56:-.56)
    }
   }
   if(!isBeat)continue;
   for(let i=0;i<16;i++){
    if(end&&i>11)break;
    let ch=beat[i];
    if(bridge&&bar%8<2&&i>0&&!battle)continue;
    if(ch!=='.'){
     const [name,amp]={K:['kick',.31],k:['kick',.196],S:['clap',.195],R:['rim',.139],r:['rim',.071]}[ch];
     add(i/2,name,60,1,punch*amp,name==='rim'?-.23:0)
    }
    if(i%hat===0&&!(quiet&&bar%4===3))add(i/2,i===14&&full?'openHat':'hat',60,.7,punch*(i%4===2?.109:.065),.32);
    if(full&&i%4===3&&(bar%2||battle))add(i/2,'hat',60,.5,punch*.052,-.28)
   }
   if(end){
    for(let i=0;i<(quiet?2:4);i++)add(6+i*.5,i===3?'tom':quiet?'rim':'clap',60,.5,punch*(.088+i*.032),i*.16-.28);
    for(let i=0;i<4;i++)add(6+i*.5,'chip',chord[[3,2,1,0][i]],.45,quiet?.04:.071,.45-i*.25)
   }
   if(bar%8===0&&!quiet)add(0,'wash',60,2,.087,.32);
   if(!battle&&full&&bar%4===1)add(0,'glass',chord[2]+12,2,.058,.58)
  }
  const part={notes:notes.sort((a,b)=>a.at-b.at),length:Math.round(t.duration*rate)};
  parts.set(id,part);return part
 }
 // Attack, release, decay, vibrato, detune, spectrum and waveform family.
 // The two pulse tables morph between different duty cycles for long notes.
 const presets={
  pulse:[.007,.092,2.3,.0038,4,[],'pwm'],
  square:[.004,.061,1.75,.0028,1,[],'square'],
  chip:[.002,.059,.157,0,0,[],'chip'],
  pipe:[.018,.16,2.1,.0047,4,[1,.15,.235,.035,.079,.012,.041]],
  saw:[.009,.1,2.2,.004,10,[],'saw'],
  razor:[.006,.087,2.32,.0037,8,[],'razor'],
  wood:[.003,.19,.167,0,3,[1,.23,.11,.1,.066,.03,.055]],
  keys:[.005,.42,.66,0,7,[1,.35,.09,.208,.04,.026,.067]],
  glass:[.005,.86,.63,.0011,4,[1,.16,.12,.073]],
  bell:[.004,.71,.5,.0012,6,[1,.29,.19,.1,.032,.022]],
  bubble:[.004,.14,.28,.002,2,[],'triangle'],
  bass:[.006,.088,.52,0,1,[1,.43,.21,.11,.081,.06,.035,.023,.012]],
  growl:[.003,.059,.39,0,4,[1,.52,.46,.32,.25,.21,.105,.128,.079,.058,.05,.042,.033,.026]],
  chug:[.003,.065,.123,0,7,[],'saw'],
  veil:[.119,.37,3.7,.0026,13,[1,.26,.24,.15,.08,.072,.037,.03,.022,.021]],
  cloud:[.205,.89,3.78,.0035,16,[1,.19,.14,.04,.09,.015,.012]],
  brass:[.062,.29,2.5,.0014,10,[1,.59,.31,.32,.21,.12,.064,.05,.041,.036,.029,.017]]
 };
 const size=2048,mask=size-1,sine=new Float32Array(size),bank={},drums={};
 for(let i=0;i<size;i++)sine[i]=Math.sin(TAU*i/size);
 function instrument(name,midi){
  let [attack,release,decay,vib,spread,amps,family]=presets[name];
  const harmonics=Math.max(1,Math.min(family?20:amps.length,Math.floor(10400/(440*2**((midi-69)/12)))));
  const key=name+'-'+harmonics;
  if(bank[key])return bank[key];
  let wave=new Float32Array(size),soft=new Float32Array(size);
  const digital=family&&family!=='triangle'&&family!=='saw';
  const duty=family==='square'?.50:family==='chip'?.25:family==='razor'?.15:.21;
  for(let h=1;h<=harmonics;h++){
   let taper=1-(h-1)*.021;
   let peak=digital?Math.sin(Math.PI*h*duty)/h*taper:family==='saw'?taper/h:family==='triangle'?Math.sin(h*Math.PI/2)/(h*h):amps[h-1];
   let low=digital?Math.sin(Math.PI*h*(family==='pwm'?.44:duty))/h*taper/(1+.072*(h-1)):peak/(1+(h-1)*1.7);
   for(let j=0;j<size;j++){
    let a=sine[(j*h+(digital?512:family?0:h*h*13))&mask];
    wave[j]+=a*peak;soft[j]+=a*low
   }
  }
  for(let a of [wave,soft]){
   let energy=a.reduce((sum,x)=>sum+x*x,0),scale=Math.sqrt(.5*size/energy);
   for(let j=0;j<size;j++)a[j]*=scale
  }
  return bank[key]={attack,release,decay,vib,spread,wave,soft,digital,family,gain:1}
 }
 function percussion(name){
  if(drums[name])return drums[name];
  const [base,sweep,drop,tail,hiss,body]={
   kick:[53,167,45,.108,.22,1.07],tom:[95,116,23,.152,.16,.91],
   rim:[414,187,90,.039,.8,.62],clap:[178,145,75,.084,1.33,.61],
   hat:[0,0,1,.029,1,0],openHat:[0,0,1,.108,1,0],wash:[0,0,1,.44,1,0]
  }[name];
  let noise=random(257),p=0,l=0,m=0,buf=new Float32Array(Math.ceil(rate*tail*6));
  for(let i=0;i<buf.length;i++){
   let t=i/rate,x=noise()*2-1;l+=(x-l)*.56;m+=(l-m)*.35;
   p+=TAU/rate*(base+sweep*Math.exp(-drop*t));
   let drum=Math.sin(p)+.22*Math.sin(1.78*p)+.11*Math.sin(2.89*p);
   let grit=base<120&&base?m*2.5*Math.exp(-t*80):base?1.3*(x-m):1.4*(x-l);
   if(name==='clap'&&t<.029)grit*=.45+Math.abs(Math.sin(338*t));
   let env=Math.min(1,t/(name==='wash'?.021:.001))*Math.exp(-t/tail);
   buf[i]=env*(body*drum+hiss*grit)
  }
  drums[name]=buf;return buf
 }
 function voice(note){
  let {instrument:name,midi,amp,length,pan}=note,ins=presets[name]?instrument(name,midi):null;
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
   overtone:name==='bell'?2.398:name==='glass'?3.004:name==='keys'?2.006:0,
   bend:name==='bubble'?.089:ins.digital?-.053:name==='bass'||name==='growl'?.033:0,
   modDepth:name==='glass'?1.41:name==='keys'?1.04:name==='bubble'?1.8:0})
 }
 function mixVoice(v,L,R,from){
  let until=Math.min(L.length,from+v.end-v.pos),p=v.pos;
  if(!v.ins){
   for(let i=from;i<until;i++){let f=v.noise[p++];L[i]+=v.l*f;R[i]+=v.r*f}
  }else{
   let {phase:a,phase2:b,phase3:c,mod,env,tint,step,unison,modStep}=v;
   let {soft,wave,vib}=v.ins;
   for(let i=from;i<until;i++,p++){
    let inc=step*(1+v.bend*Math.max(0,1-p/520)**2+vib*sine[mod&mask]*Math.min(1,p*.00023));
    let fm=v.modDepth*255*tint*sine[(a*2)&mask];
    let l=(a+fm)&mask,q=(b+fm)&mask,j=(c+fm)&mask;
    let bright=v.ins.family==='pwm'?.5+.48*sine[mod&mask]:v.ins.digital?.48+.46*tint:vib?.48+tint*.52:tint;
    let f=soft[l]+(wave[l]-soft[l])*bright;
    let g=soft[q]+(wave[q]-soft[q])*bright;
    let h=soft[j]+(wave[j]-soft[j])*bright;
    let bell=v.overtone?sine[(a*v.overtone)&mask]*.29*tint:0;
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
  let wet=id>=12&&id<=15||id>=18?.112:.165;
  let len=Math.round(rate*45/tracks[id].bpm),echoL=new Float32Array(len),echoR=new Float32Array(len),ix=0;
  const dub=['night','still','drift'].includes(tracks[id].groove)?.21:.105;
  let lowL=0,lowR=0;
  return (L,R)=>{
   for(let i=0;i<L.length;i++){
    let u=L[i],v=R[i],mono=(u+v)*.5;
    lowL+=.11*(u-lowL);lowR+=.11*(v-lowR);
    let oldL=echoL[ix],oldR=echoR[ix];
    echoL[ix]=u-lowL+.29*oldR;echoR[ix]=v-lowR+.29*oldL;
    if(++ix===len)ix=0;u+=oldR*dub;v+=oldL*dub;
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
  let song=tracks[id],part=arrange(id),offset=Math.round((bar%32)*song.duration*rate/32);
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
