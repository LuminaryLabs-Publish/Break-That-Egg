const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d')
let c=ctx, scale, origin, background,seed
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const ink='#392a46', gold='#ffca47', milk='#fff6d7'
function oval(x,y,w,h,f,line=0){
  c.beginPath();c.ellipse(x,y,w,h,0,0,7);paint(f,line)
}
function paint(f,l){
  if(f){c.fillStyle=f;c.fill()}
  if(l){c.lineWidth=l;c.strokeStyle=ink;c.stroke()}
}
function box(x,y,w,h,f,r=0,l=0){
  c.beginPath();c.roundRect(x,y,w,h,r);paint(f,l)
}
function poly(f,l,...v){
  c.beginPath()
  for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
  c.closePath();paint(f,l)
}
function star(x,y,r,f=milk){
  poly(f,0,x,y-r,x+r*.27,y-r*.25,x+r*.78,y,x+r*.27,y+r*.22,x,y+r,x-r*.27,y+r*.22,x-r*.78,y,x-r*.27,y-r*.25)
}
function house(x,y,w,roof){
  c.save();c.translate(x,y);c.scale(w/150,w/150)
  box(-75,-147,150,147,'#ffe0aa',0,4)
  box(31,-218,23,88,'#c07457',2,4)
  box(26,-227,33,13,'#ffa778',3,4)
  box(-74,-150,148,25,'#cf8358')
  for(let a of [-73,0,65])box(a,-145,9,145,'#824645')
  for(let a of [-54,21]){
    box(a,-112,33,45,'#494765',13,5)
    box(a+4,-106,10,30,'#ffca72',6)
    box(a-6,-69,45,10,'#b36042',2,3)
    box(a,-46,35,47,'#764148',13,4)
  }
  poly(roof,5,-90,-143,0,-253,90,-143)
  poly('#ffffff42',0,-85,-146,0,-248,-25,-148)
  for(let k=0;k<4;k++)box(-14-k*16,-222+k*21,28+k*32,4,'#41274242',2)
  oval(0,-178,14,14,'#ffce76',5)
  for(let j=0;j<8;j++)box(-82+j*20,-62,21,19,j%2?'#ffefc2':roof,5,2)
  c.restore()
}
function garden(x,y){
  for(let i=0;i<45;i++){
    const a=x+rand()*150-75,b=y+rand()*44
    oval(a,b,20,21,['#337963','#4c9a58','#92bf49'][i%3])
    if(i%2)oval(a,b,5,5,[milk,gold,'#ff7384'][i%3])
  }
}
function scenery(){
  seed=81
  const sky=c.createLinearGradient(0,-40,0,360)
  sky.addColorStop(0,'#5cbfea');sky.addColorStop(1,'#fff3c2')
  box(-1800,-1200,3600,2600,sky)
  for(let i=0;i<45;i++){
    let x=rand()*2000-1000,y=rand()*210-20
    oval(x,y,85,13,'#fffaddad');oval(x-12,y-12,35,25,'#fffaddad')
  }
  for(let i=-12;i<=12;i++)oval(i*95,365,180,160+rand()*122,i%2?'#74afaf':'#90c3b1')
  box(-1800,345,3600,1200,'#f6ce94')
  for(let j=0;j<24;j++)for(let i=-19;i<=19;i++){
    const x=i*85+(j%2)*42,y=348+j*30
    box(x,y,82,28,['#f9dba6','#ffdfa8','#edbe88','#f4c991'][Math.floor(rand()*4)],10)
    box(x+9,y,58,3,'#fff4c76e',2)
  }
  for(let i of [-1,1]){
    for(let j=0;j<7;j++)house(i*(232+j*178),364+j*21,140+j*28,['#dc5146','#318397','#e77642'][j%3])
    for(let j=0;j<6;j++)garden(i*(344+155*j),360+j*21)
    garden(i*398,591);garden(i*523,632)
    c.save();c.scale(i,1)
    for(let x=0;x<1400;x+=39){
      let y=113-x*x*.00026
      poly(ink,2,x,y,x+39,y-0.00026*(78*x+1521),x,y)
      poly(['#eb5554','#fff3cb','#ffb632','#26a5ae'][x/39%4],2,x+2,y,x+34,y-x*.017,x+22,y+31)
    }
    c.restore()
  }
  oval(0,454,242,67,'#c08a68',4);oval(0,446,242,65,'#fff1be',4)
  oval(0,447,220,55,'#dea36d',3)
  for(let i=0;i<24;i++)oval(230*Math.cos(i*.262),446+60*Math.sin(i*.262),6,3,'#a4674b')
}
export function resize(){
  const d=Math.min(devicePixelRatio,2)
  canvas.width=innerWidth*d;canvas.height=innerHeight*d
  canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px'
  scale=Math.min(innerHeight/718,innerWidth/640)
  origin=innerHeight*.5-330*scale
  background=document.createElement('canvas')
  background.width=canvas.width;background.height=canvas.height
  c=background.getContext('2d')
  c.setTransform(d*scale,0,0,d*scale,canvas.width/2,d*origin)
  c.lineJoin='round';scenery();c=ctx
}
export function point(e){return {x:(e.clientX-innerWidth/2)/scale,y:(e.clientY-origin)/scale}}
function shell(e,damage,t){
  c.save();c.translate(0,451);c.scale(e.scale,e.scale)
  const g=c.createRadialGradient(-65,-256,8,0,-181,206)
  e.colors.forEach((v,i)=>g.addColorStop(i*.5,v))
  c.beginPath();c.moveTo(0,-364)
  for(const i of [1,-1]){
    if(i===1)c.bezierCurveTo(129,-364,258,0,0,0)
    else c.bezierCurveTo(-258,0,-129,-364,0,-364)
  }
  paint(g,8);c.clip()
  seed=33
  for(let j=0;j<110;j++)oval(rand()*300-150,-rand()*364,rand()*6,rand()*5,'#12245422')
  for(let j=-1;j<=1;j+=2){
    for(let i=-5;i<=5;i++){
      const y=-155+j*89-i*i*1.8
      oval(i*31,y,18,16,ink);oval(i*31,y-6,17,18,gold)
      oval(i*31,y-7,10,10,e.colors[2])
    }
  }
  for(let i=-4;i<=4;i++){
    const x=i*36,y=-162-i*i*1.5,r=i===0?59:i%2?14:31
    star(x,y,r+7,ink);star(x,y,r,gold);star(x-2,y-3,r*.62,milk)
  }
  for(let i=-2;i<=2;i++)star(i*26,-288+i*i*3,15-Math.abs(i)*4)
  c.save();c.translate(-72,-286);c.rotate(.55);oval(0,0,16,37,'#ffffff9e');c.restore()
  oval(-103,-233,7,9,milk)
  for(let i=0;i<Math.ceil(damage*10);i++){
    c.save();c.translate(0,-162);c.rotate(i*2.39)
    const length=Math.min(218,45+damage*180+rand()*25)
    poly(ink,2,0,0,54,10,73,-12,length,0,75,-20,52,1)
    c.restore()
  }
  c.restore()
  for(let j=0;j<8;j++)star(Math.cos(j*2.4)*173*e.scale,451-(190+Math.sin(j*2.4)*161)*e.scale,6+5*Math.sin(t*4+j))
}
function person(x,y,lady,walk,t,hit,tool){
  c.save();c.translate(x,y)
  oval(0,0,35,9,'#55284944')
  const step=walk?Math.sin(t*16)*6:0
  for(let i of [-1,1])box(i*12-9,-24+i*step,18,23,ink,6)
  c.translate(0,-Math.abs(step)+Math.sin(t*4)*1.7)
  const cloth=lady?'#dc4f62':'#238987'
  poly(cloth,4,-17,-61,17,-61,lady?34:23,-15,lady?-34:-23,-15)
  box(-17,-48,34,30,lady?milk:'#613a41',5,3)
  for(let i of [-1,1])oval(i*24,-36,8,10,'#ffbd89',3)
  oval(0,-76,32,34,lady?'#7e3934':'#623737',4)
  oval(0,-69,28,24,'#ffca95',4)
  for(let i of [-1,1]){oval(i*11,-70,3,5,ink);oval(i*17,-62,5,3,'#f28b71')}
  box(-4,-60,8,3,ink,2)
  if(lady){oval(-22,-103,15,14,'#993e36',3);star(-21,-100,10,gold)}
  else{
    box(-31,-111,62,30,'#219a99',14,4);box(-36,-93,72,13,'#46c8af',6,4);star(0,-93,12,gold)
    box(-24,-54,48,10,'#fc693d',5,3)
    if(tool!==null){
      c.scale(x>0?-1:1,1);c.translate(25,-38);c.rotate(.3+hit*1.15)
      box(-5,-65,10,80,'#bd6d38',3,3)
      if(tool===0)box(-22,-71,44,24,'#a7c4d7',5,4)
      if(tool===1)poly('#aec9df',4,-37,-48,-21,-71,16,-71,35,-48,12,-58,-13,-58)
      if(tool===2)poly('#cbe6ec',4,-10,-49,0,-90,10,-49)
    }
  }
  c.restore()
}
function chick(t){
  c.save();c.translate(0,427-Math.abs(Math.sin(t*4))*23)
  oval(0,-49,55,56,gold,5)
  for(let i of [-1,1]){
    oval(i*54,-40,16,26,'#ffe780',4);oval(i*18,-57,5,8,ink)
    oval(i*18,4,13,6,'#ff853e',3)
  }
  poly('#ff8939',3,-11,-43,0,-32,11,-43,0,-48)
  poly(gold,4,-23,-101,-27,-127,-10,-116,0,-136,10,-116,27,-127,23,-101)
  c.restore()
}
export function draw(s,eggs,t,particles){
  c.resetTransform();c.drawImage(background,0,0)
  const d=Math.min(devicePixelRatio,2)
  c.setTransform(d*scale,0,0,d*scale,canvas.width/2,d*origin)
  c.lineJoin='round'
  const {phase:p}=s,active=['play','break'].includes(p)
  oval(0,450,151,28,'#57334255')
  const e=eggs[s.index+Number(p==='break')]
  c.save();c.translate(Math.sin(s.cool*2)*s.cool*.35,0)
  if(e)shell(e,p==='break'?0:s.damage/e.strength,t)
  else chick(t)
  c.restore()
  if(s.woman>-1200)person(s.woman,513,true,p!=='talk',t)
  if(!active&&p!=='win'){
    oval(218,537,55,11,'#64353655')
    box(199,470,38,22,ink,7);box(205,476,26,15,gold,4)
    box(172,484,92,51,'#d74832',7,5);box(171,482,94,21,'#ff7243',6,4)
    box(209,495,18,18,gold,3,3)
    if(p==='box'){
      const y=450+Math.sin(t*5)*6
      poly(gold,4,198,y-10,238,y-10,218,y+10)
    }
  }
  person(s.x,s.y,false,s.walking,t,Math.sin(s.cool/16*Math.PI),active?s.tool:null)
  for(const b of particles){
    c.save();c.translate(b.x,b.y);c.rotate(b.vx*b.age*.01)
    poly(b.color,1,-b.r,-b.r,b.r,0,0,b.r);c.restore()
  }
}
