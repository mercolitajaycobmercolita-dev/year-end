(() => {
  'use strict';
  const canvas = document.querySelector('#scene');
  const ctx = canvas.getContext('2d');
  const $ = s => document.querySelector(s);
  const W = 1440, H = 900, TAU = Math.PI * 2;
  let seed = 49731;
  function random() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  const range = (a,b) => a + random() * (b-a);
  const pick = a => a[Math.floor(random()*a.length)];
  function poly(c, pts, fill, stroke, width=1) {
    c.beginPath(); pts.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y)); c.closePath();
    if(fill){c.fillStyle=fill;c.fill();} if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function line(c,pts,color,width=1) {
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function ellipse(c,x,y,rx,ry,color) {c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);c.fillStyle=color;c.fill();}
  function glow(c,x,y,r,color,alpha=1) {
    c.save();c.globalAlpha=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  function layer() {const a=document.createElement('canvas');a.width=W*1.5;a.height=H*1.5;const c=a.getContext('2d');c.scale(1.5,1.5);return [a,c];}
  const [sky,sk] = layer(), [neighborhood,v] = layer();
  const windows = [], bulbs = [];
  const skyGradient=sk.createLinearGradient(0,0,0,620);
  [[0,'#10172e'],[.34,'#233253'],[.65,'#49506e'],[.86,'#a46a72'],[1,'#d29277']].forEach(([p,c])=>skyGradient.addColorStop(p,c));
  sk.fillStyle=skyGradient;sk.fillRect(0,0,W,H);
  glow(sk,1120,260,220,'#8876a24a');
  // A thin crescent and scattered stars sit behind the celebration.
  for(let i=0;i<260;i++) {const x=range(0,W),y=range(0,430),r=range(.35,1.35);ellipse(sk,x,y,r,r,pick(['#ffdfab99','#dbe7ff99','#f5f0dfbb']));}
  for(let i=0;i<18;i++){const x=range(12,W-12),y=range(15,340);line(sk,[[x-3,y],[x+3,y]],'#e8e5d99c');line(sk,[[x,y-3],[x,y+3]],'#e8e5d99c');}
  glow(sk,1185,135,68,'#f9d7a333');ellipse(sk,1185,135,25,25,'#f8dca5');ellipse(sk,1196,126,24,24,'#202d4c');
  function hills(y,amp,color,phase){let pts=[[0,H],[0,y]];for(let x=0;x<=W;x+=12)pts.push([x,y+Math.sin(x/125+phase)*amp+Math.sin(x/51+phase)*amp*.23]);pts.push([W,H]);poly(sk,pts,color);}
  hills(423,26,'#343a59',1);hills(447,20,'#303952',3);hills(470,15,'#293449',1);
  // Distant homes and their warm windows.
  for(let x=-15;x<W;x+=range(22,44)){
    const base=range(479,499),h=range(13,32),w=range(19,34);
    poly(sk,[[x,base],[x,base-h],[x+w,base-h],[x+w,base]],pick(['#424258','#454558','#3c4055']));
    poly(sk,[[x-3,base-h],[x+w*.48,base-h-10],[x+w+3,base-h]],'#30364d');
    for(let j=0;j<3;j++)if(random()>.22)sk.fillStyle=pick(['#e6aa68','#f5c57d','#a98161']),sk.fillRect(x+4+j*8,base-h+5,3,5);
  }
  // The street and the paving establish a continuous foreground.
  const ground=v.createLinearGradient(0,515,0,H);ground.addColorStop(0,'#465063');ground.addColorStop(.42,'#555365');ground.addColorStop(1,'#292f43');v.fillStyle=ground;v.fillRect(0,503,W,397);
  poly(v,[[0,610],[1440,607],[1440,697],[0,708]],'#68616a');
  poly(v,[[0,675],[1440,664],[1440,681],[0,694]],'#998078');
  line(v,[[0,693],[1440,680]],'#c49a7e',2);
  // Paving seams recede toward the neighborhood.
  for(let x=-700;x<2200;x+=62)line(v,[[720+(x-720)*.40,690],[x,900]],'#89808a30',1);
  for(const y of [705,723,747,779,821,875])line(v,[[0,y],[W,y-9]],'#a3959630',1);
  for(let i=0;i<340;i++){const x=range(0,W),y=range(700,900);ellipse(v,x,y,range(.5,2.5),.55,pick(['#d4b29432','#191f3435','#d2b08b28']));}
  function windowPane(x,y,w,h,style=0){
    v.fillStyle='#262c3b';v.fillRect(x-3,y-3,w+6,h+6);
    const g=v.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#fff0ae');g.addColorStop(.55,style?'#ffb758':'#f5bd70');g.addColorStop(1,'#cf783f');v.fillStyle=g;v.fillRect(x,y,w,h);
    v.fillStyle='#ad683e88';v.fillRect(x,y+h*.76,w,h*.24);
    line(v,[[x+w*.5,y],[x+w*.5,y+h]],'#6c4d43',2);line(v,[[x,y+h*.53],[x+w,y+h*.53]],'#795344',1.5);
    line(v,[[x-3,y+h+3],[x+w+3,y+h+3]],'#aa8170',3);
    windows.push({x:x+w/2,y:y+h/2,r:Math.max(w,h)*1.65});
  }
  const homes=[
    {x:-54,y:650,w:232,h:112,d:35,wall:'#775764',side:'#514555',roof:'#3b3e57',type:0},
    {x:192,y:636,w:219,h:130,d:42,wall:'#a37662',side:'#70554e',roof:'#424456',type:1},
    {x:452,y:651,w:225,h:145,d:38,wall:'#738283',side:'#485b68',roof:'#353e53',type:2},
    {x:727,y:643,w:226,h:126,d:39,wall:'#aa806b',side:'#705756',roof:'#414256',type:0},
    {x:1000,y:650,w:217,h:146,d:42,wall:'#8b6870',side:'#604c58',roof:'#3e4054',type:1},
    {x:1255,y:641,w:230,h:123,d:37,wall:'#778684',side:'#50616a',roof:'#394357',type:2}
  ];
  function house(h){
    const {x,y,w,d,wall,side,roof,type}=h, top=y-h.h;
    ellipse(v,x+w*.52+d*.4,y+4,w*.62,10,'#24263870');
    poly(v,[[x,top],[x+w,top],[x+w,y],[x,y]],wall);
    poly(v,[[x+w,top],[x+w+d,top-21],[x+w+d,y-21],[x+w,y]],side);
    for(let yy=top+9;yy<y;yy+=11)line(v,[[x,yy],[x+w,yy]],'#302b3825',1);
    if(type===0){
      const ridge=top-37;
      poly(v,[[x-10,top+2],[x+w*.49,ridge],[x+w+10,top+2]],wall);
      poly(v,[[x+w*.49,ridge],[x+w*.49+d,ridge-21],[x+w+d+10,top-19],[x+w+10,top+2]],roof);
      poly(v,[[x-12,top+1],[x+w*.49,ridge-4],[x+w+12,top+1],[x+w+8,top+6],[x+w*.49,ridge+2],[x-8,top+6]],'#30394c');
      for(let k=1;k<7;k++){const t=k/7;line(v,[[x-8+(w*.49+8)*t,top+1-38*t],[x-8+(w*.49+8)*t+8,top+1-38*t]],'#9b7b7450',1);}
      // Warm trim along the gable and a chimney above the roof.
      line(v,[[x-7,top],[x+w*.49,ridge-1],[x+w+7,top]],'#c09a82',2);
      poly(v,[[x+w*.72,top-22],[x+w*.72,top-43],[x+w*.72+12,top-43],[x+w*.72+12,top-18]],'#74585a');
      line(v,[[x+w*.72-2,top-43],[x+w*.72+15,top-43]],'#b38b78',3);
      windowPane(x+w*.44,top-21,23,17);
    } else {
      poly(v,[[x-8,top],[x+w+6,top],[x+w+d+6,top-23],[x+d-8,top-23]],roof);
      poly(v,[[x-8,top],[x+w+6,top],[x+w+6,top+7],[x-8,top+7]],'#343b4c');
      line(v,[[x-8,top],[x+w+6,top],[x+w+d+6,top-23]],'#91a0a2',1.5);
      if(type===2){poly(v,[[x+12,top-3],[x+12+d,top-24],[x+w*.58+d,top-24],[x+w*.58,top-3]],'#344961');for(let k=1;k<5;k++)line(v,[[x+12+(w*.58-12)*k/5,top-3],[x+12+d+(w*.58-12)*k/5,top-24]],'#75849b');}
      if(type===2){line(v,[[x-4,top+7],[x+w+3,top+7]],'#7bd1cd',1.7);glow(v,x+w*.5,top+7,48,'#6fc7c62b');}
      if(type===1){for(let k=0;k<9;k++)line(v,[[x+8+k*(w-16)/8,top-2],[x+d+8+k*(w-16)/8,top-22]],'#79738270',1);}
    }
    const doorX=x+w*.46, doorY=y-52;
    v.fillStyle='#373b47';v.fillRect(doorX-3,doorY-3,29,55);v.fillStyle='#6f5348';v.fillRect(doorX,doorY,23,52);
    v.fillStyle='#edb573';v.fillRect(doorX+5,doorY+5,13,22);line(v,[[doorX+11,doorY+5],[doorX+11,doorY+27]],'#795440');ellipse(v,doorX+18,doorY+34,1.8,1.8,'#ffdb8a');
    windowPane(x+16,y-48,Math.min(42,w*.19),30);windowPane(x+w*.72,y-48,Math.min(42,w*.19),30,1);
    if(h.h>120){for(let k=0;k<3;k++)windowPane(x+16+k*(w-32)/3,top+15,(w-57)/3,27,k%2);}
    else {windowPane(x+18,top+13,34,22);windowPane(x+w-53,top+13,34,22);}
    if(type===2){line(v,[[x-4,y-58],[x+w+3,y-58]],'#a2a19c',3);for(let k=0;k<9;k++)line(v,[[x+8+k*(w-16)/8,y-58],[x+8+k*(w-16)/8,y-69]],'#434a54',1.5);line(v,[[x+8,y-69],[x+w-8,y-69]],'#444b55',2);}
    if(type===1){
      // Striped window awnings and flower boxes.
      for(const ax of [x+12,x+w*.70]){
        for(let j=0;j<6;j++)poly(v,[[ax+j*7,y-52],[ax+(j+1)*7,y-52],[ax+(j+1)*7-3,y-45],[ax+j*7-3,y-45]],j%2?'#d5ad80':'#8f5354');
        v.fillStyle='#755449';v.fillRect(ax-1,y-14,42,5);
        for(let j=0;j<8;j++)ellipse(v,ax+3+j*5,y-16,2.5,2,pick(['#d48b73','#e4b171','#668069']));
      }
    }
    if(type===0){
      line(v,[[x+5,y-58],[x+w-5,y-58]],'#c7987d',3);
      for(const px of [doorX-8,doorX+31]){line(v,[[px,y-48],[px,y]],'#bea087',3);}
      poly(v,[[doorX-13,y-49],[doorX+35,y-49],[doorX+40,y-55],[doorX-8,y-55]],'#464455');
    }
    // Side window and a small porch light.
    poly(v,[[x+w+8,top+30],[x+w+d-7,top+14],[x+w+d-7,top+37],[x+w+8,top+53]],'#eeb16a','#453d43',2);
    glow(v,doorX-8,doorY+4,15,'#ffca7460');ellipse(v,doorX-8,doorY+4,3,5,'#ffe09a');
    poly(v,[[doorX-6,y],[doorX+30,y],[doorX+37,y+5],[doorX-12,y+5]],'#ac8b78');
  }
  homes.forEach(house);
  // Low shrubs, sculpted trees, and lampposts frame the houses.
  function shrub(x,y,s){for(let j=0;j<7;j++){const xx=x+range(-s,s),yy=y+range(-s*.4,0);ellipse(v,xx,yy,range(5,11),range(5,11),pick(['#344f4d','#416159','#476859','#385951']));}}
  for(let x=0;x<W;x+=range(24,43))shrub(x,660+Math.sin(x/80)*5,12);
  function tree(x,y,s){
    ellipse(v,x,y+1,23*s,6*s,'#222d3990');
    poly(v,[[x-4*s,y],[x-3*s,y-52*s],[x+3*s,y-52*s],[x+5*s,y]],'#694d43');
    for(let i=0;i<34;i++){let a=range(0,TAU),r=Math.sqrt(random());let xx=x+Math.cos(a)*29*s*r,yy=y-62*s+Math.sin(a)*34*s*r;ellipse(v,xx,yy,range(9,17)*s,range(10,19)*s,pick(['#35554f','#3e6054','#496b58','#52715d','#3b5b51']));}
    for(let i=0;i<11;i++){let xx=x+range(-22,22)*s,yy=y-range(39,83)*s;ellipse(v,xx,yy,1.5*s,1.5*s,'#f6c978');}
  }
  [[12,685,1.35],[158,673,.95],[424,675,1.15],[692,671,.95],[972,675,1.05],[1234,674,1.1],[1424,682,1.35]].forEach(a=>tree(...a));
  function lamp(x,y,s){
    glow(v,x,y-102*s,53*s,'#f5b45c55');ellipse(v,x,y+2,29*s,7*s,'#f4b15b32');
    poly(v,[[x-4*s,y],[x-2*s,y-99*s],[x+2*s,y-99*s],[x+4*s,y]],'#293547','#485263');
    poly(v,[[x-9*s,y],[x-7*s,y-7*s],[x+7*s,y-7*s],[x+9*s,y]],'#30394a');
    poly(v,[[x-10*s,y-104*s],[x+10*s,y-104*s],[x+7*s,y-86*s],[x-7*s,y-86*s]],'#f8c575','#4c4140',2);
    poly(v,[[x-13*s,y-104*s],[x,y-114*s],[x+13*s,y-104*s]],'#344052');
    ellipse(v,x,y-115*s,2*s,3*s,'#d5a66a');
  }
  [[80,706,1.05],[350,698,.92],[620,701,.95],[879,699,.94],[1135,703,.96],[1374,709,1.05]].forEach(a=>lamp(...a));
  // Festoon cables and individual colored bulbs.
  function festoon(x1,x2,y1,y2,sag){
    const pts=[];for(let i=0;i<=40;i++){let t=i/40;pts.push([x1+(x2-x1)*t,y1+(y2-y1)*t+Math.sin(t*Math.PI)*sag]);}
    line(v,pts,'#302d3d',1.6);
    const n=Math.round((x2-x1)/15);
    for(let i=0;i<=n;i++){let t=i/n,x=x1+(x2-x1)*t,y=y1+(y2-y1)*t+Math.sin(t*Math.PI)*sag;line(v,[[x,y],[x,y+4]],'#383442');let col=pick(['#ffcc78','#ffdc9b','#ff967d','#88dcd1']);glow(v,x,y+5,9,col+'65');ellipse(v,x,y+5,2.3,3,col);bulbs.push({x,y:y+5,col});}
  }
  festoon(80,350,586,592,30);festoon(350,620,592,591,28);festoon(620,879,591,592,32);festoon(879,1135,592,592,27);festoon(1135,1374,592,588,30);
  // Planters and low neighborhood details.
  for(const x of [112,280,477,748,1019,1270]){poly(v,[[x,675],[x+29,675],[x+25,685],[x+4,685]],'#9b6553');shrub(x+14,675,12);}
  for(const x of [245,955,1198]){line(v,[[x,705],[x,718]],'#303748',3);line(v,[[x+32,705],[x+32,718]],'#303748',3);for(let k=0;k<3;k++)line(v,[[x-2,701+k*3],[x+34,701+k*3]],'#a77859',2);}

  const skins=['#e8ad82','#b87451','#885239','#f0c29c','#9f6345','#d49570'];
  const coats=['#c5525e','#e3a34f','#397f87','#6e69a3','#d37550','#497aa2','#a64d79','#638b69'];
  const hairColors=['#302432','#523329','#302c37','#754332','#a66c40'];
  const crowd=[];
  function addPerson(x,y,s,i){
    crowd.push({x,y,s,skin:pick(skins),coat:coats[i%coats.length],pants:pick(['#39445c','#514258','#394b4e','#61505a']),hair:pick(hairColors),phase:range(0,TAU),kind:i%6,skirt:random()>.65,hat:random()>.8,dir:random()>.5?1:-1});
  }
  // Staggered groups leave openings between families and keep the street visible.
  [[38,746,.66],[94,751,.7],[146,742,.61],[200,758,.74],[267,741,.62],[308,750,.68],[379,746,.65],[444,757,.75],[493,740,.63],[555,750,.7],[605,743,.64],[662,756,.74],[723,740,.61],[774,754,.72],[833,743,.63],[891,757,.74],[943,741,.62],[1005,752,.7],[1051,741,.61],[1118,756,.74],[1171,742,.64],[1233,751,.7],[1301,742,.63],[1374,755,.72],[1428,745,.65],
   [9,817,1.05],[85,803,.97],[156,829,1.13],[238,805,.94],[321,824,1.08],[394,799,.88],[467,827,1.12],[546,807,.97],[621,832,1.12],[690,806,.92],[767,828,1.1],[844,806,.96],[919,831,1.13],[1001,805,.93],[1082,828,1.1],[1156,804,.95],[1232,829,1.12],[1313,803,.95],[1390,825,1.08],[1440,804,.92]].forEach((p,i)=>addPerson(...p,i));
  crowd.sort((a,b)=>a.y-b.y);
  function limb(c,points,color,width){c.lineCap='round';c.lineJoin='round';line(c,points,color,width);}
  function person(p,t,energy,celebrate){
    const phase=t*(p.kind===4?2.1:3.1)+p.phase;
    const walk=p.kind===4, clap=p.kind===2, wave=p.kind===0||p.kind===3;
    const drift=walk?Math.sin(t*.48+p.phase)*21:Math.sin(phase*.52)*2;
    const x=p.x+drift, jump=celebrate&&(p.kind===1||p.kind===5)?Math.max(0,Math.sin(phase*1.3))*13:0;
    ellipse(ctx,x,p.y+2,17*p.s,4*p.s,'#1a213655');
    ctx.save();ctx.translate(x,p.y-jump*p.s);ctx.scale(p.s,p.s);
    const sway=Math.sin(phase)*((celebrate?4:1.5)*energy), step=walk?Math.sin(phase)*9:Math.sin(phase)*3*energy;
    const hip=-36, shoulder=-65;
    limb(ctx,[[-6,hip],[-7-step*.5,-18],[-8-step,0]],p.pants,8);
    limb(ctx,[[6,hip],[7+step*.5,-18],[8+step,0]],p.pants,8);
    limb(ctx,[[-9-step,-1],[-14-step,1]],'#27293a',5);limb(ctx,[[8+step,-1],[13+step,1]],'#27293a',5);
    ctx.save();ctx.translate(sway,0);
    const arms=[];
    for(const side of [-1,1]){
      let elbow=[side*16,-49], hand=[side*18,-37];
      if(walk){elbow=[side*15,-51];hand=[side*(17+step*.35),-39+side*step*.4];}
      else if(clap){let a=(Math.sin(phase*2)+1)/2;elbow=[side*17,-52];hand=[side*(2+a*10),-60];}
      else if(wave || (celebrate&&p.kind===5)){
        if(side===(p.dir>0?1:-1)||celebrate&&p.kind===3){elbow=[side*(18+Math.sin(phase)*3),-78];hand=[side*(19+Math.sin(phase*1.5)*5),-96];}
      } else if(celebrate||energy>.65){elbow=[side*18,-57+Math.sin(phase)*4];hand=[side*23,-68+Math.sin(phase)*8];}
      arms.push({side,elbow,hand});
      limb(ctx,[[side*10,shoulder],elbow,hand],p.coat,7);
      ellipse(ctx,hand[0],hand[1],3.7,4.2,p.skin);
    }
    // Coat, collar, scarf and garment details.
    poly(ctx,[[-10,-66],[9,-66],[12,-58],[10,-37],[-10,-37],[-12,-57]],p.coat);
    if(p.skirt){poly(ctx,[[-9,-41],[9,-41],[15,-25],[-15,-25]],p.coat);}
    line(ctx,[[0,-61],[0,-39]],'#372c3b75',1.1);
    for(let y=-55;y<-39;y+=6)ellipse(ctx,2,y,1,1,'#ffe0a4');
    poly(ctx,[[-6,-67],[0,-61],[6,-67],[4,-70],[-4,-70]],'#f1cc92');
    if(p.kind===0||p.kind===4){poly(ctx,[[2,-64],[6,-65],[8,-48],[4,-46]],'#f2c178');}
    // Neck and head are turned slightly toward the sky during the finale.
    ctx.fillStyle=p.skin;ctx.fillRect(-3,-73,6,8);
    ctx.save();ctx.translate(0,-77);ctx.rotate(celebrate?-0.12*p.dir:Math.sin(phase*.4)*.035);
    if(p.skirt)ellipse(ctx,-p.dir*3,3,10,12,p.hair);
    ellipse(ctx,0,0,8.3,10.3,p.skin);
    ctx.beginPath();ctx.ellipse(-1,-4,8.7,7,0,Math.PI,TAU);ctx.lineTo(8,0);ctx.quadraticCurveTo(2,-6,-7,-1);ctx.closePath();ctx.fillStyle=p.hair;ctx.fill();
    ellipse(ctx,-p.dir*7,0,2.1,3,p.skin);ellipse(ctx,p.dir*3,-.5,1,1.2,'#352833');
    line(ctx,[[p.dir*2,5],[p.dir*5,4]],'#864b42',1);
    if(p.hat){poly(ctx,[[-10,-6],[9,-6],[6,-15],[-5,-16]],p.coat);line(ctx,[[-11,-6],[10,-6]],'#f5d498',2);}
    ctx.restore();ctx.restore();ctx.restore();
  }

  let width=0,height=0,dpr=1,view={sx:1,sy:1,ox:0,oy:0};
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    // Preserve the proportions of the neighborhood and people on narrow screens.
    const mobile=width<700,sx=mobile?width/840:width/W,sy=mobile?sx:height/H;
    view={sx,sy,ox:(width-W*sx)/2,oy:mobile?height*.88-H*sy:0,mobile};
  }
  window.addEventListener('resize',resize);resize();
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const clock=window.YearEndTime;
  let selection=null,mode='ready',deadline=0,celebrationAt=0,progress=0,fireworks=[],nextBurst=0,last=0,elapsed=0;
  let shownSecond=null;
  const cards=[...document.querySelectorAll('[data-mode]')];
  function showNumber(id,value){
    const node=$('#'+id), text=id==='count'?String(value):String(value).padStart(2,'0');
    if(node.textContent===text)return;
    node.textContent=text;
    if(!reduced.matches&&node.animate)
      node.animate([{opacity:.55,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:160,easing:'ease-out'});
  }
  function renderTime(seconds){
    if(shownSecond===seconds)return;
    shownSecond=seconds;
    if(selection==='real'){
      const parts=clock.units(seconds);
      for(const key of ['days','hours','minutes','seconds'])showNumber(key,parts[key]);
    }else if(selection==='demo')showNumber('count',seconds);
  }
  function updateClock(){
    if(!selection)return;
    if(mode==='ready'){
      const remaining=selection==='real'?clock.real(Date.now()):10;
      renderTime(remaining);
      if(selection==='real'&&remaining===0){
        $('#start-label').textContent='View celebration';
        $('#status-title').textContent='Countdown complete';
      }
      return;
    }
    if(mode!=='counting')return;
    const remaining=selection==='real'?clock.real(Date.now()):clock.demo(deadline,performance.now());
    renderTime(remaining);
    if(selection==='demo')progress=1-remaining/10;
    else progress=remaining>10?.15+.55/(1+remaining/3600):.7+.3*(1-remaining/10);
    if(soundOn&&selection==='real'&&remaining<=10&&remaining>0&&musicPhase==='real')syncMusic();
    if(remaining===0)beginCelebration();
  }
  function beginCelebration(){
    if(mode==='celebrate')return;
    const late=selection==='real'?Math.max(0,(Date.now()-clock.TARGET)/1000):Math.max(0,(performance.now()-deadline)/1000);
    mode='celebrate';celebrationAt=performance.now();progress=1;
    $('.experience').classList.add('celebrating');
    $('#headline').textContent='HAPPY NEW YEAR 2027!';
    $('#mode-picker').hidden=true;
    $('#status-title').textContent='Celebration is live';
    $('#status-detail').textContent='Fireworks over the neighborhood';
    $('#back').hidden=selection==='real';
    $('#start').disabled=false;
    $('#start-label').textContent=selection==='demo'?'Replay':'Back to countdown';
    if(soundOn){
      if(musicPhase!=='countdown'||late>1)music.setScene('celebrate');
      musicPhase='celebrate';music.cheer();
    }
    launch(true);launch(true);launch(true);nextBurst=elapsed+.35;
  }
  function launch(immediate=false){
    const sites=view.mobile?[[425,250],[1000,260],[560,320],[870,325],[720,355]]:[[205,265],[1200,275],[390,326],[1030,334],[720,358]];
    const site=immediate?sites[fireworks.length%sites.length]:pick(sites);
    const x=site[0]+range(-28,28),y=site[1]+range(-15,15);
    const colors=pick([['#ffcf76','#fff0b4','#ff9b55'],['#ff769c','#ffc1d4','#ffcf81'],['#80e2eb','#79aaff','#e0faff'],['#b398ff','#eb9bea','#ffe4aa']]);
    const shape=pick(['sphere','sphere','ring','willow','flower']);
    const particles=[],n=reduced.matches?45:Math.floor(range(125,175)),size=site[0]===720?range(62,95):range(145,225);
    for(let i=0;i<n;i++){
      let a=TAU*i/n+range(-.025,.025),r=size*range(.72,1.08);
      if(shape==='ring')r=size;
      if(shape==='flower')r=size*(.68+.32*Math.cos(5*a));
      particles.push({vx:Math.cos(a)*r,vy:Math.sin(a)*r*(shape==='ring'?.55:1),color:pick(colors),life:range(1.5,2.7),j:random()});
    }
    fireworks.push({x,y,age:0,particles,shape});
    if(soundOn)music.firework();
  }
  function drawFirework(f){
    if(f.age<.48){
      const a=1-f.age/.48;
      ctx.globalAlpha=a*.8;line(ctx,[[f.x-6,470],[f.x-2,f.y+20],[f.x,f.y]],'#ffcf78',2);
      spriteGlow(f.x,f.y,30*a,'#ffd88c',a*.8);
    }
    for(const p of f.particles){
      const age=f.age,life=age/p.life;if(life>=1)continue;
      const travel=(1-Math.exp(-age*2.1))/2.1*1.6;
      const gravity=(f.shape==='willow'?30:18)*age*age;
      const x=f.x+p.vx*travel,y=f.y+p.vy*travel+gravity;
      const tailAge=Math.max(0,age-.25),tail=(1-Math.exp(-tailAge*2.1))/2.1*1.6;
      ctx.globalAlpha=Math.pow(1-life,.65)*(.78+.22*Math.sin(age*24+p.j*20));
      line(ctx,[[f.x+p.vx*tail,f.y+p.vy*tail+(f.shape==='willow'?30:18)*tailAge*tailAge],[x,y]],p.color,2.1);
      ellipse(ctx,x,y,2.2,2.2,p.color);
      if(p.j>.84&&life<.7){const a=(1-life)*.38;spriteGlow(x,y,9,p.color,a);}
      if(p.j>.7)ellipse(ctx,x+Math.sin(p.j*40)*4,y+5,1,1,'#ffe6a3');
    }
    ctx.globalAlpha=1;
    if(f.age<.23)glow(ctx,f.x,f.y,28*(1-f.age/.23),'#fff0b9',1-f.age/.23);
  }
  function frame(stamp){
    const dt=last?Math.min((stamp-last)/1000,.06):0;last=stamp;elapsed+=dt;
    updateClock();
    if(mode==='celebrate'&&elapsed>=nextBurst){launch();nextBurst=elapsed+(reduced.matches?1.5:range(.55,.9));}
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
    if(view.mobile){
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.fillStyle='#10172e';ctx.fillRect(0,0,width,height);
      ctx.fillStyle='#292f43';ctx.fillRect(0,height*.8,width,height*.2);
      if(view.oy>0){
        for(const star of mobileStars)ellipse(ctx,star.x*width,star.y*view.oy,star.r,star.r,'#dce0ef90');
      }
    }
    ctx.setTransform(dpr*view.sx,0,0,dpr*view.sy,dpr*view.ox,dpr*view.oy);
    ctx.drawImage(sky,0,0,W,H);
    if(mode==='celebrate'){
      ctx.save();ctx.globalCompositeOperation='lighter';
      fireworks.forEach(f=>{f.age+=dt;drawFirework(f);});fireworks=fireworks.filter(f=>f.age<2.8);ctx.restore();
    }
    ctx.drawImage(neighborhood,0,0,W,H);
    const brightness=.12+progress*.65;
    ctx.save();ctx.globalCompositeOperation='lighter';
    windows.forEach(w=>spriteGlow(w.x,w.y,w.r,'#f5a64d',brightness*.25));
    bulbs.forEach((b,i)=>spriteGlow(b.x,b.y,8,b.col,brightness*(.7+.2*Math.sin(elapsed*2+i))));
    ctx.restore();
    const energy=mode==='ready'?.25:.3+progress*.7;
    const motion=reduced.matches?elapsed*.25:elapsed;
    crowd.forEach(p=>person(p,motion,energy,mode==='celebrate'&&!reduced.matches));
    requestAnimationFrame(frame);
  }

  const glowSprites=new Map();
  const mobileStars=Array.from({length:85},()=>({x:random(),y:random(),r:range(.35,1)}));
  function spriteGlow(x,y,r,color,alpha){
    if(!glowSprites.has(color)){
      const a=document.createElement('canvas');a.width=a.height=64;
      const c=a.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);
      g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(0,0,64,64);glowSprites.set(color,a);
    }
    ctx.globalAlpha=alpha;ctx.drawImage(glowSprites.get(color),x-r,y-r,r*2,r*2);ctx.globalAlpha=1;
  }

  // The sound button and the first Start gesture can unlock the original score.
  const music=new window.CelebrationMusic();
  let soundOn=false,soundPreference=null,audioRequest=0,musicPhase=null;
  function updateSoundButton(){
    $('#sound').setAttribute('aria-pressed',String(soundOn));
    $('#sound').setAttribute('aria-label',soundOn?'Mute music and effects':'Enable music and effects');
    $('#sound').title=soundOn?'Mute music and effects':'Enable music and effects';
  }
  function syncMusic(){
    if(!soundOn)return;
    let phase='intro',offset=0;
    if(mode==='counting'){
      const remaining=selection==='real'?(clock.TARGET-Date.now())/1000:(deadline-performance.now())/1000;
      phase=remaining>10?'real':'countdown';
      offset=phase==='real'?(Date.now()%1000)/1000:Math.max(0,10-remaining);
    }else if(mode==='celebrate'){
      phase='celebrate';offset=Math.max(0,(performance.now()-celebrationAt)/1000);
    }
    if(phase!==musicPhase){music.setScene(phase,offset);musicPhase=phase;}
  }
  async function enableSound(){
    const request=++audioRequest;
    try{
      await music.enable();
      if(request!==audioRequest){music.mute();return;}
      soundOn=true;musicPhase=null;updateSoundButton();syncMusic();
    }catch(e){soundOn=false;updateSoundButton();$('#sound').title='Audio unavailable in this browser';}
  }
  $('#sound').addEventListener('click',()=>{
    if(soundOn||soundPreference===true){
      soundPreference=false;audioRequest++;soundOn=false;musicPhase=null;music.mute();updateSoundButton();
    }else{soundPreference=true;enableSound();}
  });
  $('#fullscreen').addEventListener('click',async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();}catch(e){/* Fullscreen can be unavailable in embedded browsers. */}
  });
  document.addEventListener('fullscreenchange',()=>{const label=document.fullscreenElement?'Exit fullscreen':'Enter fullscreen';$('#fullscreen').setAttribute('aria-label',label);$('#fullscreen').title=label;});
  function refreshReady(){
    mode='ready';progress=0;fireworks=[];shownSecond=null;
    $('.experience').classList.remove('celebrating');
    $('#headline').textContent='FAREWELL, 2026';
    $('#mode-picker').hidden=false;$('#back').hidden=true;
    $('#timer').hidden=!selection;
    $('#real-timer').hidden=selection!=='real';$('#demo-timer').hidden=selection!=='demo';
    $('#start').disabled=!selection;
    const complete=selection==='real'&&clock.real(Date.now())===0;
    $('#start-label').textContent=complete?'View celebration':'Start countdown';
    $('#status-title').textContent=complete?'Countdown complete':selection?'Ready to start':'Choose a mode';
    $('#status-detail').textContent=selection==='real'?'December 31 · 11:59:59 PM Manila':selection==='demo'?'10-second celebration':'New Year’s Eve · 2026 → 2027';
    for(const card of cards)card.setAttribute('aria-pressed',String(card.dataset.mode===selection));
    updateClock();
    if(soundOn)syncMusic();
  }
  for(const card of cards)card.addEventListener('click',()=>{
    if(mode!=='ready')return;
    selection=card.dataset.mode;refreshReady();
  });
  function startCountdown(){
    if(!selection)return;
    mode='counting';deadline=performance.now()+clock.DEMO_MS;
    progress=0;fireworks=[];shownSecond=null;
    $('.experience').classList.remove('celebrating');
    $('#headline').textContent='FAREWELL, 2026';
    $('#mode-picker').hidden=true;$('#back').hidden=false;
    $('#status-title').textContent='Countdown in progress';
    $('#status-detail').textContent=selection==='real'?'Manila time · 2026 → 2027':'The lights are building';
    $('#start').disabled=true;$('#start-label').textContent='Counting down';
    updateClock();
    if(soundOn)syncMusic();
    else if(soundPreference===null){soundPreference=true;enableSound();}
  }
  $('#back').addEventListener('click',refreshReady);
  $('#start').addEventListener('click',()=>{
    if(mode==='celebrate'&&selection==='real'){refreshReady();return;}
    if(mode==='ready'||(mode==='celebrate'&&selection==='demo'))startCountdown();
  });
  document.addEventListener('visibilitychange',updateClock);
  refreshReady();
  requestAnimationFrame(frame);
})();
