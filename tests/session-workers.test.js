import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {transform} from 'esbuild'
import {factory} from '../src/session/moduleKit.js'
import {streetFile} from '../src/session/scope.js'

const root=new URL('../',import.meta.url).pathname
function street(dir='src',list=[]){
  for(const item of readdirSync(join(root,dir),{withFileTypes:true})){
    const path=dir+'/'+item.name
    if(item.isDirectory()){if(item.name!=='session')street(path,list)}
    else if(path.endsWith('.js')&&streetFile(path))list.push([path,readFileSync(join(root,path),'utf8')])
  }
  return list
}

test('every street module that starts a worker gets a classic preview worker from the registry',async()=>{
  const users=street().filter(([,text])=>/new Worker\(new URL\(/.test(text))
  const targets=new Set()
  for(const [path,text] of users){
    const code=await factory(path,text,transform)
    for(const [,file] of text.matchAll(/new Worker\(new URL\(\s*['"]([^'"]+\.worker\.js)['"]/g)){
      const target=new URL(file,'https://scene.invalid/'+path).pathname.slice(1)
      targets.add(target)
      assert.ok(streetFile(target),target)
      assert.ok(code.includes('new Worker(globalThis.__workers['+JSON.stringify(target)+'])'),path+' → '+target)
    }
  }
  for(const target of ['src/lights.worker.js','src/human.worker.js','src/animal.worker.js','src/mirrorWear.worker.js'])
    assert.ok(targets.has(target),target)
  // A preview worker loads from the same registry, so every module it
  // reaches must be bundled or come from the vendor runtime.
  const vendor=new Set(['three','three/webgpu','three/tsl','three-mesh-bvh','delaunator','polygon-clipping'])
  const seen=new Set()
  async function reach(path){
    if(seen.has(path))return
    seen.add(path)
    assert.ok(streetFile(path),path+' is not in the preview registry')
    const code=await factory(path,readFileSync(join(root,path),'utf8'),transform)
    for(const [,spec] of code.matchAll(/\brequire\(["']([^'"]+)["']\)/g)){
      if(spec.startsWith('.'))await reach(new URL(spec,'https://scene.invalid/'+path).pathname.slice(1))
      else assert.ok(vendor.has(spec),path+' needs '+spec)
    }
  }
  for(const target of targets)await reach(target)
  assert.ok(seen.has('src/animalRig.js')&&seen.has('src/sparrow/mesh.js'))
})

test('the preview builds one blob worker per worker module of the street and patch',()=>{
  const source=readFileSync(join(root,'src/session/bootstrap.js'),'utf8')
  const body=/function workers\(overrides,table\)\{[\s\S]*?\n  \}/.exec(source)[0]
  const workers=new Function('script','vendor','baseline','loader','return '+body)(parts=>parts.join(''),'blob:vendor','blob:street',function loader(){})
  const urls=workers('{}',{'src/market.js':1,'src/lights.worker.js':1,'src/animal.worker.js':1,'src/mirrorWear.worker.js':1,'src/placed/fan.worker.js':1})
  assert.deepEqual(Object.keys(urls).sort(),['src/animal.worker.js','src/lights.worker.js','src/mirrorWear.worker.js','src/placed/fan.worker.js'])
  assert.ok(urls['src/animal.worker.js'].startsWith('importScripts("blob:vendor","blob:street");'))
  assert.ok(urls['src/animal.worker.js'].endsWith('(globalThis.__street)("src/animal.worker.js");'))
})

test('a failing preview worker is left to its own fallback instead of ending the preview',()=>{
  const source=readFileSync(join(root,'src/session/bootstrap.js'),'utf8')
  const body=/globalThis\.Worker=(class extends Worker\{[\s\S]*?\n  \})/.exec(source)[1]
  class Stand extends EventTarget{constructor(url){super();this.url=url}}
  const Preview=new Function('Worker','return '+body)(Stand)
  const worker=new Preview('blob:mirror'),seen=[]
  // The client still hears the failure and picks its main-thread path.
  worker.addEventListener('error',()=>seen.push('fallback'))
  const event=new Event('error',{cancelable:true})
  worker.dispatchEvent(event)
  assert.equal(worker.url,'blob:mirror')
  assert.deepEqual(seen,['fallback'])
  assert.equal(event.defaultPrevented,true)
})

test('animal and bird bakes use the preview worker and fall back to the main thread when it fails',async()=>{
  const code=await factory('src/animalBake.js',readFileSync(join(root,'src/animalBake.js'),'utf8'),transform)
  const made=[]
  class Stand{
    constructor(url,options){this.url=url;this.options=options;this.posted=[];made.push(this)}
    postMessage(job){this.posted.push(job)}
    terminate(){this.ended=true}
  }
  const saved={window:globalThis.window,Worker:globalThis.Worker,__workers:globalThis.__workers}
  Object.assign(globalThis,{window:{addEventListener(){},removeEventListener(){}},Worker:Stand,
    __workers:{'src/animal.worker.js':'blob:animal'}})
  try{
    const module={exports:{}}
    new Function('return '+code)()(module,module.exports,()=>({}))
    const {bake}=module.exports,answers=[]
    assert.equal(bake({home:{kind:'pug'},lod:0,night:false},model=>answers.push(model)),true)
    assert.equal(made.length,1)
    assert.equal(made[0].url,'blob:animal')
    assert.equal(made[0].options,undefined)
    assert.equal(made[0].posted[0].home.kind,'pug')
    // A worker that fails answers its callers with null, and later bakes
    // report false so each caller builds the mesh itself.
    let prevented=false
    made[0].onerror({preventDefault(){prevented=true}})
    assert.ok(prevented&&made[0].ended)
    assert.deepEqual(answers,[null])
    assert.equal(bake({bird:[1]},()=>{}),false)
    assert.equal(made.length,1)
  }finally{
    for(const [key,value] of Object.entries(saved)){
      if(value===undefined)delete globalThis[key]
      else globalThis[key]=value
    }
  }
})
