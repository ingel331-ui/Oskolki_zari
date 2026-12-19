'use strict';
const cream='#f7ebce',sand='#efc777',faint='#c0bbcb',mint='#6de5c8',lineCol='#938192',dark='#151422f5';
let buttons=[],mapImg,tooltip='',prevMode='play',askNew=false,lastStamp=0;
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function line(x1,y1,x2,y2,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function circle(x,y,r,c,s=null,w=1){ctx.beginPath();ctx.arc(x,y,r,0,TAU);if(c){ctx.fillStyle=c;ctx.fill()}if(s){ctx.lineWidth=w;ctx.strokeStyle=s;ctx.stroke()}}
function diamond(x,y,r,c,s=null){
 ctx.save();ctx.translate(x,y);ctx.rotate(PI/4);if(c)rect(-r*.7,-r*.7,r*1.4,r*1.4,c);
 if(s){ctx.lineWidth=1.2;ctx.strokeStyle=s;ctx.strokeRect(-r*.7,-r*.7,r*1.4,r*1.4)}ctx.restore()
}
function plate(x,y,w,h,c=dark,b=lineCol,k=8){
 x=round(x);y=round(y);w=round(w);h=round(h);
 let step=max(1,min(round(k/4),floor(h/7),floor(w/7))),u=x+w,t=y+h;
 ctx.beginPath();ctx.moveTo(x+2*step,y);
 for(let [a,l,d,f] of [[u,y,-1,1],[u,t,-1,-1],[x,t,1,-1],[x,y,1,1]]){
  if(d===f){ctx.lineTo(a,l+f*2*step);ctx.lineTo(a+d*step,l+f*2*step);ctx.lineTo(a+d*step,l+f*step);ctx.lineTo(a+d*2*step,l+f*step);ctx.lineTo(a+d*2*step,l)}
  else{ctx.lineTo(a+d*2*step,l);ctx.lineTo(a+d*2*step,l+f*step);ctx.lineTo(a+d*step,l+f*step);ctx.lineTo(a+d*step,l+f*2*step);ctx.lineTo(a,l+f*2*step)}
 }
 ctx.closePath();
 if(c){ctx.fillStyle=c;ctx.fill()}if(b){ctx.strokeStyle=b;ctx.lineWidth=2;ctx.stroke()}
}
function rivet(x,y,c='#e9dbbc'){
 rect(x-4,y-4,8,8,'#0a0811');rect(x-3,y-3,6,6,'#6d5e68');rect(x-3,y-3,4,4,c);rect(x-2,y-2,2,2,'#fff9df')
}
function iron(x,y,w,h,fill='#171521'){
 plate(x-3,y-3,w+6,h+7,'#0b0811','#070711',12);
 plate(x,y,w,h,grad(0,y,0,y+h,'#9897a5','#45445a','#292538','#645964'),'#232130',10);
 plate(x+5,y+5,w-10,h-10,fill,'#0c0b18',6);
 rect(x+10,y+1,w-20,2,'#d3c8ad');
 for(let a of [x+6,x+w-6])for(let b of [y+6,y+h-6])rivet(a,b)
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
 let over=off?false:hot(x,y,w,h,fn),accent=main||over;
 let col=off?'#484254':accent?'#ffc45d':'#898292';
 plate(x-2,y-2,w+4,h+6,'#090711','#070610',7);
 plate(x,y,w,h,off?'#231f2b':accent?grad(x,y,x,y+h,over?'#ef6938':'#bb3b29','#971e26','#4b1424'):grad(x,y,x,y+h,'#353e4a','#222935','#171a20'),col,7);
 rect(x+6,y+2,w-12,3,off?'#353342':accent?'#ff9451':'#615b55');
 rect(x+6,y+h-5,w-12,3,off?'#161421':accent?'#310e17':'#141222');
 if(w>220)for(let d of [-1,1])rivet(x+w/2+d*(w/2-15),y+h/2,accent?'#ffca58':'#998c85');
 let color=off?'#938f9a':accent?'#ffe899':'#fff5dc',limit=w-(w>220?48:14);
 
 text(s,x+w/2,y+h/2+1,h>=46?19:16,color,'center',true,true,true,limit)
}
function drawIcon(k,x,y,w){ctx.drawImage(icon(k),x-w*.5,y-w*.49,w,w*42/36)}
function title(){
 rect(0,0,W,H,grad(0,0,W*.68,0,'#0c0716fa','#110c1aed','#181025b4','#09162000'));
 rect(0,0,W,H,grad(0,H,0,H*.69,'#06111b99','#06111b00'));
 let x=W*.239,y=H*.5;
 symbol(x,y-219,1.24);
 center('ОСКОЛКИ',x,y-133,80,grad(0,y-181,0,y-92,'#fffbd7','#ffdc91','#ad652a'),true,true,492);
 center('З А Р И',x,y-52,65,grad(0,y-84,0,y-8,'#fff6d4','#df9f51','#a4541d'),true,true,389);
 rule(x,y+11,355);
 if(askNew){
 center('Начать сначала?',x,y+59,23,cream,true,true);center('Текущий прогресс будет заменён.',x,y+93,17,faint);
 button(x-151,y+121,302,48,'Начать заново',()=>{askNew=false;beginPicking()},true);button(x-151,y+182,302,44,'Отмена',()=>askNew=false)
 }else{
 button(x-155,y+53,310,55,saved?'Продолжить':'Начать игру',()=>newOrResume(),true);
 button(x-155,y+122,310,47,saved?'Новая игра':'Управление',()=>{if(saved)askNew=true;else help()});
 button(x-155,y+183,310,47,'Загрузить из файла',importSave);
 if(saved)center(professions[saved.job].name+'   ◆   Ур. '+saved.level+'   ◆   '+area(saved),x,y+266,17,sand,true,false,480)
 }
 text(importErr||'Осколки зари    ◆    Версия 4.5',44,H-33,16,importErr?'#ff8c74':'#e4c28b','left',true);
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
function orb(x,y,current,total,side){
 let pct=clamp(current/total,0,1),c=side?'#4fc9ff':'#ff7358',metal=grad(x-39,y-55,x+14,y+60,'#faf2c9','#8c6340','#f4dc99','#503526','#deae64');
 glow(x,y,86,c+'36');
 circle(x,y,64,'#080b0e','#231c20',3);circle(x,y,60,'#1c191c',metal,5);
 circle(x,y,54,'#090d17','#b59c6b',1.4);
 for(let d of [-1,1]){
  for(let q=0;q<4;q++){
   let Y=y-36+q*18,u=55+q*2;
   ctx.beginPath();ctx.moveTo(x+d*u,Y);ctx.quadraticCurveTo(x+d*73,Y-3,x+d*(84-3*q),Y-23);
   ctx.quadraticCurveTo(x+d*82,Y-3,x+d*(u-4),Y+24);ctx.closePath();ctx.fillStyle=metal;ctx.fill();
   ctx.strokeStyle='#170f11';ctx.lineWidth=2;ctx.stroke()
  }
  for(let j=0;j<9;j++){
   let a=j*.37+.1;circle(x+58*d*sin(a),y+58*cos(a),2.4,metal,'#1c1620')
  }
 }
 ctx.save();circle(x,y,50,'#121523');ctx.clip();
 let h=y+51-104*pct;
 let liq=ctx.createRadialGradient(x-14,y+25,3,x,y,54);
 (side?['#75d4ff','#1b8bea','#173a97','#0b1649']:['#ff8640','#e42324','#980e22','#390b1e']).forEach((co,i)=>liq.addColorStop(i/3,co));
 if(pct>0){
  ctx.beginPath();ctx.moveTo(x-51,y+53);
  for(let j=-51;j<=51;j+=2)ctx.lineTo(x+j,h+sin(j*.11+tick*3)*1.75);
  ctx.lineTo(x+51,y+53);ctx.closePath();ctx.fillStyle=liq;ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=1.6;ctx.stroke();
  for(let i=0;i<13;i++){let u=x+34*sin(i*19),z=(tick*.23+i/13)%1;circle(u,y+49-z*(y+49-h),1+sin(i)*.5,'#fff7da69')}
 }
 let glint=ctx.createRadialGradient(x-17,y-33,1,x-16,y-37,34);glint.addColorStop(0,'#ffffff9d');glint.addColorStop(1,'#ffffff00');rect(x-51,y-51,102,102,glint);
 ctx.beginPath();ctx.arc(x,y,44,3.72,4.66);ctx.strokeStyle='#fffce6af';ctx.lineWidth=2.6;ctx.stroke();
 ctx.restore();diamond(x,y-62,10,'#2d1a1f','#d2a766');diamond(x,y-62,6,c);diamond(x,y+59,8,'#3f2626',sand);
 center(Math.ceil(current)+' / '+total,x,y+2,18,'#fff8e7',true,true,91)
}
function hud(){
 for(let e of mobs){
 let x=sx(e.x)*unit,y=(sy(e.y)-(e.boss?99:['hound','fang'].includes(e.t)?48:74))*unit;
 if(x<0||x>W||y<0||y>H||e.health<=0)continue;
 if(e.locked||e===hover||e===target||e.health<e.maxHp){
 if(!e.boss){
  y-=(e.elite?30:0)+(e.t==='shaman'||e.t==='ram'?4:e.t==='spider'||e.t==='wisp'?-23:0)*unit;
  rect(x-31,y-1,62,9,'#090515');rect(x-29,y+1,58,5,'#491735');
  let hpWidth=round(58*e.health/e.maxHp);
  rect(x-29,y+1,hpWidth,5,e.elite?'#e47617':'#dc1026');rect(x-29,y+1,hpWidth,2,e.elite?'#ffe26b':'#ff6651');
  text(e.lv,x-36,y+3,14,e.lv>P.level+5?'#ff9771':sand,'right',false,true);
  if(e===hover||target===e)center((e.elite?'★ ':'')+foes[e.t][0]+'  ·  Ур. '+e.lv+(e.trait?' · '+e.trait:'')+(guarding(e)?'  •  Блок':''),x,y-14,16,e.elite?sand:cream,true,true)
 }
 }}
 if(!P.arena)for(let o of points){
 if((o.k==='smith'||o.k==='sage'||o.k==='relic'&&!P.rune)&&dist(P,o)<299){
 let x=sx(o.x)*unit,y=(sy(o.y)-77)*unit;
 if(o.k==='sage'&&(!P.talk||P.rune===1)){diamond(x,y-14,16,'#382714',sand);center('!',x,y-13,19,'#ffe9a7',true,true)}
 else center(o.k==='sage'?'Мира':o.k==='smith'?'Торен':'Лунная руна',x,y,18,sand,true,true)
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
 if(P.arena)rocHUD(boss);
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
 // Quest and progression
 let x=24,y=19;
 plate(x,y,259,46,'#100d1beb','#726075',7);
 text(kit().name,x+14,y+23,21,kit().color,'left',true,true,true,133);
 text('Ур. '+P.level,x+193,y+24,16,cream,'right',false,true);
 rect(x+200,y+9,2,28,'#605267');
 let a=x+216;rect(a-5,y+17,11,12,'#a3561c');rect(a-6,y+16,11,11,'#f6a829');rect(a-4,y+16,5,3,bone);
 text(P.gold,x+226,y+24,15,sand,'left',false,true,true,30);
 hot(x,y,259,46,()=>openTab('hero'),'Герой [I]   •   Опыт '+P.xp+' / '+limit());
 let aim=P.arena?'Небесная цитадель':P.won?'Солнце вернулось':P.seals.length<3?'Осколки зари   '+P.seals.length+' / 3':'Врата грозы  ·  Ур. 80';
 let sub=P.arena?'Уклоняйтесь от огня  ·  Пробел':P.won?'Исследуйте долину':P.seals.length===3?'Войдите во врата на севере [E]':!P.talk&&dist(P,camp)<190?'Щёлкните по Мире у арки':'Стражи святилищ  ·  Ур. 20, 40, 60';
 if(!P.arena&&P.tracked&&!mark){
  const state=questState[P.tracked-1],next=state.current;
  aim=quests[P.tracked-1].name;
  sub=!next?'Заберите награду [F]':!questTarget?'Заберите награду за печать [F]':next.label+'  '+next.count+'/'+next.need
 }
 rect(x-3,72,330,62,grad(x,0,x+328,0,'#0b0815e8','#0b0815bc','#0b081500'));
 diamond(x+12,90,8,null,sand);diamond(x+12,90,4,sand);
 text(aim,x+29,91,20,sand,'left',true,true,true,261);text(sub,x+29,116,16,cream,'left',false,false,true,268);
 hot(x,72,290,62,()=>openTab('map'),P.arena?'Отступить [M]':'Карта мира [M]');
 if(!P.arena)miniMap();else button(W-222,23,193,43,'Отступить  [E]',()=>openTab('retreat'));
 let icons=[kit().basic,equipped(0)[0],equipped(1)[0],'dash','pot'],labels=['ЛКМ','ПКМ','R','Пробел','Q'],titles=[kit().weapon+'   •   '+kit().passive,...[0,1].map(i=>equipped(i)[1]+'   •   '+equipped(i)[2]+' маны'),'Рывок  •  уход от удара',boss?'Зелье  •  +56% здоровья  •  Перезарядка 4 с':'Выпить зелье  •  +56% здоровья'];
 let effects=[P.barrier?'Барьер '+P.barrier:'',P.shield>0?'Щит  '+P.shield.toFixed(1)+' с':'',P.web>0?'Паутина':'',allies.length?'Скелеты  '+Math.ceil(allies[0].life)+' с':''].filter(Boolean);
 if(effects.length){plate(x,142,222,33,'#120e1ced');center(effects.join('  /  '),x+111,158,16,kit().color,false,true,211)}
 let y0=H-103,cx=W/2;
 iron(cx-210,y0-3,420,108);
 for(let i=0;i<5;i++){
  let x=cx+(i-2)*70,c=[P.cd,P.fire,P.ice,P.dash,boss?P.flask:0][i];
  let active=hot(x-34,y0,68,84,[()=>strike(P.a),cast,nova,dash,potion][i],titles[i]);
  let col=[kit().theme,kit().theme,kit().theme,'#124a47','#661d34'][i];
  plate(x-32,y0+6,64,74,grad(0,y0,0,y0+70,col,'#131222'),active?bone:'#776e85',5);
  rect(x-29,y0+9,58,2,'#faf3ff46');rect(x-29,y0+57,58,21,'#0d0b15');
  glow(x,y0+32,29,col+'b6');drawIcon(icons[i],x,y0+31,55);
  let low=i===1&&P.mp<equipped(0)[2]||i===2&&P.mp<equipped(1)[2];
  if(c>0||low||i===4&&P.potions===0){rect(x-30,y0+8,60,49,low?'#111833ca':'#0a0813a8');if(c>.3)center(c.toFixed(1),x,y0+32,19,cream,true,true);else if(low)center('Мана',x,y0+32,15,'#89e5ff',false,true)}
  if(i===4)center(P.potions,x+20,y0+45,17,cream,true,true,23);
  if(i===1||i===2){
   let q=P.grades[gemIndex(i-1)];rect(x-27,y0+8,54,2,jewelColors[q]);
   for(let k=0;k<3&&P.level>=socketLevels[k];k++){
    let idx=P.links[socketIndex(P.job,i-1,k)];
    diamond(x-22+(P.level>=30?22:44)*k,y0+50,4,idx<0?'#100c19':jewelColors[18+idx>=P.grades.length?0:P.grades[18+idx]],'#ae946a')
   }
  }
  center(labels[i],x,y0+68,15,active?sand:cream,true,true,56);
 }
 rect(cx-185,H-18,370,12,'#0a0813');rect(cx-181,H-16,362,7,'#4a3444');
 let xp=clamp(P.xp/limit(),0,1);
 rect(cx-181,H-16,362*xp,7,'#d77127');rect(cx-181,H-16,362*xp,3,'#ffdd75');
 for(let j=1;j<10;j++)rect(cx-181+round(j*36.2),H-16,2,7,'#181321ae');
 hot(cx-183,H-18,366,14,()=>openTab('hero'),'Опыт   '+P.xp+' / '+limit());
 for(let j=0;j<2;j++){
  let x=cx+(j?1:-1)*241;
  orb(x,H-77,j?floor(P.mp):P.hp,j?mpMax():hpMax(),j);
  hot(x-52,H-129,104,104,()=>openTab('hero'),j?'Мана':'Здоровье')
 }
 button(18,H-62,126,42,'Герой [I]'+(P.points?' +':''),()=>openTab('hero'),P.points>0);
 button(157,H-62,132,42,'Умения [B]',()=>beginPicking('play'));
 button(W-297,H-62,147,42,'Бестиарий [H]',()=>openTab('guide'));button(W-137,H-62,121,42,'Меню [Esc]',()=>openTab('pause'));
 button(18,H-113,126,39,'Камни [G]',gemOpen);
 button(157,H-113,132,39,'Таланты [T]',()=>openTab('talents'),unlockAvailable());
 if(!P.arena)button(W-297,H-113,281,39,readyCount?'Забрать награду [F]  ·  '+readyCount:'Задания [F]  ·  '+P.completed.length+' / 20',()=>openTab('journal'),readyCount>0);
 gemDropsHUD();
 if(saveWarn)text('Сохраните в файл через Esc',24,H-132,15,sand)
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
 let x=W-113,y=98,r=86,b=74;
 if(!mapImg)makeMap();
 iron(x-r-6,y-b-6,2*r+12,2*b+36);
 ctx.save();ctx.beginPath();ctx.rect(x-r,y-b,2*r,2*b);ctx.clip();
 ctx.drawImage(mapImg,x-(255+P.x/mapScale)*mapZoom,y-(232+P.y/mapScale)*mapZoom,510*mapZoom,464*mapZoom);
 rect(x-r,y-b,2*r,2*b,'#0b061d5a');
 for(let o of [...sites,...posts,...chests,...monuments]){if(abs(o.x-P.x)>550||abs(o.y-P.y)>490||o.k==='quest'&&P.visited.includes(o.id))continue;
 if(o.k==='chest'&&P.opened.includes(o.id))continue;diamond(x+(o.x-P.x)*.164,y+(o.y-P.y)*.164,o.k==='quest'?6:o.k?4:6,o.k==='quest'?'#fa96ec':o.k?'#ffd16b':mapPoint(o),ink)}
 for(let e of mobs)if(e.health>0&&abs(e.x-P.x)<560&&abs(e.y-P.y)<480&&dist(e,P)<710)circle(x+(e.x-P.x)*.164,y+(e.y-P.y)*.164,e.boss?6:e.elite?4:3,e.elite?'#ffba48':'#ff513d',ink);
 diamond(x,y,6,'white',ink);ctx.restore();
 for(let o of (mark?[mark]:P.seals.length<3?shrines.slice(0,3).filter((s,i)=>!P.seals.includes(i)):P.won?[]:[shrines[3]])){
 let a=angle(P,o),d=min((r-5)/abs(cos(a)),(b-5)/abs(sin(a)),dist(P,o)*.164);diamond(x+cos(a)*d,y+sin(a)*d,7,mark?'#ffad23':mapPoint(o),ink)}
 center(mark?'Цель  '+round(dist(P,mark)/10)+' м':'Карта  [M]',x,y+b+12,15,sand,false,true);
 hot(x-r,y-b,2*r,2*b+27,()=>openTab('map'),'Карта мира [M]')
}
function panel(w,h,heading,canClose=true){
 let x=W/2-w/2,y=H/2-h/2;
 rect(0,0,W,H,'#070914ae');iron(x,y,w,h,grad(0,y,0,y+h,'#202733','#0c131b','#161920'));plate(x+10,y+10,w-20,h-20,null,'#81718452',9);
 for(let d of [0,1])diamond(x+17+d*(w-34),y+h-17,4,sand);
 center(heading,W/2,y+48,32,sand,true,true,w-140);rule(W/2,y+80,w*.78);
 if(canClose)button(x+w-65,y+21,39,36,'×',closePanel);
 return [x,y]
}
function heroPanel(){
 let [x,y]=panel(654,548,kit().name+'  ·  Уровень '+P.level),c=W/2;
 let title=kit().weapon+'   +'+P.blade;
 circle(x+111,y+168,67,'#21353a','#806642');glow(x+110,y+177,81,'#ffb55147');ctx.drawImage(actor(kit().art),x+111-134,y+27,268,248);
 text(title,x+216,y+112,23,sand,'left',true,true);
 text('Атака  '+(power()+(P.job===1?2+P.mind*2:0))+'     •     Сила умений  '+magic(),x+216,y+150,18);
 text('Здоровье  '+hpMax()+'     •     Мана  '+mpMax()+'     •     Броня  '+P.armor*10+'%',x+216,y+180,17);
 text('Монеты  '+P.gold+'     •     Зелья  '+P.potions+'     •     Опыт  '+P.xp+' / '+limit(),x+216,y+211,17,faint);
 rule(c,y+254,590);center('Свободные очки навыков   '+P.points,c,y+278,19,mint,true,true);
 for(let [i,[k,t,b]] of [['force','Сила','+5 к урону оружием'],['mind','Магия','+9 к силе умений, +14 маны'],['vital','Стойкость','+22 к здоровью']].entries()){
 let j=y+318+i*51;
 text(t+'   '+P[k],x+44,j,20,sand,'left',true,true);text(b,x+207,j,16,cream);
 button(x+554,j-18,53,36,'+',()=>{if(P.points>0){P[k]++;P.points--;if(k==='vital')P.hp+=22;if(k==='mind')P.mp+=14;tone(360,650,.27);save()}},false,P.points<=0)
 }
 center('Сундуки  '+P.opened.length+' / '+chests.length+'     ◆     Побеждено врагов  '+(P.defeated+P.kills.length+P.hunts.length+P.seals.length+Number(P.won)),c,y+471,17,faint);
 center(P.rune===2?'Лунная руна даёт +20 маны':P.rune===1?'Лунная руна найдена. Вернитесь к Мире.':'Лунная руна ещё не найдена',c,y+504,17,P.rune===2?mint:sand,true)
}
function mapPanel(){
 if(P.arena)return retreatPanel();
 let [x,y]=panel(1046,658,'Земли зари'),u=x+42,j=y+119;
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
  if(over){let ref=seeds.find(o=>o.boss&&(i>=6?o.hunt===q.id:o.hunt==null&&o.id===i-1)),s=monsterStats(ref);tooltip=foes[ref.t][0]+'   ·   Здоровье '+s.maxHp+'   ·   Базовый урон '+round(foes[ref.t][2]*s.strength)}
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
function shop(){
 let [x,y]=panel(635,458,'Кузнец Торен');
 center('У вас '+P.gold+' монет',W/2,y+114,21,sand,true,true);
 [['blade',kit().weapon+'  +'+P.blade,'+6 к урону оружием',36+45*P.blade],['armor','Доспехи  +'+P.armor,'Поглощение ещё 10% урона',48+45*P.armor],['potions','Зелья  ×'+P.potions,'Восстанавливает 56% здоровья',14]].forEach(([k,t,s,c],i)=>{
 let yy=y+164+i*83,limit=k!=='potions'&&P[k]>=4;
 text(t,x+47,yy,21,cream,'left',true,true);text(s,x+47,yy+26,16,faint);
 button(x+377,yy-12,213,49,limit?'Максимум':c+' монет',()=>{if(P.gold>=c&&!limit){P.gold-=c;P[k]++;tone(480,760,.21);save()}},false,limit||P.gold<c)
 });
 center('Монеты можно найти в сундуках и получить в бою.',W/2,y+408,16,faint)
}
function openTab(t){if(P?.arena&&t==='map')t='retreat';if(mode===t)return closePanel();if(!P||mode==='dead')return;if(t==='journal'){if(P.arena)return;selectQuest()}if(t==='talents')showNextTalents();transition(t);save()}
function closePanel(){if(P?.arena&&mode==='win')return leaveCitadel();if(mode==='sound')return soundMenu();if(mode==='classes'||mode==='skills')return leavePicker();if(mode==='dead')return revive();if(mode==='help')return transition(prevMode);if(P)transition('play');else transition('title')}
function help(){prevMode=mode;transition('help')}
function controls(){
 let [x,y]=panel(710,614,'Управление');
 let rows=[['WASD  /  Стрелки','Движение'],['ЛКМ','Идти, атаковать цель или подойти к предмету'],['Shift + ЛКМ  /  J','Удар в сторону курсора без перемещения'],['ПКМ  /  K','Первое выбранное умение'],['R  /  Пробел','Второе умение  /  Рывок с уклонением'],['Q  /  E','Выпить зелье  /  Взаимодействовать'],['M  /  I  /  B','Карта  /  Герой  /  Выбор умений'],['Колесо мыши','Приблизить или отдалить камеру'],['H / L / V / Esc','Бестиарий / Музыка / Звук / Меню']];
 rows.forEach(([k,s],i)=>{let j=y+118+i*43;if(!(i%2))rect(x+31,j-19,648,40,'#e5ceae09');text(k,x+46,j,17,sand,'left',false,true);text(s,x+229,j,17,cream,'left',false,false,true,436)});
 center('F / Tab  ·  Задания        G  ·  Камни        T  ·  Таланты',W/2,y+507,18,mint,true,true);
 button(W/2-127,y+544,254,44,'Вернуться',closePanel,true)
}
function message(heading,lines,action,label,extra=null,label2=''){
 let h=284+lines.length*29,[x,y]=panel(686,h,heading,mode!=='dead'),c=W/2;
 for(let i=0;i<lines.length;i++)center(lines[i],c,y+124+i*30,20,cream,true,false,615);
 button(c-174,y+h-139,348,48,label,action,true);
 if(extra)button(c-174,y+h-79,348,44,label2,extra);
 else rule(c,y+h-54,280)
}
function dialogue(){
 if(mode==='gate')gatePanel();
 else if(mode==='retreat')retreatPanel();
 else if(mode==='sage'){
 let lines=P.won?['Солнце снова восходит за Лазурными скалами.','Я думала, мы уже забыли цвет рассвета.']:['Громокрыл унёс солнце в Небесную цитадель.','Победи стражей рощи, скал и дола. Их уровни — 20, 40 и 60.','Три осколка откроют Врата грозы на севере.'];
 if(P.rune===0)lines=lines.concat(['В часовне на юго-западе осталась лунная руна.','Принеси её мне, и я увеличу твой запас маны.']);
 let dest=shrines.find((s,i)=>!P.seals.includes(i));
 message('Мира  ·  Хранительница',lines,()=>{if(!P.won&&!P.tracked)mark={...dest};closePanel()},P.tracked?'Вернуться к заданию':P.won?'До встречи':(P.seals.length===3?'Отметить врата':'Отметить путь к стражу'),P.rune===0?()=>{mark={...ruin};closePanel()}:null,'Отметить часовню')
 }else if(mode==='gift')message('Серебро луны',['Руна всё ещё отзывается на свет. Теперь её сила твоя.','+20 к запасу маны, +65 монет и +60 опыта.'],closePanel,'Забрать награду');
 else if(mode==='dead')message('Огонь ещё горит',[P.arena?'Врата грозы ждут вас. Попытку можно повторить.':'Вернитесь к костру в Тихом стане.','Все предметы, навыки и осколки останутся с вами.'],revive,'Возродиться');
 else if(mode==='win')message('Первый рассвет',['Громокрыл повержен. Свет вернулся в долину.','Три осколка снова стали солнцем.','Уровень '+P.level+'   ◆   Побеждено врагов  '+(P.defeated+P.kills.length+P.hunts.length+4)+'   ◆   Сундуков  '+P.opened.length+' / '+chests.length],closePanel,'Исследовать мир',backTitle,'Главное меню');
 else if(mode==='camp')campMenu();
 else if(mode==='cycle')message('Новая охота',['Все обычные отряды и элита вернутся в мир.','У врагов вырастут здоровье и урон. Добыча станет ценнее.','Боссы, задания, предметы и уровень сохранятся.'],newCycle,'Начать охоту',()=>transition('camp'),'Отмена')
}
function pause(){
 let [x,y]=panel(500,546,'Пауза'),c=W/2;
 [['Продолжить',closePanel],['Управление',help],['Сохранить в файл',exportSave],['Загрузить из файла',importSave],['Музыка и звук  [L]',soundMenu],['Главное меню',backTitle]].forEach(([s,fn],i)=>button(c-164,y+104+i*62,328,48,s,fn,i===0));
 center(importErr||(saveWarn?'Автосохранение недоступно':'Прогресс сохранён на этом устройстве'),c,y+501,16,importErr||saveWarn?'#ff8971':mint,false,false,440)
}

function exportSave(){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([snapshot()],{type:'application/json'}));a.download='Zarya-level-'+P.level+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function importSave(){let el=document.getElementById('load');el.value='';el.click()}
document.getElementById('load').addEventListener('change',async e=>{
 let f=e.target.files[0];if(!f)return;
 try{if(f.size>200000)throw Error();let o=recover(JSON.parse(await f.text()));start(o);notifyHero('Сохранение загружено')}
 catch{importErr='Не удалось прочитать файл сохранения'}
});
function draw(){
 buttons=[];tooltip='';ctx.setTransform(S,0,0,S,0,0);ctx.imageSmoothingEnabled=false;
 hover=mode==='play'?pointClick():null;
 renderWorld(!P);
 switch(mode){
 case 'journal':journalPanel();break;case 'sound':soundPanel();break;case 'talents':talentPage();break;case 'gems':gemPage();break;case 'title':title();break;case 'classes':classCards();break;case 'guide':fieldGuide();break;case 'skills':skillCards();break;case 'help':controls();break;case 'play':hud();break;case 'map':mapPanel();break;case 'hero':heroPanel();break;case 'shop':shop();break;case 'pause':pause();break;default:dialogue()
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
 if(mode==='play'&&scW&&scH&&deadline.timeRemaining()>7){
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
 if(mode==='play'){
 let count=max(1,Math.ceil(dt*90));for(let i=0;i<count&&mode==='play';i++)update(dt/count);
 }else if(mode==='title')tick+=dt;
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
 if(mode==='title'){if(k==='Enter'&&!askNew)newOrResume();return}
 if(mode==='classes'){if(/^Digit[123]$/.test(k))chooseJob(+k[5]-1);if(k==='Enter')chooseJob(pickJob);return}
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
 if(mode==='talents'&&['ArrowRight','ArrowLeft'].includes(k)){masteryPage=(masteryPage+(k==='ArrowRight'?1:2))%3;return}
 if(mode==='gems'&&['ArrowRight','ArrowLeft'].includes(k)){stonePage=1-stonePage;return}
 if(k==='KeyT'&&(mode==='play'||mode==='talents'))return openTab('talents');
 if((mode==='play'||mode==='gems')&&k==='KeyB'){beginPicking('play');return}
 if(k==='Enter'&&mode==='dead'){revive();return}
 if(k==='KeyM'&&(mode==='play'||mode==='map'||mode==='retreat'))return openTab('map');
 if(k==='KeyH'&&(mode==='play'||mode==='guide'))return openTab('guide');
 if(k==='KeyI'&&(mode==='play'||mode==='hero'))return openTab('hero');
 if(mode!=='play')return;
 keys[k]=true;
 if(k==='Space')dash();if(k==='KeyR')nova();if(k==='KeyE')use();if(k==='KeyQ')potion();if(k==='KeyJ')strike(aim());if(k==='KeyK')cast()
});
window.addEventListener('keyup',e=>keys[e.code]=false);
window.addEventListener('blur',()=>{keys={};mouse.down=mouse.right=false;if(mode==='play')openTab('pause')});
window.addEventListener('pagehide',save);
window.addEventListener('resize',resize);saved=read();resize();backTitle();requestAnimationFrame(loop);
