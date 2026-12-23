'use strict';
const treeOrder=()=>P.job?[0,1,3,2]:[0,1,3];
function levelLabel(){return P.level>=300?'Высший уровень':'Опыт  '+P.xp+' / '+limit()}
const legacySteps=[101,140,180,220,260,300];
const legacyRank=i=>P.legacy[P.job*18+i];
function legacyFree(){
 let n=max(0,P.level-100);
 for(let i=0;i<18;i++)n-=legacyRank(i);
 return n
}
function readLegacy(n,o){
 for(let j=0;j<2;j++){
  let left=max(0,n.level-100),crown=false;
  for(let i=0;i<18;i++){
   const p=j*18+i,t=o.legacy?.[p];
   if(n.level<legacySteps[floor(i/3)]||i>=3&&!n.legacy[p-3]||crown||!Number.isInteger(t))continue;
   n.legacy[p]=clamp(t,0,min(left,i>=15?1:18));left-=n.legacy[p];
   if(i>=15&&n.legacy[p])crown=true
  }
 }
}
function legacyInfo(i){
 return [
 [P.job?'Острый наконечник':'Воронёная сталь',kit().basic,'Урон оружием',1.5,'%'],
 ['Костяной доспех','ward','Входящий урон',-.65,'%'],
 ['Северный поток','gem','Урон умений',1.5,'%'],
 ['Суд над мёртвыми','hit','Урон оружием по нежити гор',1.25,'%'],
 ['Пульс жизни','dust','Лечение в бою без зелий',1.25,'%'],
 ['Зимнее пламя','fire','Урон умений по нежити гор',1.25,'%'],
 ['Неистовство','fan','Скорость обычных атак',1,'%'],
 ['Каменное сердце','ward','Барьер после рывка',.35,'% ОЗ'],
 ['Безмолвие','pot','Расход маны',-1.5,'%'],
 ['Раскол черепа','fault','Критический урон оружием',2,' п. п.'],
 P.job?['Волчья клятва','hit','Урон укуса Руна',4,'%']:['Кровь предков','dust','Лечение за третий взмах',.2,'% ОЗ'],
 ['Ледяной пульс','ice','Скорость восстановления умений',1,'%'],
 ['Драконобой','snipe','Урон оружием по боссам',1.4,'%'],
 ['Лёгкий шаг','dash','Перезарядка рывка',-1,'%'],
 ['Северная буря','tempest','Урон умений по боссам',1.4,'%'],
 [P.job?'Град осколков':'Грохот гор','spin',P.job?'Каждая 4-я стрела вызывает волну':'Каждый 3-й взмах вызывает волну'],
 ['Последний рубеж','ward','При ОЗ ниже 35% урон по вам −20%'],
 ['Печать зари','sun','Первый удар каждого умения +70%']
 ][i]
}
function legacyHint(i){
 if(P.level<legacySteps[floor(i/3)])return 'Нужен уровень '+legacySteps[floor(i/3)];
 if(i>=3&&!legacyRank(i-3))return 'Нужно изучить «'+legacyInfo(i-3)[0]+'»';
 if(i>=15&&!legacyRank(i)&&(legacyRank(15)||legacyRank(16)||legacyRank(17)))return 'Сначала снимите другой венец';
 return ''
}
function legacyChange(i,d){
 if(!Number.isInteger(i)||i<0||i>17||!Number.isInteger(d)||!d)return;
 const n=legacyRank(i),cap=i>=15?1:18;
 if(d>0&&(legacyHint(i)||!legacyFree()||n>=cap))return;
 if(d<0&&(!n||n===1&&i<15&&legacyRank(i+3)))return;
 P.legacy[P.job*18+i]+=d>0?min(cap-n,d,legacyFree()):-1;
 resetPending=false;tone(394,682,.17,.055);save()
}
function legacyKey(k){
 if(k==='ArrowUp'||k==='ArrowDown')talentPick=(talentPick+(k==='ArrowUp'?1:17))%18;
 if(k==='Enter'||k==='Delete')legacyChange(talentPick,k==='Enter'?1:-1);
 if(k==='KeyM')legacyChange(talentPick,5)
}
function legacyPage(x,y){
 const L=x+88,B=y+531,D=x+814,C=D+169,free=legacyFree();
 const shades=['#ffb77c','#7eedbf','#8bd6ff'];
 for(let j=0;j<3;j++)center([kit().weapon,P.job?'Охотник и волк':'Защитник','Умения'][j],L+240*j+111,y+158,17,shades[j],true,true);
 for(let row=0;row<6;row++){
  let h=B-row*70;
  let lit=P.level>=legacySteps[row];
  diamond(x+51,h+26,24,lit?'#174051':'#10202d',lit?mint:'#425669');
  center(legacySteps[row],x+51,h+26,14,lit?mint:faint,false,true);
  for(let j=0;j<3;j++){
   const idx=row*3+j,u=L+240*j,n=legacyRank(idx),col=shades[j],sel=talentPick===idx;
   const locked=!!legacyHint(idx),t=legacyInfo(idx);
   const hover=hot(u,h,224,52,()=>{talentPick=idx;resetPending=false});
   if(row){line(u+112,h-16,u+112,h-3,locked?'#354650':col,2);diamond(u+112,h-8,4,locked?'#354650':col)}
   plate(u,h,224,52,sel?'#423021':n?'#193941':hover?'#20303b':'#0b1925',sel?sand:hover?cream:n?col:locked?'#334652':col,8);
   if(locked&&!sel)ctx.globalAlpha=.55;
   diamond(u+28,h+26,22,'#061624',row===5?sand:col);
   drawIcon(t[1],u+28,h+26,33);text(t[0],u+55,h+17,16,sel?sand:cream,'left',true,true,true,161);
   text(row===5?(n?'Венец выбран':'Венец'):n+' / 18',u+55,h+36,14,n?col:faint,'left',false,true);
   if(row<5)for(let a=0;a<18;a++)rect(u+117+a*5.4,h+33,4,7,a<n?col:'#31495a');
   ctx.globalAlpha=1
  }
 }
 const i=talentPick,q=legacyRank(i),cap=i>=15?1:18,t=legacyInfo(i),col=shades[i%3],stop=legacyHint(i);
 const off=!!stop||q>=cap||!free;
 plate(D,y+150,338,432,grad(D,y+150,D,y+580,'#1d3542','#091824'),col+'a5',11);
 glow(C,y+209,82,col+'55');diamond(C,y+207,45,'#03121e',col);drawIcon(t[1],C,y+205,63);
 center(t[0],C,y+275,23,sand,true,true,307);center(i>=15?'Венец наследия':'Ранг  '+q+' / '+cap,C,y+303,16,col,false,true);
 rule(C,y+323,277);center(t[2],C,y+349,16,cream,false,true,305);
 center(i===15?'92% атаки по всем целям вокруг':i>=15?(q?'Выбран':'Один из трёх'):rankText(t,q)+(q<cap?'   →   '+rankText(t,q+1):''),C,y+380,18,col,true,true,306);
 center(stop||(q===cap?'Высший ранг':!free?'Свободных очков нет':'Одно очко за ранг'),C,y+415,16,stop?sand:cream,false,false,308);
 button(D+17,y+444,63,43,'−',()=>legacyChange(i,-1),false,!q||q===1&&i<15&&!!legacyRank(i+3));
 button(D+91,y+444,111,43,i>=15?'Выбрать':'+1',()=>legacyChange(i,1),true,off);
 button(D+211,y+444,110,43,'+5   [M]',()=>legacyChange(i,5),false,off||i>=15);
 button(D+17,y+516,304,43,resetPending?'Подтвердить сброс':'Сбросить наследие',resetBranch,resetPending,free===max(0,P.level-100));
 plate(x+28,y+594,769,57,'#102938','#466674');
 center('С 101-го уровня вы получаете по очку наследия за каждый уровень.',x+412,y+612,16,cream);
 center('На 300-м уровне выберите один венец. Можно бесплатно изменить выбор.',x+412,y+635,15,mint);
 button(D,y+600,338,45,'В бой   [T]',closePanel)
}
function nextPeak(){
 return peakNodes.find(o=>o.p>0&&o.p<4&&!P.frost.includes(o.p-1))||(!P.slainWyrm?peakNodes[4]:null)
}
function peakTask(){
 if(P.arena)return ['Костяной престол','Морвейн   ·   Ур. 250'];
 return [P.slainWyrm?'Горы   ◆   Рассвет':P.frost.length===3?'Врата дракона':'Печати гор    '+P.frost.length+' / 3',
  mark?'К метке  ·  '+round(dist(mark,P)/10)+' м':nextPeak()?nextPeak().name+'   ·   Ур. '+peakRanks[nextPeak().p-1]:'Охота на нежить   ·   Опыт +60%']
}
function peakBossHUD(b){
 const c=techniques[b.t][1];
 plate(W/2-187,79,374,31,'#070c1bec',c+'96',6);
 center('Фаза '+b.phase+'   ◆   '+(b.pattern||'Пробуждение'),W/2,95,16,c,false,true,354);
 for(let n of [.65,.30])rect(W/2-197+n*394,55,2,10,'#fff7cd')
}
function peakDialogue(){
 if(mode==='ascent'){
  message('Горы   ·   Ур. 100–250',['За снежной грядой кто-то звонит в мёртвый колокол.','Голос Эвелин едва слышен в треске льда.','«Не слушай, когда он назовёт тебя по имени».','Найдите три печати и откройте Костяной престол.',P.level<100?'Ваш уровень '+P.level+'. В горах вас ждут враги от 100-го уровня.':'Путевые огни связывают приюты со Звонцами.'],()=>peakTravel(peakArrival(P)),'Подняться в горы',()=>transition('camp'),'Вернуться к костру');return true
 }
 if(!P?.peaks)return false;
 if(mode==='refuge'){
  let [x,y]=panel(810,554,peakArrival().name),c=W/2;
  center('Горы  ◆  Печати  '+P.frost.length+' / 3    ·    Здоровье и мана восстановлены',c,y+114,18,mint,true,true);
  for(const a of peakNodes.slice(0,4)){
   let u=x+43+a.p%2*370,b=y+152+floor(a.p/2)*58;
   const ok=peakAnchors().includes(a);
   button(u,b,354,46,ok?a.name:'Закрыто  ·  Ур. '+peakRanks[a.p-1],()=>peakTravel(a),false,!ok||P.refuge===a.p)
  }
  rule(c,y+281,576);
  center('Нежить в горах   ·   '+P.peakKills.length+' / '+(peakSeeds.length-3)+' побеждено',c,y+310,17,faint);
  button(x+43,y+342,354,46,'Новая охота в горах',()=>transition('risen'),false,!P.peakKills.length);
  button(x+413,y+342,354,46,'Сменить класс',()=>beginPicking('refuge'));
  button(x+43,y+400,354,46,'Спуститься в Звонцы',()=>peakTravel(camp),true);
  button(x+413,y+400,354,46,'Карта гор   [M]',()=>openTab('map'));
  button(c-145,y+479,290,46,'В бой   [Esc]',closePanel);return true
 }
 if(mode==='risen'){message('Зов колокола',['Нежить вернётся на перевал. Печати и приюты останутся.',P.ascent<8?'Обычные отряды станут выносливее и опаснее.':'Сила отрядов уже достигла предела.'],peakHunt,'Начать охоту',()=>transition('refuge'),'Отмена');return true}
 if(mode==='icegate'){
  let ready=P.frost.length===3;
  message('Костяной престол',['Морвейн   ·   Дракон-нежить   ·   Ур. 250',...peakLords.slice(0,3).map((t,i)=>(P.frost.includes(i)?'◆    ':'◇    ')+foes[t][0]+'   ·   Ур. '+peakRanks[i]), ready?'Печати светятся. Перед боем вы восстановите силы.':'Победите трёх стражей, чтобы открыть проход.'],ready?enterWyrm:()=>openTab('map'),ready?'Войти на арену':'Найти стражей',closePanel,'Отойти от врат');return true
 }
 if(mode==='retreat'){message('Покинуть престол?',['Вы вернётесь к вратам. Все три печати останутся у вас.','Новый бой с драконом начнётся с полным запасом здоровья.'],exitWyrm,'Отступить',closePanel,'Продолжить бой');return true}
 if(mode==='dead'){message('Над перевалом гаснет свет',[P.arena?'Печати целы. Можно снова войти на арену.':'Вы вернётесь в последний открытый приют.','Весь прогресс сохранён.'],revive,'Возродиться');return true}
 if(mode==='summit'){
  message('Колокол умолк',['Морвейн рассыпается прахом. Из ледяной пасти','вырывается последний зов, и в нём я узнаю свой голос.','Эвелин отвечает прежде, чем я успеваю позвать её.','«Теперь я слышу тебя. Только тебя».',stoneLabel(stoneLast),'Опыт за обычную нежить и элиту в горах увеличен на 60%.'],exitWyrm,'Вернуться в горы');return true
 }
 return false
}
let atlasIce;
function peakAtlas(){
 if(atlasIce)return atlasIce;
 const a=atlasIce=canvas(410,510),c=a.getContext('2d');
 c.fillStyle='#0b1931';c.fillRect(0,0,410,510);
 for(let y=0;y<510;y+=2)for(let x=0;x<410;x+=2){
  let X=peakBase+13*(x-205),Y=13*(y-255),e=min(peakWidth(Y)-abs(X-peakBase),3150-abs(Y));
  let s=crinkle(x,y,13)*.66+crinkle(x,y,3)*.34;
  let p=iceStone[peakRegion(Y)][clamp(floor(7*s-1),0,5)];
  c.fillStyle=e<-70?'#112340':e<0?'#769fbe':'rgb('+p.join(',')+')';c.fillRect(x,y,2,2)
 }
 for(let o of peakRocks){
  let x=205+(o.x-peakBase)/13,y=255+o.y/13;
  c.fillStyle='#102641';c.beginPath();c.moveTo(x-7,y+4);c.lineTo(x,y-6);c.lineTo(x+7,y+4);c.fill();
  c.fillStyle='#e6f7ff';c.fillRect(x-1,y-4,3,2)
 }
 for(let k of [5,2]){
  c.beginPath();for(let y=-2900;y<2970;y+=14)c.lineTo(205+(peakRoad(y)-peakBase)/13,255+y/13);
  c.strokeStyle=k===5?'#293044':'#eac48b';c.lineWidth=k;c.stroke()
 }
 return a
}
function peakMini(){
 let x=W-111,y=112,r=76,pin=activePin(),z=.157;
 circle(x,y,r+5,'#0a1a27','#a0cfe6',2);ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();
 ctx.drawImage(peakAtlas(),x-(205*13+P.x-peakBase)*z,y-(255*13+P.y)*z,410*13*z,510*13*z);
 for(const o of peakNodes)diamond(x+(o.x-P.x)*z,y+(o.y-P.y)*z,7,peakAnchors().includes(o)?mint:sand,ink);
 for(const e of mobs)if(e.health>0&&abs(e.x-P.x)<530&&abs(e.y-P.y)<530)circle(x+(e.x-P.x)*z,y+(e.y-P.y)*z,e.boss?6:e.elite?4:3,e.elite?'#ffd065':'#fe5153',ink);
 circle(x,y,5,cream,ink,2);ctx.restore();
 if(pin){
  let a=angle(P,pin),d=min(71,dist(P,pin)*z);diamond(x+cos(a)*d,y+sin(a)*d,8,sand,ink)
 }
 center('С',x,y-r-12,16,cream,true,true);plate(x-95,y+r+10,190,32,'#071522ed');
 center('Горы  [M]'+(pin?'   ·   '+round(dist(P,pin)/10)+' м':''),x,y+r+26,16,sand,true,true);
 hot(x-r,y-r,2*r,2*r+44,()=>openTab('map'))
}
function peakMap(){
 let [x,y]=panel(1048,662,'Горы   ·   Путь к престолу'),u=x+36,b=y+109,r=x+481,pin=activePin();
 const pos=o=>[u+205+(o.x-peakBase)/13,b+255+o.y/13];
 plate(u-5,b-5,420,520,'#102339','#88aecb');ctx.drawImage(peakAtlas(),u,b);
 hot(u,b,410,510,()=>{const q={x:peakBase+13*(mouse.x-u-205),y:13*(mouse.y-b-255)};if(!peakEdge(q.x,q.y))mark=q});
 for(const e of mobs)if(e.elite&&e.health>0)circle(...pos(e),1.7,'#ffc98f');
 text('Печати   '+P.frost.length+' / 3',r,b+11,22,mint,'left',true,true);
 text('Ур. '+P.level+'   ·   '+kit().name,x+1004,b+11,18,cream,'right',true,true);
 for(let i=0;i<5;i++){
  let q=peakNodes[i],v=b+46+75*i,[px,py]=pos(q),cleared=peakAnchors().includes(q)||i===4&&P.slainWyrm;
  let col=cleared?mint:i===4?'#d1acff':sand;
  let choose=()=>{mark={x:q.x,y:q.y};tone(338,466,.16)};
  let hover=hot(r,v,532,67,choose)|hot(px-12,py-12,24,24,choose);
  plate(r,v,532,67,hover?'#214050':'#102432',pin&&dist(pin,q)<1?sand:'#39576a');
  diamond(r+26,v+33,10,cleared?mint:'#122637',col);
  text(q.name,r+51,v+21,19,col,'left',true,true);
  text(i?foes[peakLords[i-1]][0]:'Путь в Звонцы и новая охота',r+51,v+46,16,cream);
  text(i?'Ур. '+peakRanks[i-1]:'Приют',r+509,v+21,16,col,'right',false,true);
  text(cleared?(i===4?'Побеждён':'Открыт'):round(dist(q,P)/10)+' м',r+509,v+46,15,faint,'right');
  diamond(px,py,11,ink,col);diamond(px,py,7,col);if(pin&&dist(pin,q)<1)circle(px,py,14,null,sand,2);
 }
 if(pin)circle(...pos(pin),6,null,'#ffd97f',2);
 circle(...pos(P),5,'#fff',ink,2);
 button(r,b+439,244,45,'Метка у приюта',()=>{mark=peakArrival(P);closePanel()});
 button(r+259,b+439,271,45,mark?'Снять метку':'В бой  [M]',()=>{if(mark)mark=null;else closePanel()},true);
 center(inside(u,b,410,510)?(peakEdge(peakBase+13*(mouse.x-u-205),13*(mouse.y-b-255))?'За границей перевала':'Уровень нежити здесь   ·   '+peakLevel(0,(mouse.y-b-255)*13)):'Выберите точку на карте или в списке, чтобы поставить метку.',r+264,b+508,16,faint,false,false,524)
}
function peakGuide(){
 const [x,y]=panel(1100,672,'Бестиарий   ·   Горы');
 const tips=['Удар мечом по отмеченному месту.','Стреляет с дистанции. Держитесь сбоку.','Ледяное касание замедляет героя.','Уклонитесь от тарана поперёк его пути.','Стреляет ледяными снарядами по кругу.','После удара на земле остаётся метка.','Уйдите с линии разлома и из круга.','Войдите внутрь кольца, затем выйдите.','Уходите по диагонали от линий креста.','Следите за дыханием и метками под ногами.'];
 [...peakTypes,...peakLords].forEach((id,i)=>{
  let u=x+32+i%2*522,h=y+103+floor(i/2)*101,col=spectral[i];
  plate(u,h,513,93,grad(u,h,u+510,h,'#203a48','#0a1b29'),col+'92');
  glow(u+51,h+47,53,col+'50');let image=deadActor(id);
  if(i===9)ctx.drawImage(image,u+2,h+14,112,68);
  else ctx.drawImage(image,u-15,h-25,135,123);
  text(foes[id][0]+(i<6?'':'   ·   Ур. '+peakRanks[i-6]),u+118,h+31,18,col,'left',true,true,true,382);
  text(tips[i],u+118,h+62,15,cream,'left',false,false,true,378)
 });
 center('Уровень противников растёт с юга на север. Врата открываются после победы над тремя стражами.',W/2,y+633,17,faint)
}
