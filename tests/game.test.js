import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createGame,tools,loadEggs} from '../src/game.js'

const read=async id=>JSON.parse(await readFile(new URL('../eggs/'+id+'.nexus',import.meta.url)))
const eggs=await loadEggs(read)
function run(chain,manual=false){
  const g=createGame(chain)
  function steps(n,x=0){for(let i=0;i<n;i++)g.tick(x)}
  steps(110)
  assert.equal(g.s.phase,'talk')
  g.send('use');g.tick()
  if(manual)steps(90,1)
  else g.send('use')
  steps(180)
  assert.equal(g.s.phase,'play')
  for(const e of chain){
    assert.equal(g.s.damage,0)
    g.send(tools.indexOf(e.weakness))
    for(let i=0;i<Math.ceil(e.strength/3);i++){
      g.send('use');g.send('use');steps(17)
      assert.equal(g.s.damage,Math.min(e.strength,(i+1)*3))
    }
    assert.equal(g.s.phase,'break')
    steps(90)
  }
  assert.equal(g.s.phase,'win')
}
test('Walk to tools, respect cooldowns and hatch',()=>run(eggs,true))
test('Follow a fourth file without editing systems',async()=>{
  const chain=await loadEggs(async id=>{
    if(id==='tiny')return {...eggs.at(-1),name:'Tiny',scale:.27}
    const e=await read(id)
    if(!e.child)e.child='tiny'
    return e
  })
  assert.equal(chain.length,4)
  run(chain)
})
test('Reject cycles and oversized children',async()=>{
  await assert.rejects(loadEggs(()=>({...eggs[0],child:'tide'})),/link/)
  await assert.rejects(loadEggs(()=>eggs[0]),/shell/)
})
