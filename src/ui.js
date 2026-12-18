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
// Original 5 by 7 runic display alphabet. Each value is a row of five bits.
const glyph={
 'А':[14,17,17,31,17,17,17],'Б':[31,16,16,30,17,17,30],'В':[30,17,17,30,17,17,30],
 'Г':[31,17,16,16,16,16,16],'Д':[7,9,9,9,9,31,17],'Е':[31,16,16,30,16,16,31],
 'Ё':[10,0,31,16,30,16,31],'Ж':[21,21,21,14,21,21,21],'З':[14,17,1,6,1,17,14],
 'И':[17,17,19,21,25,17,17],'Й':[10,4,17,19,21,25,17],'К':[17,18,20,24,20,18,17],
 'Л':[7,9,9,9,9,9,17],'М':[17,27,21,21,17,17,17],'Н':[17,17,17,31,17,17,17],
 'О':[14,17,17,17,17,17,14],'П':[31,17,17,17,17,17,17],'Р':[30,17,17,30,16,16,16],
 'С':[14,17,16,16,16,17,14],'Т':[31,21,4,4,4,4,4],'У':[17,17,17,15,1,17,14],
 'Ф':[4,14,21,21,14,4,4],'Х':[17,17,10,4,10,17,17],'Ц':[18,18,18,18,18,31,1],
 'Ч':[17,17,17,15,1,1,1],'Ш':[21,21,21,21,21,21,31],'Щ':[21,21,21,21,21,31,1],
 'Ъ':[24,8,8,14,9,9,14],'Ы':[17,17,17,29,21,21,29],'Ь':[16,16,16,30,17,17,30],
 'Э':[14,17,1,15,1,17,14],'Ю':[18,21,21,29,21,21,18],'Я':[15,17,17,15,5,9,17],
 '0':[14,17,19,21,25,17,14],'1':[4,12,20,4,4,4,14],'2':[14,17,1,2,4,8,31],
 '3':[30,1,1,14,1,1,30],'4':[2,6,10,18,31,2,2],'5':[31,16,30,1,1,17,14],
 '6':[14,16,16,30,17,17,14],'7':[31,1,2,4,8,8,8],'8':[14,17,17,14,17,17,14],
 '9':[14,17,17,15,1,1,14],' ':[0],'.':[0,0,0,0,0,6,6],',':[0,0,0,0,6,6,4],
 '·':[0,0,0,6,6,0,0],'!':[4,4,4,4,4,0,4],'?':[14,17,1,2,4,0,4],'+':[0,4,4,31,4,4,0],
 '×':[0,17,10,4,10,17,0],'-':[0,0,0,31,0,0,0],'/':[1,1,2,4,8,16,16],
 '◆':[4,14,31,31,31,14,4],'•':[0,0,14,14,14,0,0],
 '[':[14,8,8,8,8,8,14],']':[14,2,2,2,2,2,14],I:[14,4,4,4,4,4,14],R:[30,17,17,30,20,18,17],
 Q:[14,17,17,17,21,18,13],S:[15,16,16,14,1,1,30]
};
glyph['−']=glyph['-'];
for(let [a,b] of ['AА','BВ','CС','EЕ','HН','KК','MМ','OО','PР','XХ','TТ'])glyph[a]=glyph[b];
const glyphCache=new Map();
function runes(s,x,y,px,c,align='center',width=1550,edge=2,heavy=false){
 let chars=String(s).toUpperCase(),cacheKey=(heavy?'T':px<3?'S':'L')+chars,grids=glyphCache.get(cacheKey);
 if(!grids){
  let pen=0,blocks=[];
  for(let ch of chars){
   let m=glyph[ch];if(!m)return false;
   for(let j=0;j<m.length;j++)for(let i=0;i<5;i++){
    if(m[j]&(16>>i)){let w=1;while(i+w<5&&m[j]&(16>>(i+w)))w++;
     blocks.push([pen+i,j,w]);i+=w-1}
   }
   pen+=ch===' '?3:heavy?6.25:px<3?6.1:6.3
  }
  grids=[pen-1,blocks];if(glyphCache.size>380)glyphCache.clear();glyphCache.set(cacheKey,grids)
 }
 let [len,blocks]=grids,dx=min(px,width/len),extra=heavy?max(1,round(dx*.27)):px>=3.3?1:0;
 let x0=round(x-(align==='center'?.5:align==='right'?1:0)*len*dx),y0=round(y-px*3.5);
 function paint(color,pad,off,hi=0){
  ctx.fillStyle=color;
  for(let [a,b,w] of blocks){
   let u=round(a*dx),v=round(b*px),W=round((a+w)*dx)-u+extra;
   ctx.fillRect(x0+u-pad,y0+v+off-pad,W+2*pad,hi||round((b+1)*px)-v+2*pad)
  }
 }
 if(heavy){paint('#100817',6,7);paint('#6b251d',3,7);paint('#c65f1e',1,5);paint('#5b2516',1,2)}
 else if(edge)paint('#080713',edge,max(1,edge-1));
 paint(c,0,0);
 if(heavy)paint('#fffaad7a',0,0,2);
 return true
}
function plate(x,y,w,h,c=dark,b=lineCol,k=8){
 x=round(x);y=round(y);w=round(w);h=round(h);
 let step=max(1,min(round(k/3),floor(h/7),floor(w/7))),u=x+w,t=y+h;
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
 if(bold&&((face&&size>=20)||size===20)&&runes(s,x,y,size>=30?4:size>=26?3.5:size>=22?2.6:2.35,c,align,width,shadow?2:0))return;
 ctx.save();ctx.textAlign=align;ctx.textBaseline='middle';ctx.font=(bold?'bold ':'')+size+'px '+(face?'"Trebuchet MS",Arial,sans-serif':'"Segoe UI",Arial,sans-serif');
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
 plate(x,y,w,h,off?'#231f2b':accent?grad(x,y,x,y+h,over?'#ef6938':'#bb3b29','#971e26','#4b1424'):grad(x,y,x,y+h,'#4d465e','#322c43','#211f31'),col,7);
 rect(x+6,y+2,w-12,3,off?'#353342':accent?'#ff9451':'#797285');
 rect(x+6,y+h-5,w-12,3,off?'#161421':accent?'#310e17':'#141222');
 if(w>220)for(let d of [-1,1])rivet(x+w/2+d*(w/2-15),y+h/2,accent?'#ffca58':'#998c85');
 let color=off?'#938f9a':accent?'#ffe899':'#fff5dc',limit=w-(w>220?48:14);
 if(h>=40&&w>=210&&runes(s,x+w/2,y+h/2,2.45,color,'center',limit))return;
 text(s,x+w/2,y+h/2+1,h>=46?19:16,color,'center',false,true,true,limit)
}
function drawIcon(k,x,y,w){ctx.drawImage(icon(k),x-w*.5,y-w*.49,w,w*42/36)}
function title(){
 rect(0,0,W,H,grad(0,0,W*.68,0,'#0c0716fa','#110c1aed','#181025b4','#09162000'));
 rect(0,0,W,H,grad(0,H,0,H*.69,'#06111b99','#06111b00'));
 let x=W*.239,y=H*.5;
 symbol(x,y-219,1.24);
 runes('ОСКОЛКИ',x,y-135,11,grad(0,y-173,0,y-96,'#fffdeb','#ffde78','#ffa431'),'center',470,2,true);
 runes('З А Р И',x,y-46,10,grad(0,y-78,0,y-12,'#fff5ba','#ffbb35','#f6711a'),'center',403,2,true);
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
 text(importErr||'Осколки зари    ◆    Версия 3.0',44,H-33,16,importErr?'#ff8c74':'#e4c28b','left',true);
 soundButton(W-76,H-68)
}
function soundButton(x,y){
 let over=hot(x,y,46,42,toggleMusic,music?'Выключить звук [V]':'Включить звук [V]');
 plate(x,y,46,42,'#08141dda',over?cream:lineCol);let c=music?sand:faint;
 rect(x+11,y+18,6,8,c);for(let j=0;j<6;j++)rect(x+16+j,y+18-j,1,8+j*2,c);
 if(music)for(let r of [7,11]){ctx.strokeStyle=c;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+22,y+22,r,-.82,.82);ctx.stroke()}
 else{line(x+26,y+18,x+35,y+27,c,2);line(x+26,y+27,x+35,y+18,c,2)}
}
function bar(x,y,w,h,p,c,top){
 plate(x,y,w,h,'#060e14','#866d49',3);
 let a=max(0,(w-6)*clamp(p,0,1));if(a>0){rect(x+3,y+3,a,h-6,grad(0,y,0,y+h,top,c,'#0005'));rect(x+3,y+3,a,2,'#fff4')}
}
function smallKey(x,y,s){plate(x-14,y-11,28,22,'#0c1c22','#977c51',4);center(s,x,y+1,14,cream,false,true)}
// Low-resolution glass and iron bezels. Render the reusable parts at sprite scale.
function bezel(){
 return sprite('flat.bezel',88,88,()=>{
  g.translate(0,-37);
  let s=['#060613','#1f1b30','#3d394e','#615b71','#948a96','#ccc6bd','#fff4d8'];
  for(let [r,c] of [[32,0],[30,3],[29,5],[28,2],[26,1],[25,0]])oval(s[c],0,0,r,r);
  for(let d of [-1,1]){
   for(let j=0;j<3;j++){
    let x=(30-j)*d,y=-5+j*9;
    poly(s[0],x-4*d,y-3,x+d*(12-j*2),y-15,x+7*d,y+1,x-6*d,y+10);
    poly(s[3],x-2*d,y-2,x+d*(10-j*2),y-12,x+4*d,y+1,x-4*d,y+8);
    ln(s[5],x-2*d,y-2,x+d*(9-j*2),y-11);ln(s[1],x+d*5,y-1,x-4*d,y+8)
   }
   for(let j=0;j<7;j++){
    let a=.34+j*.41,x=27*d*sin(a),y=-27*cos(a);
    oval(s[0],x,y,2,2);box(s[4],x-1,y-1,3,3);box(s[6],x-1,y-1,2,1)
   }
   poly(s[0],d*7,28,d*16,22,d*23,22,d*19,30,d*8,32);
   ln(s[3],d*7,28,d*21,23,2);ln(s[5],d*10,27,d*21,23);
   poly(s[0],d*7,-26,d*18,-31,d*20,-38,d*21,-30,d*15,-21);
   ln('#9a633c',d*9,-26,d*18,-31,2);ln('#f2d681',d*13,-28,d*18,-31);ln(bone,d*18,-31,d*20,-36)
  }
  for(let [r,c] of [[8,s[0]],[6,'#97501f'],[5,'#ffbd40'],[4,'#6c2142'],[3,'#f13739']])poly(c,0,-29-r,r,-29,0,-28+r,-r,-29);
  box('#fff7cf',-1,-32,2,3);
  oval(s[0],0,27,10,8);box(s[0],-6,29,13,9);
  oval(s[3],0,27,8,6);oval(s[5],-1,26,7,5);box(s[5],-4,30,9,6);
  box(s[6],-5,22,9,2);box(s[6],-6,24,3,2);
  for(let d of [-1,1]){oval(s[0],4*d,28,2,2);box(s[0],2*d,27,2,2);box(s[1],d*2,34,1,3)}
  box(s[1],-1,30,3,2);box(s[3],-4,33,9,1)
 })
}
function liquid(side){
 return sprite('flat.elixir'+side,52,62,()=>{
  g.translate(0,-26);
  let p=side?['#110d43','#160d6b','#2117a2','#152eda','#0552ff','#007afa','#24a7ff','#47e4ff','#a6ffff']:['#440725','#680722','#92102b','#c60b23','#ed0e22','#ff3626','#ff6a32','#ff974e','#ffd488'];
  for(let j=-24;j<=24;j++)for(let i=-24;i<=24;i++){
   let q=hypot(i,j)/24.4;if(q>1)continue;
   let n=floor(4.8+1.8*sin(.12*j)-q*q*3.3-i*.042+.46*sin(i*.4+j*.62));
   if(q>.91&&j>4)n+=3;
   box(p[clamp(n,0,8)],i,j)
  }
  for(let j=0;j<18;j++)box(p[6],R(31)-15,9+R(8),R(2)+1,1)
 })
}
function orb(x,y,current,total,side){
 ctx.drawImage(bezel(),x-88,y-82,176,176);
 let a=clamp(current/total,0,1),l=round(48-96*a);
 ctx.save();ctx.beginPath();ctx.arc(x,y,49,0,TAU);ctx.clip();
 rect(x-50,y-50,100,100,grad(0,y-50,0,y+50,'#0a0715','#272337','#484052'));
 if(a>0){
  ctx.drawImage(liquid(side),0,26+l/2,52,25-l/2,x-52,y+l,104,50-l);
  for(let j=-24;j<=24;j++){
   let b=a>=.99?0:round(1.3*sin(j*.31+tick*3)+sin(j*.19-tick*2));
   rect(x+j*2,y+l-4+b*2,2,4-b*2,side?'#145eff':'#ee2433');
   rect(x+j*2,y+l-4+b*2,2,2,side?'#66f4ff':'#ffb14b')
  }
  for(let i=0;i<7;i++){
   let q=(tick*.32+i*.28)%1,h=y+42-q*81;
   if(h>=y+l)rect(x+round(29*sin(4+i*7+q*1.7)),round(h),i%2?2:4,3,'#fffdcf73')
  }
 }
 for(let [u,b,w,h,c] of [[-32,-28,10,6,1],[-27,-34,15,8,1],[-17,-39,22,7,0],[-34,-21,6,5,1],[13,-36,7,4,1],[26,26,8,5,0],[22,31,7,4,0]]){
  rect(x+u,y+b,w,h,c?'#fffafaaf':'#fff4dd74')
 }
 ctx.restore();
 runes(Math.ceil(current)+'/'+total,x,y+4,2,'#fff9ec','center',88,2)
}
function hud(){
 for(let e of mobs){
 let x=sx(e.x)*unit,y=(sy(e.y)-(e.boss?99:e.t==='hound'?48:69))*unit;
 if(x<0||x>W||y<0||y>H||e.health<=0)continue;
 if(e.locked||e===hover||e===target||e.health<e.maxHp){
 if(!e.boss){
  y-=(e.elite?22:0)+(e.t==='shaman'||e.t==='ram'?4:e.t==='spider'||e.t==='wisp'?-23:0)*unit;
  rect(x-31,y-1,62,9,'#090515');rect(x-29,y+1,58,5,'#491735');
  let hpWidth=round(58*e.health/e.maxHp);
  rect(x-29,y+1,hpWidth,5,e.elite?'#e47617':'#dc1026');rect(x-29,y+1,hpWidth,2,e.elite?'#ffe26b':'#ff6651');
  if(e===hover||target===e)center((e.elite?'★ ':'')+foes[e.t][0]+(guarding(e)?'  •  Блок':''),x,y-14,16,e.elite?sand:cream,true,true)
 }
 }}
 for(let o of points){
 if((o.k==='smith'||o.k==='sage'||o.k==='relic'&&!P.rune)&&dist(P,o)<299){
 let x=sx(o.x)*unit,y=(sy(o.y)-65)*unit;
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
  if(!runes(t.s,x,y,k,t.c))center(t.s,x,y,19,t.c,false,true);
  ctx.globalAlpha=1
 }
 if(hover&&hover.k&&dist(P,hover)>61)center(hover.label,sx(hover.x)*unit,(sy(hover.y)-37)*unit,17,cream,true,true);
 let o=nearby();
 if(o){let x=W/2,y=H-163;plate(x-157,y-20,314,40,'#0a1924e8');smallKey(x-133,y,'E');center(o.label,x+16,y,18,cream,true,true,251);
 hot(x-157,y-20,314,40,()=>use(o))}
 let boss=mobs.find(e=>e.boss&&e.locked&&dist(e,P)<340);
 if(boss){
 plate(W/2-218,17,436,56,'#08111ae6');center(foes[boss.t][0],W/2,37,21,sand,true,true);
 bar(W/2-200,53,400,14,boss.health/boss.maxHp,'#b42a42','#fb8654')
 }else if(zt>0){
 ctx.globalAlpha=min(1,zt*1.8);center(zone,W/2,51,31,cream,true,true);rule(W/2,77,278);ctx.globalAlpha=1
 }
 if(nt>0){ctx.globalAlpha=min(1,nt*2);let w=min(520,30+notice.length*9.9);plate(W/2-w/2,83,w,34,'#071620d9','#9e825679',6);center(notice,W/2,100,17,'#ffdda1',false,false,w-15);ctx.globalAlpha=1}
 // Quest and progression
 let x=24,y=19;
 plate(x,y,259,46,'#100d1beb','#726075',7);
 runes(kit().name,x+14,y+23,2.4,kit().color,'left',145);
 text('Ур. '+P.level,x+193,y+24,16,cream,'right',false,true);
 rect(x+200,y+9,2,28,'#605267');
 let a=x+216;rect(a-5,y+17,11,12,'#a3561c');rect(a-6,y+16,11,11,'#f6a829');rect(a-4,y+16,5,3,bone);
 text(P.gold,x+226,y+24,15,sand,'left',false,true,true,30);
 hot(x,y,259,46,()=>openTab('hero'),'Герой [I]   •   Опыт '+P.xp+' / '+limit());
 let aim=P.won?'Солнце вернулось':P.seals.length<3?'Осколки зари   '+P.seals.length+' / 3':'Король без солнца';
 let sub=P.won?'Исследуйте долину':P.seals.length===3?'Идите на север к престолу':!P.talk&&dist(P,camp)<190?'Щёлкните по Мире у арки':'Победите стражей святилищ';
 rect(x-3,72,330,62,grad(x,0,x+328,0,'#0b0815e8','#0b0815bc','#0b081500'));
 diamond(x+12,90,8,null,sand);diamond(x+12,90,4,sand);
 runes(aim,x+29,91,2.2,sand,'left',261);text(sub,x+29,116,16,cream,'left',false,false,true,268);
 hot(x,72,290,62,()=>openTab('map'),'Карта мира [M]');
 miniMap();
 let icons=[kit().basic,equipped(0)[0],equipped(1)[0],'dash','pot'],labels=['ЛКМ','ПКМ','R','Пробел','Q'],titles=[kit().weapon+'   •   '+kit().passive,...[0,1].map(i=>equipped(i)[1]+'   •   '+equipped(i)[2]+' маны'),'Рывок  •  уход от удара','Выпить зелье  •  +56% здоровья'];
 let effects=[P.shield>0?'Щит  '+P.shield.toFixed(1)+' с':'',P.web>0?'Паутина':'',allies.length?'Скелеты  '+Math.ceil(allies[0].life)+' с':''].filter(Boolean);
 if(effects.length){plate(x,142,222,33,'#120e1ced');center(effects.join('  /  '),x+111,158,16,kit().color,false,true,211)}
 let y0=H-103,cx=W/2;
 iron(cx-210,y0-3,420,108);
 for(let i=0;i<5;i++){
  let x=cx+(i-2)*70,c=[P.cd,P.fire,P.ice,P.dash,0][i];
  let active=hot(x-34,y0,68,84,[()=>strike(P.a),cast,nova,dash,potion][i],titles[i]);
  let col=[kit().theme,kit().theme,kit().theme,'#124a47','#661d34'][i];
  plate(x-32,y0+6,64,74,grad(0,y0,0,y0+70,col,'#131222'),active?bone:'#776e85',5);
  rect(x-29,y0+9,58,2,'#faf3ff46');rect(x-29,y0+57,58,21,'#0d0b15');
  glow(x,y0+32,29,col+'b6');drawIcon(icons[i],x,y0+31,55);
  let low=i===1&&P.mp<equipped(0)[2]||i===2&&P.mp<equipped(1)[2];
  if(c>0||low||i===4&&P.potions===0){rect(x-30,y0+8,60,49,low?'#111833ca':'#0a0813a8');if(c>.3)runes(c.toFixed(1),x,y0+32,2.6,cream);else if(low)center('Мана',x,y0+32,15,'#89e5ff',false,true)}
  if(i===4)runes(P.potions,x+21,y0+47,2.2,cream);
  runes(labels[i],x,y0+68,2,active?sand:cream,'center',56,1);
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
 if(saveWarn)text('Сохраните в файл через Esc',24,H-88,15,sand)
}
function makeMap(){
 mapImg=canvas(510,464);let a=mapImg.getContext('2d');
 for(let j=0;j<464;j+=2)for(let i=0;i<510;i+=2){let x=(i-255)*10,y=(j-232)*10,b=biome(x,y);
 a.fillStyle=(abs(x)>WX||abs(y)>WY)?'#101c24':water(x,y)?'#307789':way(x,y)<32?'#b6995a':shades[b][2+((i*7+j*151)%10<4?1:0)];a.fillRect(i,j,2,2)}
 for(let o of props)if(o.k==='tree'){a.fillStyle=shades[o.b][1];a.fillRect(round(255+o.x/10),round(232+o.y/10),3,3)}
}
function mapPoint(o){return o===camp?'#fdb45e':o===ruin?'#e5baff':o===shrines[3]?'#ff5d6a':P.seals.includes(shrines.indexOf(o))?mint:'#ffd674'}
function miniMap(){
 let x=W-113,y=98,r=86,b=74;
 if(!mapImg)makeMap();
 iron(x-r-6,y-b-6,2*r+12,2*b+36);
 ctx.save();ctx.beginPath();ctx.rect(x-r,y-b,2*r,2*b);ctx.clip();
 ctx.drawImage(mapImg,x-(255+P.x/10)*1.64,y-(232+P.y/10)*1.64,510*1.64,464*1.64);
 rect(x-r,y-b,2*r,2*b,'#0b061d5a');
 for(let o of [...sites,...chests]){if(o.k==='chest'&&P.opened.includes(o.id))continue;diamond(x+(o.x-P.x)*.164,y+(o.y-P.y)*.164,o.k?4:6,o.k?'#ffd16b':mapPoint(o),ink)}
 for(let e of mobs)if(e.health>0&&dist(e,P)<710)circle(x+(e.x-P.x)*.164,y+(e.y-P.y)*.164,e.boss?6:e.elite?4:3,e.elite?'#ffba48':'#ff513d',ink);
 diamond(x,y,6,'white',ink);ctx.restore();
 for(let o of (mark?[mark]:P.seals.length<3?shrines.slice(0,3).filter((s,i)=>!P.seals.includes(i)):P.won?[]:[shrines[3]])){
 let a=angle(P,o),d=min((r-5)/abs(cos(a)),(b-5)/abs(sin(a)),dist(P,o)*.164);diamond(x+cos(a)*d,y+sin(a)*d,7,mark?'#ffad23':mapPoint(o),ink)}
 center(mark?'Цель  '+round(dist(P,mark)/10)+' м':'Карта  [M]',x,y+b+12,15,sand,false,true);
 hot(x-r,y-b,2*r,2*b+27,()=>openTab('map'),'Карта мира [M]')
}
function panel(w,h,heading,canClose=true){
 let x=W/2-w/2,y=H/2-h/2;
 rect(0,0,W,H,'#070914ae');iron(x,y,w,h,grad(0,y,0,y+h,'#252238','#100f1b','#161322'));plate(x+10,y+10,w-20,h-20,null,'#81718452',9);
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
 center('Сундуки  '+P.opened.length+' / '+chests.length+'     ◆     Побеждено врагов  '+(P.kills.length+P.seals.length+Number(P.won)),c,y+471,17,faint);
 center(P.rune===2?'Лунная руна даёт +20 маны':P.rune===1?'Лунная руна найдена. Вернитесь к Мире.':'Лунная руна ещё не найдена',c,y+504,17,P.rune===2?mint:sand,true)
}
function mapPanel(){
 let [x,y]=panel(966,620,'Долина зари'),u=x+42,j=y+103;
 if(!mapImg)makeMap();
 plate(u-4,j-4,518,472,'#0d151d');ctx.drawImage(mapImg,u,j);
 function pos(o){return [u+255+o.x/10,j+232+o.y/10]}
 hot(u+12,j+12,486,440,()=>{mark={x:clamp((mouse.x-u-255)*10,-WX,WX),y:clamp((mouse.y-j-232)*10,-WY,WY)};tone(490,640,.18)});
 for(let o of chests)if(!P.opened.includes(o.id)&&dist(P,o)<650){let [a,b]=pos(o);diamond(a,b,3,sand,ink)}
 for(let i=0;i<sites.length;i++){
 let q=sites[i],[a,b]=pos(q),col=mapPoint(q),t=x+590,yy=y+147+i*47;
 let set=()=>{mark={...q};tone(390,640,.2)};
 let over=hot(t,yy-20,325,39,set)|hot(a-12,b-12,24,24,set);
 diamond(a,b,11,ink,col);diamond(a,b,6,col);
 let done=q===ruin?P.rune===2:i===4?P.won:i>0&&P.seals.includes(i-1);
 if(over||mark&&dist(q,mark)<2){rect(t-5,yy-19,333,38,'#e8c17718');circle(a,b,17,null,col)}
 diamond(t+11,yy,7,col);text(q.name,t+29,yy,18,over?sand:cream,'left',true,true);
 text(done?'✓':round(dist(P,q)/10)+' м',t+323,yy,16,done?mint:faint,'right')
 }
 if(mark){let [a,b]=pos(mark);circle(a,b,13,null,'#ffe77a',2);line(a,b-14,a,b-34,'#ffcf68',2);rect(a,b-33,15,9,'#ffcf68')}
 let [px,py]=pos(P);circle(px,py,6,'#fff8d9',ink,2);circle(px,py,9,null,'#fff8d9');
 center('Вы',px,py<j+30?py+24:py-20,15,cream,false,true);
 text('ПУТЬ К ЦЕЛИ',x+592,y+103,15,sand,'left',false,true);
 line(x+592,y+413,x+914,y+413,'#88744d');text('Осколки зари    '+P.seals.length+' / 3',x+592,y+439,20,sand,'left',true,true);
 let lines=P.won?['Вы вернули долине солнце.','Мир открыт для исследования.']:P.seals.length===3?['Путь к Чёрному престолу открыт.','Победите Короля без солнца.']:['Победите трёх стражей.','Начать можно с любого святилища.'];
 lines.forEach((s,i)=>text(s,x+592,y+470+i*24,16,cream));
 button(x+590,y+524,326,42,mark?'Убрать метку':'Метка не выбрана',()=>mark=null,false,!mark);
 center('Щёлкните по карте или названию места, чтобы поставить метку.',W/2,y+592,16,faint)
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
function openTab(t){if(mode===t)return closePanel();if(!P||mode==='dead')return;transition(t);save()}
function closePanel(){if(mode==='classes'||mode==='skills')return leavePicker();if(mode==='dead')return revive();if(mode==='help')return transition(prevMode);if(P)transition('play');else transition('title')}
function help(){prevMode=mode;transition('help')}
function controls(){
 let [x,y]=panel(710,614,'Управление');
 let rows=[['WASD  /  Стрелки','Движение'],['ЛКМ','Идти, атаковать цель или подойти к предмету'],['Shift + ЛКМ  /  J','Удар в сторону курсора без перемещения'],['ПКМ  /  K','Первое выбранное умение'],['R  /  Пробел','Второе умение  /  Рывок с уклонением'],['Q  /  E','Выпить зелье  /  Взаимодействовать'],['M  /  I  /  B','Карта  /  Герой  /  Выбор умений'],['Колесо мыши','Приблизить или отдалить камеру'],['H  /  V  /  Esc','Бестиарий  /  Звук  /  Меню и сохранение']];
 rows.forEach(([k,s],i)=>{let j=y+118+i*43;if(!(i%2))rect(x+31,j-19,648,40,'#e5ceae09');text(k,x+46,j,17,sand,'left',false,true);text(s,x+229,j,17,cream,'left',false,false,true,436)});
 center('Класс можно сменить у костра или активного камня.',W/2,y+511,17,mint,true,true);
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
 if(mode==='sage'){
 let lines=P.won?['Солнце снова восходит за Лазурными скалами.','Я думала, мы уже забыли цвет рассвета.']:['Король запер солнце за воротами на севере.','Три стража хранят осколки ключа. Найди их в роще,','на скалах и в долине. Порядок выбирай сам.'];
 if(P.rune===0)lines=lines.concat(['В часовне на юго-западе осталась лунная руна.','Принеси её мне, и я увеличу твой запас маны.']);
 let dest=shrines.find((s,i)=>!P.seals.includes(i));
 message('Мира  ·  Хранительница',lines,()=>{if(!P.won)mark={...dest};closePanel()},P.won?'До встречи':(P.seals.length===3?'Отметить престол':'Отметить путь к стражу'),P.rune===0?()=>{mark={...ruin};closePanel()}:null,'Отметить часовню')
 }else if(mode==='gift')message('Серебро луны',['Руна всё ещё отзывается на свет. Теперь её сила твоя.','+20 к запасу маны, +65 монет и +60 опыта.'],closePanel,'Забрать награду');
 else if(mode==='dead')message('Огонь ещё горит',['Вернитесь к костру в Тихом стане.','Все предметы, навыки и осколки останутся с вами.'],revive,'Возродиться');
 else if(mode==='win')message('Первый рассвет',['Корона пала. Свет вернулся в долину.','Три осколка снова стали солнцем.','Уровень '+P.level+'   ◆   Побеждено врагов  '+(P.kills.length+4)+'   ◆   Сундуков  '+P.opened.length+' / '+chests.length],closePanel,'Исследовать мир',backTitle,'Главное меню');
 else if(mode==='camp'){
 let opts=[camp,...shrines.slice(0,3).filter((s,i)=>P.seals.includes(i))].filter(s=>dist(P,s)>135);
 let [x,y]=panel(606,367+opts.length*52,'Путевые огни');
 center('Здоровье, мана и запас зелий восстановлены.',W/2,y+118,19,cream,true);
 center(opts.length?'Выберите место для перемещения.':'Победите стража, чтобы открыть новый путь.',W/2,y+154,17,faint);
 opts.forEach((s,i)=>button(W/2-175,y+191+i*52,350,43,s.name,()=>travel(s)));
 button(W/2-175,y+191+opts.length*52,350,43,'Сменить класс',()=>beginPicking('camp'));
 button(W/2-175,y+262+opts.length*52,350,47,'Вернуться',closePanel,true)
 }
}
function pause(){
 let [x,y]=panel(500,546,'Пауза'),c=W/2;
 [['Продолжить',closePanel],['Управление',help],['Сохранить в файл',exportSave],['Загрузить из файла',importSave],[music?'Выключить звук':'Включить звук',toggleMusic],['Главное меню',backTitle]].forEach(([s,fn],i)=>button(c-164,y+104+i*62,328,48,s,fn,i===0));
 center(importErr||(saveWarn?'Автосохранение недоступно':'Прогресс сохранён на этом устройстве'),c,y+501,16,importErr||saveWarn?'#ff8971':mint,false,false,440)
}
function toggleMusic(){music=!music;if(music){unlock();tone(400,660,.25)}}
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
 case 'title':title();break;case 'classes':classCards();break;case 'guide':fieldGuide();break;case 'skills':skillCards();break;case 'help':controls();break;case 'play':hud();break;case 'map':mapPanel();break;case 'hero':heroPanel();break;case 'shop':shop();break;case 'pause':pause();break;default:dialogue()
 }
 if(tooltip){let w=tooltip.length*8.8+30,x=clamp(mouse.x-w/2,10,W-w-10),y=mouse.y<80?mouse.y+40:mouse.y-49;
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
 melody();draw();requestAnimationFrame(loop)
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
 if(k==='Escape'){if(mode==='title'){askNew=false;return}if(mode==='play')openTab('pause');else closePanel();return}
 if(mode==='title'){if(k==='Enter'&&!askNew)newOrResume();return}
 if(mode==='classes'){if(/^Digit[123]$/.test(k))chooseJob(+k[5]-1);if(k==='Enter')chooseJob(pickJob);return}
 if(mode==='skills'){if(k==='Enter'||k==='KeyB'&&pickFrom==='play')acceptSkills();return}
 if(mode==='play'&&k==='KeyB'){beginPicking('play');return}
 if(k==='Enter'&&mode==='dead'){revive();return}
 if(k==='KeyM'&&(mode==='play'||mode==='map'))return openTab('map');
 if(k==='KeyH'&&(mode==='play'||mode==='guide'))return openTab('guide');
 if(k==='KeyI'&&(mode==='play'||mode==='hero'))return openTab('hero');
 if(mode!=='play')return;
 keys[k]=true;
 if(k==='Space')dash();if(k==='KeyR')nova();if(k==='KeyE')use();if(k==='KeyQ')potion();if(k==='KeyJ')strike(aim());if(k==='KeyK')cast()
});
window.addEventListener('keyup',e=>keys[e.code]=false);
window.addEventListener('blur',()=>{keys={};mouse.down=mouse.right=false;if(mode==='play')openTab('pause')});
window.addEventListener('pagehide',save);
window.addEventListener('resize',resize);resize();backTitle();requestAnimationFrame(loop);
