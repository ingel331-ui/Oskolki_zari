'use strict';
const cream='#f7ebce',sand='#efc777',faint='#b3c3c0',mint='#6de5c8',lineCol='#957245',dark='#09161cf5';
let buttons=[],mapImg,tooltip='',prevMode='play',askNew=false,lastStamp=0;
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function line(x1,y1,x2,y2,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function circle(x,y,r,c,s=null,w=1){ctx.beginPath();ctx.arc(x,y,r,0,TAU);if(c){ctx.fillStyle=c;ctx.fill()}if(s){ctx.lineWidth=w;ctx.strokeStyle=s;ctx.stroke()}}
function diamond(x,y,r,c,s=null){
 ctx.save();ctx.translate(x,y);ctx.rotate(PI/4);if(c)rect(-r*.7,-r*.7,r*1.4,r*1.4,c);
 if(s){ctx.lineWidth=1.2;ctx.strokeStyle=s;ctx.strokeRect(-r*.7,-r*.7,r*1.4,r*1.4)}ctx.restore()
}
function plate(x,y,w,h,c=dark,b=lineCol,k=8){
 ctx.beginPath();ctx.moveTo(x+k,y);ctx.lineTo(x+w-k,y);ctx.lineTo(x+w,y+k);ctx.lineTo(x+w,y+h-k);ctx.lineTo(x+w-k,y+h);ctx.lineTo(x+k,y+h);ctx.lineTo(x,y+h-k);ctx.lineTo(x,y+k);ctx.closePath();
 if(c){ctx.fillStyle=c;ctx.fill()}if(b){ctx.strokeStyle=b;ctx.lineWidth=1.2;ctx.stroke()}
}
function grad(x,y,X,Y,...cs){let a=ctx.createLinearGradient(x,y,X,Y);cs.forEach((c,i)=>a.addColorStop(i/(cs.length-1),c));return a}
function text(s,x,y,size=18,c=cream,align='left',face=false,bold=false,shadow=true,width=1600){
 
 ctx.save();ctx.textAlign=align;ctx.textBaseline='middle';ctx.font=(bold?'bold ':'')+size+'px '+(face?'Georgia, "Times New Roman", serif':'"Segoe UI", Arial, "DejaVu Sans", sans-serif');
 if(shadow){ctx.shadowColor='#000e';ctx.shadowBlur=3;ctx.shadowOffsetY=2}
 ctx.fillStyle=c;ctx.fillText(s,x,y,width);ctx.restore()
}
function center(s,x,y,size=18,c=cream,face=false,bold=false,width=1600){text(s,x,y,size,c,'center',face,bold,true,width)}
function rule(x,y,w){
 for(let d of [-1,1]){let l=x+d*w/2;line(x+d*9,y,l,y,grad(x,y,l,y,sand,'#aa825000'));diamond(x+d*12,y,2,sand)}
 diamond(x,y,5,null,sand);diamond(x,y,2,sand)
}
function glow(x,y,r,c){let a=ctx.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,a)}
function symbol(x,y,size=1){
 ctx.save();ctx.translate(x,y);ctx.scale(size,size);
 glow(0,0,61,'#ffd37134');
 for(let d of [-1,1]){
 line(d*9,0,d*112,0,grad(0,0,d*112,0,sand,'#dcab5600'),1.3);
 for(let i=0;i<3;i++)diamond(d*(29+i*12),0,4-i,i===0?sand:null,sand);
 for(let j=0;j<4;j++)line(d*(14+j*4),-6,d*(16+j*7),-11+j,'#e6af5f')
 }
 diamond(0,0,21,'#0c1a20',sand);diamond(0,0,16,null,'#a1703a');
 ctx.scale(.41,1);diamond(0,0,32,'#efbd6c',bone);diamond(0,0,19,'#fff6c2');ctx.restore()
}
function inside(x,y,w,h){return mouse.x>=x&&mouse.y>=y&&mouse.x<=x+w&&mouse.y<=y+h}
function hot(x,y,w,h,fn,tip=''){
 buttons.push({x,y,w,h,fn});let over=inside(x,y,w,h);if(over&&tip)tooltip=tip;return over
}
function button(x,y,w,h,s,fn,main=false,off=false){
 let over=off?false:hot(x,y,w,h,fn);
 let accent=main||over;
 if(over)glow(x+w/2,y+h/2,w*.55,'#ffbc3f16');
 plate(x,y,w,h,off?'#101d23':accent?grad(x,y,x,y+h,over?'#ffe3a0':'#f6d591',over?'#eaaa46':'#cf9346'):'#10222bf7',off?'#3f4a4d':accent?'#ffeaac':'#ab8754');
 plate(x+4,y+4,w-8,h-8,null,off?null:accent?'#896137':'#7f66384d',5);
 if(w>220)for(let d of [-1,1])diamond(x+w/2+d*(w/2-21),y+h/2,4,off?'#476064':accent?'#75431d':sand);
 text(s,x+w/2,y+h/2+1,h>=46?20:16,off?'#627577':accent?'#281d15':cream,'center',true,true,false,w-(w>220?62:16))
}
function drawIcon(k,x,y,w){ctx.drawImage(icon(k),x-w*.5,y-w*.49,w,w*42/36)}
function title(){
 rect(0,0,W,H,grad(0,0,W*.68,0,'#061219fa','#07151de7','#07151dc4','#09162000'));
 rect(0,0,W,H,grad(0,H,0,H*.69,'#06111b99','#06111b00'));
 let x=W*.239,y=H*.5;
 symbol(x,y-219,1.24);
 center('ОСКОЛКИ',x,y-128,83,grad(0,y-171,0,y-87,'#ffffe9','#ffdfa1','#b37938'),true,true);
 center('З А Р И',x,y-45,69,grad(0,y-86,0,y-9,'#fff6ce','#eeb562'),true,true);
 rule(x,y+11,355);
 center('Г Л А В А   I     •     Д Е Р Ж И   Л И Н И Ю',x,y+32,15,sand,true,true,345);
 if(askNew){
 center('Начать сначала?',x,y+59,23,cream,true,true);center('Текущий прогресс будет заменён.',x,y+93,17,faint);
 button(x-151,y+121,302,48,'Начать заново',()=>{askNew=false;beginPicking()},true);button(x-151,y+182,302,44,'Отмена',()=>askNew=false)
 }else{
 button(x-155,y+53,310,55,saved?'Продолжить':'Начать игру',()=>newOrResume(),true);
 button(x-155,y+122,310,47,saved?'Новая игра':'Управление',()=>{if(saved)askNew=true;else help()});
 button(x-155,y+183,310,47,'Загрузить из файла',importSave);
 if(saved)center(professions[saved.job].name+'   ◆   Ур. '+saved.level+'   ◆   '+area(saved),x,y+266,17,sand,true,false,480)
 }
 text(importErr||'Осколки зари    ◆    Версия 4.13',44,H-33,16,importErr?'#ff8c74':'#e4c28b','left',true);
 button(W-256,H-67,164,40,'Музыка  [L]',soundMenu);soundButton(W-76,H-68)
}
function soundButton(x,y){
 let over=hot(x,y,46,42,toggleMusic,soundPrefs.on?'Выключить звук [V]':'Включить звук [V]');
 plate(x,y,46,42,'#08141dda',over?cream:lineCol);let c=soundPrefs.on?sand:faint;
 rect(x+11,y+18,6,8,c);for(let j=0;j<6;j++)rect(x+16+j,y+18-j,1,8+j*2,c);
 if(soundPrefs.on)for(let r of [7,11]){ctx.strokeStyle=c;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+22,y+22,r,-.82,.82);ctx.stroke()}
 else{line(x+26,y+18,x+35,y+27,c,2);line(x+26,y+27,x+35,y+18,c,2)}
}
function bar(x,y,w,h,p,c,top){
 plate(x,y,w,h,'#060e14','#866d49',3);
 let a=max(0,(w-6)*clamp(p,0,1));if(a>0){rect(x+3,y+3,a,h-6,grad(0,y,0,y+h,top,c,'#0005'));rect(x+3,y+3,a,2,'#fff4')}
}
function smallKey(x,y,s){plate(x-14,y-11,28,22,'#0c1c22','#977c51',4);center(s,x,y+1,14,cream,false,true)}
function hud(){
 for(let e of mobs){
 let x=sx(e.x)*unit,y=(sy(e.y)-(e.boss?99:isWolf(e.t)?48:74))*unit;
 if(x<0||x>W||y<0||y>H||e.health<=0)continue;
 if(e.locked||e===hover||e===target||e.health<e.maxHp){
 if(!e.boss){
  y-=(e.elite?30:0)+(e.t==='shaman'||e.t==='ram'?4:e.t==='spider'||e.t==='wisp'?-23:0)*unit;
  rect(x-31,y-1,62,9,'#090515');rect(x-29,y+1,58,5,'#491735');
  let hpWidth=round(58*e.health/e.maxHp);
  rect(x-29,y+1,hpWidth,5,e.elite?'#e47617':'#dc1026');rect(x-29,y+1,hpWidth,2,e.elite?'#ffe26b':'#ff6651');
  text(e.lv,x-36,y+3,14,e.lv>P.level+5?'#ff9771':sand,'right',false,true);
  if(e===hover||target===e)center((e.elite?'★ ':'')+(e.trialUnit&&trial?.id===28?'Дух круга':foes[e.t][0])+'  ·  Ур. '+e.lv+(e.trait?' · '+e.trait:'')+(guarding(e)?'  •  Блок':''),x,y-14,16,e.elite?sand:cream,true,true)
 }
 }}
 if(!P.arena&&!P.peaks)for(let o of points){
 if((o.name&&townKinds.has(o.k)||o.k==='smith'||o.k==='sage'||o.k==='relic'&&!P.rune)&&dist(P,o)<299){
 let x=sx(o.x)*unit,y=(sy(o.y)-61)*unit;
 if(o.k==='sage'&&(!P.talk||P.rune===1)){diamond(x,y-12,14,'#382714',sand);center('!',x,y-11,19,'#ffe9a7',true,true)}
 else {
  const caption=o.name||(o.k==='sage'?'Нэрис':o.k==='smith'?'Торен':'Лунная руна');
  const w=24+caption.length*10;
  plate(x-w/2,y-12,w,24,'#08151cdd','#a6784b',5);center(caption,x,y,17,sand,true,true)
 }
 }}
 let labelsOnScreen=[];
 for(let t of floaters){
  let x=sx(t.x)*unit,y=(sy(t.y)-24)*unit,k=t.s.endsWith('!')?3.6:2.65;
  let w=t.s.length*k*3;
  for(let pass=0;pass<6;pass++){
   if(!labelsOnScreen.some(b=>abs(b.x-x)<w+b.w+4&&abs(b.y-y)<25))break;
   y-=26
  }
  labelsOnScreen.push({x,y,w});
  ctx.globalAlpha=min(1,t.life*3);
  center(t.s,x,y,k>3?26:20,t.c,false,true);
  ctx.globalAlpha=1
 }
 if(hover&&hover.k&&dist(P,hover)>61)center(hover.label,sx(hover.x)*unit,(sy(hover.y)-37)*unit,17,cream,true,true);
 let o=nearby();
 if(o){let x=W/2,y=H-163;plate(x-157,y-20,314,40,'#0a1924e8');smallKey(x-133,y,'E');center(o.label,x+16,y,18,cream,true,true,251);
 hot(x-157,y-20,314,40,()=>use(o))}
 let boss=combatBoss();
 if(boss){
 plate(W/2-218,17,436,56,'#08111ae6');center(foes[boss.t][0]+'   ·   Ур. '+boss.lv,W/2,37,21,sand,true,true,397);
 bar(W/2-200,53,400,14,boss.health/boss.maxHp,'#b42a42','#fb8654');
 center(Math.ceil(boss.health)+' / '+boss.maxHp,W/2,60,13,'#fff0d7',false,true);
 if(boss.peak)peakBossHUD(boss);else if(boss.t==='lord')rocHUD(boss);
 else{
  const [name,c]=techniques[boss.t],active=boss.chant>0;
  const moveName={ring:'Кольцо снарядов',shot:'Залп',hit:'Тяжёлый удар'};
  const label=active?name:boss.wind>0?moveName[boss.kind]||'Атака':boss.rage?'Ярость':'Преследование';
  plate(W/2-169,79,338,32,'#070b15e6','#59445b',5);
  center('Фаза '+boss.phase+'   ◆   '+label,W/2,95,16,active?c:boss.rage?'#ff8063':sand,false,true,322);
  for(let n of [.65,.30])rect(W/2-197+n*394,55,2,10,'#fff7cd')
 }
 }else if(zt>0){
 ctx.globalAlpha=min(1,zt*1.8);center(zone,W/2,51,31,cream,true,true);rule(W/2,77,278);ctx.globalAlpha=1
 }
 if(nt>0&&!P.arena&&!boss){ctx.globalAlpha=min(1,nt*2);let w=min(520,30+notice.length*9.9);plate(W/2-w/2,83,w,34,'#071620d9','#9e825679',6);center(notice,W/2,100,17,'#ffdda1',false,false,w-15);ctx.globalAlpha=1}
 // Hero badge and resource bars
 let x=27,y=25;
 plate(x+28,y+4,251,78,'#081620ec','#98764d');
 bar(x+60,y+11,209,25,P.hp/hpMax(),'#b52338','#ff6b55');bar(x+60,y+40,209,21,P.mp/mpMax(),'#1b6eaa','#47c8ff');
 center(Math.ceil(P.hp)+' / '+hpMax(),x+168,y+24,15,'white',false,true);
 center(floor(P.mp)+' / '+mpMax(),x+168,y+51,14,'white',false,true);
 rect(x+62,y+68,203,4,'#455158');rect(x+62,y+68,203*(P.level>=300?1:P.xp/limit()),4,sand);
 circle(x+34,y+39,40,'#111f27','#d4ab67',2);circle(x+34,y+39,35,'#273238','#8d6744',1);
 ctx.save();ctx.beginPath();ctx.arc(x+34,y+39,34,0,TAU);ctx.clip();ctx.drawImage(wornActor(),x+34-111,y-76,222,206);ctx.restore();
 diamond(x+34,y+75,18,'#152128',sand);center(P.level,x+34,y+76,P.level>=100?13:16,cream,true,true);
 hot(x-4,y,290,95,()=>openTab('hero'),'Герой [U]   •   '+levelLabel());
 if(P.points>0){diamond(x+69,y+11,12,'#a52c24',sand);center('+',x+69,y+10,18,cream,false,true)}
 text(kit().name+'  ·  '+P.gold+' монет',x+80,y+91,15,cream,'left',false,true,true,196);
 let aim=P.arena?'Небесная цитадель':P.won?'Солнце вернулось':P.seals.length<3?'Осколки зари   '+P.seals.length+' / 3':'Врата грозы  ·  Ур. 80';
 let sub=P.arena?'Уклоняйтесь от огня  ·  Пробел':P.won?P.answer?'Исследуйте долину':'Колокол в Звонцах  ·  E':P.seals.length===3?'Войдите во врата на севере [E]':!P.talk&&dist(P,camp)<190?'Щёлкните по Нэрис у звонницы':'Стражи святилищ  ·  Ур. 20, 40, 60';
 if(P.duel){aim='Арена Торена';sub='Камень босса и '+P.duel.dust+' пыли'}
 if(P.peaks){[aim,sub]=peakTask()}else if(!P.arena&&P.tracked&&!mark){
  const state=questState[P.tracked-1],next=state.current;
  aim=quests[P.tracked-1].name;
  sub=!next?'Заберите награду [F]':!questTarget?'Заберите награду за печать [F]':next.kind==='drills'&&P.drills.includes(P.job)?'Смените класс у костра [E]':next.label+'  '+next.count+'/'+next.need
 }
 rect(14,131,337,67,grad(14,0,351,0,'#06161cd9','#06161c99','#06161c00'));
 diamond(38,153,8,null,sand);diamond(38,153,4,sand);
 text(aim,57,154,21,sand,'left',true,true,true,270);text(sub,57,179,16,cream,'left',false,false,true,273);
 hot(17,132,283,64,()=>openTab('map'),P.arena?'Отступить [M]':'Карта мира [M]');
 if(!P.arena){if(P.peaks)peakMini();else miniMap()}else button(W-222,23,193,43,'Отступить  [E]',()=>openTab('retreat'));
 let icons=[kit().basic,equipped(0)[0],equipped(1)[0],'dash','pot'],labels=['ЛКМ','ПКМ','R','Пробел','Q'],titles=[kit().weapon+'   •   '+kit().passive,...[0,1].map(i=>equipped(i)[1]+'   •   '+statNumber(equipped(i)[2])+' маны'),'Рывок  •  уход от удара',boss?'Зелье  •  +56% здоровья  •  Перезарядка 4 с':'Выпить зелье  •  +56% здоровья'];
 let effects=[P.barrier?'Барьер '+P.barrier:'',P.shield>0?'Щит  '+P.shield.toFixed(1)+' с':'',P.web>0?'Замедление':''].filter(Boolean);
 if(P.job===1)wolfHUD();
 if(effects.length){plate(x,P.job===1?268:205,222,33,'#06161cd9');center(effects.join('  /  '),x+111,P.job===1?284:221,16,kit().color,false,true,211)}
 let y0=H-103,cx=W/2;
 plate(cx-202,y0-4,404,91,'#06121dec');
 for(let i=0;i<5;i++){
  let x=cx+(i-2)*77,c=[P.cd,P.fire,P.ice,P.dash,boss?P.flask:0][i];
  let active=hot(x-34,y0,68,84,[()=>strike(P.a),cast,nova,dash,potion][i],titles[i]);
  let col=['#224055','#61321d','#164267','#13413a','#54232b'][i];
  plate(x-33,y0+2,66,76,grad(0,y0,0,y0+76,col,'#08141a'),active?cream:'#b08c53',6);
  drawIcon(icons[i],x,y0+27,51);
  let low=i===1&&P.mp<equipped(0)[2]||i===2&&P.mp<equipped(1)[2];
  if(c>0||low||i===4&&P.potions===0){rect(x-30,y0+8,60,49,low?'#111833ca':'#0a0813a8');if(c>.3)center(c.toFixed(1),x,y0+32,19,cream,true,true);else if(low)center('Мана',x,y0+32,15,'#89e5ff',false,true)}
  if(i===4)center(P.potions,x+20,y0+45,17,cream,true,true,23);
  if(i===1||i===2){
   let q=P.grades[gemIndex(i-1)];rect(x-27,y0+8,54,2,jewelColors[q]);
   for(let k=0;k<3&&P.level>=socketLevels[k];k++){
    let idx=P.links[socketIndex(P.job,i-1,k)];
    diamond(x-22+(P.level>=30?22:44)*k,y0+50,4,idx<0?'#100c19':jewelColors[supportStart+idx>=P.grades.length?0:P.grades[supportStart+idx]],'#ae946a')
   }
  }
  center(labels[i],x,y0+68,15,active?sand:cream,true,true,56);
 }
 button(18,H-62,126,42,'Герой [U]'+(P.points?' +':''),()=>openTab('hero'),P.points>0);
 button(157,H-62,132,42,'Умения [B]',()=>beginPicking('play'));
 button(W-297,H-62,147,42,'Бестиарий [H]',()=>openTab('guide'));button(W-137,H-62,121,42,'Меню [Esc]',()=>openTab('pause'));
 button(18,H-113,126,39,'Камни [G]',gemOpen);
 button(157,H-113,132,39,'Таланты [T]'+(freePoints()?' +':''),()=>openTab('talents'),unlockAvailable());
 if(!P.arena)button(W-297,H-113,281,39,P.peaks?'Печати гор [F]   ·   '+P.frost.length+' / 3':readyCount?'Забрать награду [F]  ·  '+readyCount:'Задания [F]  ·  '+P.completed.length+' / '+quests.length,()=>openTab('journal'),readyCount>0);
 if(P.peaks&&!P.arena){button(W-297,H-159,281,38,'К приюту   ·   Поставить метку',()=>{mark=peakArrival(P);notifyHero('Путь к приюту отмечен')})}
 else if(!P.arena&&!trial){
  let unread=pages49().some(taleUnread);
  const bx=W-297,by=H-159;
  button(bx,by,281,38,unread?'Новая запись  ·  История [C]':'История  [C]',()=>readPage(),unread)
 }
 button(18,H-159,271,38,'Экипировка  [I]'+(newArm||stoneUnread?'   ◆':''),()=>showGear(),newArm||stoneUnread);
 gearNotice();stoneNotice();gemDropsHUD();
 if(trial)trialHud();
 if(saveWarn)text('Сохраните в файл через Esc',24,H-248,15,sand)
}
const mapScale=25.5,mapZoom=mapScale*.164;
function makeMap(){
 mapImg=canvas(510,464);let a=mapImg.getContext('2d');
 // A relief map shared by the world view and the magnified local chart.
 const raster=a.createImageData(510,464),pixels=raster.data,random=rng(4543);
 for(let j=0;j<464;j++)for(let i=0;i<510;i++){
  const x=(i-255)*mapScale,y=(j-232)*mapScale,k=(j*510+i)*4;
  const hill=noise(i/17,j/17),small=noise(i/5,j/5);
  const edge=abs(x)>WX||abs(y)>WY;
  const slope=hill-noise((i-3)/17,(j-4)/17);
  const b=biome(x+(small-.5)*106,y+(hill-.5)*100);
  const palette=pigmentRGB[b],v=clamp(1.7+.75*hill+.95*small+slope*1.1+random(.34),1,4.99),z=floor(v);
  if(edge||water(x,y)){
   pixels[k]=edge?13:40;pixels[k+1]=edge?23:116+small*22;pixels[k+2]=edge?34:148+hill*23
  }else for(let c=0;c<3;c++)pixels[k+c]=mix(palette[z][c],palette[z+1][c],v-z)*.9;
  pixels[k+3]=255
 }
 a.putImageData(raster,0,0);
 for(let o of props)if(o.k==='tree'&&abs(o.x)<WX&&abs(o.y)<WY){
  a.fillStyle=shades[o.b][1]+'86';a.fillRect(round(255+o.x/mapScale),round(232+o.y/mapScale),1,2)
 }
 a.beginPath();
 for(let r of roads){a.moveTo(255+r.x/mapScale,232+r.y/mapScale);a.lineTo(255+(r.x+r.dx)/mapScale,232+(r.y+r.dy)/mapScale)}
 a.strokeStyle='#39201f7a';a.lineWidth=3;a.stroke();
 a.strokeStyle='#ffd68aba';a.lineWidth=1.3;a.stroke()
}
function mapPoint(o){if(posts.includes(o))return P.posts.includes(o.post)?mint:'#77c8ff';if(hunts.includes(o))return P.hunts.includes(o.id)?mint:'#ff956f';return o===camp?'#fdb45e':o===ruin?'#e5baff':o===shrines[3]?'#ff5d6a':P.seals.includes(shrines.indexOf(o))?mint:'#ffd674'}
function miniMap(){
 const mark=activePin();
 let x=W-111,y=112,r=76;
 if(!mapImg)makeMap();
 circle(x,y,r+5,'#0b151e','#c19a5f',2);ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();
 ctx.drawImage(mapImg,x-(255+P.x/mapScale)*mapZoom,y-(232+P.y/mapScale)*mapZoom,510*mapZoom,464*mapZoom);

 drawTownMap(x-P.x*.164,y-P.y*.164,.164);
 for(let o of [...sites,...posts,...chests,...monuments,...stations.filter(showStation)]){if(abs(o.x-P.x)>550||abs(o.y-P.y)>490||o.k==='quest'&&P.visited.includes(o.id))continue;
 if(o.k==='chest'&&P.opened.includes(o.id))continue;diamond(x+(o.x-P.x)*.164,y+(o.y-P.y)*.164,o.k==='trial'||o.k==='quest'?6:o.k?4:6,o.k==='trial'?'#90eeff':o.k==='quest'?'#fa96ec':o.k?'#ffd16b':mapPoint(o),ink)}
 for(let e of mobs)if(e.health>0&&abs(e.x-P.x)<560&&abs(e.y-P.y)<480&&dist(e,P)<710)circle(x+(e.x-P.x)*.164,y+(e.y-P.y)*.164,e.boss?6:e.elite?4:3,e.elite?'#ffba48':'#ff513d',ink);
 circle(x,y,5,'white','#102338',2);ctx.restore();
 for(let o of (mark?[mark]:P.seals.length<3?shrines.slice(0,3).filter((s,i)=>!P.seals.includes(i)):P.won?[]:[shrines[3]])){
 let a=angle(P,o),d=min(73,dist(P,o)*.164);diamond(x+cos(a)*d,y+sin(a)*d,7,mark?'#ffad23':mapPoint(o),ink)}
 circle(x,y,r,null,'#9b815d',1);center('С',x,y-r-12,16,cream,true,true);
 plate(x-84,y+r+11,168,30,'#07141ddb');center(mark?'Цель  '+round(dist(P,mark)/10)+' м':'Карта  [M]',x,y+r+27,16,sand,true,true);
 hot(x-r,y-r,2*r,2*r+45,()=>openTab('map'),'Карта мира [M]')
}
function panel(w,h,heading,canClose=true){
 let x=W/2-w/2,y=H/2-h/2;
 rect(0,0,W,H,'#030910a6');plate(x,y,w,h,'#091820fa','#c29656',16);plate(x+6,y+6,w-12,h-12,null,'#785b3659',12);
 for(let d of [0,1])diamond(x+17+d*(w-34),y+h-17,4,sand);
 center(heading,W/2,y+48,32,cream,true,true,w-140);rule(W/2,y+80,w*.78);
 if(canClose)button(x+w-65,y+21,39,36,'×',closePanel);
 return [x,y]
}
function heroPanel(){
 let [x,y]=panel(724,664,kit().name+'  ·  Уровень '+P.level),c=W/2;
 let title=(P.attire[0]<0?kit().weapon:pieceName(P.attire[0]))+'   +'+P.blade;
 button(x+501,y+94,194,35,'Экипировка   [I]',()=>showGear());
 circle(x+111,y+168,67,'#21353a','#806642');glow(x+110,y+177,81,'#ffb55147');if(P.aura)drawSigil(ctx,x+111,y+220,P.aura===7?1.98:2.15,P.aura,tick);
 ctx.drawImage(wornActor(),x+111-134,y+27,268,248);
 text(title,x+216,y+112,23,sand,'left',true,true,true,278);
 text('Атака  '+attackPreview()+'    •    Сила умений  '+skillPreview()+'    •    Крит  '+statNumber(critRate())+'%',x+216,y+150,17,cream,'left',false,false,true,480);
 text('Здоровье  '+hpMax()+'    •    Мана  '+mpMax()+'  (+'+statNumber(manaPerSec())+'/с)    •    Броня  '+armorPercent()+'%',x+216,y+175,17,cream,'left',false,false,true,480);
 text('Бег  '+statNumber(runSpeed()/10)+' м/с    •    Рывок  '+statNumber(dashDelay())+' с    •    Получаемый урон  '+statNumber(damageTaken()*100)+'%',x+216,y+203,16,faint,'left',false,false,true,480);
 text('Монеты  '+P.gold+'     •     Зелья  '+P.potions+'     •     '+levelLabel(),x+216,y+231,16,faint,'left',false,false,true,480);
 const sig=sigils[P.aura];
 plate(x+31,y+261,662,67,'#0e2530',sig[2]+'9d');
 circle(x+68,y+294,25,'#071821',sig[2]+'66');
 if(P.aura)drawSigil(ctx,x+68,y+305,P.aura===7?.54:.63,P.aura,tick);
 else diamond(x+68,y+294,10,null,faint);
 text(sig[0],x+110,y+283,19,sig[2],'left',true,true);
 text(P.aura?sig[5]+'    ·    '+sig[6]:'Выберите сияние в мастерской Торена.',x+110,y+309,16,cream,'left',false,false,true,563);
 center('Свободные очки навыков   '+P.points,c,y+354,19,mint,true,true);
 for(let [i,[k,t,b]] of [['force','Сила','+5 к урону оружием'],['mind','Магия','+9 к силе умений, +14 маны'],['vital','Стойкость','+22 к базовому здоровью']].entries()){
 let j=y+394+i*51;
 text(t+'   '+P[k],x+44,j,20,sand,'left',true,true);text(b,x+207,j,16,cream,'left',false,false,true,332);
 for(let n of [1,10])button(x+(n===1?549:612),j-18,56,36,n===1?'+':'+10',()=>{if(P.points>=n){const before=hpMax();P[k]+=n;P.points-=n;if(k==='vital')P.hp+=hpMax()-before;if(k==='mind')P.mp+=14*n;tone(360,650,.27);save()}},false,P.points<n)
 }
 center('Сундуки  '+P.opened.length+' / '+chests.length+'     ◆     Побеждено врагов  '+(P.defeated+P.kills.length+P.hunts.length+P.seals.length+Number(P.won)),c,y+547,17,faint);
 center(P.rune===2?'Лунная руна даёт +20 маны':P.rune===1?'Лунная руна найдена. Вернитесь к Нэрис.':'Лунная руна ещё не найдена',c,y+580,17,P.rune===2?mint:sand,true);
 const jobs=[];
 if(P.lessons)jobs.push('Наставник   '+P.lessons);
 if(P.sifting)jobs.push('Сборщик пыли   '+P.sifting);
 if(P.survey.length)jobs.push('Тайники   '+P.survey.length);
 center(jobs.join('   •   ')||'Заказы доступны у Торена и путевых огней',c,y+623,16,jobs.length?mint:faint,false,true,590)
}
function mapPanel(){
 if(P.peaks&&!P.arena)return peakMap();
 if(P.arena)return retreatPanel();
 let [x,y]=panel(1046,658,'Земли зари'),u=x+42,j=y+119;
 button(x+38,y+28,252,40,'Горы   ◆   Ур. 100–250',()=>{
  const fires=points.filter(o=>o.k==='fire'||o.k==='altar'&&o.id!==3&&o.hunt==null&&P.seals.includes(o.id));
  mark=fires.reduce((a,b)=>dist(P,b)<dist(P,a)?b:a);
  closePanel();notifyHero('У огня нажмите E и выберите «Горы»')
 },true);
 if(!mapImg)makeMap();
 plate(u-5,j-5,520,474,'#0d151d');ctx.drawImage(mapImg,u,j);
 let pin=activePin();
 let pos=o=>[u+255+o.x/mapScale,j+232+o.y/mapScale];
 hot(u,j,510,464,()=>{P.tracked=0;questTarget=null;mark={x:clamp((mouse.x-u-255)*mapScale,-WX,WX),y:clamp((mouse.y-j-232)*mapScale,-WY,WY)};tone(490,640,.18)});
 for(let o of chests)if(!P.opened.includes(o.id)&&dist(P,o)<850){let [a,b]=pos(o);diamond(a,b,3,sand,ink)}
 for(let [i,q] of sites.entries()){
  let [a,b]=pos(q),col=mapPoint(q),t=x+589,yy=y+142+i*39+(i>=6?28:0);
  let set=()=>{P.tracked=0;questTarget=null;mark={...q};tone(390,640,.2)};
  let over=hot(t,yy-17,410,35,set)|hot(a-12,b-12,24,24,set);
  if(i>=6)circle(a,b,12,'#180f1b',col,2);
  diamond(a,b,9,ink,col);diamond(a,b,5,col);
  let done=i>=6?P.hunts.includes(q.id):q===ruin?P.rune===2:i===4?P.won:i>0&&P.seals.includes(i-1);
  if(over||pin&&dist(q,pin)<2){rect(t-4,yy-18,419,36,'#e8c17721');circle(a,b,16,null,col)}
  diamond(t+11,yy,6,col);text(q.name,t+30,yy,18,over?sand:cream,'left',true,true);
  if(i>=6||i>0&&i<5){let lv=i>=6?q.threat:storyLevels[i-1];text('Ур. '+lv,t+244,yy,16,done?mint:lv>P.level+5?'#ff9875':sand);
  if(over){let ref=seeds.find(o=>o.boss&&(i>=6?o.hunt===q.id:o.hunt==null&&o.id===i-1)),s=monsterStats(ref);tooltip=foes[ref.t][0]+'   ·   Здоровье '+s.maxHp+'   ·   Урон '+round(foes[ref.t][2]*s.strength)+'   ·   После брони '+round(foes[ref.t][2]*s.strength*(1-armorPercent()/100))}
 }
  text(done?'Пройдено':round(dist(P,q)/10)+' м',t+405,yy,16,done?mint:faint,'right')
 }
 for(let h of posts){
  let [a,b]=pos(h),col=mapPoint(h),labelX=clamp(a,u+76,u+434),labelY=b+(h.post===0?-24:24);
  const note='Путевой огонь  ·  '+(P.posts.includes(h.post)?'Открыт':'Зажгите у костра [E]')+'  ·  Ур. '+wildLevel(h.x,h.y);
  const choose=()=>{P.tracked=0;questTarget=null;mark={...h};tone(390,640,.2)};
  const over=hot(a-10,b-10,20,20,choose,note)|hot(labelX-68,labelY-10,136,20,choose,note);
  diamond(a,b,10,ink,col);diamond(a,b,5,col);if(over)circle(a,b,14,null,cream);
  plate(labelX-68,labelY-10,136,20,'#0b131ed4','#13192588',4);
  center(h.name,labelX,labelY,14,over?cream:col,false,true,129)
 }
 for(let id of P.survey){
  const o=chests[id],[a,b]=pos(o);
  const over=hot(a-8,b-8,16,16,()=>{P.tracked=0;questTarget=null;mark={x:o.x,y:o.y,surveyId:id};tone(390,640,.2);save()},'Тайник   ·   '+round(dist(P,o)/10)+' м   ·   Щёлкните для метки');
  circle(a,b,over?10:7,'#352009',sand);rect(a-4,b-3,8,6,'#e7ac3b');rect(a-4,b-1,8,1,'#704129');rect(a-1,b-1,2,2,cream)
 }
 if(pin){
  let [a,b]=pos(pin),d=b<j+35?1:-1;
  circle(a,b,13,null,'#ffe77a',2);line(a,b+14*d,a,b+34*d,'#ffcf68',2);rect(a,b+33*d-(d>0?9:0),a>u+494?-15:15,9,'#ffcf68')
 }
 let [px,py]=pos(P);circle(px,py,6,'#fff8d9',ink,2);circle(px,py,9,null,'#fff8d9');
 const below=py<j+26||posts.some(h=>h.post===0&&dist(h,P)<580);
 center('Вы',clamp(px,u+18,u+492),below?py+24:py-20,15,cream,false,true);
 text('СЮЖЕТ    ·    Осколки '+P.seals.length+' / 3',x+593,y+103,16,sand,'left',false,true);
 text('ЦЕЛИ ОХОТЫ    ·    Маяки '+P.hunts.length+' / 4',x+593,y+373,16,'#ffa687','left',false,true);
 button(x+590,y+546,193,41,'Задания [F]',()=>openTab('journal'),readyCount>0);
 button(x+796,y+546,204,41,mark?'Убрать метку':P.tracked?'Снять отслеживание':'Метка не выбрана',()=>{
  if(mark)mark=null;else{P.tracked=0;questTarget=null}save()
 },false,!mark&&!P.tracked);
 let mx=(mouse.x-u-255)*mapScale,my=(mouse.y-j-232)*mapScale;
 let tip=inside(u,j,510,464)&&abs(mx)<WX&&abs(my)<WY?'Уровень обычных врагов в этой точке  ·  '+wildLevel(mx,my):P.tracked&&!mark?'Задание  ·  '+quests[P.tracked-1].name+'     ◆     '+(pin?round(dist(P,pin)/10)+' м':'Откройте журнал [F]'):'Синие ромбы обозначают путевые огни. Наведите курсор на карту, чтобы узнать уровень врагов.';
 center(tip,W/2,y+620,17,faint)
}
function openTab(t){if(P?.peaks&&t==='journal')t='map';if(P?.arena&&t==='map')t='retreat';if(mode===t)return closePanel();if(!P||mode==='dead')return;if(t==='journal'){if(P.arena)return;selectQuest()}if(t==='talents')showNextTalents();transition(t);save()}
function closePanel(){if(P?.peaks&&mode==='summit')return exitWyrm();if(mode==='inlays')return transition('gear');if(mode==='story')return finishPage49();if(mode==='gear'&&armConfirm){armConfirm=false;return}if(mode==='shop'&&shopConfirm){shopConfirm='';return}if(mode==='duelWin')return leaveDuel();if(P?.arena&&mode==='win')return leaveCitadel();if(mode==='sound')return soundMenu();if(mode==='classes'||mode==='skills')return leavePicker();if(mode==='dead')return revive();if(mode==='help')return transition(prevMode);if(P)transition('play');else transition('title')}
function help(){prevMode=mode;transition('help')}
function controls(){
 let [x,y]=panel(710,614,'Управление');
 let rows=[['WASD  /  Стрелки','Движение'],['ЛКМ','Идти, атаковать цель или подойти к предмету'],['Shift + ЛКМ  /  J','Удар в сторону курсора без перемещения'],['ПКМ  /  K','Первое выбранное умение'],['R  /  Пробел','Второе умение  /  Рывок или пропуск диалога'],['Q  /  E','Выпить зелье  /  Взаимодействовать'],['M / I / B / U','Карта  /  Экипировка  /  Умения  /  Герой'],['Колесо мыши','Приблизить или отдалить камеру'],['H / L / V / Esc','Бестиарий / Музыка / Звук / Меню']];
 rows.forEach(([k,s],i)=>{let j=y+118+i*43;if(!(i%2))rect(x+31,j-19,648,40,'#e5ceae09');text(k,x+46,j,17,sand,'left',false,true);text(s,x+229,j,17,cream,'left',false,false,true,436)});
 center('C · История    F · Задания    G · Камни    T · Таланты    P · Волк стрелка',W/2,y+507,16,mint,true,true);
 button(W/2-127,y+544,254,44,'Вернуться',closePanel,true)
}
const dialoguePref='embers.dawn.dialogue.actions';
let actionsOnly=false;
try{actionsOnly=localStorage.getItem(dialoguePref)==='1'}catch{}
function isVillager(){return ['sage','baker','mail','gift'].includes(mode)}
function skipTalk(){
 // Interaction credit and rune rewards are committed by use(). Never invoke
 // an action button, spend currency or answer the final call on skip.
 if(mode!=='story'&&!isVillager())return;
 buttons=[];
 closePanel()
}
function toggleSpeech(){
 actionsOnly=!actionsOnly;buttons=[];
 try{localStorage.setItem(dialoguePref,actionsOnly?'1':'0')}catch{}
}
function speechBar(x,y,w){
 const a=x+39,b=y+19,on=hot(a,y,270,38,toggleSpeech,actionsOnly?'Снова показывать реплики жителей':'Скрыть текст во всех беседах с жителями');
 line(x+32,y-12,x+w-32,y-12,'#886b4199');
 plate(a,b-10,21,21,actionsOnly?'#193c39':'#0c1622',on?cream:actionsOnly?mint:lineCol,4);
 if(actionsOnly){line(a+4,b,a+9,b+5,mint,2.5);line(a+9,b+5,a+17,b-5,mint,2.5)}
 text('Только действия',a+33,b+1,17,on?cream:actionsOnly?mint:faint,'left',false,true);
 button(x+w-289,y,250,38,actionsOnly?'Закрыть  [Пробел]':'Пропустить  [Пробел]',skipTalk)
}
function message(heading,lines,action,label,extra=null,label2=''){
 const talk=isVillager(),brief=talk&&actionsOnly;
 if(brief)lines=mode==='gift'?lines.slice(-1):[];
 const h=284+lines.length*29+(talk?56:0)-(talk&&!extra?60:0)-(brief?32:0);
 const [x,y]=panel(686,h,heading,mode!=='dead'),c=W/2;
 for(let i=0;i<lines.length;i++)center(lines[i],c,y+124+i*30,20,cream,true,false,615);
 const bottom=y+h-(talk?42:0);
 button(c-174,bottom-139+(talk&&!extra?60:0),348,48,label,action,true);
 if(extra)button(c-174,bottom-79,348,44,label2,extra);
 if(talk)speechBar(x,y+h-56,686);
 else if(!extra)rule(c,y+h-54,280)
}
function dialogue(){
 if(peakDialogue())return;
 if(mode==='story')return storyPanel();
 if(mode==='rope'||mode==='answer')return callPanel();
 if(mode==='baker'||mode==='mail')return people49();
 if(P?.duel&&['retreat','duelWin','dead'].includes(mode))return duelPanel();
 if(mode==='gate')gatePanel();
 else if(mode==='retreat')retreatPanel();
 else if(mode==='sage')keeperDialogue();
 else if(mode==='gift')message('Серебро луны',['Руна всё ещё отзывается на свет. Теперь её сила твоя.','+20 к запасу маны, +65 монет и +60 опыта.'],closePanel,'Награда получена');
 else if(mode==='dead')message('Огонь ещё горит',[P.arena?'Врата грозы ждут вас. Попытку можно повторить.':'Вернитесь к костру в Звонцах.','Все предметы, навыки и осколки останутся с вами.'],revive,'Возродиться');
 else if(mode==='win')message('Первый рассвет',P.answer?['Громокрыл повержен. Свет вернулся в долину.',stoneLabel(stoneLast)]:['Громокрыл сжал в когтях шесть оборванных жил.', 'Он спрятал солнце, чтобы колокол больше никого не забрал.','Снимаю перемычку. Теперь по линии пойдёт только голос.','Эвелин ждёт меня у деревенского колокола.',stoneLabel(stoneLast),'Уровень '+P.level+'   ◆   Побеждено врагов  '+(P.defeated+P.kills.length+P.hunts.length+4)+'   ◆   Сундуков  '+P.opened.length+' / '+chests.length],P.answer?closePanel:homecoming,P.answer?'Исследовать мир':'Вернуться в Звонцы',P.answer?backTitle:closePanel,P.answer?'Главное меню':'Выйти к воротам');
 else if(mode==='camp')campMenu();
 else if(mode==='cycle')message('Новая охота',['Все обычные отряды и элита вернутся в мир.','У врагов вырастут здоровье и урон. Добыча станет ценнее.','Боссы, задания, предметы и уровень сохранятся.'],newCycle,'Начать охоту',()=>transition('camp'),'Отмена')
}
function pause(){
 let [x,y]=panel(500,546,'Пауза'),c=W/2;
 [['Продолжить',closePanel],['Управление',help],['Сохранить в файл',exportSave],['Загрузить из файла',importSave],['Музыка и звук  [L]',soundMenu],['Главное меню',backTitle]].forEach(([s,fn],i)=>button(c-164,y+104+i*62,328,48,s,fn,i===0));
 center(importErr||(saveWarn?'Автосохранение недоступно':'Прогресс сохранён на этом устройстве'),c,y+501,16,importErr||saveWarn?'#ff8971':mint,false,false,440)
}

function exportSave(){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([snapshot()],{type:'application/json'}));a.download='Zarya-4.13-level-'+P.level+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function importSave(){let el=document.getElementById('load');el.value='';el.click()}
document.getElementById('load').addEventListener('change',async e=>{
 let f=e.target.files[0];if(!f)return;
 try{if(f.size>200000)throw Error();let o=recover(JSON.parse(await f.text()));start(o);if(mode==='play')notifyHero('Сохранение загружено')}
 catch(err){importErr=err.message==='oldVersion'?'Нужен файл сохранения версии 4.13.':'Не удалось прочитать файл сохранения'}
});
function draw(){
 buttons=[];tooltip='';ctx.setTransform(S,0,0,S,0,0);ctx.imageSmoothingEnabled=false;
 hover=mode==='play'?pointClick():null;
 renderWorld(!P);
 switch(mode){
 case 'inlays':inlayPanel();break;case 'gear':gearPanel();break;case 'puzzle':puzzlePanel();break;case 'journal':journalPanel();break;case 'sound':soundPanel();break;case 'talents':talentPage();break;case 'gems':gemPage();break;case 'title':title();break;case 'classes':classCards();break;case 'guide':fieldGuide();break;case 'skills':skillCards();break;case 'help':controls();break;case 'play':hud();break;case 'map':mapPanel();break;case 'hero':heroPanel();break;case 'shop':shop();break;case 'pause':pause();break;default:dialogue()
 }
 if(tooltip){let w=min(W-20,tooltip.length*8.8+30),x=clamp(mouse.x-w/2,10,W-w-10),y=mouse.y<80?mouse.y+40:mouse.y-49;
 plate(x,y,w,34,'#0d1922f5');center(tooltip,x+w/2,y+17,15,cream,false,false,w-12)}
 if(mouse.x>=0){
 let x=mouse.x,y=mouse.y,red=hover&&hover.t;
 if(red){circle(x,y,11,null,'#ff6960',2);line(x-15,y,x+15,y,cream);line(x,y-15,x,y+15,cream)}
 else{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+16,y+14);ctx.lineTo(x+8,y+14);ctx.lineTo(x+4,y+22);ctx.closePath();ctx.fillStyle=sand;ctx.fill();ctx.lineWidth=1.7;ctx.strokeStyle='#271e1a';ctx.stroke()}
 }
}
// Warm up the next terrain tiles while the player is still approaching them.
function warmTiles(deadline){
 if(mode==='play'&&!P.peaks&&scW&&scH&&deadline.timeRemaining()>7){
 let edge=130;
 for(let j=floor((oy-edge)/TS);j<=floor((oy+VH+edge)/TS);j++)for(let i=floor((ox-edge)/TS);i<=floor((ox+VW+edge)/TS);i++){
 if(!tileCache.has(j*500+i)){terrain(i,j);requestIdleCallback(warmTiles);return}
 }
 }
 setTimeout(()=>requestIdleCallback(warmTiles),300)
}
if(window.requestIdleCallback)requestIdleCallback(warmTiles);
function loop(ts){
 if(ts>lastStamp&&ts-lastStamp<(mode==='play'?6:mode==='title'?15:32)){requestAnimationFrame(loop);return}
 let dt=min(.1,max(0,(ts-lastStamp)*.001));lastStamp=ts;
 if(mode==='shop')shopClock+=dt;
 if(mode==='story')bookTime+=dt;
 if(mode==='play'){
 let count=max(1,Math.ceil(dt*90));for(let i=0;i<count&&mode==='play';i++)update(dt/count);
 }else if(mode==='title')tick+=dt;else if(mode==='puzzle')updatePuzzle(dt);
 draw();requestAnimationFrame(loop)
}
function pointer(e){let b=cv.getBoundingClientRect();mouse.x=(e.clientX-b.left)/b.width*W;mouse.y=(e.clientY-b.top)/b.height*H}
cv.addEventListener('mousemove',e=>pointer(e));
cv.addEventListener('mouseleave',()=>{mouse.down=mouse.right=false;mouse.x=-10});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('mousedown',e=>{
 e.preventDefault();pointer(e);unlock();if(e.button===0)for(let i=buttons.length-1;i>=0;i--){let o=buttons[i];if(inside(o.x,o.y,o.w,o.h)){tone(410,320,.07,.028);o.fn();buttons=[];return}}
 if(mode!=='play')return;
 if(e.button===0){mouse.down=true;leftClick()}else if(e.button===2){mouse.right=true;cast()}
});
window.addEventListener('mouseup',e=>{if(e.button===0)mouse.down=false;if(e.button===2)mouse.right=false});
cv.addEventListener('wheel',e=>{e.preventDefault();if(mode==='play')zoom=clamp(zoom-Math.sign(e.deltaY)*.1,.7,1.5)},{passive:false});
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 let k=e.code;
 if(['Space','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','Tab'].includes(k))e.preventDefault();
 if(e.repeat)return;unlock();
 if(k==='KeyV')return toggleMusic();
 if(k==='KeyL'&&['title','pause','play','sound'].includes(mode))return soundMenu();
 if(k==='Escape'){if(mode==='title'){askNew=false;return}if(mode==='play')openTab('pause');else closePanel();return}
 if(k==='Space'&&mode==='ascent')return peakTravel(peakArrival(P));
 if(k==='Space'&&(isVillager()||mode==='story'))return skipTalk();
 if(['story','rope','answer'].includes(mode))return storyKeys(k);
 if(k==='KeyC'&&mode==='gate'&&P.seals.length===3)return readPage('truth');
 if(k==='KeyC'&&mode==='play'&&!P.arena)return readPage();
 if(mode==='inlays')return inlayKey(k);
 if(k==='KeyI'&&['play','hero','gear','gems','shop'].includes(mode))return showGear();
 if(k==='KeyU'&&mode==='gear')return openTab('hero');
 if(mode==='gear')return gearKey(k);
 if(mode==='shop'){marketKey(k);return}
 if(mode==='puzzle'){puzzleKey(k);return}
 if(mode==='title'){if(k==='Enter'&&!askNew)newOrResume();return}
 if(mode==='classes'){if(/^Digit[12]$/.test(k))chooseJob(+k[5]-1);if(k==='Enter')chooseJob(pickJob);return}
 if(mode==='skills'){if(k==='Enter'||k==='KeyB'&&pickFrom==='play')acceptSkills();return}
 if(['KeyF','Tab'].includes(k)&&['map','play','journal'].includes(mode))return openTab('journal');
 if(mode==='journal'&&k.startsWith('Arrow')){
  const step={ArrowLeft:-4,ArrowRight:4,ArrowDown:1,ArrowUp:-1}[k];
  if(step)questSelection=(questSelection+step+quests.length)%quests.length;
  return
 }
 if(mode==='journal'&&k==='KeyM'){
  if(!questState[questSelection].done&&!questState[questSelection].ready)return watchQuest(questSelection,true);
  return openTab('map')
 }
 if(k==='KeyG'&&(mode==='play'||mode==='gems'))return gemOpen();
 if(mode==='guide'&&P.peaks&&k!=='KeyH')return;
 if(mode==='guide'&&['ArrowLeft','ArrowRight'].includes(k)){guidePage=(guidePage+(k==='ArrowRight'?1:2))%3;return}
 if(k==='KeyP'&&P?.job===1&&(mode==='play'||mode==='talents'))return openCompanion();
 if(mode==='talents'&&k!=='KeyT')return talentKey(k);
 if(mode==='gems'&&['ArrowRight','ArrowLeft'].includes(k)){stonePage=1-stonePage;return}
 if(k==='KeyT'&&(mode==='play'||mode==='talents'))return openTab('talents');
 if((mode==='play'||mode==='gems')&&k==='KeyB'){beginPicking('play');return}
 if(k==='Enter'&&mode==='dead'){revive();return}
 if(k==='KeyM'&&mode==='refuge')return openTab('map');
 if(k==='KeyM'&&(mode==='play'||mode==='map'||mode==='retreat'))return openTab('map');
 if(k==='KeyH'&&(mode==='play'||mode==='guide'))return openTab('guide');
 if(k==='KeyU'&&(mode==='play'||mode==='hero'))return openTab('hero');
 if(mode!=='play')return;
 if(k==='KeyX'&&trial)return stopTrial('Попытка прервана. Вернитесь к началу');
 keys[k]=true;
 if(k==='Space')dash();if(k==='KeyR')nova();if(k==='KeyE')use();if(k==='KeyQ')potion();if(k==='KeyJ')strike(aim());if(k==='KeyK')cast()
});
window.addEventListener('keyup',e=>keys[e.code]=false);
window.addEventListener('blur',()=>{keys={};mouse.down=mouse.right=false;if(mode==='play')openTab('pause')});
window.addEventListener('pagehide',save);
window.addEventListener('resize',resize);saved=read();resize();backTitle();requestAnimationFrame(loop);
