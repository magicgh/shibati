import {applyEdits} from './model.js'
import {recipe} from './layer.js'

const entry='src/additions.js'
// Each independent placement keeps its submitted viewpoint. Revisions see
// the code of the targeted layer while district edits share a source tree.
// Replaying a saved edit follows exactly the same policy as a fresh patch.
export function project(base,changes,lang){
  const slots=new Map(),edits={}
  let files=base
  const source=slot=>({...files,[entry]:slots.get(slot)?.code??base[entry]})
  for(const [index,action] of changes.entries()){
    const {patches,view,expect={}}=action
    const slot=action.slot??index
    if(!Number.isInteger(slot)||slot<0||slot>index||!view)throw Error('patch')
    const before=source(slot)
    const result=applyEdits(before,patches,lang)
    const isPlacement=patches.some(p=>p.path===entry)
    for(const {path} of patches){
      if(path!==entry){
        if(result[path]===base[path])delete edits[path]
        else edits[path]=result[path]
      }
    }
    if(isPlacement){
      const code=result[entry]
      if(code===base[entry])slots.delete(slot)
      else{
        const items=recipe(base,result,[{path:entry}])
        const previous=slots.get(slot)
        slots.set(slot,{slot,view:previous?.view??view,items,code,
          expect:{...expect,additions:true},last:index})
      }
    }
    files={...result,[entry]:base[entry]}
  }
  const layers=[]
  for(const {slot,view,expect,items,code,last} of slots.values()){
    const path=items?null:'src/__placed_'+slot+'.js'
    if(path)edits[path]=code
    layers.push({slot,path,view,expect,items,last})
  }
  const global=Object.keys(edits).filter(path=>Object.hasOwn(base,path))
  function target(prompt,adding){
    if(adding||!layers.length)return changes.length
    const terms=[
      [/狗|犬|pug|dog|puppy/i,/pug|dog/], [/猫|cat/i,/cat/],
      [/灯笼|lantern/i,/lanterns/], [/风扇|fan/i,/fan/],
      [/椅|凳|bench/i,/bench/], [/花|植物|盆栽|plant/i,/plant/],
      [/npc|老人|路人|行人|棒棒|婆婆|pedestrian|porter|person/i,/person/],
      [/扶梯|escalator/i,/escalator/]
    ]
    const term=terms.find(([r])=>r.test(prompt))
    if(term){
      const match=layers.findLast(layer=>term[1].test(JSON.stringify(layer.items)))
      if(match)return match.slot
    }
    return layers.at(-1).slot
  }
  return {source,target,layers,edits,global}
}
export function restore(snapshot){
  const changes=snapshot?.changes??(snapshot?.patches?[snapshot]:[])
  if(!Array.isArray(changes)||changes.some(v=>!v||!Array.isArray(v.patches)||
    !['x','y','z','yaw','pitch'].every(k=>Number.isFinite(v.view?.[k]))))throw Error('expired')
  return changes
}
