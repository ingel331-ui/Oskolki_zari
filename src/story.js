'use strict';
// Pages unlock from the actual events. The order of guardian fights is free.
const belfry=points.find(p=>p.k==='bell');
let pageId='night',bookFromGate=false,readingIntro=false,bookTime=0,callPattern='',callMiss=false;
const leaves49={
 night:['ЗЕМЛЯ    /    НОЧНАЯ СМЕНА','03:17','city',[
  'Я дежурю на аварийной линии лифтов. До конца смены пять часов.',
  'Карточку дома № 6 держу под стеклом. Дом снесли ещё в мае.',
  'Семь лет назад из его лифта пропала моя младшая сестра Эвелин.',
  'В три семнадцать у меня на пульте загорается шестёрка.']],
 line:['ЗЕМЛЯ    /    ВЫЗОВ ИЗ КАБИНЫ','Не вешай трубку','city',[
  'Два коротких стука и один долгий. Наш с Эви пароль.',
  '— Ты ещё стучишь по столу, когда волнуешься? Братишка, это я.',
  '— Эви, отойди от дверей. Сейчас я тебя вытащу.',
  'Тянусь к кнопке. На пальцы ложится пеньковая верёвка. Звон.']],
 square:['ЗВОНЦЫ    /    ПЕРВЫЙ РАЗГОВОР','Чужие руки','village',[
  'У костра женщина греет мои ладони. На них чужие мозоли.',
  '— Я Нэрис. Здесь даже камни помнят тех, кто держал их до тебя.',
  'У огня можно сменить камень и перенять ремесло другого человека.',
  'Она снимает с моего рукава нитку и прячет её в карман.']],
 knock:['ЗВОНЦЫ    /    КОЛОКОЛ','Условный стук','bell',[
  'Два коротких, один долгий. Так мы с Эви стучали через стену,',
  'когда мама укладывала нас спать в разных комнатах.',
  'Колокол умолкает. Мне отвечают. Совсем близко.',
  'У дома с зелёной крышей Нэрис торопливо убирает руку с косяка.']],
 mail:['ЗВОНЦЫ    /    СОРВАННАЯ ПОЧТА','Недоставленное','village',[
  'Между депешами застрял старый конверт. «Маме. Квартира 31».',
  'Под клапаном нарисован смешной слон. У него четыре уха.',
  'Эви рисовала ему вторую пару, чтобы слышал под водой.',
  'Савва отдаёт мне письмо. — А ты, выходит, знаешь дорогу?']],
 grove:['ЯНТАРНАЯ РОЩА    /    ПАМЯТЬ ОСКОЛКА','Пуговица','grove',[
  'Из янтаря доносится голос девочки. «Дверь открылась, а за ней лес.',
  'Там был мальчишка. За пуговицу он отвёл меня к людям».',
  'На миг вижу синий горошек на белой пластмассе.',
  'Мама купила целый пакет таких пуговиц. По рублю за штуку.']],
 frost:['ЛАЗУРНЫЕ СКАЛЫ    /    ПАМЯТЬ ОСКОЛКА','Сорок четыре зарубки','frost',[
  'Подо льдом видна дверная рама. Почти у пола вырезано «Эвелин».',
  'Выше идут зарубки. По одной на зиму. Я насчитал сорок четыре.',
  'Последние давно на одной высоте.',
  'Сквозь лёд слышно, как взрослая женщина смеётся над этой шуткой.']],
 dusk:['СУМЕРЕЧНЫЙ ДОЛ    /    ПАМЯТЬ ОСКОЛКА','Шесть жил','dusk',[
  'Владычица сжимала в кулаке старую клеммную колодку.',
  'Вместо проводов в неё впаяны шесть золотых волосков.',
  '«Пока зовёшь, горит солнце. Когда на том конце отвечают,',
  'колокол тянет к себе человека. Оставь хоть кого-нибудь дома».']],
 truth:['ТРИ ОСКОЛКА    /    ГОЛОС ИЗ ЗВОНЦОВ','Как тебя здесь зовут?','bell',[
  'Из осколков тянется гудок. Я зажимаю их в ладонях.',
  '— Эвелин, как тебя здесь зовут? Я по всей долине тебя ищу.',
  '— Нэрис. Мне пятьдесят шесть, братишка. А тебе сколько?',
  'Мне тридцать. Первый раз в жизни я у неё младший.']],
 dawn:['НЕБЕСНАЯ ЦИТАДЕЛЬ    /    ПЕРВЫЙ РАССВЕТ','Работа диспетчера','dawn',[
  'В когтях Громокрыла обрывки шести золотых жил. Он погасил',
  'солнце, чтобы после меня колокол никого больше не утащил.',
  'Снимаю с колодки перемычку. Вызов отдельно, замок отдельно.',
  'Как учил мастер в депо. Теперь можно говорить, оставаясь на месте.']],
 home:['ЗВОНЦЫ    /    ПЕРВЫЙ РАЗГОВОР С ДОМОМ','На кухне','dawn',[
  '— Мам, — говорит Нэрис. — Я тогда вазу склеила. Она за шкафом.',
  'Семь лет я придумывал, как скажу матери, что нашёл Эвелин.',
  'А мама просто зовёт нас на кухню. И мы долго слушаем чайник.',
  'Когда связь гаснет, на колодке ещё пять огоньков. Кто-то ждёт.']],
 open:['ЗВОНЦЫ    /    ОБЩИЙ ВЫЗОВ','По одному, я записываю','city',[
  'Сначала я слышу прибой. Потом чей-то кашель. Кто-то считает вслух.',
  'Пять голосов наперебой спрашивают, умею ли я возвращать людей.',
  '— Пока только слушать. По одному, я записываю.',
  'Эвелин подвигает мне листок. На обороте наш домашний номер.']],
 light:['ПОСЛЕДНИЙ МАЯК    /    ПОСЛЕ РАССВЕТА','Запись до начала смены','frost',[
  'На маяке уцелела запись первого вызова. Я узнаю свой голос.',
  '«Эвелин, если ты меня слышишь, не заходи в лифт».',
  'Внизу стоит время отправки. Три шестнадцать. За минуту до звонка.',
  'Я этих слов ещё не говорил.']]
};
function pages49(){
 const pages=['night','line'];
 if(P.talk)pages.push('square');
 if(P.knock)pages.push('knock');
 if(P.completed.includes(1))pages.push('mail');
 for(const i of P.seals)pages.push(['grove','frost','dusk'][i]);
 if(P.seals.length===3)pages.push('truth');
 if(P.won)pages.push('dawn');
 if(P.answer)pages.push(P.answer===1?'home':'open');
 if(P.answer&&P.completed.includes(19))pages.push('light');
 return pages
}
const taleKeys=Object.keys(leaves49);
function taleUnread(key){return !P.seenTales.includes(taleKeys.indexOf(key))}
function rememberTale(key){
 if(taleUnread(key)){P.seenTales.push(taleKeys.indexOf(key));save()}
}
function readPage(id=null,intro=false){
 if(P.arena)return;
 const pages=pages49();
 pageId=pages.includes(id)?id:(pages.find(taleUnread)||pages.at(-1));
 bookFromGate=mode==='gate';readingIntro=intro;bookTime=0;transition('story');
 rememberTale(pageId);
 if(pageId==='night')wireChime()
}
function wireChime(){
 for(const [delay,length] of [[0,.16],[.24,.16],[.52,.76]])for(const [hz,gain] of [[699,.062],[1390,.017],[2125,.012]])tone(hz,hz*.996,length,gain,'sine',delay)
}
function turnPage49(d){
 const a=pages49(),i=a.indexOf(pageId)+d;
 if(i<0)return;
 if(i>=a.length||readingIntro&&i===2){finishPage49();return}
 pageId=a[i];rememberTale(pageId);bookTime=0;tone(348,207,.08,.025,'triangle')
}
function finishPage49(){
 if(readingIntro){zt=2.7;rememberTale('line')}
 readingIntro=false;transition(bookFromGate?'gate':'play');bookFromGate=false
}
function bellVisit(){
 callPattern='';callMiss=false;
 if(!P.knock)transition('rope');
 else if(P.won&&!P.answer)transition('answer');
 else {wireChime();readPage(P.answer?P.answer===1?'home':'open':P.seals.length===3?'truth':'knock')}
}
function knock49(symbol){
 if(mode!=='rope')return;
 if(callMiss){callPattern='';callMiss=false}
 callPattern+=symbol;let t=symbol==='.'?.23:.96;
 for(const hz of [699,1390])tone(hz,hz*.996,t,hz===699?.08:.02);
 if(callPattern.length<3)return;
 if(callPattern!=='..-'){callMiss=true;return}
 P.knock=true;refreshQuests();save();
 if(P.won&&!P.answer)transition('answer');else readPage('knock')
}
function resolveCall(i){
 if(!P.won||P.answer||mode!=='answer'||(i!==1&&i!==2))return;
 P.answer=i;wireChime();save();readPage(i===1?'home':'open')
}
function homecoming(){
 if(!P.won||!P.arena||mode!=='win')return;
 leaveCitadel();travel(camp);mark={...belfry};zone=camp.name;zt=2.5;
 notifyHero('Подойдите к колоколу на площади  ·  E')
}
function people49(){
 const final=P.answer===1,voices=P.answer===2;
 if(mode==='baker'){
  const safe=P.completed.includes(3);
  message('Яна  ·  Пекарь',final?['Говорят, у вас дома кипятят воду молнией.','Я бы свою печь на такую не променяла.','Эта хоть хлебом пахнет.']:voices?['Я видела, как ты записывал имена.','На сколько человек ставить тесто?']:safe?['Те, кого ты вывел из леса, уже здесь.','Торен сколотил им стол. Вроде маленький,','а за ужином вся деревня теснится вокруг него.']:['Каждую ночь я оставляю на прилавке хлеб.','Утром буханки целы. Люди боятся выйти из леса.','Помоги им добраться до Звонцов.'],closePanel,'До встречи',safe||P.answer?null:()=>watchQuest(3,true),'Показать задание «Снять осаду»')
 }else{
  const mail=P.completed.includes(1);
  message('Савва  ·  Почтальон',final?['А я ведь почти дошёл до вашей квартиры.','Дошёл до тридцатого дома и только там узнал,','что квартира и дом у вас разные вещи.']:voices?['Пять адресов без улиц и номеров?','Давай сюда. За такие письма мне и платят.']:mail?['Почитай, что нашлось между депешами.','Я столько лет носил это письмо.','У него даже уголки стали круглыми.']:['На обеих дорогах волки. Наш гонец спасся,','а вот сумки с письмами бросил.','Вернёшь почту? Там есть письмо в твой мир.'],closePanel,'До встречи',P.answer?null:mail?()=>readPage('mail'):()=>watchQuest(1,true),mail?'Прочесть письмо':'Показать задание «Сорванная почта»')
 }
}
function keeperDialogue(){
 const r=P.seals.length;
 let l=P.answer===1?['Мама сказала, что всё ещё хранит моё пальто.','Вот бы узнать, влезу ли я хотя бы в карман.']:P.answer===2?['Я записала все пять имён. А свой номер помню наизусть.','Когда будет следующий рассвет, позвоним маме.']:P.won?['Братишка, у нас хватит света на один разговор.','Подойди к колоколу. Помнишь, как мы стучали через стену?','Два коротких, один долгий.']:r===3?['Узнал меня? Сорок четыре зимы я ждала твоего голоса.','Я хотела поговорить. А колокол притащил тебя целиком.','Громокрыл услышал звон и унёс солнце в цитадель.','Врата на севере открыты. Верни нам утро, братишка.']:r?['В каждом осколке остался кусочек моей жизни.',P.knock?'Да, я ответила на твой стук. Скоро поймёшь почему.':'Ты всё ещё ищешь сестру? Мне надо кое в чём признаться.','Найди остальных стражей. Все три осколка откроют врата.']:['Ты в Звонцах. Я нашла тебя под колоколом.','Громокрыл унёс солнце. Наши посевы гибнут.','Три стража берегут осколки зари. В них ты услышишь Эвелин.','Сначала загляни в сундук справа, там припасы.'];
 if(!P.won&&r<3)l.push('Стражи рощи, скал и дола  ·  Ур. 20, 40 и 60.');
 if(!P.rune)l.push('За руну из часовни на юго-западе дам тебе 20 маны.');
 const dest=shrines.find((s,i)=>!P.seals.includes(i));
 message(P.seals.length<3?'Нэрис  ·  Хранительница':'Нэрис  ·  Эвелин',l,()=>{
  if(P.won&&!P.answer)mark={...belfry};else if(!P.won&&!P.tracked)mark={...dest};
  closePanel()
 },P.won?(P.answer?'До встречи':'Отметить колокол'):P.tracked?'Вернуться к заданию':r===3?'Отметить врата':'Отметить путь к стражу',P.rune===0?()=>{mark={...ruin};closePanel()}:null,'Отметить часовню')
}
// Pixel panoramas use the same palette and sprites as the playable village.
function taleArt(kind){
 return sprite('panorama49.'+kind,464,98,()=>{
  g.translate(-232,-88);
  const city=kind==='city',town=['dawn','village','bell'].includes(kind),pal={
   city:['#11152d','#224271','#bd7167','#fff0c7'],village:['#131b35','#4d4272','#e68a6a','#ffe29e'],
   bell:['#061729','#20445e','#56b4b1','#fff5b9'],grove:['#431d2b','#c54631','#ffbc53','#fff9ae'],
   dusk:['#1c1438','#63356c','#e56678','#ffe2af'],frost:['#142553','#226a93','#82e4e8','#ecffea'],
   dawn:['#633554','#f48956','#ffdf71','#fff2b9']
  }[kind];
  let sky=g.createLinearGradient(0,0,0,83);for(let j=0;j<3;j++)sky.addColorStop(j/2,pal[j]);
  box(sky,0,0,464,98);
  for(let i=0;i<112;i++)box(i%7?'#fff4bc99':'#ffe58b',R(464),R(60));
  let mx=city?308:285,my=kind==='dawn'?49:31;
  for(let j=6;j>0;j--)oval(pal[3]+'11',mx,my,12+7*j,12+7*j);
  oval(pal[3],mx,my,15,15);
  if(city)oval('#2b4461',mx-6,my-5,14,14);
  for(let i=0;i<62;i++){let x=R(465),y=12+R(51);box(i%2?'#ffeaa720':'#43325225',x,y,8+R(48),1+R(2))}
  if(city){
   for(let j=0;j<3;j++){
    for(let x=-5;x<465;){
     const w=16+floor(R(33)),y=round((j===0?44:j===1?35:29)+R(30)+20*sin(x*.013)**2);
     box(['#3e4059','#212b46','#0c192d'][j],x,y,w,98-y);
     if(j>0){box('#10192f',x+5,y-4,6,4);box('#10192f',x+11,y-12,1,13);box('#ff6844',x+11,y-13,1,1)}
     for(let u=x+2;u<x+w-3;u+=5)for(let v=y+3;v<98;v+=6){
      box(choose(['#e79343','#45607b','#18344d','#283851','#ffdda0','#74b4be','#051627','#122134']),u,v,3,4)
     }
     x+=w+R(6)
    }
   }
   for(let offset of [0,6,10]){
    for(let a=-1;a<465;a++){let t=(a-76)/305;box('#0b1625',a,10+offset+71*t*(1-t),2,1)}
   }
   for(let x of [76,381]){box('#071120',x-3,3,7,96);for(let y of [9,19]){box('#081425',x-16,y,33,3);for(let j of [-13,12])box('#061020',x+j,y-5,2,5)}}
   for(let i=0;i<220;i++){let x=R(464),y=R(100);ln('#b4dcff3d',x,y,x-2,y+6)}
  }else{
   for(let n=0;n<3;n++)for(let x=0;x<464;x++){
    let y=round(43+14*n+10*sin(x*.024+n)+7*sin(x*.038+n*9)+4*sin(x*.088)+R(2));
    box(['#50425e99','#28354acd','#192941'][n],x,y,1,98-y)
   }
   for(let i=0;i<90;i++){
    let x=R(465),h=R(28)+8,b=68+R(24);
    poly('#102335',x-h*.26,b,x,b-h,x+h*.26,b)
   }
   if(town){
    for(let i of [0,1,2,3]){
     let x=[13,319,95,387][i],y=[40,42,45,40][i];
     g.drawImage(homeImage(i),x,y,82,76)
    }
    g.drawImage(bellImage(),205,0,71,99);g.save();g.translate(241,54);g.scale(.78,.78);bellMetal(0,0);g.restore()
   }else{
    for(let j=0;j<2;j++)for(let i=0;i<7;i++){
     let x=j?470-i*20:i*20-15,y=94-i*4;
     g.drawImage(tree(kind==='grove'?1:kind==='frost'?2:3,i),x-43,y-86,86,103)
    }
    for(const [u,h] of [[194,13],[268,13],[231,32]])crystal(u,73,h,kind==='grove'?1:kind==='frost'?0:3)
   }
   for(let i=0;i<92;i++)box('#ffdb84',R(465),70+R(28),1,1)
  }
  let tint=g.createLinearGradient(0,72,0,98);tint.addColorStop(0,'#08182300');tint.addColorStop(1,'#08171f');box(tint,0,72,464,26)
 })
}
function storyPanel(){
 const [tag,name,kind,lines]=leaves49[pageId],a=pages49(),index=a.indexOf(pageId);
 const x=W/2-478,y=H/2-322,c=W/2;
 rect(0,0,W,H,'#040a14bf');plate(x,y,956,644,'#08171f','#ba9256',10);
 ctx.drawImage(taleArt(kind),x+14,y+14,928,196);
 for(let j=0;j<31;j++){
  const l=x+26+(j*113+bookTime*6)%893,u=y+33+((j*41+bookTime*(kind==='city'?24:-9))%147+147)%147;
  rect(l,u,2,kind==='city'?5:2,kind==='city'?'#9ed4ff60':'#fff2b792')
 }
 plate(x+26,y+26,readingIntro?145:186,34,'#081421d9','#a7814a',6);
 center(readingIntro?'ПРОЛОГ   '+(index+1)+' / 2':'ИСТОРИЯ    '+(index+1)+' / '+a.length,x+(readingIntro?98:119),y+44,15,sand,false,true);
 button(x+883,y+26,43,36,'×',finishPage49);
 center(tag,c,y+226,15,mint,false,true);
 center(name,c,y+270,37,cream,true,true,877);rule(c,y+304,440);
 for(let j=0;j<4;j++)text(lines[j],x+62,y+349+40*j,24,cream,'left',true,false,true,830);
 line(x+50,y+516,x+906,y+516,grad(x+50,0,x+906,0,'#91673825','#c5a35c','#91673825'));
 button(x+52,y+544,177,47,'←  Назад',()=>turnPage49(-1),false,index===0);
 button(c-168,y+544,260,47,readingIntro?'Пропустить  [Пробел]':'Закрыть  [Пробел]',skipTalk);
 button(x+641,y+544,263,47,index===a.length-1?(readingIntro?'Войти в Звонцы':'К игре'):pageId==='night'?'Снять трубку':'Дальше  →',()=>turnPage49(1),true);
 center(readingIntro?'Enter   Продолжить       Esc   Пропустить пролог':'←   →   Листать       C   Закрыть',c,y+616,15,sand)
}
function callPanel(){
 const reply=mode==='answer',c=W/2,[x,y]=panel(786,530,reply?'Один разговор':'Деревенский колокол');
 ctx.drawImage(taleArt(reply?'dawn':'bell'),x+21,y+97,744,157);
 if(reply){
  center('— Света хватит на один короткий разговор, — говорит Эвелин.',c,y+293,22,cream,true);
  center('Я помню наш номер. Но на колодке уже мигают пять ламп.',c,y+327,21,cream,true);
  center('Выбор сохранится. Нажмите Esc, чтобы решить позже.',c,y+375,17,sand);
  button(c-337,y+418,322,54,'1  ·  Позвонить маме',()=>resolveCall(1));
  button(c+15,y+418,322,54,'2  ·  Принять пять вызовов',()=>resolveCall(2))
 }else{
  center('Я узнал бы стук Эви через стенку даже во сне.',c,y+288,22,cream,true);
  center(callMiss?'Звук оборвался. Попробуйте ещё раз.':'Повторите пароль. Два коротких удара и один долгий.',c,y+326,18,callMiss?'#ff956b':mint);
  for(let i=0;i<3;i++){
   let u=c+(i-1)*65,col=callMiss?'#ff9674':sand;
   if(!callPattern[i])circle(u,y+373,7,null,faint,2);
   else if(callPattern[i]==='.')circle(u,y+373,8,col);
   else rect(u-21,y+368,42,10,col)
  }
  button(c-308,y+411,294,50,'1  ·  Короткий удар',()=>knock49('.'));
  button(c+14,y+411,294,50,'2  ·  Долгий удар',()=>knock49('-'));
  center('Нажмите 1 или 2 либо щёлкните по кнопке',c,y+491,16,faint)
 }
}
function storyKeys(k){
 if(mode==='story'){
  if(k==='KeyC')finishPage49();
  else if(['Enter','ArrowRight'].includes(k))turnPage49(1);
  else if(k==='ArrowLeft')turnPage49(-1)
 }else if(k==='Digit1'||k==='Digit2'){
  if(mode==='rope')knock49(k==='Digit1'?'.':'-');
  else resolveCall(+k[5])
 }
}
