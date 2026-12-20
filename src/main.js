import {createGame,loadEggs,tools} from './game.js'
import {resize,point,draw} from './art.js'
const $=id=>document.getElementById(id)
const msg=$('msg'), action=$('action'), tray=$('tray'), status=$('status')
const pauseIcon=$('pause').innerHTML
const keys=new Set()
let eggs,game,audio,muted=false,paused=false,particles=[],time=0
function unlock(){
  if(!muted&&window.AudioContext){
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume()
  }
}
function tone(hz,delay=0){
  if(!audio||muted)return
  const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+delay
  osc.frequency.setValueAtTime(hz,start)
  osc.frequency.exponentialRampToValueAtTime(hz*.75,start+.18)
  gain.gain.setValueAtTime(.1,start)
  gain.gain.exponentialRampToValueAtTime(.001,start+.25)
  osc.connect(gain).connect(audio.destination);osc.start(start);osc.stop(start+.26)
}
function effect(type){
  const e=eggs[game.s.index]
  if(type==='win'||type==='open'){
    const notes=type==='win'?[440,554,659,880]:[550,760]
    notes.forEach((f,i)=>tone(f,i*.13))
    return
  }
  const burst=type==='burst'
  tone(burst?80:type==='smash'?180:360)
  for(let i=0;i<(burst?85:9);i++){
    const speed=burst?24:10
    particles.push({x:(Math.random()-.5)*116*e.scale,y:451-e.scale*150,
      vx:(Math.random()-.5)*speed,vy:-Math.random()*speed*.7,age:0,
      r:Math.random()*(burst?18:7)+3,color:[...e.colors,'#ffce47'][i%4]})
  }
}
function pause(){
  if(!game)return
  paused=!paused;keys.clear()
  $('pause').innerHTML=paused?'<svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg>':pauseIcon
  $('pause').ariaLabel=paused?'Resume':'Pause'
  hud()
}
function use(){
  unlock()
  if(paused)return pause()
  if(game.s.phase==='win'){game=createGame(eggs,effect);particles=[]}
  else game.send('use')
}
function hud(){
  const s=game.s,p=s.phase,e=eggs[s.index]
  const play=p==='play'&&!paused
  document.body.classList.toggle('play',play)
  tray.hidden=status.hidden=!play
  msg.hidden=play
  if(play){
    status.firstElementChild.textContent=e.name+' egg · '+(s.index+1)+' / '+eggs.length+' · Try '+e.weakness
    status.lastElementChild.max=e.strength
    status.lastElementChild.value=e.strength-s.damage
    Array.from(tray.children).forEach((b,i)=>b.classList.toggle('on',i===s.tool))
  }
  const [line,label]=paused?['Paused','Resume']:{
    intro:['A villager approaches…','Skip'],
    talk:['“Please help us! We’ve tried everything. Crack the egg!”','I’ll help!'],
    box:['Walk to the toolbox','Get tools'],
    play:['',Math.hypot(s.x,s.y-459)>e?.scale*150+80?'Approach':'Strike!'],
    break:[e?.name+' shell cracked!',null],
    win:['Pip hatched! The town is saved.','Play again']
  }[p]
  msg.textContent=line;action.hidden=!label;action.textContent=label
}
function bind(){
  tools.forEach((name,i)=>{
    const b=document.createElement('button')
    b.textContent=name;b.title=(i+1)+' · '+name
    b.onclick=()=>{unlock();game.send(i)}
    tray.append(b)
  })
  $('sound').onclick=()=>{muted=!muted;$('sound').style.opacity=muted?.45:1;unlock();tone(490)}
  $('pause').onclick=pause
  action.onclick=use
  document.querySelector('canvas').onpointerdown=e=>{
    unlock()
    if(paused)return
    const a=point(e),s=game.s
    if(s.phase==='play'&&Math.abs(a.x)<eggs[s.index].scale*160&&a.y<470)use()
    else if(s.phase==='box'&&Math.hypot(a.x-218,a.y-500)<85)use()
    else if(['play','box'].includes(s.phase))game.send(a)
    else if(s.phase!=='win')use()
  }
  window.onkeydown=e=>{
    if(!['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter','Escape','Digit1','Digit2','Digit3'].includes(e.code))return
    if(e.code==='Enter'&&e.target.tagName==='BUTTON')return
    e.preventDefault()
    if(e.repeat)return
    keys.add(e.code)
    if(e.code==='Escape')pause()
    else if(['Space','Enter'].includes(e.code))use()
    else if(!paused&&e.code.startsWith('Digit'))game.send(Number(e.code.at(-1))-1)
  }
  window.onkeyup=e=>keys.delete(e.code)
  window.onblur=()=>{keys.clear();if(!paused&&game.s.phase!=='win')pause()}
  window.onresize=resize
}
let last=0,lag=0,hudKey=''
function frame(now){
  lag+=Math.min(.1,(now-last)/1000);last=now
  const held=(a,b)=>Number(keys.has(a)||keys.has(b))
  while(lag>=1/60){
    lag-=1/60
    if(paused)continue
    time+=1/60
    game.tick(held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),held('KeyS','ArrowDown')-held('KeyW','ArrowUp'))
    for(const b of particles){b.x+=b.vx;b.y+=b.vy;b.vy+=.48;b.age++}
    particles=particles.filter(b=>b.age<65)
  }
  const s=game.s,key=[s.phase,s.index,s.damage,s.tool,s.x,s.y,paused].join('/')
  if(key!==hudKey){hud();hudKey=key}
  draw(s,eggs,time,particles)
  requestAnimationFrame(frame)
}
try{
  eggs=await loadEggs(async id=>(await fetch('./eggs/'+id+'.nexus')).json())
  game=createGame(eggs,effect)
  resize();bind();requestAnimationFrame(frame)
}catch(error){msg.textContent='Unable to load the square. Please refresh.';console.error(error)}
