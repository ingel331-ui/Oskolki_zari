'use strict';
// Sound settings belong to the browser profile, never to a character save.
const soundKey='embers.dawn.audio.1';
const soundPrefs={bg:60,fx:80,on:true,fixed:-1};
try{
 let prefs=JSON.parse(localStorage.getItem(soundKey));
 if(prefs){
  for(let k of ['bg','fx'])if(Number.isFinite(prefs[k]))soundPrefs[k]=clamp(round(prefs[k]),0,100);
  if(typeof prefs.on==='boolean')soundPrefs.on=prefs.on;
  if(Number.isInteger(prefs.fixed)&&prefs.fixed>=-1&&prefs.fixed<score.tracks.length)soundPrefs.fixed=prefs.fixed
 }
}catch{}
let ac,masterBus,songBus,fxBus,soundBack='title',soundError=false;
const scores=(()=>{
 let current=null,tails=[],marks=new Map(),mutedAt=null;
 let owner=null,battle=-1,hold=0,candidate=-1,since=0,lastScan=-100,auto=0;
 function location(){
  if(!P)return 0;
  if(mode==='win')return 16;
  if(mode==='dead')return 17;
  if(P.arena)return mobs[0]?.phase===3?21:15;
  if(dist(P,camp)<182){battle=-1;hold=0;return 1}
  let danger=-1;
  for(let e of mobs){
   if(!e.locked||e.health<=0||abs(e.x-P.x)>350||abs(e.y-P.y)>350||dist(e,P)>350)continue;
   if(e.boss){danger=e.t==='lord'?15:e.hunt==null&&e.id>=0&&e.id<3?18+e.id:14;break}
   danger=biome(P.x,P.y)>=5?13:12
  }
  if(danger>=0){battle=danger;hold=time+4.2}
  if(time<hold&&battle>=0)return battle;
  if(dist(P,camp)<235)return 1;
  if(dist(P,ruin)<170)return 11;
  return 2+biome(P.x,P.y)
 }
 function choose(now,force=false){
  let fresh=owner!==P;
  if(fresh){owner=P;hold=0;battle=-1;candidate=-1}
  if(force||fresh||now-lastScan>=.14||now<lastScan){
   let next=location();lastScan=now;
   if(next!==candidate){candidate=next;since=now}
   if(fresh||next===0||next>=12||now-since>=.72)auto=next
  }
  return soundPrefs.fixed>=0?soundPrefs.fixed:auto
 }
 function volume(param,n){param.setTargetAtTime(n,ac.currentTime,.022)}
 function sync(){
  if(!masterBus)return;
  volume(masterBus.gain,soundPrefs.on?1:0);
  volume(songBus.gain,soundPrefs.bg*.0084);
  volume(fxBus.gain,soundPrefs.fx*.018)
 }
 function remember(deck,now){
  let t=score.tracks[deck.id],bar=(deck.bar+Math.max(0,now-deck.start)*32/t.duration)%32;
  // Alternate entrances to combat. Exploration resumes in the previous phrase.
  let next=(deck.id>=12&&deck.id<=15||deck.id>=18)?4*(floor(bar/4)+1):round(bar);
  marks.set(deck.id,next%32)
 }
 function retire(d,now,fade){
  if(!d)return;
  remember(d,now);
  d.node.gain.cancelScheduledValues(now);
  d.node.gain.setTargetAtTime(0,now,fade/5);
  d.stop=now+fade;tails.push(d);
  if(tails.length>2)tails.shift().node.disconnect()
 }
 function swap(id,manual=false){
  let now=ac.currentTime,fade=!current ? 0 : manual ? .52 : id===21 ? .38 : id>=12 ? .88 : 1.65;
  let bar=manual||id===16||id===17||id===21?0:(marks.get(id)||0);
  retire(current,now,fade);
  let node=ac.createGain();node.connect(songBus);
  let start=now+.045;
  node.gain.setValueAtTime(0,now);node.gain.setTargetAtTime(1,start,Math.max(.046,fade*.24));
  current={id,node,bar,source:score.open(id,bar),start,next:start,stop:Infinity}
 }
 // Schedule short PCM blocks against the device clock, not the frame counter.
 function queue(d,now){
  if(d.next<now)d.next=now+.018;
  for(let j=0;j<3&&d.next<now+.49&&d.next<d.stop;j++){
   let size=score.rate/5,buf=ac.createBuffer(2,size,score.rate);
   d.source.read(buf.getChannelData(0),buf.getChannelData(1));
   let out=ac.createBufferSource();out.buffer=buf;out.connect(d.node);
   out.onended=()=>out.disconnect();
   out.start(d.next);d.next+=size/score.rate
  }
 }
 function pump(){
  if(!masterBus||ac.state!=='running')return;
  let now=ac.currentTime;
  if(!soundPrefs.on||!soundPrefs.bg){
   if(mutedAt===null)mutedAt=now;
   if(now-mutedAt>.14){
    if(current){remember(current,mutedAt);current.node.disconnect();current=null}
    for(let d of tails)d.node.disconnect();
    tails=[];return
   }
  }else{
   mutedAt=null;
   let id=choose(now);
   if(!current||current.id!==id)swap(id)
  }
  tails=tails.filter(d=>{if(now<d.stop){queue(d,now);return true}d.node.disconnect();return false});
  if(current)queue(current,now)
 }
 function init(){
  if(masterBus)return;
  masterBus=ac.createGain();masterBus.connect(ac.destination);
  songBus=ac.createGain();songBus.connect(masterBus);fxBus=ac.createGain();fxBus.connect(masterBus);
  masterBus.gain.value=soundPrefs.on?1:0;songBus.gain.value=soundPrefs.bg*.0084;fxBus.gain.value=soundPrefs.fx*.018;
  setInterval(pump,90);pump()
 }
 function select(id){
  soundPrefs.fixed=id;
  if(id>=0){soundPrefs.on=true;if(!soundPrefs.bg)soundPrefs.bg=60}
  saveSound();
  if(masterBus&&soundPrefs.on&&soundPrefs.bg){let next=choose(ac.currentTime,true);if(id>=0||next!==current?.id)swap(next,id>=0);pump()}
 }
 return {init,select,sync,pump,playing:()=>current?.id??(soundPrefs.fixed<0?auto:soundPrefs.fixed)}
})();
function unlock(){
 try{
  if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();
  if(ac.state==='suspended')ac.resume().catch(()=>{soundError=true});
  scores.init();soundError=false
 }catch{soundError=true}
}
function saveSound(){
 scores.sync();try{localStorage.setItem(soundKey,JSON.stringify(soundPrefs))}catch{}
}
function toggleMusic(){
 soundPrefs.on=!soundPrefs.on;
 if(soundPrefs.on&&!soundPrefs.bg&&!soundPrefs.fx){soundPrefs.bg=60;soundPrefs.fx=80}
 saveSound();if(soundPrefs.on){unlock();tone(400,660,.25)}
}
function tone(a,b,t,vol=.05,type='sine',delay=0){
 if(!fxBus||!soundPrefs.on||!soundPrefs.fx)return;
 let o=ac.createOscillator(),u=ac.createGain(),now=ac.currentTime+delay;
 o.type=type;o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(b,now+t);
 u.gain.setValueAtTime(.0001,now);u.gain.exponentialRampToValueAtTime(vol,now+.013);u.gain.exponentialRampToValueAtTime(.0001,now+t);
 o.connect(u);u.connect(fxBus);o.start(now);o.stop(now+t+.04)
}
function adjustVolume(k,value){
 soundPrefs[k]=clamp(round(value/5)*5,0,100);
 if(soundPrefs[k])soundPrefs.on=true;
 saveSound();if(k==='fx')tone(410,680,.24,.05,'triangle',.045)
}
function soundMenu(){
 if(mode==='sound'){transition(soundBack);return}
 soundBack=mode;transition('sound');if(P)save()
}
function soundPanel(){
 let [x,y]=panel(1110,672,'Музыка и звук'),now=scores.playing(),muted=!soundPrefs.on;
 const automatic=soundPrefs.fixed<0,t=score.tracks[now],section=[sand,mint,'#f5a272','#d0b7ff'];
 function volumeRow(k,label,u){
  let j=y+112,pct=soundPrefs[k],c=muted?faint:k==='bg'?sand:mint;
  text(label,u,j,18,cream,'left',true,true);
  button(u+115,j-17,34,34,'−',()=>adjustVolume(k,pct-10));
  button(u+400,j-17,34,34,'+',()=>adjustVolume(k,pct+10));
  let l=u+160;
  for(let i=0;i<20;i++){
   let h=8+.58*i;
   rect(l+i*11.5,j-h*.5,9,h,i*5<pct?c:'#3c4250')
  }
  hot(l-4,j-20,235,40,()=>adjustVolume(k,(mouse.x-l)/2.3),'Нажмите, чтобы изменить громкость');
  text(pct+'%',u+500,j,16,c,'right',false,true)
 }
 volumeRow('bg','Музыка',x+36);volumeRow('fx','Эффекты',x+569);
 plate(x+36,y+145,1038,55,'#0b1520','#50475a');
 let status=muted?'Звук выключен':soundPrefs.bg===0?'Музыка выключена':automatic?'Сейчас звучит':'Повтор темы';
 text(status,x+56,y+173,16,muted?faint:mint,'left',false,true);
 if(soundError)center('Звук недоступен в этом браузере',W/2+30,y+173,17,'#ffb581');
 else center(t.title,W/2-20,y+173,23,sand,true,true,418);
 button(x+804,y+155,254,34,'По ходу игры',()=>scores.select(-1),automatic);
 for(let i=0;i<score.tracks.length;i++){
  let info=score.tracks[i],l=x+36+floor(i/11)*529,j=y+209+(i%11)*35,active=i===now;
  let over=hot(l,j,509,32,()=>scores.select(i),'Включить и повторять эту тему');
  let c=section[i<2?0:i<12?1:i<16||i>=18?2:3];
  plate(l,j,509,32,active?'#1c3738':over?'#263042':i%2?'#111725':'#151f2c',active?mint:over?sand:'#33384a',4);
  if(active&&soundPrefs.bg&&!muted){
   for(let n=0;n<4;n++){
    let h=10+5*sin((ac?.currentTime||0)*7+n*1.67);rect(l+11+n*5,j+16-h*.5,3,h,mint)
   }
  }else center(String(i+1).padStart(2,'0'),l+21,j+16,14,c,false,true);
  text(info.title,l+42,j+16,16,active?mint:cream,'left',true,true,true,223);
  text(info.place,l+275,j+16,15,faint,'left',false,false,true,173);
  let seconds=round(info.duration);
  text(floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'),l+492,j+16,14,c,'right')
 }
 button(x+36,y+604,238,43,muted?'Включить звук [V]':'Выключить звук [V]',toggleMusic);
 center('Выберите тему для повтора или включите смену по ходу игры.',W/2,y+626,16,faint,false,false,528);
 button(x+836,y+604,238,43,'Вернуться  [L]',closePanel,true)
}
