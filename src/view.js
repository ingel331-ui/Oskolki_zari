'use strict';
let W,H,S,VW,VH,unit,ox,oy,scene=canvas(1,1),v,scW,scH;
function resize(){
 let k=min(2,window.devicePixelRatio||1);cv.width=round(innerWidth*k);cv.height=round(innerHeight*k);
 S=min(cv.width/1280,cv.height/720);W=cv.width/S;H=cv.height/S
}
const sx=x=>round(x-ox), sy=y=>round(y*YS-oy);
// These warnings use the same radii and angles as struckBy().
function drawSeal(f){
 if(f.life>f.show)return;
 const k=1-f.life/f.show,u=sx(f.x),v=sy(f.y),c=f.c;
 g.save();g.translate(u,v);g.scale(1,YS);
 if(f.shape==='lane')g.rotate(f.angle);
 const edge=f.life<.25?'#fff5b4':c;
 g.lineWidth=2;g.strokeStyle=edge;g.fillStyle='#d82e3f3b';
 if(f.shape==='lane'){
  const l=f.length,r=f.r;
  g.fillRect(-l,-r,2*l,2*r);g.strokeRect(-l,-r,2*l,2*r);
  g.fillStyle=c+'43';g.fillRect(-l,-r*k,2*l,2*r*k);
  for(let i=-l+18;i<l-4;i+=26){
   for(let d of [-1,1]){
    let y=d*r*(.83-.51*k);
    ln(c,i-5,y+d*6,i,y,1.7);ln(c,i,y,i+5,y+d*6,1.7)
   }
  }
  ln(edge,-l,0,l,0,k*2+.44)
 }else{
  const r=f.r,inner=f.inner||0;
  function annulus(R){
   g.beginPath();g.arc(0,0,R,0,TAU);
   if(inner){g.moveTo(inner,0);g.arc(0,0,inner,0,TAU)}
   g.fill('evenodd');g.stroke()
  }
  annulus(r);g.fillStyle=c+'45';g.lineWidth=1;annulus(inner+(r-inner)*k);
  for(let j=0;j<18;j++){
   const a=j*TAU/18+k*.54;
   ln(edge,(r-6)*cos(a),(r-6)*sin(a),r*cos(a),r*sin(a),2)
  }
  if(!inner){ln(edge,-9,0,9,0,2);ln(edge,0,-9,0,9,2)}
 }
 g.restore()
}

function worldMouse(){return{x:mouse.x/unit+ox,y:(mouse.y/unit+oy)/YS}}
function spot(x,y,r,c,alpha=1){
 let a=v.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');v.globalAlpha=alpha;v.fillStyle=a;v.fillRect(x-r,y-r,2*r,2*r);v.globalAlpha=1
}
function ellipse(x,y,a,b,c,stroke=null,w=1){
 v.beginPath();v.ellipse(x,y,a,b,0,0,TAU);if(c){v.fillStyle=c;v.fill()}
 if(stroke){v.lineWidth=w;v.strokeStyle=stroke;v.stroke()}
}
function drawSprite(im,x,y,dir=1,alpha=1,scale=1,flash=false){
 v.save();v.translate(round(x),round(y));v.scale(dir*scale,scale);v.globalAlpha=alpha;
 if(flash)v.filter='brightness(230%) saturate(65%)';
 let f=im.factor||1;v.drawImage(im,-im.width/(2*f),10-im.height/f,im.width/f,im.height/f);v.restore()
}
function flame(x,y,id){
 let a=tick*8+id;
 v.globalCompositeOperation='lighter';spot(x,y-10,28,'#ff6a14',.57+.08*sin(a));v.globalCompositeOperation='source-over';
 for(let j=0;j<12;j++){
 let n=(tick*1.9+j/12)%1,l=x+sin(4*n+j*68)*8*(1-n)+sin(9*n+a)*3,t=y-n*(26+5*sin(j*13));
 oval(n<.6?'#ff6c17':'#ec3c19',round(l),round(t),round((1-n)*5),round((1-n)*9));
 if(n<.6)oval('#ffb918',l,t+1,round((1-n)*4),round((1-n)*6));
 if(n<.3)oval('#fff1a0',l,t+1,2,3);
 if(j%2)box('#ffbc48',x+sin(j*59+tick)*13,y-15-n*34,1,2)
 }
}
// Shots travelling away from the camera pass under the player's silhouette.
function behindPlayer(b){
 return P&&!b.enemy&&sin(b.a)<-.35&&b.y<=P.y&&P.y-b.y<122&&abs(b.x-P.x)<77
}
function drawMissile(b){
 let x=sx(b.x),y=sy(b.y)-17;
 if(b.kind==='bolt'){
  ln('#ff773b',x,y,x-10*cos(b.a),y-10*YS*sin(b.a),2);spot(x,y,12,b.c,.69);ellipse(x,y,5,5,'#ef392b','#ffb653',1.4);ellipse(x,y,2.9,2.9,'#fff7aa');return
 }
 if(['arrow','snipe'].includes(b.kind)){
 let u=cos(b.a),w=sin(b.a)*YS,h=b.kind==='arrow'?18:29;
 ln(b.c,x-u*h,y-w*h,x,y,b.kind==='arrow'?2:3);
 for(let d of [-1,1])ln('#fff4c3',x,y,x-u*6+d*w*4,y-w*6-d*u*4,2);
 spot(x,y,13,b.c,.54);return
 }
 spot(x,y,26,b.c,.58);
 for(let j=0;j<7;j++)oval(j===0?'#fffbd8':b.c,x-cos(b.a)*j*3,y-sin(b.a)*j*3*YS,6-j,6-j)
 }
function renderWorld(menu){
 const arena=!!P?.arena;
 unit=arena?min(W/946,H/643)*clamp(zoom,.88,1.09):P?.peaks?1.66*zoom:menu?2.21:2.12*zoom*(.592+.408*clamp((dist(camera,camp)-108)/288,0,1));VW=Math.ceil(W/unit);VH=Math.ceil(H/unit);
 let scale=1;
 if(VW!==scW||VH!==scH||scene.width!==VW*scale){scW=VW;scH=VH;scene.width=VW*scale;scene.height=VH*scale;v=scene.getContext('2d');v.scale(scale,scale);v.imageSmoothingEnabled=false}
 ox=round(camera.x-VW/2+shake*(Math.random()-.5));oy=round(camera.y*YS-VH*(P?.peaks?.579:menu?.51:.514)+(menu?0:-29*clamp((180-dist(camera,camp))/104,0,1))+shake*(Math.random()-.5));g=v;
 if(arena){ox=round(throne.x-VW/2+shake*(Math.random()-.5));oy=round(throne.y*YS-VH*(P.peaks?.545:.5)+shake*(Math.random()-.5));if(P.peaks)drawFrostArena();else drawCitadel()}
 else if(P?.peaks)drawMountains();
 else for(let j=floor(oy/TS);j<=floor((oy+VH)/TS);j++)for(let i=floor(ox/TS);i<=floor((ox+VW)/TS);i++)v.drawImage(terrain(i,j),i*TS-ox,j*TS-oy);
 if(!arena&&dist(camera,camp)<max(VW,VH/YS)+220)drawSquare();
 const visible=(o,m=75)=>sx(o.x)>-m&&sx(o.x)<VW+m&&sy(o.y)>-m&&sy(o.y)<VH+m+100;
 let list=[],lights=[],player=!menu&&P?playerPose():null;
 if(P?.peaks&&!arena){for(const o of peakProps)if(visible(o,122))list.push(o);for(const a of peakNodes)if(visible(a,125))list.push(a)}
 else if(!arena)around(camera.x,camera.y,max(VW,VH/YS)*.57+260,o=>{if(o.k!=='wall'&&visible(o)&&!(o.k==='trial'&&(menu||!showStation(o)))&&!(menu&&['smith','sage','sign','chest'].includes(o.k))&&!(P&&(o.k==='flower'&&P.plants.includes(o.id)||o.k==='relic'&&P.rune)))list.push(o)});
 if(!menu){for(let e of mobs)if(visible(e)&&e.health>0)list.push(e);if(trial?.cub)list.push(trial.cub);if(wolfAlive())list.push(wolf);list.push(P)}
 else{
 list.push({x:29,y:0,face:1,title:true,t:'hero'},{x:105,y:-12,face:-1,title:true,t:'ranger'})
 }
 if(!arena)list.sort((a,b)=>a.y-b.y); // On the platform the wings must never hide the player.
 let now=P?P.elapsed:0;
 let dim=.06+(1-cos(now*.037))*.103;
 for(let o of list){
 let x=sx(o.x),y=sy(o.y);
 if(o.k==='tree'){
 ellipse(x+22,y-1,57,23,'#08172162');ellipse(x+11,y,32,12,'#08151a70');spot(x+14,y-4,53,'#0c1a25',.54)
 }else if(o.k==='house'||o.k==='bell')ellipse(x+4,y-6,o.k==='bell'?38:76,18,'#0a1228a9');
 else if(o.k==='tent')ellipse(x+5,y-2,70,17,'#0a1228a9');
 else if(o.k==='arch'){for(let d of [-1,1])ellipse(x+41*d+7,y,22,7,'#0b1723b5')}
 else{
 let r=o.boss?31:o.k==='bush'||o.k==='rock'?21:o.k==='flower'?5:14;
 ellipse(x+3,y+1,r,r*.42,'#0c152582');ellipse(x,y,r*.75,r*.27,'#0d121b73')}
 if(o.k==='fire'||o.k==='torch')lights.push([x,y-(o.k==='fire'?7:37),o.k==='fire'?104:72,'#ff8726',.4+.028*sin(tick*10+x)]);
 if(o.k==='altar'){ellipse(x,y+29,84,54,'#2a1a3640','#eaab6f80');ellipse(x,y+29,79,51,null,'#eabc8a64');
 for(let a=0;a<12;a++)box('#facd84ae',x+80*cos(a*PI/6)-1,y+29+52*sin(a*PI/6),3,3)}
 }
 if(!menu)for(let f of fields){
 if(f.shape){drawSeal(f);continue}
 let x=sx(f.x),y=sy(f.y),r=f.r,c=f.c;
 if(f.kind==='trap'){r=39;drawSprite(icon('trap'),x,y+7,1,1,.65)}
 ellipse(x,y,r,r*YS,c+'25',c);
 let q=f.kind==='hazard'?1-f.life/f.total:.88+.05*sin(6*tick);
 ellipse(x,y,r*q,r*q*YS,f.kind==='hazard'?'#ff533052':null,c,1.5);
 for(let j=0;j<14;j++){let a=tick+j*TAU/14;box(c,x+r*cos(a),y+r*YS*sin(a),2,2)}
 if(f.kind==='hazard'){box(bone,x-1,y-13,3,8);box(bone,x-1,y-3,3,3)}
 }
 if(arena&&mobs[0]?.t==='lord')rocWarning(mobs[0]);
 for(let o of list)if(o.wind>0){
 let n=1-o.wind/o.delay;
 if(o.kind==='charge'){
 let x=sx(o.x),y=sy(o.y),a=o.attack,h=x+cos(a)*180,k=y+sin(a)*180*YS;
 for(let d of [-18,18])ln('#ff884a',x+sin(a)*d,y-cos(a)*d*YS,h+sin(a)*d,k-cos(a)*d*YS,2);
 ln('#ffec90',x,y,mix(x,h,n),mix(y,k,n),3)
 }
 else if(o.kind==='echo'){
  const x=sx(o.x),y=sy(o.y);
  for(let r of [54,159,54+105*n])ellipse(x,y,r,r*YS,null,r===54?'#89ffca':'#ffae61',2)
 }
 else if(o.kind==='moon'){ellipse(sx(o.x),sy(o.y),178*n,178*n*YS,null,'#b799ff',2);box('#80ffde',sx(o.x)-6,sy(o.y)-56,13,3);box('#80ffde',sx(o.x)-1,sy(o.y)-61,3,13)}
 else if(o.kind==='howl'){ellipse(sx(o.x),sy(o.y),30+75*n,15+44*n,null,'#ffdd8a',2)}
 else if(o.kind==='spark'){for(let j=-1;j<=1;j++){const a=o.attack+j*.24;ln('#99ecffab',sx(o.x),sy(o.y)-12,sx(o.x)+cos(a)*202,sy(o.y)-12+sin(a)*202*YS,1.5)}}
 else if(o.kind==='heal'){ellipse(sx(o.x),sy(o.y),22,11,'#61ff9356','#7effad');box('#bcff84',sx(o.x)-6,sy(o.y)-61,13,3);box('#bcff84',sx(o.x)-1,sy(o.y)-66,3,13)}
 else if(o.kind==='ring'){ellipse(sx(o.x),sy(o.y),76,76*YS,'#d9164130','#ff4069');ellipse(sx(o.x),sy(o.y),76*n,76*YS*n,null,'#ffe08d',2)}
 else if(foes[o.t][4]<100||o.t==='bellwolf'){let a=sx(o.tx),b=sy(o.ty),r=o.aoe;
 ellipse(a,b,r,r*YS,'#e12f4b5f','#ff7454');ellipse(a,b,r*n,r*n*YS,'#ff643537','#ffdd9a')}
 else ln('#fc8793aa',sx(o.x),sy(o.y)-10,sx(o.x)+cos(o.attack)*190,sy(o.y)-10+sin(o.attack)*190*YS)
 }
 if(route)ellipse(sx(route.x),sy(route.y),7,4,null,'#ffdb8d');
 const pin=activePin();if(pin&&visible(pin)&&!(trial&&pin===trial.origin)){let x=sx(pin.x),y=sy(pin.y);ellipse(x,y,10,5,null,'#ffcc65');ln('#ffa744',x,y,x,y-36);poly('#ffca64',x,y-36,x+16,y-30,x,y-24)}
 for(let o of list){
 let x=sx(o.x),y=sy(o.y),k=o.k;
 if(o===wolf){renderWolf(x,y);continue}
 if(o.peak){paintDead(o,x,y,lights);continue}
 if(k==='peak'||k==='iceprop'){peakObject(o,x,y,lights);continue}
 if(trial?.cub===o){drawSprite(actor('fang',o.walk?floor(o.walk)%4:0),x,y,o.face,1,.57);ellipse(x,y,17,8,null,'#afffe7',1.5);continue}
 if(!k){
 if(o.t==='lord'){drawRoc(o,x,y);continue}
 let hero=P===o||o.title;
 let f=o.walk?floor(o.walk)%4:0,act=hero?o.swing>0?o.swing>.14?3:o.swing>.07?1:2:0:o.swing>0?1:o.wind>0||o.guardBreak>0?3:0;
 if(hero){
 if(o===P&&P.aura)drawSigil(v,x,y,1,P.aura,tick);
 ellipse(x,y+1,16,7,null,'#f4dd8b9e');
 lights.push([x,y-18,45,'#ffd285',.125])
 }
 if(!hero&&(o===hover||o===target))ellipse(x,y,19,8,'#ff42232e','#ef9267');
 if(o.elite){ellipse(x,y,21,10,null,'#ffbd53');lights.push([x,y-16,38,'#ffb32b',.31])}
 if(o.trialUnit){ellipse(x,y,22,10,null,'#a8edff',2);lights.push([x,y-20,45,'#8ed9ff',.42])}
 if(o.t==='stonewolf'&&guarding(o))ellipse(x,y-20,31,25,null,'#c3dfec95',2);
 if(o.shout>0)ellipse(x,y,22,11,null,'#ff7427',2);
 if(o.web>0)for(let j=0;j<6;j++)ln('#ffccfe',x,y,x+17*cos(j*PI/3),y+11*sin(j*PI/3));
 let pose=o===P?kit().art:o.t;
 if(!act&&!o.walk&&['hero','ranger','archer','knight','mage','guard','shaman','ram','bomber'].includes(pose)&&sin(tick*3.3+o.x*.08)>.3)f=4;
 let img=o===P?player.image:actor(pose,f,act),facing=o===P?player.flip:(o.face||1);
 let bob=o.t==='wisp'?sin(tick*3+o.x)*4:0;
 if(hero&&!act&&(o!==P||player.view===4)){
  let a=(tick*.49+o.x*.019)%1,type=P===o?kit().art:o.t,d=facing;
  if(type==='hero'&&abs(a)>.88){
   let z=(abs(a)-.88)*8,q=round(4*sin(z*PI));
   let u=x+d*(21+12*z),h=y-22-21*z;
   box('#fffbe4',u-q,h,2*q+1);box('#fffbe4',u,h-q,1,2*q+1)
  }
 }
 if(o===P){
  v.save();v.globalCompositeOperation='lighter';
  for(let b of bullets)if(behindPlayer(b))drawMissile(b);
  v.restore()
 }
 drawSprite(img,x,y+bob,facing,o.inv>0&&sin(tick*42)>.35?.62:1,o.boss?1.06:o.elite?1.16:1,o.hurt>.075);
 if(o.shield>0){
  ellipse(x,y-23,30,35,'#ffb63933','#ffdc7d',2);
  for(let i=0;i<3;i++){let a=tick*3+i*TAU/3;
   oval('#ffdc45',x+30*cos(a),y-23+35*sin(a),3,3);box('#fff9bd',x+30*cos(a)-1,y-24+35*sin(a),3,3)}
 }
 if(o.elite)for(let d of [-1,1]){ln('#edb644',x,y-65,x+d*10,y-71,2);box('#ffe695',x+d*9,y-73,3,3)}
 if(o.slow>0){ellipse(x,y,16,6,'#75e5ff94');crystal(x-9,y,14,0);crystal(x+10,y+1,10,0)}
 if(o.boss)lights.push([x,y-36,70,'#fc377a',.22]);
 }else if(townKinds.has(k)){drawTown(o,x,y,lights,menu)
 }else if(k==='trial'){paintStation(o,x,y,lights)
 }else if(k==='quest'){paintMonument(o,x,y,lights)
 }else if(o===stormGate){paintGate(x,y,lights)
 }else if(k==='sage'||k==='smith'){
 drawSprite(actor(k),x,y,k==='sage'?-1:1)
 }else if(k==='relic'){
 crystal(x,y-10+3*sin(tick*3),25,3);lights.push([x,y-23,45,'#b487ff',.54])
 }else{
 let active=k==='altar'&&P&&(o.hunt!=null?P.hunts.includes(o.hunt):P.seals.includes(o.id)||o.id===3&&P.won);
 let im=prop(k==='chest'&&P&&P.opened.includes(o.id)?'open':k,o.b,active?1:o.i);
 let fade=!menu&&['tree','pillar','tent','arch'].includes(k)&&list.some(z=>(z===P||z===wolf||z.k==='trial'||z.k==='quest'&&!P.visited.includes(z.id)||!z.k&&(z.locked||z===hover||z===target))&&abs(o.x-z.x)<(k==='pillar'?28:69)&&o.y>z.y&&o.y-z.y<(im.height/(im.factor||1)+18)/YS);
 drawSprite(im,x,y,1,fade?.23:1);
 if(k==='torch'||k==='fire')flame(x,y-(k==='fire'?6:39),x);
 if(k==='tent'){
 for(let d of [-1,1])lights.push([x+38*d,y-32,31,'#ff7715',.45+.05*sin(tick*7)]);
 for(let j=0;j<6;j++){let q=(tick*.44+j/6)%1;oval('#dad9ee42',x+33+q*16+5*sin(7*q+tick*2),y-111-q*60,round(4+q*7),round(4+q*5))}
 }
 if(k==='arch')lights.push([x,y-108,58,o.i===1?'#ff3565':'#20efdb',.49]);
 if(k==='altar'){
 let j=y-45+3*sin(tick*2);crystal(x,j,36,active?0:1);lights.push([x,j-20,75,active?'#42ffff':'#ff4b7e',.64])}
 if(k==='chest'&&(!P||!P.opened.includes(o.id))){
 lights.push([x,y-10,35,'#ffbb37',.27]);let l=floor(2+sin(tick*4)*2);box('#fff89f',x+7-l,y-17,l*2+1);box('#fff89f',x+7,y-17-l,1,l*2+1)}
 }
 }
 if(P){drawGemDrops();renderGearDrops()}
 for(let t of drops)if(visible(t))drawSprite(icon('pot'),sx(t.x),sy(t.y)+4+sin(5*tick)*2,1,1,.7);
 // Dusk tint, pools of light, drifting embers.
 v.fillStyle='rgba(10,20,48,'+dim+')';v.fillRect(0,0,VW,VH);
 for(let x=-80;x<VW;x+=175){
 let xx=x+sin(tick*.13+x)*16;
 poly('#add79809',xx,0,xx+61,0,xx-60,VH,xx-156,VH);
 poly('#ffe2a008',xx+72,0,xx+85,0,xx-25,VH,xx-52,VH)
 }
 v.globalCompositeOperation='lighter';
 for(let l of lights)spot(...l);
 for(let b of bullets)if(!behindPlayer(b))drawMissile(b);
 for(let t of fx){
 let x=sx(t.x),y=sy(t.y),n=1-t.life/t.ttl,r=t.r;
 v.globalAlpha=clamp((1-n)*2,0,1);
 if(t.k==='arc'){
  let u=x,b=y-20;
  for(let i=1;i<=8;i++){
   let d=x+r*cos(t.a)*i/8,h=y-20+r*YS*sin(t.a)*i/8+(i===8?0:6*sin(i*16+n*3));
   ln(t.c,u,b,d,h,2);u=d;b=h
  }
 }
 if(t.k==='fall')ln(t.c,x,y,x-5,y-18,2);
 if(t.k==='drain'){
  let a=t.a;for(let j=0;j<8;j++){let z=clamp(n-.02*j,0,1);oval(t.c,x+cos(a)*r*z,y+sin(a)*r*z*YS-16-15*sin(z*PI),2,2)}
 }
 if(t.k==='dust'){
  let q=round(r*(1-n*.65));
  box(t.c,x,y,q,q);
  if(t.r>2.5&&n<.34){box(t.c,x-2,y+1,q+4);box('#ffeeba',x+1,y-2,1,q+4)}
 }
 if(t.k==='slash'){
 for(let j=0;j<44;j++){
 let a=t.a-1.8+n*2.42+j*.039,rr=r*(.53+j*.01);
 ln('#e6741877',x+cos(a)*rr*.72,y-12+sin(a)*rr*YS*.72,x+cos(a)*rr,y-12+sin(a)*rr*YS,3);
 box('#fff5c5',x+cos(a)*(rr+j*.19),y-12+sin(a)*(rr+j*.19)*YS,3,3);
 ln(t.c,x+cos(a)*rr,y-12+sin(a)*rr*YS,x+cos(a)*(rr+j*.19),y-12+sin(a)*(rr+j*.19)*YS,1+j*.05)}
 }else if(t.k==='wave'||t.k==='ice'){
 let q=r*(1-(1-n)**3);ellipse(x,y,q,q*YS,t.c+'21',t.c,2);
 if(t.k==='wave')for(let i=0;i<18;i++){let a=TAU*i/18+n*.27;box(t.c,x+q*cos(a),y+q*YS*sin(a),3,3)}
 if(t.k==='ice')for(let j=0;j<24;j++){let a=j*PI/12;crystal(x+q*cos(a),y+q*sin(a)*YS,10+17*sin(n*PI),0)}
 }
 v.globalAlpha=1
 }
 // Petals, snow, cinders and motes move at two depths over the terrain.
 let region=arena||P?.peaks?2:[0,1,2,3,4,3,2,0,4,0,1,3,2][biome(camera.x,camera.y)],rate=[7,31,52,-11,-39][region];
 let W0=VW+30,H0=VH+30;
 for(let i=0;i<(region===2?120:54);i++){
  let depth=i%2?.71:1.09,t=tick*depth;
  let x=(i*139.1+sin(i*55+t*.91)*17-ox*depth+W0*75+t*(region===2?17:6))%W0-15;
  let y=((i*71.17+sin(t*.83+i*2)*10-oy*depth+H0*75+rate*t)%H0+H0)%H0-15;
  let a=.5+.5*sin(i*21+t*1.6);
  if(region===2){
   box(i%2?'#ccedff95':'#fafcffc4',x,y,1+i%2,2+i%2);
   if(i%11===0){box('#c7ebffb9',x-1,y+1,5);box('#e4f7ffbf',x+1,y-1,1,5)}
  }else if(region===1&&i%3===0){
   let d=sin(i*5+t*4)>0?1:-1;
   box('#ff5919',x,y,4,2);box('#ffb31a',x+d*2,y-2,3,2);box('#ffe247',x+d*3,y-2,2)
  }else if(a>.37){
   let color=['#ffcf30','#ff8628','#77e9ff','#bf6bff','#ff390e'][region];
   spot(x,y,5+a*3,color,a*.44);box(region===3?'#ffa4ff':region===4?'#ff7619':'#f8ef83',x,y,1+(i%4===0),region===4?3:1)
  }
 }
 v.globalCompositeOperation='source-over';
 let vign=v.createRadialGradient(VW/2,VH*.46,VH*.22,VW/2,VH*.46,VW*.61);
 vign.addColorStop(0,'#03141b00');vign.addColorStop(.63,'#06111b32');vign.addColorStop(1,'#040d19c3');v.fillStyle=vign;v.fillRect(0,0,VW,VH);
 if(blood>0){v.fillStyle='rgba(164,13,31,'+blood*.44+')';v.fillRect(0,0,VW,VH)}
 ctx.imageSmoothingEnabled=false;ctx.drawImage(scene,0,0,VW*unit,VH*unit);
}
