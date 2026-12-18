'use strict';
// Eight bearings, clockwise from north. Keep the last step when the keys are released.
function turnHero(x,y){
 if(!x&&!y)return;
 P.heading=(round(atan2(x,-y)*4/PI)+8)%8;
 P.face=P.heading>4?-1:1
}
function aimHero(a){
 P.a=a;turnHero(cos(a),sin(a));P.attackDir=P.heading
}
function playerPose(){
 const dash=P.step>0,act=dash?0:P.swing>.14?3:P.swing>.07?1:P.swing>0?2:0;
 const heading=act?P.attackDir:P.heading,view=min(heading,8-heading);
 const frame=dash?10:act?0:P.walk?2+floor(P.walk*2)%8:sin(tick*3.3)>.35?1:0;
 return {view,flip:heading>4?-1:1,image:heroSprite(kit().art,view,frame,act)}
}
// Draw each view separately. The far arm and weapons are behind the cloak
// on northward steps. The front and rear of the hood have different silhouettes.
function heroSprite(type,view,frame,act){
 return painting('hero.'+type+'.'+view+'.'+frame+'.'+act,108,100,2,(a,r,poly,line,oval,grad)=>{
  const archer=type==='ranger',mage=type==='necro',knight=type==='hero';
  const [shade,mid,lit,edge,gem]=archer?['#0b2427','#106145','#32a26b','#99df8b','#c5fa79']:
   mage?['#271735','#603888','#a16cca','#dec2ff','#5effcd']:['#3e1525','#a1242b','#e24936','#ffa069','#8deaff'];
  const ink='#100e18',brass='#c58a43',sun='#ffe2a0',white='#f4fcff';
  const rear=view<=1,profile=view===2,diag=view===1||view===3;
  const dx=[0,.7,1,.7,0][view],dy=[-1,-.71,0,.71,1][view],dash=frame===10;
  const ph=(frame-2)*PI/4,walk=frame>=2,step=walk?sin(ph):0,kick=walk?cos(ph):0;
  const lift=dash?1.7:walk?1.25*kick*kick:frame*.72;
  const lean=dx*(dash?5:walk?1.3:0),sway=step*(1-dx*.7),cx=lean+sway;
  const metal=(x,y,w)=>grad(x,y,x+w,y+2,'#1b2537','#657c90','#e8eee5','#9eaeb5','#42566e','#243246');
  const leather=(x,y,w)=>grad(x,y,x+w,y+1,'#321e1d','#8e4d2c','#c0854c','#593020','#26171a');
  function stud(x,y,s=1){oval('#57351e',x,y,s+.4,s+.4);oval(sun,x-.2,y-.2,s,s)}
  function crystal(x,y,w,c=gem){
   let h=w*1.48,l=a.createRadialGradient(x,y,0,x,y,w*2.7);
   l.addColorStop(0,c+'ba');l.addColorStop(1,c+'00');oval(l,x,y,w*2.7,w*2.7);
   poly(ink,x-w-1,y,x,y-h-1,x+w+1,y,x,y+h+1);
   poly(c,x-w,y,x,y-h,x+w,y,x,y+h);
   poly('#0053647a',x,y-h,x+w,y,x,y+h,x-1,y);
   line(white,.77,x-w*.78,y,x,y-h*.87,x+w*.43,y-h*.31)
  }
  // Far and near legs cross in profile, with the heel lifted on the return.
  function boot(d){
   const front=d*step,up=max(0,kick*d),base=d*(diag?7.45:profile?2.7:6.5),x=base+front*(diag?6:9)*dx;
   let y=-2+front*4.4*dy+d*dx*1.35-up*4.2,toe=dx*3+d*(1-dx);
   let k=base+dx*(front*4+up*5);
   line(ink,9,base,-23,k,-13-up*3,x,y-1);
   line('#644132',6,base,-22,k,-13-up*3,x,y-2);
   oval(ink,x+toe,y+1,5.2+dx,2.9);
   oval('#52372d',x+toe,y,4.6+dx,2.4);
   line('#c8955c',.85,x-3+toe,y,x+toe,y-1,x+3+toe,y);
   a.save();a.translate(x,y);a.rotate((k-x)*.067);
   poly(metal(-4,-9,9),-4,-12,0,-14,4,-12,3,-3,0,-1,-3.5,-3);
   line(brass,1.1,-4,-11,0,-10,4,-11);
   line('#283345',1.1,-3,-5,0,-4,3,-5);
   if(rear)line('#563626',1.4,-3,-7,3,-7);
   a.restore()
  }
  // Flowing cape with lit piping, centre seam and deep folded pleats.
  function cape(){
   let w=knight?13:11,x=-dx*(walk?15:10)+step*2,y=(mage?-5:-12)+(walk?1.3:0),b=15-dx*3;
   if(dash){x-=dx*6;y-=3}
   const cloak=grad(-16,-22,13,-25,shade,mid,lit,mid,shade,mid,shade);
   poly(ink,-w,-44,w,-44,w-1,-30,x+b+2,y-1,x+b-5,y+1,x+1,y-1,x-6,y+2,x-b-3,y-1,-w-1,-32);
   poly(cloak,-w,-43,w,-43,w-2,-30,x+b,y-2,x+b-5,y,x+1,y-2,x-6,y+1,x-b-2,y-2,-w,-32);
   for(let j=-2;j<=2;j++){
    let u=x+j*5.2;
    poly('#100b1e73',j*3,-40,u+2,y-4,u-2,y-4);
    line('#ffffff25',.8,j*3-1,-36,u-2,y-5)
   }
   line(brass,1,-w+1,-42,-w+1,-32,x-b,y-3,x-6,y-1,x+1,y-4,x+b-5,y-2,x+b-1,y-3,w-3,-30);
   line(sun,.6,-w+1,-41,-w+1,-32,x-b,y-3,x-6,y-1);
   if(!archer&&rear){
    let u=x*.43;
    line('#160d1c',2.7,u,-36,u-5,-29,u,-20,u+5,-29,u,-36);
    line(brass,1.25,u,-36,u-5,-29,u,-20,u+5,-29,u,-36);
    line(sun,.85,u-8,-32,u,-28,u+8,-32);
    if(mage){line(sun,1,u,-26,u,-16);oval(sun,u,-14,.83,.83)}
    crystal(u,-29,2.25)
   }
  }
  function quiver(){
   a.save();a.translate(rear?-4:-9,-36);a.rotate(rear?-.49:-.38);
   for(let i=-1;i<=1;i++){
    let x=i*2.35,y=-21-abs(i)*1.5+(i===0?-5:0);
    line('#271b1c',2,x,-7,x+i*1.6,y);
    line('#ffce81',.85,x,-7,x+i*1.6,y);
    let k=x+i*1.6;
    poly('#cbe9c5',k,y-1,k-1.5,y+1,k-1.3,y+6,k,y+5,k+1.3,y+6,k+1.4,y+1);
    line('#417c54',.8,k,y,k,y+5.3)
   }
   poly(ink,-5.3,-13,5.3,-13,4,12,0,15,-4,12);
   poly(leather(-5,-9,10),-4.5,-12,4.5,-12,3,12,0,13,-3,12);
   for(let y of [-12,-9,8,11])line(y===-12?sun:brass,1.3,-4,y,0,y+.6,4,y);
   line('#41261e',1.4,-3,-6,3,1,-3,6);stud(0,0);a.restore()
  }
  function coat(){
   const w=knight?12:10,h=mage?-6:-14;
   let tunic=grad(-11,-17,10,-19,shade,mid,lit,shade,mid,shade);
   poly(ink,-w,-43,w,-43,w-2,-25,w+3,h,0,h-1,-w-3,h);
   poly(tunic,-w+1,-41,w-1,-41,w-3,-25,w+1,h-1,3,h-3,0,h-1,-w-1,h-1);
   for(let i=-2;i<=2;i++)line(i===0?brass:shade,1,i*3,-28,i*5,h-2);
   poly(knight?metal(-12,-35,25):grad(-10,-43,9,-26,mid,'#53362d','#161928'),-w,-42,0,-46,w,-42,w-2,-25,0,-22,-w+2,-25);
   for(let i=0;i<3;i++){
    let y=-39+i*4;
    line(ink,2.5,-w+1,y,dx*4,y+5,w-1,y);
    line(i===0?sun:brass,1,-w+1,y-1,dx*4,y+4,w-1,y-1)
   }
   line('#392018',5,-w+1,-25,0,-23,w-1,-25);
   line(brass,1,-w+1,-26,0,-24,w-1,-26);stud(dx*6,-24,1.6);
   crystal(dx*6,-38,2.35)
  }
  function shoulder(x,y,d){
   a.save();a.translate(x,y);a.scale(d*(profile?.9:1),1);
   for(let i=1;i>=0;i--){
    let k=i*4.4;
    poly(ink,-6,k,0,k-5,6,k-3,8,k+4,2,k+6,-6,k+3);
    poly(metal(-6,k,14),-5,k,0,k-4,5,k-2,7,k+3,2,k+5,-5,k+2);
    line(brass,1,-5,k+2,2,k+5,7,k+3);
    line('#f5fcff',.68,-4,k,0,k-3,4,k-2);stud(3,k+1,.65)
   }
   a.restore()
  }
  function shield(x,y){
   a.save();a.translate(x,y);a.scale(rear?.69:profile?.64:1,1);
   poly(ink,-11,-7,0,-12,11,-7,9,7,0,15,-9,7);
   poly(metal(-10,0,21),-10,-6,0,-11,10,-6,8,6,0,13,-8,6);
   poly(rear?'#563023':mid,-8,-5,0,-9,8,-5,6,5,0,11,-6,5);
   line(brass,1.2,0,-8,0,9);line(sun,1,-7,-4,0,-1,7,-4);
   if(rear)line(ink,2,-6,3,5,-2);else crystal(0,0,2.55,sun);
   a.restore()
  }
  function weapon(x,y){
   a.save();a.translate(x,y);
   if(archer){
    // The resting bow is empty. The projectile renderer draws each shot once.
    a.rotate(act?(view-2)*.14:(rear?.045:.13)+step*.036);
    let reach=act?9:7.2;
    for(let d of [-1,1]){
     line('#180f18',3.9,0,0,-.4,7*d,-3,14*d,-reach,20*d,-reach+1,23*d);
     line('#a8602b',2.35,0,0,-.4,7*d,-3,14*d,-reach,20*d,-reach+1,23*d);
     line('#ffe39d',1.1,.6,0,.25,7*d,-2.4,14*d,-reach+.6,20*d,-reach+1,23*d);
     line('#faf2cd',.59,-reach,21*d,act===3?-18:-reach-1,0);
     line(sun,1.5,-2,12*d,-.6,12.5*d);stud(-reach+1,22*d,.8)
    }
    line('#3a2119',3.2,0,-4,0,4);
    line(brass,1,-1,-4,1,-4);line(brass,1,-1,4,1,4)
   }else if(mage){
    a.rotate(act?.21+dx*.59:.08+step*.048);
    line(ink,4,0,20,0,-29);line('#8f5b38',2.2,0,19,0,-28);line(sun,.67,-.6,17,-.6,-22);
    for(let d of [-1,1]){
     line('#422d27',3,0,-18,6*d,-25,6*d,-33);
     line(sun,1.35,0,-18,5.7*d,-25,6*d,-33)
    }
    for(let j of [-18,-16,16,18])line(brass,1,-1.6,j,1.6,j);
    crystal(0,-29,4.8)
   }else{
    let tilt=act?[0,.74+dx*.57,1.14+dx*.75,-.09+dx*.22][act]:.35+dx*.14+step*.04;
    a.rotate(tilt);if(act&&dx>.6)a.scale(1,1-.19*dx);
    line('#1d101a',4,0,6,0,-10);line('#ac6334',2,0,6,0,-10);stud(0,7,1.45);
    poly(ink,-3.8,-6,-3.4,-27,0,-36,3.4,-27,3.8,-6);
    poly(metal(-3,-18,7),-3,-6,-2.4,-27,0,-34.5,2.4,-27,3,-6);
    line(white,1,-2.8,-7,-2.3,-27,0,-34);
    line(gem,1,0,-10,0,-29);
    line('#613c28',4,-6,-9,0,-6,6,-9);line(sun,1.35,-6,-10,0,-7,6,-10);crystal(0,-7,1.8)
   }
   a.restore()
  }
  function arm(d){
   const near=d>0,side=profile?d*5:d*(knight?13:12)-dx*1.4;
   const elev=near&&act?(rear?-8:-7):0;
   let x=near?(act?17+dx*6:18+dx*1.4)+step*dx*2:profile?-10-step*3:-15-dx*3;
   if(near&&archer)x+=rear?3.4:1.4;
   if(near&&knight&&act)x-=dx*3;
   let y=near?-26+step*1.6+elev:-25-step*2.4;
   if(archer&&act&&!near&&!rear){x=dx*4;y=-34}
   if(archer&&act&&near)y+=dy*3;
   let armX=side+3*d+(profile?3:0),armY=-32+elev*.4;
   line(ink,8,side,-41,armX,armY,x,y);
   line('#633f31',6,side,-41,armX,armY,x,y);
   line('#70879a',5.6,armX,armY,x,y);
   line('#f0eee2',1.1,armX-1,armY,x-1,y);
   if(near)weapon(x,y);
   oval(ink,x,y,3.85,3.7);oval('#895732',x-.5,y-.6,2.9,2.55);
   line('#da9f56',.9,x-2,y-1,x,y-2,x+1.7,y-1);
   shoulder(side,-43+(profile?4:0),d);
   if(knight&&!near)shield(x-1,y-.5)
  }
  function head(){
   a.save();a.translate(dx*(view===1?4:2),-53);
   const mask=grad(-10,-9,11,6,lit,mid,shade,mid,shade);
   if(knight){
    oval(ink,0,0,10.7,11.65);oval(metal(-10,-1,20),0,-.4,9.8,10.8);
    if(rear){
     line('#223042',2.7,-9,3,-4,6,4,6,9,3);line(brass,1,-9,2.6,-4,5,4,5,9,2.6);
     line('#f9f4de',.9,-2-dx*6,-9,-3-dx*5,-3,-3-dx*5,4);
     for(let d of [-1,1])stud(d*6,3.8,.58);
     if(diag){
      poly('#16121d',5,1,10,-3,9,4,6,7);
      line(sun,1,5,0,10,-3);line(gem,.94,7,2,9,.6)
     }
    }else{
     let c=dx*8;
     poly('#18202b',c-9,-2,c,0,10,-3,9,4,c+2,10,c-5,7);
     line(brass,1.3,c-10,-2,c,.3,10,-3);
     line(white,1.4,c-2,-9,c,0,c+1,8);
     line(gem,1.3,c-1,2,c-6,1);
     if(!profile)line(gem,1.3,c+2,2,c+5,1);
     for(let j=1;j<=3;j++)line('#9aa3af',.66,c-2*j,4,c-2*j+.6,6)
    }
    const tail=-15-6*dx+step*2;
    poly(ink,4,-9,0,-17,-8,-18,tail,-12,tail-2,-3,tail+4,-7,-7,-9,0,-6);
    poly(grad(-6,-18,-7,-5,'#ffc177','#e53e2c','#641320'),3,-10,0,-16,-8,-17,tail+1,-12,tail,-5,tail+4,-9,-7,-11,0,-7);
    line('#ffca82',.88,0,-15,-8,-16,tail+2,-12);stud(0,-10,1.2)
   }else{
    if(mage)for(let d of [-1,1]){
     let w=d<0?-16:16-dx*3;
     poly(grad(0,-16,0,1,'#fff5ce','#b19165','#462b32'),5*d,1,w,-7,w+d,-17,w-4*d,-8,5*d,-6);
     line('#d5b579',.85,w+d,-16,w-4*d,-8,5*d,-5)
    }
    // A separate cowl overlaps the cape. The highlights follow the hood seam.
    poly(ink,-13,9,-11,-4,-7,-10,0,-14,7,-11,11,-5,12,7,7,11,-1,14,-10,12);
    poly(mask,-12,8,-10,-4,-6,-10,0,-13,7,-10,10,-4,11,7,5,10,-1,12,-9,10);
    line(lit,1.2,-11,5,-9,-4,-6,-9,0,-12,6,-10);
    line(edge,.52,-9,-4,-6,-9,0,-12,5,-10);
    if(rear){
     let ridge=-dx*7;
     poly(grad(-2,-12,6,8,lit,mid,shade),-9,0,-6,-8,0,-12,7,-8,10,1,9,5,ridge,10,-9,5);
     poly('#0d0c193e',ridge,9,2,-10,9,-4,10,4);
     line('#110e1be6',1.7,-11,5,ridge,10,10,5);
     line(edge,.83,-11,4,ridge,9,9,4);
     line('#efffda70',.64,ridge,6,ridge+1,-2,0,-11);
     line(brass,.8,-9,10,0,12,8,9);
     if(diag){
      poly('#121622',8,-5,11,-2,12,6,8,9,6,9,8,3);
      line(brass,1,5,-9,8,-4,8,3,6,8);
      if(archer){poly('#c38456',8,-2,11,0,12,3,8,4);line('#d37b35',1.5,7,-3,7,4,5,10);line(mid,2.5,10,4,9,7)}
      else{poly('#c2a07e',8,-2,11,0,11,4,8,6);oval(ink,10,1,1.55,1.85);oval(gem,10,1,.8,.8)}
     }
    }else{
     let x=dx*5.9,w=8-dx*2.2;
     poly('#14101b',x-w-1,6,x-w,-3,x,-8,x+w,-3,x+w,7,x,10);
     line(brass,1.1,x-w-2,7,x-w,-3,x,-9,x+w,-3,x+w,6);
     if(mage){
      oval('#996e54',x,1,w*.85,7);oval('#e7d4b0',x,.2,w*.78,5.8);
      poly('#cab28c',x-4,4,x+4,3,x+3,8,x-3,8);
      for(let d of [-1,1]){
       if(profile&&d>0)continue;
       let u=x+d*(profile?0:2.9);
       oval(ink,u,1,2.25,2.1);oval(gem,u+.25,1,1.1,.97)
      }
      line('#301d22',1,x+dx,3,x-1+dx,5);
      for(let i=-2;i<=2;i++)line('#392a27',.6,x+i*1.35,6,x+i*1.35,8)
     }else{
      oval(grad(x-w,-4,x+w,1,'#72391f','#e0a16b','#9c5533'),x,1,w-.9,7);
      for(let d of [-1,1]){
       if(profile&&d>0)continue;
       let u=x+d*(profile?0:3);
       line('#391d19',1.7,u-d,-1,u+2*d,-2);oval('#d4fea2',u,0,1,.74)
      }
      poly(mid,x-w,2,x+1,3,x+w,1,x+w-1,7,x,10,x-w+1,6);
      line(lit,.8,x-w,2,x+1,3,x+w,1);
      let h=x-w+.7;line('#b95426',2.2,h+1,-5,h,2,h+1,8,h,11);line('#f99d4b',.76,h+1,-4,h+1,6,h,9);
      if(!profile)line('#c06027',1.7,x+w-1,-4,x+w,7)
     }
    }
   }
   a.restore()
  }
  if(view===3){boot(1);boot(-1)}else{boot(-1);boot(1)}
  a.translate(cx,-lift);
  if(rear){
   arm(-1);arm(1);coat();cape();
   if(archer){line(ink,4.8,10,-43,-10,-24);line('#966137',3.1,10,-43,-10,-24);line('#dbab69',.7,10,-44,-10,-25);quiver()}
   head()
  }else{
   cape();if(archer)quiver();
   if(profile)arm(-1);
   coat();if(!profile)arm(-1);arm(1);head()
  }
 })
}
