import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {project,restore} from '../src/session/history.js'
import {expectation,shortContext} from '../src/session/intent.js'
import {requestEdit} from '../src/session/model.js'
import {prepareLayer,validLayer} from '../src/session/layer.js'
import {World} from '../src/world.js'
import {M} from '../src/math.js'
import {skyTime} from '../src/solar.js'
import {calendar} from '../src/climate.js'

const entry='src/additions.js',call='place(w, view, [])',hook='export function additions(w, view) {'
const base={[entry]:readFileSync(new URL('../src/additions.js',import.meta.url),'utf8')}
const view=x=>({x,y:1.58,z:1,yaw:0,pitch:-.2,spots:[{x,y:0,z:4,yaw:0,width:1.5}]})
const select=(scene,prompt)=>scene.target(prompt,expectation(prompt).adding)
function recipe(slot,kind,color){
  const item={kind,color}
  const after='place(w, view, '+JSON.stringify([item])+')'
  return {slot,view:view(slot),expect:expectation('Add a '+kind),patches:[{path:entry,before:call,after}]}
}
function custom(slot,name,body){
  return {slot,view:view(slot),expect:expectation('Create a '+name),patches:[
    {path:entry,before:hook,after:`import {${name}} from './placed/${name}.js'\n${hook}\n  ${name}(w,view)`},
    {path:'src/placed/'+name+'.js',before:'',after:`export function ${name}(w,view){ ${body} }`}
  ]}
}
const crate='src/placed/timberCrate.js',paint='src/paint/oil.js'
const first=custom(0,'timberCrate','w.root.box(0,.5,4,1,1,1,M.wood,oil)')
first.patches[1].after=`import {oil} from '../paint/oil.js'\n`+first.patches[1].after
first.patches.push({path:paint,before:'',after:'export const oil=0xbb2211'})
const changes=[first,recipe(1,'dog'),recipe(2,'bench','#df2413'),
  custom(3,'brassTelescope','w.root.box(0,1,4,.1,2,.1,M.metal,0x888888)'),
  recipe(4,'bench','#2245cc'),recipe(5,'cat')]
const update=(prompt,path,before,after,slot=0)=>({slot,view:view(42),expect:expectation(prompt),patches:[{path,before,after}]})

test('creation, edits and deletion are distinct in either UI language',()=>{
  for(const text of ['放一只巴哥犬','再加一只狗','请帮我加一台风扇','给我加一只猫','Place a brass fan',
    'Add another dog near the existing bench','Place a fan in front of me','Make a new bench','Add a moving platform']){
    assert.equal(expectation(text).adding,true,text)
  }
  for(const text of ['paint the dog a different color','move the dog','give the dog a hat','put the dog here','Place the existing cat here',
    'make the previous fan spin','repaint a bench','把狗改成白色','把原来那只狗往前移一米','给箱子加上碰撞']){
    assert.equal(expectation(text).adding,false,text)
    assert.equal(shortContext(text),false,text)
  }
  assert.equal(expectation('Add a ceramic dog figurine').adding,true)
  assert.equal(expectation('Add a wooden chair next to the dog').living,false)
  assert.equal(expectation('移除木箱再加一只狗').living,true)
  for(const text of ['remove the spinning fan','把自动扶梯拆掉','删除那只猫','换成小狗的海报']){
    assert.ok(!expectation(text).animated,text)
  }
  assert.equal(expectation('把箱子换成会走的哈巴狗').living,true)
  assert.equal(expectation('replace the crate with a pedestrian').person,true)
  assert.equal(expectation('turn the statue into a working escalator').transport,true)
  assert.equal(expectation('make the static box move').animated,true)
  assert.equal(expectation('让雕像动起来').animated,true)
  for(const text of ['rotate the box by 90 degrees','将木箱旋转30度']){
    assert.equal(expectation(text).adding,false)
    assert.equal(expectation(text).animated,false)
  }
})

test('revision targets come from accepted code, geometry, imports and structured data',()=>{
  const scene=project(base,changes)
  for(const [slot,text] of [
    [0,'把木箱重新上色'],[0,'Edit src/paint/oil.js'],[0,'Repaint the wooden crate'],
    [1,'paint the dog a different color'],[1,'move the dog next to the cat'],
    [1,'把狗换成一只猫'],[1,'replace the dog with a bench'],
    [2,'把红色长椅改成蓝色'],[2,'给红色长凳刷成蓝色'],[2,'move the first bench'],[4,'把第二张长椅挪到这里'],
    [3,'Adjust the telescope'],[3,'change brassTelescope.js'],[4,'Paint the blue bench red'],
    [5,'调整最后的猫'],[6,'Add another dog']]){
    assert.equal(select(scene,text),slot,text)
  }
  assert.deepEqual(scene.focus(0),[crate,paint])
  assert.match(scene.source(0)[entry],/timberCrate/)
  assert.doesNotMatch(scene.source(0)[entry],/brassTelescope/)
})

test('nested helper revisions keep their slot and source view, except for explicit relocation',()=>{
  const edit=update('paint the wooden crate green',paint,'0xbb2211','0x22bb33')
  const scene=project(base,[...changes,edit])
  assert.deepEqual(scene.layers.map(l=>l.slot),[0,1,2,3,4,5])
  assert.deepEqual(scene.layers[0].view,view(0))
  assert.equal(scene.layers[0].last,changes.length)
  assert.equal(select(scene,'make it larger'),0)
  assert.equal(scene.edits[paint],'export const oil=0x22bb33')
  assert.equal(scene.layers[5].items[0].kind,'cat')
  for(const prompt of ['把木箱移到我面前','把木箱放在我的眼前','Move the crate here','bring it to my current position']){
    const relocated={...edit,expect:expectation(prompt)}
    assert.deepEqual(project(base,[...changes,relocated]).layers[0].view,view(42),prompt)
  }
  const saved=JSON.parse(JSON.stringify({changes:[...changes,edit]}))
  assert.deepEqual(project(base,restore(saved)).layers,scene.layers)
  assert.deepEqual(project(base,restore(saved).slice(0,-1)).layers,project(base,changes).layers)
  assert.doesNotMatch(JSON.stringify(saved),/paint the wooden crate green/)
})

test('refreshing only a helper still validates real motion, contact and replacement type',()=>{
  const state={world:new World(),sky:skyTime(calendar(7,4,815))}
  state.world.patch(-4,4,-4,9,0)
  state.world.finish()
  const box=y=>w=>w.root.box(0,y,4,.38,.38,.38,M.wood,0x824124)
  for(const [prompt,reason] of [
    ['make the crate spin',/still/],['replace the crate with a walking dog',/still/],
    ['把木箱换成一个行人',/walking/],['replace the box with an elevator',/transport/],
    ['give the box solid collision',/collision/]
  ]){
    const edit=update(prompt,paint,'0xbb2211','0x223344')
    const {view,expect}=project(base,[...changes,edit]).layers[0]
    assert.throws(()=>prepareLayer(state,view,null,expect,box(2.6)),reason,prompt)
  }
  const check=expectation('add collision to the crate')
  const layer=prepareLayer(state,view(0),null,check,box(.19))
  assert.ok(layer.physical.generated>0)
  assert.throws(()=>validLayer(state,layer,{x:0,z:4}),/position/)
})

test('removing an object detaches unused worker modules and undo restores them',()=>{
  const earlier=project(base,changes)
  const remove=update('remove the red wooden crate',entry,earlier.source(0)[entry],base[entry])
  const after=project(base,[...changes,remove])
  assert.equal(after.layers.length,5)
  assert.ok(!after.edits[crate]&&!after.edits[paint])
  assert.ok(after.edits['src/placed/brassTelescope.js'])
  assert.deepEqual(project(base,[first,remove]).edits,{})
  assert.throws(()=>project(base,[first,remove,update('paint the crate',paint,'0xbb2211','0x112233')]),/unwired/)
  assert.throws(()=>project(base,[first,{...remove,expect:expectation('replace it with a spinning fan')}]),/position/)
  assert.equal(project(base,changes).edits[paint],earlier.edits[paint])
})

test('a shared helper does not move or transfer motion requirements to a sibling',()=>{
  const second=custom(1,'tinPot','w.root.box(0,.2,1,.3,.4,.3,M.metal,oil)')
  second.patches[1].after="import {oil} from '../paint/oil.js'\n"+second.patches[1].after
  const change=update('Move the crate here and make it spin',paint,'0xbb2211','0x112233')
  const scene=project(base,[first,second,change])
  assert.equal(scene.layers[0].expect.animated,true)
  assert.deepEqual(scene.layers[0].view,view(42))
  assert.equal(scene.layers[1].expect.animated,false)
  assert.deepEqual(scene.layers[1].view,view(1))
  assert.equal(select(scene,'repaint it'),0)
})

test('a single local mock sees the intended helper and no previous prompts',async t=>{
  const text='请给之前的木箱换个颜色',scene=project(base,changes),id=select(scene,text)
  let count=0
  t.mock.method(globalThis,'fetch',async(url,{body})=>{
    count++
    assert.equal(String(url),'http://127.0.0.1:9123/v1/chat/completions')
    const user=JSON.parse(JSON.parse(body).messages[1].content)
    assert.equal(user.task,text)
    assert.ok(user.sources.some(s=>s.path===paint&&s.source.includes('0xbb2211')))
    assert.equal(user.view.x,0)
    const content=JSON.stringify({patches:[{path:paint,before:'0xbb2211',after:'0x334455'}]})
    return Response.json({choices:[{message:{content}}]})
  })
  await requestEdit({base:'http://127.0.0.1:9123',key:'fixture-token',model:'local-mock',
    files:scene.source(id),view:scene.layers[id].view,focus:scene.focus(id),prompt:text})
  assert.equal(count,1)
})
