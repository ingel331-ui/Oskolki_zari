'use strict';
// All four puzzles use the same keyboard and mouse paths. A paused world
// never advances combat, projectiles, buffs or any inventory timers here.
const runeNotes=[392,494,659],weights=[2,4,6,9,12],runeColors=['#74d9eb','#ffb356','#c7a0ff'];
function beginPuzzle(id){
 puzzle={id,time:0,input:[],last:-1,played:-1,lit:-1,flash:0,notes:[0,2,1,2],locks:[1,3,2],score:0,
  pos:0,wait:0,msg:'',aim:0};
 if(id===20)puzzle.wait=3.4;
 transition('puzzle')
}
function flashNote(i){
 puzzle.lit=i;puzzle.flash=.44;
 tone(runeNotes[i],runeNotes[i],.45,.085,'sine')
}
function updatePuzzle(dt){
 const p=puzzle;p.time+=dt;p.flash-=dt;
 if(p.id===20&&p.wait>0){
  let i=floor((p.time-.42)/.72);
  if(i>=0&&i<4&&p.played!==i){p.played=i;flashNote(p.notes[i])}
  p.wait=max(0,p.wait-dt)
 }
 if(p.id===23){
  p.pos=(p.pos+dt*(.31+.075*p.score))%1;
  p.wait=max(0,p.wait-dt)
 }
}
function runeWeight(){return puzzle.input.reduce((s,i)=>s+weights[i],0)}
function puzzleKey(k){
 if(k==='KeyR')return beginPuzzle(puzzle.id);
 if(k==='Space'||k==='Enter'){if(puzzle.id===23)puzzleMove(0);return}
 if(/^Digit[1-5]$/.test(k))puzzleMove(Number(k[5])-1)
}
function puzzleMove(i){
 if(mode!=='puzzle'||puzzle.wait>0)return;
 const p=puzzle;
 if(p.id===20&&i<3){
  flashNote(i);p.msg='';
  if(p.notes[p.input.length]!==i){p.input=[];p.msg='Неверная нота. Попробуйте с начала или повторите мелодию [R].';return}
  p.input.push(i);
  if(p.input.length===4)finishTrial(p.id)
 }else if(p.id===21&&i<5){
  if(p.input.includes(i))p.input=p.input.filter(n=>n!==i);else p.input.push(i);
  tone(180+i*43,209,.25,.055);
  if(runeWeight()===17)finishTrial(p.id)
 }else if(p.id===22&&i<3){
  p.locks[i]=(p.locks[i]+1)%4;
  const next=(i+1)%3;p.locks[next]=(p.locks[next]+1)%4;
  tone(470,120,.14,.04);
  if(p.locks.every(v=>!v))finishTrial(p.id)
 }else if(p.id===23&&i===0){
  p.wait=.28;
  if(abs(p.pos-[.62,.27,.77][p.score])<.105){
   p.score++;p.msg='Фитиль зажжён';tone(360,810,.32,.06);
   if(p.score===3)finishTrial(p.id)
  }else{p.msg='Искра прошла мимо. Дождитесь следующего круга.';tone(139,70,.23,.04)}
 }
}
function puzzlePanel(){
 const p=puzzle,[x,y]=panel(862,562,quests[p.id].name),cx=W/2;
 const hint=(s)=>center(s,cx,y+112,18,cream,false,false,782);
 const foot=(s,c=mint)=>center(s,cx,y+417,17,c,false,true,780);
 const row=(labels,active)=>{
  const w=labels.length===3?197:121;
  labels.forEach((s,i)=>button(cx+(i-labels.length/2)*w+5,y+335,w-10,52,(i+1)+'   '+s,()=>puzzleMove(i),active(i),p.wait>0))
 };
 if(p.id===20){
  hint('Запомните четыре вспышки. Повторите их кнопками или клавишами 1, 2, 3.');
  for(let i=0;i<3;i++){
   const u=cx+(i-1)*197,v=y+229,c=runeColors[i],lit=p.lit===i&&p.flash>0;
   glow(u,v,94,c+(lit?'c4':'33'));circle(u,v,63,'#0f2030',c,lit?4:1);
   circle(u,v,56,null,c+'85');
   if(i===0){diamond(u,v,34,lit?c:null,c);diamond(u,v,17,lit?cream:c)}
   if(i===1){
    for(let j=0;j<8;j++){let a=TAU*j/8;line(u+25*cos(a),v+25*sin(a),u+38*cos(a),v+38*sin(a),c,4)}
    circle(u,v,18,lit?cream:c)
   }
   if(i===2){circle(u,v,30,lit?cream:c);circle(u+11,v-7,24,'#0f2030');diamond(u+19,v-8,8,c)}
   if(lit)glow(u,v,82,c+'a6')
  }
  row(['Камень','Солнце','Месяц'],i=>p.flash>0&&p.lit===i);
  foot(p.wait?'Смотрите и слушайте…':p.msg||'Верных нот    '+p.input.length+' / 4',p.msg?'#ffafa0':mint)
 }else if(p.id===21){
  hint('Уравновесьте слиток весом 17 мер. Повторное нажатие убирает гирю.');
  let mass=runeWeight(),tilt=clamp((mass-17)*2,-25,25),v=y+184;
  line(cx,v-7,cx,v+106,sand,8);line(cx-58,v+106,cx+58,v+106,sand,7);
  line(cx-171,v-tilt,cx+171,v+tilt,'#dfb665',5);circle(cx,v,11,'#945128',sand,3);
  for(const d of [-1,1]){
   let u=cx+171*d,k=v+tilt*d;
   for(let e of [-1,1])line(u,k,u+e*73,k+86,'#c6a264',2);
   plate(u-73,k+68,146,34,'#182b31',sand);
   center(d<0?'17 мер':mass+' / 17',u,k+85,19,d<0?sand:cream,true,true);
   if(d<0)plate(u-38,k+42,76,24,'#c78932','#ffe482');
   else p.input.forEach((id,n)=>rect(u+19*(n-(p.input.length-1)/2)-8,k+66-weights[id]*2,16,weights[id]*2,mint))
  }
  row(weights.map(n=>n+' м.'),i=>p.input.includes(i));
  foot('На чаше   '+(p.input.map(i=>weights[i]).join('  +  ')||'нет гирь')+'      ·      '+(mass<17?'Не хватает '+(17-mass):'Лишний вес '+(mass-17)),mass>17?'#ffae97':mint)
 }else if(p.id===22){
  hint('Совместите три камня наверху. Кнопка вращает указанную пару на четверть оборота.');
  const v=y+233;
  glow(cx,v,143,'#907aff4a');
  for(let i=0;i<3;i++){
   const r=83-i*26,c=runeColors[i],a=p.locks[i]*PI/2-PI/2;
   circle(cx,v,r,null,c+'bb',2);
   for(let j=0;j<4;j++)diamond(cx+r*cos(j*PI/2),v+r*sin(j*PI/2),5,'#152634',c);
   diamond(cx+r*cos(a),v+r*sin(a),12,c,cream)
  }
  diamond(cx,v-100,7,sand);diamond(cx,v,8,cream);
  row(['Внеш. + сред.','Сред. + внутр.','Внутр. + внеш.'],()=>false);
  foot('Камней у метки    '+p.locks.filter(v=>v===0).length+' / 3')
 }else{
  hint('Поймайте искру в золотом окне. Щёлкните по кнопке или нажмите пробел.');
  const v=y+263,u=cx-302,goal=[.62,.27,.77][p.score];
  for(let i=0;i<3;i++){
   const h=cx+(i-1)*86;
   if(i<p.score)glow(h,y+185,50,'#ffd57694');
   diamond(h,y+185,21,i<p.score?sand:'#15272f',sand);diamond(h,y+185,9,i<p.score?cream:null,sand)
  }
  plate(u-3,v-12,610,24,'#050b18','#927553');
  rect(u+(goal-.105)*604,v-10,604*.21,20,'#e19b33');
  glow(u+p.pos*604,v,50,'#94fffecd');diamond(u+p.pos*604,v,17,'#a5ffed',cream);
  button(cx-168,y+321,336,54,'Поймать  [Пробел]',()=>puzzleMove(0),true,p.wait>0);
  foot(p.msg||'Зажгите все три фитиля')
 }
 rule(cx,y+450,696);
 button(cx-269,y+474,258,48,p.id===20?'Повторить  [R]':'Сначала  [R]',()=>beginPuzzle(p.id));
 button(cx+11,y+474,258,48,'Выйти  [Esc]',closePanel)
}
