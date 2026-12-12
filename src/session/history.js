import {applyEdits,references} from './model.js'
import {recipe} from './layer.js'
import {targetSubject} from './intent.js'
import {choose} from './subjects.js'

const entry='src/additions.js'
const behavior=['animated','living','person','transport','light','collision']
const compact=text=>text.replace(/\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|[\s;]/g,'')

// Trace literal local imports only. Never load or evaluate submitted code.
function dependencies(path,code,files,base){
  const paths=new Set()
  function visit(owner,text){
    for(const dep of references(owner,text)){
      if(Object.hasOwn(files,dep)&&!Object.hasOwn(base,dep))paths.add(dep)
    }
  }
  visit(path,code)
  for(const dep of paths)visit(dep,files[dep])
  return paths
}

// Each placement retains the view used to construct it. Revisions may
// change a helper without touching the entry file or moving the object.
export function project(base,changes,lang){
  const slots=new Map(),edits={},vacancies=new Set()
  let files=base
  const source=slot=>({...files,[entry]:slots.get(slot)?.code??base[entry]})
  for(const [index,action] of changes.entries()){
    if(action.vacancy!==undefined){
      const id=action.vacancy
      if(typeof id!=='string'||!(/^-?\d+\/-?\d+\/-?\d+$/.test(id))||vacancies.has(id)||action.patches.length)throw Error('patch')
      vacancies.add(id)
      continue
    }
    const {patches,view,expect={}}=action
    const slot=action.slot??index
    if(!Number.isInteger(slot)||slot<0||slot>index||!view)throw Error('patch')
    const result=applyEdits(source(slot),patches,lang)
    const changed=new Set(patches.map(p=>p.path))
    for(const path of changed){
      if(path===entry)continue
      if(result[path]===base[path])delete edits[path]
      else edits[path]=result[path]
    }
    function revise(previous,code,items){
      const next={...expect,additions:true}
      if(!expect.replace&&!expect.removing){
        for(const k of behavior)if(previous?.expect[k])next[k]=true
      }
      return {code,items,view:expect.relocate?view:previous?.view??view,
        expect:next,last:index,paths:dependencies(entry,code,result,base)}
    }
    if(changed.has(entry)){
      const code=result[entry]
      if(code===base[entry]||expect.removing&&compact(code)===compact(base[entry])){
        if(!expect.removing&&(expect.replace||expect.animated||expect.collision))throw Error('position')
        slots.delete(slot)
      }else slots.set(slot,revise(slots.get(slot),code,recipe(base,result,[{path:entry}])))
    }
    // A shared helper can rebuild multiple objects. Only the target may
    // move or acquire different validation requirements.
    const affected=[...slots].filter(([,layer])=>layer.last!==index&&patches.some(p=>layer.paths.has(p.path)))
    for(const [id,layer] of affected){
      if(id===slot||(!changed.has(entry)&&affected.length===1)){
        slots.set(id,revise(layer,layer.code,layer.items))
      }else layer.paths=dependencies(entry,layer.code,result,base)
    }
    files={...result,[entry]:base[entry]}
  }

  const layers=[],global=Object.keys(edits).filter(path=>Object.hasOwn(base,path))
  const used=new Set(global)
  for(const path of global)for(const dep of dependencies(path,files[path],files,base))used.add(dep)
  for(const [slot,{view,expect,items,code,last,paths}] of slots){
    const path=items?null:'src/__placed_'+slot+'.js'
    if(path){edits[path]=code;used.add(path)}
    for(const dep of paths)used.add(dep)
    layers.push({slot,path,view,expect,items,last})
  }
  // Removing the final import must also detach its helpers from the worker.
  for(const path of Object.keys(edits))if(!used.has(path))delete edits[path]
  // A stale, detached helper by itself can no longer change the scene.
  if(changes.at(-1)?.patches.length&&changes.at(-1).patches.every(({path})=>path!==entry&&!Object.hasOwn(base,path)&&!used.has(path)))throw Error('unwired')
  function target(prompt,adding){
    if(adding||!layers.length)return changes.length
    const candidates=[...slots].map(([slot,layer])=>({slot,...layer}))
    return choose(targetSubject(prompt),candidates,base[entry],files)
  }
  function focus(slot){
    return [...(slots.get(slot)?.paths??[])]
  }
  return {source,target,focus,layers,edits,global,vacancies}
}

export function restore(snapshot){
  const changes=snapshot?.changes??(snapshot?.patches?[snapshot]:[])
  if(!Array.isArray(changes)||changes.some(v=>!v||!Array.isArray(v.patches)||
    !['x','y','z','yaw','pitch'].every(k=>Number.isFinite(v.view?.[k]))))throw Error('expired')
  return changes
}
