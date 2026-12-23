'use strict';
// Each boss owns one row, each rarity one column. Inventory counts include
// installed stones. A socket belongs to the persistent piece, not to a class.
const bossStones=[
 {type:'warden',name:'Сердце рощи',stat:'Урон умения на ПКМ',short:'Урон ПКМ',values:[2,3,4,5,6]},
 {type:'colossus',name:'Грань льда',stat:'Перезарядка умений',short:'Перезарядка',values:[1,1.5,2,3,4],minus:true},
 {type:'queen',name:'Око сумерек',stat:'Урон умения на R',short:'Урон R',values:[2,3,4,5,6]},
 {type:'lord',name:'Перо грозы',stat:'Шанс крита умений',short:'Крит умений',values:[1,1.5,2,3,4],unit:' п. п.'},
 {type:'mireking',name:'Живой мох',stat:'Лечение при применении',short:'Лечение',values:[.2,.3,.4,.5,.65],unit:'% ОЗ'},
 {type:'boneking',name:'Костяной шип',stat:'Урон умений при добивании',short:'Добивание',values:[3,4,5,7,9]},
 {type:'siren',name:'Слеза бездны',stat:'Затраты маны на умения',short:'Расход маны',values:[2,3,4,5,6],minus:true},
 {type:'forge',name:'Уголь горна',stat:'Урон умений по элите и боссам',short:'Боссы и элита',values:[1.5,2,2.5,3,4]}
];
const stoneKind=id=>floor(id/5),stonePower=id=>bossStones[stoneKind(id)].values[id%5];
function stonePercent(kind,n){
 const def=bossStones[kind];
 return (n?(def.minus?'−':'+'):'')+statNumber(n)+(def.unit||'%')
}
function stoneSummary(id){return bossStones[stoneKind(id)].short+'  '+stonePercent(stoneKind(id),stonePower(id))}
function stoneSource(id){
 const i=stoneKind(id),extra=({1:'Севран',5:'Ротгар',6:'Иллира',7:'Морвейн'})[i];
 return foes[bossStones[i].type][0]+(extra?' / '+extra:'')
}
function stoneLabel(id){
 if(!Number.isInteger(id)||id<0||id>=40)return 'Камни боссов   ·   Экипировка [I]';
 return bossStones[stoneKind(id)].name+'  ·  '+rarity[id%5].toLowerCase()}
function emptyInlays(){return {bossBag:Array(40).fill(0),mounts:Array(24*3).fill(-1)}}
function readInlays(n,o){
 n.bossBag=Array.from({length:40},(_,i)=>Number.isSafeInteger(o.bossBag?.[i])?clamp(o.bossBag[i],0,1000000):0);
 const left=n.bossBag.slice();
 n.mounts=Array.from({length:72},(_,p)=>{
  const id=o.mounts?.[p];
  if(!n.outfit[floor(p/3)]||!Number.isInteger(id)||id<0||id>=40||!left[id])return -1;
  left[id]--;return id
 })
}
let socketPick=0,stonePick=0,stoneToast=null,stoneLast=-1,stoneUnread=false;
function looseStones(){
 const avail=P.bossBag.slice();
 for(const id of P.mounts)if(id>=0)avail[id]--;
 return avail
}
function socketPower(slots=P.attire,mounts=P.mounts){
 const groups=bossStones.map(()=>[]);
 for(const i of slots)if(i>=0&&P.outfit[i])for(let s=0;s<3;s++){
  const id=mounts[i*3+s];
  if(id>=0)groups[stoneKind(id)].push(stonePower(id))
 }
 // Strongest first, independent of equipment order. No hard limit on
 // duplicates: successive copies give 1/2, 1/3, 1/4 ... of their power.
 return groups.map(a=>round(a.sort((u,v)=>v-u).reduce((n,x,k)=>n+x/(k+1),0)*100)/100)
}
function activeStoneCount(){
 let n=0;
 for(const i of P.attire)if(i>=0)for(let s=0;s<3;s++)if(P.mounts[i*3+s]>=0)n++;
 return n
}
function rollBossGrade(lv,r){
 // Percentage bands shift gradually as the level of the opponent rises.
 const t=clamp((lv-20)/60,0,1);
 return r<.02+.04*t?4:r<.09+.10*t?3:r<.25+.20*t?2:r<.55+.20*t?1:0
}
function bossStoneDrop(e){
 if(!e.boss||e.health>0||e.trialUnit||e.gaveStone)return;
 const kind=e.peak?[5,6,1,7][e.id]:bossStones.findIndex(b=>b.type===e.t);
 if(kind<0)return;
 e.gaveStone=true;
 const id=kind*5+rollBossGrade(e.lv,Math.random());
 P.bossBag[id]++;stoneLast=id;stoneToast={id,life:7};stoneUnread=true;
 return id
}
function stoneDamage(slot,e){
 const b=P.stoneBonus;
 let n=slot===0?b[0]:slot===1?b[2]:0;
 if(e){
  if(e.health<e.maxHp*.35)n+=b[5];
  if(e.elite||e.boss)n+=b[7]
 }
 return 1+n*.01
}
function stoneAddress(){return 3*armPick+socketPick}
function openInlays(s=-1,prefer=-1){
 if(!P||mode!=='gear'||armConfirm)return;
 const avail=looseStones(),first=P.mounts.slice(armPick*3,armPick*3+3).indexOf(-1);
 socketPick=s>=0&&s<=2?s:max(0,first);
 const socket=P.mounts[stoneAddress()],available=avail.findIndex(n=>n>0);
 stonePick=prefer>=0?prefer:socket>=0?socket:stoneLast>=0&&avail[stoneLast]>0?stoneLast:max(0,available);
 stoneToast=null;stoneUnread=false;transition('inlays')
}
function goStoneLoot(){
 if(!P||mode!=='play'||!stoneToast)return;
 const id=stoneToast.id;
 const free=i=>i>=0&&P.outfit[i]&&P.mounts.slice(i*3,i*3+3).includes(-1);
 const worn=P.attire.find(free),any=P.outfit.findIndex((k,i)=>free(i));
 showGear(worn??(any<0?armPick:any));openInlays(-1,id)
}
function changeSocket(s){
 if(!Number.isInteger(s)||s<0||s>=3)return;
 socketPick=s;
 const id=P.mounts[stoneAddress()];if(id>=0)stonePick=id
}
function rotatePiece(d){
 if(!P.outfit.some(Boolean))return;
 for(let n=1;n<=24;n++){
  const i=(armPick+24+n*d)%24;
  if(P.outfit[i]){armPick=i;changeSocket(0);return}
 }
}
function mountStone(id=stonePick){
 if(mode!=='inlays'||P.arena||!Number.isInteger(armPick)||armPick<0||armPick>=24||
    !P.outfit[armPick]||!Number.isInteger(socketPick)||socketPick<0||socketPick>2||
    !Number.isInteger(id)||id< -1||id>=40)return false;
 const pos=stoneAddress(),old=P.mounts[pos];
 if(id===old||id!==-1&&looseStones()[id]<1)return false;
 P.mounts[pos]=id;
 P.stoneBonus=socketPower();
 if(id<0)stonePick=old;
 tone(id<0?650:370,id<0?320:970,.22,.065);save();return true
}
function inspectMounted(){
 const pos=P.mounts.indexOf(stonePick);
 if(pos>=0){armPick=floor(pos/3);changeSocket(pos%3)}
}
function inlayKey(k){
 if(k==='KeyI'||k==='KeyF')return closePanel();
 if(k==='KeyU')return openTab('hero');
 if(k==='Enter'||k==='KeyE'){
  if(P.bossBag[stonePick]&&!looseStones()[stonePick]&&P.mounts[stoneAddress()]!==stonePick)return inspectMounted();
  return mountStone()
 }
 if(k==='Delete'||k==='Backspace')return mountStone(-1);
 if(/^Digit[123]$/.test(k))return changeSocket(+k[5]-1);
 if(k==='BracketLeft'||k==='BracketRight')return rotatePiece(k==='BracketLeft'?-1:1);
 const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[k];
 if(d)stonePick=(stonePick+d+40)%40
}
// A stone's cut identifies the boss, the colour identifies its rarity.
const stoneCuts=[
 [[0,-19],[13,-9],[16,3],[7,15],[0,19],[-7,15],[-16,3],[-13,-9]],
 [[0,-20],[13,-10],[13,10],[0,20],[-13,10],[-13,-10]],
 [[0,-19],[18,0],[0,19],[-18,0]],
 [[-13,-17],[13,-17],[18,-5],[0,20],[-18,-5]],
 [[-8,-17],[8,-17],[17,-8],[17,8],[8,17],[-8,17],[-17,8],[-17,-8]],
 [[0,-19],[17,-6],[11,15],[-11,15],[-17,-6]],
 [[0,-20],[11,-6],[16,3],[12,14],[0,18],[-12,14],[-16,3],[-11,-6]],
 [[-12,-16],[12,-16],[17,-10],[17,10],[12,16],[-12,16],[-17,10],[-17,-10]]
];
const sigilLines=[
 [[-3,8,2,-6],[-1,1,-7,-4],[-6,-4,-5,1],[-5,1,-1,3],[0,-3,7,-7],[7,-7,6,-1],[6,-1,1,1]],
 [[0,-9,0,9],[-6,-4,6,4],[-6,4,6,-4],[-3,-6,0,-3],[3,-6,0,-3],[-3,6,0,3],[3,6,0,3]],
 [[-9,0,-2,-5],[-2,-5,2,-5],[2,-5,9,0],[9,0,2,5],[2,5,-2,5],[-2,5,-9,0],[0,-2,0,2]],
 [[2,-10,-6,1],[-6,1,4,0],[4,0,-3,10]],
 [[0,-7,0,7],[-7,0,7,0],[-2,-5,2,-5],[-2,5,2,5]],
 [[0,-9,-6,2],[-6,2,-1,0],[0,-9,6,2],[6,2,1,0],[0,-2,0,8],[-3,6,3,6]],
 [[0,-9,-5,0],[-5,0,-5,4],[-5,4,0,7],[0,7,5,4],[5,4,5,0],[5,0,0,-9]],
 [[-8,-6,7,-6],[-8,-6,-3,0],[-3,0,3,0],[3,0,7,-6],[0,0,0,5],[-5,6,5,6]]
];
function stoneIcon(id,x,y,size,ghost=false){
 const k=stoneKind(id),q=id%5,c=ghost?'#6c838b':jewelColors[q];
 const rim=stoneCuts[k];
 ctx.save();ctx.translate(x,y);ctx.scale(size/42,size/42);
 const path=(scale)=>{
  ctx.beginPath();
  for(const [dx,dy] of rim)ctx.lineTo(dx*scale,dy*scale);
  ctx.closePath()
 };
 if(!ghost)glow(0,0,26,c+'49');
 path(1.07);ctx.fillStyle='#081321';ctx.fill();
 path(1);ctx.fillStyle=grad(-11,-16,11,17,c,c+'45',c+'a2');ctx.fill();
 ctx.lineWidth=1.2;ctx.strokeStyle=c;ctx.stroke();
 for(let j=0;j<rim.length;j++){
  const [a,b]=rim[j],[u,w]=rim[(j+1)%rim.length];
  ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(u,w);ctx.lineTo(a*.65,b*.65);ctx.closePath();
  ctx.fillStyle=j<2||j===rim.length-1?'#ffffff70':'#09162478';ctx.fill()
 }
 path(.69);ctx.fillStyle='#081529aa';ctx.fill();ctx.strokeStyle=c+'b5';ctx.lineWidth=.85;ctx.stroke();
 ctx.lineCap='round';ctx.lineJoin='round';
 for(const [a,b,u,w] of sigilLines[k])line(a,b,u,w,ghost?c:'#fffce4',2.3);
 if(!ghost){diamond(-9,-10,2.6,'#fffde8');diamond(9,8,1.6,'#ffffffb3')}
 ctx.restore()
}
function markSockets(i,x,y,step,r){
 for(let h=0;h<3;h++){
  const id=P.mounts[i*3+h],col=id>=0?jewelColors[id%5]:'#728892';
  diamond(x+(h-1)*step,y,r+1,id>=0?col:'#081221',id>=0?'#08141b':col)
 }
}
function gearSocketRow(x,y,i,k){
 const locked=armConfirm;
 const n=P.mounts.slice(3*i,3*i+3).filter(id=>id>=0).length;
 const u=x+335,b=y+605;
 const hoverAll=!locked&&hot(u,b,328,50,()=>openInlays());
 plate(u,b,328,50,hoverAll?'#274552':'#112b35',stoneUnread||hoverAll?sand:'#628b93',9);
 text('Камни боссов   [F]',u+17,b+17,17,cream,'left',true,true);
 text(k?pieceName(i)+'   ·   '+n+' / 3':'Каталог камней',u+17,b+36,14,k?mint:faint,'left',false,false,true,276);
 if(stoneUnread)diamond(u+291,b+25,7,sand);
 for(let h=0;h<3;h++){
  const a=u+337+h*60,id=P.mounts[3*i+h];
  const over=!locked&&hot(a,b,52,50,()=>openInlays(h),!k?'Сначала найдите или выкуйте вещь':id<0?'Пустое гнездо '+(h+1)+'  ·  Выбрать камень':stoneLabel(id)+'  ·  '+stoneSummary(id));
  const c=id<0?(k?'#8aa1a8':'#394e57'):jewelColors[id%5];
  plate(a,b,52,50,over?'#23404c':'#08151e',over?sand:c);
  if(id>=0)stoneIcon(id,a+26,b+25,43);
  else{diamond(a+26,b+25,19,null,c);center(k?'+':'–',a+26,b+25,19,c,false,true)}
  rect(a+1,b+32,15,16,'#08151eea');
  center(h+1,a+9,b+40,12,over?sand:cream,false,true)
 }
}
function stoneNotice(){
 if(!stoneToast||P.arena)return;
 const id=stoneToast.id,c=jewelColors[id%5],x=18,y=H-(gearToast?308:235);
 plate(x,y,292,66,'#0a1c29f8',c);stoneIcon(id,x+33,y+33,58);
 text(bossStones[stoneKind(id)].name,x+67,y+21,18,c,'left',true,true,true,215);
 text(rarity[id%5]+'   ·   Вставить  [I]',x+67,y+45,15,cream,'left',false,false,true,217);
 hot(x,y,292,66,goStoneLoot,stoneSummary(id))
}
function gemHint(k){
 if(k===0||k===2)return (k?'R':'ПКМ')+'   ·   '+currentSkill(k===0?0:1)[1];
 return ['','','','Только критические удары умений','Доля от максимума здоровья','У цели осталось менее 35% ОЗ','Оба активных умения','Оба активных умения'][k]
}
function inlayPanel(){
 const [x,y]=panel(1180,670,'Камни боссов');
 const L=x+25,M=x+342,D=x+823,A=L+151,B=D+165;
 const piece=P.outfit[armPick],wearing=P.attire[armPick%6]===armPick;
 const avail=looseStones(),pos=stoneAddress(),current=P.mounts[pos],id=stonePick;
 const q=id%5,k=stoneKind(id),def=bossStones[k],c=jewelColors[q],free=avail[id];
 const same=current===id,can=piece&&!P.arena&&!same&&free>0;
 const locate=!free&&!same&&P.bossBag[id]>0;
 const count=activeStoneCount();
 text('На герое   '+count+' / 18',x+38,y+49,18,mint,'left',true,true);
 text('В сумке   '+avail.reduce((u,v)=>u+v,0),x+1086,y+50,18,sand,'right',true,true);
 plate(L,y+100,302,491,grad(L,y+100,L,y+590,'#182e3a','#0a1921'),'#5b6668',11);
 button(L+12,y+116,37,34,'‹',()=>rotatePiece(-1),false,P.outfit.filter(Boolean).length<2&&!!piece);
 button(L+253,y+116,37,34,'›',()=>rotatePiece(1),false,P.outfit.filter(Boolean).length<2&&!!piece);
 center(pieceName(armPick),A,y+134,19,piece?jewelColors[gearGrade(piece)]:faint,true,true,198);
 const suit=suits[family(armPick)];
 glow(A,y+207,81,suit[2]+'3b');circle(A,y+206,48,'#09152077',suit[2]+'a6');
 if(!piece)ctx.globalAlpha=.38;
 gearIcon(armPick,A,y+206,109);ctx.globalAlpha=1;
 center(!piece?'Предмет ещё не найден':wearing?'Надето   ·   Бонусы действуют':'В инвентаре   ·   Бонусы неактивны',A,y+273,15,wearing?mint:sand,false,true,277);
 for(let h=0;h<3;h++){
  const u=L+13,b=y+294+h*76,t=P.mounts[armPick*3+h],chosen=h===socketPick,color=t<0?faint:jewelColors[t%5];
  const over=hot(u,b,276,67,()=>changeSocket(h));
  plate(u,b,276,67,chosen?'#383225':over?'#1e3b47':'#091a24',chosen?sand:over?cream:'#45616c');
  if(chosen)rect(u+3,b+8,3,51,sand);
  if(t<0){
   diamond(u+36,b+33,24,null,chosen?sand:'#627c82');
   center(h+1,u+36,b+34,16,chosen?sand:faint,false,true);
   text('Гнездо '+(h+1),u+67,b+22,18,cream,'left',true,true);
   text(piece?'Свободно':'Нет предмета',u+67,b+46,15,faint)
  }else{
   stoneIcon(t,u+36,b+33,55);
   text(bossStones[stoneKind(t)].name,u+67,b+22,18,color,'left',true,true,true,197);
   text(stoneSummary(t),u+67,b+46,15,cream,'left',false,false,true,198)
  }
 }
 button(L+14,y+531,274,42,'Снять камень   [Del]',()=>mountStone(-1),false,current<0||P.arena);
 // Five fixed columns keep all rarities of a given trophy together.
 const headings=['I','II','III','IV','V'];
 text('Коллекция',M+4,y+125,21,cream,'left',true,true);
 for(let r=0;r<5;r++){
  const u=M+194+r*60;
  center(headings[r],u,y+126,18,jewelColors[r],true,true);
  hot(u-26,y+109,52,32,()=>stonePick=k*5+r,rarity[r])
 }
 for(let t=0;t<8;t++){
  const b=y+150+t*55;
  const active=t===k;
  if(active||t%2===0)plate(M,b,464,51,active?'#223a47':'#12242e',active?'#607987':null,6);
  text(bossStones[t].name,M+10,b+16,16,active?sand:cream,'left',true,true,true,149);
  text(bossStones[t].short,M+10,b+36,14,active?cream:faint,'left',false,false,true,150);
  for(let r=0;r<5;r++){
   const v=t*5+r,u=M+166+r*60,a=avail[v],owned=P.bossBag[v],selected=id===v;
   const over=hot(u,b+1,56,49,()=>stonePick=v,stoneLabel(v)+'   ·   '+stoneSummary(v)+'   ·   '+stoneSource(v));
   const col=jewelColors[r];
   plate(u,b+2,56,47,selected?'#4a3522':over?'#284859':owned?'#102634':'#0a1620',selected?sand:over?cream:owned?col+'b2':'#263e49',6);
   if(!owned&&!selected)ctx.globalAlpha=.51;
   stoneIcon(v,u+25,b+24,40,!owned&&!selected);
   ctx.globalAlpha=1;
   if(owned){
    const n=a>999?'999+':String(a);
    const w=max(17,n.length*8+5);
    rect(u+54-w,b+30,w,17,'#07151eef');
    text(n,u+52,b+39,14,a?cream:'#a1b3b9','right',false,true,true,w-3)
   }
  }
 }
 plate(D,y+100,331,491,grad(D,y+100,D,y+590,'#172f3d','#0c1b26','#101c29'),c+'ae',11);
 stoneIcon(id,D+50,y+152,78);
 text(def.name,D+98,y+137,21,c,'left',true,true,true,218);
 text(rarity[q]+'   ·   '+free+' шт.',D+98,y+168,16,cream,'left',false,false,true,215);
 center(def.stat+'   '+stonePercent(k,stonePower(id)),B,y+206,16,mint,false,true,307);
 center(gemHint(k),B,y+231,15,faint,false,false,305);
 rule(B,y+254,266);
 center('Добыча   ·   '+stoneSource(id),B,y+275,16,sand,true,true,307);
 const mounted=P.mounts.slice(),previewSlots=P.attire.slice();
 if(can)mounted[pos]=id;
 if(piece)previewSlots[armPick%6]=armPick;
 const after=socketPower(previewSlots,mounted);
 center(piece&&!wearing?'Если надеть предмет':can?'После установки':'Действующие бонусы',B,y+311,17,cream,true,true);
 for(let t=0;t<8;t++){
  const v=P.stoneBonus[t],w=after[t],j=y+337+22*t;
  text(bossStones[t].short,D+17,j,14,t===k?sand:faint,'left',false,false,true,130);
  const str=stonePercent(t,v)+(v===w?'':' → '+stonePercent(t,w));
  text(str,D+314,j,14,v===w?(v?cream:'#84949e'):v<w?mint:'#ff9b84','right',false,true,true,170)
 }
 const other=locate?floor(P.mounts.indexOf(id)/3):0;
 const tip=P.arena?'Замена доступна после боя':!piece?'Выберите найденную вещь':same?'Камень уже в этом гнезде':locate?'Установлен в другой ячейке':!free?'Победите босса в мире или на арене':current<0?'Гнездо '+(socketPick+1)+'   ·   Установка бесплатна':'Старый камень вернётся в сумку';
 center(tip,B,y+512,14,faint,false,false,312);
 button(D+14,y+532,303,42,locate?'Найти   ·   '+pieceName(other):current<0?'Вставить    [Enter]':'Заменить    [Enter]',locate?inspectMounted:()=>mountStone(),!!can,!can&&!locate);
 button(L,y+608,242,42,'Экипировка   [I]',closePanel);
 center('Выберите гнездо и камень. Сильнейший даёт весь бонус, повторы — ½, ⅓ и так далее.',x+706,y+629,16,faint,false,false,853)
}
