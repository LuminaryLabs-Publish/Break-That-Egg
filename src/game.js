import {createWorld,createScheduler,defineResource,defineEvent} from '../vendor/ecs.js'
export const tools=['Hammer','Pickaxe','Chisel']
export async function loadEggs(read){
  const eggs=[], seen=new Set()
  let id='tide', limit=1.01
  while(id!==null){
    if(!/^[a-z][a-z0-9-]*$/.test(id)||typeof id!=='string'||seen.has(id)) throw Error('Invalid egg link')
    seen.add(id)
    const e=await read(id)
    if(e.format!=='luminary.game-egg/1'||!e.name||!Number.isFinite(e.scale)||e.scale<=0||e.scale>=limit||
      !Number.isSafeInteger(e.strength)||e.strength<1||!tools.includes(e.weakness)||
      e.colors.length!==3||!e.colors.every(c=>/^#[0-9a-f]{6}$/i.test(c))) throw Error('Invalid shell '+id)
    eggs.push(e)
    limit=e.scale
    id=e.child
  }
  return eggs
}
const State=defineResource('Square'), Action=defineEvent('Action')
export function createGame(eggs,effect=()=>{}){
  const world=createWorld(), scheduler=createScheduler()
  const s={x:-196,y:540,woman:-560,phase:'intro',age:0,tool:0,index:0,damage:0,cool:0,goal:null,walking:false}
  world.setResource(State,s)
  function phase(p){s.phase=p;s.age=0;s.goal=null;s.walking=false}
  function approach(){
    const r=eggs[s.index].scale*150
    s.goal={x:s.x<0?-r-24:r+24,y:468}
  }
  function use(){
    if(s.phase==='intro'){s.woman=-264;phase('talk')}
    else if(s.phase==='talk')phase('box')
    else if(s.phase==='box')s.goal={x:218,y:529}
    else if(s.phase==='play'&&!s.cool){
      const egg=eggs[s.index]
      if(Math.hypot(s.x,s.y-459)>egg.scale*150+80){approach();return}
      const strong=tools[s.tool]===egg.weakness
      s.damage=Math.min(egg.strength,s.damage+(strong?3:1))
      s.cool=16
      effect(strong?'smash':'tap')
      if(s.damage===egg.strength){phase('break');effect('burst')}
    }
  }
  scheduler.addSystem('input',w=>{
    for(const a of w.readEvents(Action)){
      if(a==='use')use()
      else if(['box','play'].includes(s.phase)){
        if(typeof a==='number'&&s.phase==='play')s.tool=a
        if(typeof a==='object')s.goal=a
      }
    }
  })
  let dx,dy
  scheduler.addSystem('simulate',w=>{
    const p=w.getResource(State)
    p.age++
    if(p.cool)p.cool--
    if(p.phase==='intro'){if((p.woman+=3)>=-264)phase('talk')}
    else if(p.phase==='talk'){if(p.age>270)phase('box')}
    else p.woman=Math.max(-1300,p.woman-3)
    if(!['box','play'].includes(p.phase))return
    if(dx||dy)p.goal=null
    const x=p.goal?p.goal.x-p.x:dx*4,y=p.goal?p.goal.y-p.y:dy*4
    const dist=Math.hypot(x,y)
    p.walking=dist>0.1
    if(dist<=4)p.goal=null
    p.x=Math.max(-284,Math.min(284,p.x+x/Math.max(1,dist/4)))
    p.y=Math.max(450,Math.min(586,p.y+y/Math.max(1,dist/4)))
  })
  scheduler.addSystem('resolve',()=>{
    if(s.phase==='box'&&Math.hypot(s.x-218,s.y-529)<65){
      phase('play');effect('open');approach()
    }
    if(s.phase==='break'&&s.age>=55){
      s.index++;s.damage=0
      if(s.index===eggs.length){phase('win');effect('win')}
      else {phase('play');approach()}
    }
  })
  return {s,send:a=>world.emit(Action,a),tick:(x=0,y=0)=>{dx=x;dy=y;scheduler.run(world)}}
}
