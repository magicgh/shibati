// A plain three.js view of the facial shape keys: the same deltas the street
// rig applies, here as BufferGeometry morph targets with sliders.
import * as THREE from 'three'
import { World } from './world.js'
import { portrait, eyelids } from './model.js'
import { faceKeys, faceShapes } from './faceKeys.js'
import { expression, keySlot } from './faceExpression.js'
import { smooth, stride } from './math.js'

const common={build:1,trim:0x483e37,style:2,glasses:false,cap:false,scale:1,gear:0}
const people=[
  {label:'Porter, sixties',variant:.3940606713294983,age:.834,feminine:false,hairStyle:0,skin:0xae7854,hair:0x737169,role:'porter',gear:4,porter:true},
  {label:'Woman, twenties',variant:.6247671281453222,age:.27,feminine:true,hairStyle:1,skin:0xdca685,hair:0x231e1b,style:5},
  {label:'Man, forties',variant:.4174,age:.52,feminine:false,hairStyle:1,skin:0xc68a67,hair:0x251e19},
  {label:'Grandmother',variant:.779,age:.962,feminine:true,hairStyle:0,skin:0xce9674,hair:0x625b54,style:5},
  {label:'Clerk, thirties',variant:.17695745499804616,age:.399,feminine:true,hairStyle:2,skin:0xc18b6d,hair:0x191817,style:4}
].map(p=>({...common,...p}))

const $=id=>document.getElementById(id)
const renderer=new THREE.WebGLRenderer({antialias:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
renderer.outputColorSpace=THREE.SRGBColorSpace
renderer.toneMapping=THREE.ACESFilmicToneMapping
$('view').append(renderer.domElement)
const scene=new THREE.Scene()
scene.background=new THREE.Color(0x2a2f2f)
const camera=new THREE.PerspectiveCamera(24,1,.01,10)
// Drag to turn the head, scroll to move closer.
const turn={yaw:-.2,pitch:0,distance:.62}
renderer.domElement.addEventListener('pointermove',e=>{
  if(!(e.buttons&1))return
  turn.yaw-=e.movementX*.006
  turn.pitch=Math.max(-1.2,Math.min(1.2,turn.pitch+e.movementY*.006))
})
renderer.domElement.addEventListener('wheel',e=>{
  e.preventDefault()
  turn.distance=Math.max(.25,Math.min(2.5,turn.distance*Math.exp(e.deltaY*.001)))
},{passive:false})
function look(){
  const c=Math.cos(turn.pitch),target=new THREE.Vector3(0,-.025,.03)
  camera.position.set(Math.sin(turn.yaw)*c,Math.sin(turn.pitch),Math.cos(turn.yaw)*c).multiplyScalar(turn.distance).add(target)
  camera.lookAt(target)
}
scene.add(new THREE.HemisphereLight(0xdfe8ee,0x4a3a30,1.1))
const sun=new THREE.DirectionalLight(0xfff1dd,2.4)
sun.position.set(.6,.9,1.1)
scene.add(sun)
const rim=new THREE.DirectionalLight(0xbcd4ff,.8)
rim.position.set(-1,.3,-.6)
scene.add(rim)
const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0})
let mesh=null,table=faceKeys.map(k=>({...k,traits:{...k.traits}}))

function capture(make){
  const w=new World(813),chunk=w.cell(0,0)
  w.cell=()=>chunk
  make(w.root)
  return chunk.buffer.slice(0,chunk.n)
}
// Expand the sparse key records of one part into dense relative morph arrays.
function spread(part,offset,keys,positions,normals){
  if(!part)return
  const span=(part.keys+(part.blink?1:0))*6
  for(let i=0;i<part.count;i++){
    const r=part.slot[i]
    if(r<0)continue
    for(let j=0;j<keys;j++){
      const o=r*span+j*6,v=(offset+i)*3
      for(let c=0;c<3;c++){
        positions[j][v+c]=part.delta[o+c]
        normals[j][v+c]=part.delta[o+3+c]
      }
    }
  }
}
function headGeometry(person,lod){
  const head=capture(f=>portrait(f,person,lod===0,lod))
  const lids=lod===0?capture(f=>eyelids(f,person,0)):new Float32Array(0)
  const shapes=faceShapes(person,lod,table)
  const data=new Float32Array(head.length+lids.length)
  data.set(head);data.set(lids,head.length)
  const n=data.length/stride,K=table.length
  const position=new Float32Array(n*3),normal=new Float32Array(n*3),color=new Float32Array(n*3)
  const tone=new THREE.Color()
  for(let i=0;i<n;i++){
    const k=i*stride,s=.4+.6*Math.min(1,data[k+12])
    position.set(data.subarray(k,k+3),i*3)
    normal.set(data.subarray(k+3,k+6),i*3)
    tone.setRGB(data[k+9]*s,data[k+10]*s,data[k+11]*s,THREE.SRGBColorSpace)
    color.set([tone.r,tone.g,tone.b],i*3)
  }
  // The builders mirror grids between the two sides, so winding varies.
  // The street draws both faces with stored normals. Here each quad turns
  // its front to agree with those normals instead.
  const index=new Uint32Array(n*1.5)
  const p=i=>data.subarray(i*stride,i*stride+3)
  for(let i=0,j=0;i<n;i+=4){
    const a=p(i),b=p(i+1),c=p(i+2),d=p(i+3)
    const u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],v=[d[0]-b[0],d[1]-b[1],d[2]-b[2]]
    const g=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
    let facing=0
    for(let q=i;q<i+4;q++)for(let c=0;c<3;c++)facing+=g[c]*data[q*stride+3+c]
    if(facing>=0){
      index[j++]=i;index[j++]=i+1;index[j++]=i+2
      index[j++]=i;index[j++]=i+2;index[j++]=i+3
    }else{
      index[j++]=i;index[j++]=i+2;index[j++]=i+1
      index[j++]=i;index[j++]=i+3;index[j++]=i+2
    }
  }
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.BufferAttribute(position,3))
  geo.setAttribute('normal',new THREE.BufferAttribute(normal,3))
  geo.setAttribute('color',new THREE.BufferAttribute(color,3))
  geo.setIndex(new THREE.BufferAttribute(index,1))
  // The closing lids are one more morph target at the closest level.
  const names=[...table.map(k=>k.name),...(lod===0?['blink']:[])]
  const positions=names.map(()=>new Float32Array(n*3)),normals=names.map(()=>new Float32Array(n*3))
  spread(shapes.head,0,K,positions,normals)
  if(lod===0){
    spread(shapes.lids,head.length/stride,K+1,positions,normals)
  }
  geo.morphAttributes.position=positions.map(a=>new THREE.BufferAttribute(a,3))
  geo.morphAttributes.normal=normals.map(a=>new THREE.BufferAttribute(a,3))
  geo.morphTargetsRelative=true
  geo.computeBoundingSphere()
  const result=new THREE.Mesh(geo,material)
  result.morphTargetDictionary=Object.fromEntries(names.map((name,i)=>[name,i]))
  result.morphTargetInfluences=names.map(()=>0)
  // The street flips model z for three.js. Mirroring x instead is the same
  // flip turned to face this camera.
  result.scale.x=-1
  return result
}

const sliders=new Map()
function controlsFor(names){
  const box=$('sliders')
  box.replaceChildren()
  sliders.clear()
  for(const name of names){
    const label=document.createElement('label')
    const input=Object.assign(document.createElement('input'),{type:'range',min:0,max:1,step:.01,value:0})
    const out=document.createElement('output')
    out.value='0.00'
    input.oninput=()=>{
      animating=false
      $('animate').textContent='Animate'
      set(name,+input.value)
    }
    label.append(name,input,out)
    box.append(label)
    sliders.set(name,{input,out})
  }
}
function set(name,value){
  const i=mesh.morphTargetDictionary[name]
  if(i===undefined)return
  mesh.morphTargetInfluences[i]=value
  const s=sliders.get(name)
  if(s){s.input.value=value;s.out.value=value.toFixed(2)}
}

let current=people[0]
function rebuild(){
  $('status').textContent='Building keys…'
  requestAnimationFrame(()=>setTimeout(()=>{
    const start=performance.now()
    const lod=+$('lod').value
    if(mesh){scene.remove(mesh);mesh.geometry.dispose()}
    mesh=headGeometry(current,lod)
    scene.add(mesh)
    controlsFor(Object.keys(mesh.morphTargetDictionary))
    const count=mesh.geometry.attributes.position.count
    $('status').textContent=`${count.toLocaleString()} vertices, ${mesh.morphTargetInfluences.length} morph targets, built in ${Math.round(performance.now()-start)} ms`
  }))
}

for(const [i,p] of people.entries())$('person').append(new Option(p.label,i))
$('person').onchange=()=>{
  current=people[+$('person').value]
  $('variant').value=current.variant
  rebuild()
}
$('variant').value=current.variant
$('variant').onchange=()=>{
  const v=+$('variant').value
  if(v>=0&&v<1){current={...current,variant:v};rebuild()}
}
$('lod').onchange=rebuild
$('table').value=JSON.stringify(table,null,1)
$('rebuild').onclick=()=>{
  try{
    const next=JSON.parse($('table').value)
    if(!Array.isArray(next)||!next.every(k=>k.name&&k.traits))throw Error('Each key needs a name and traits')
    table=next
    rebuild()
  }catch(e){$('status').textContent=e.message}
}
let animating=false,clock=0
$('animate').onclick=()=>{
  animating=!animating
  $('animate').textContent=animating?'Stop':'Animate'
}
$('reset').onclick=()=>{
  animating=false
  $('animate').textContent='Animate'
  for(const name of Object.keys(mesh?.morphTargetDictionary??{}))set(name,0)
}

// Centre the head in the part of the window that the panel leaves free.
function resize(){
  const w=innerWidth,h=innerHeight
  renderer.setSize(w,h)
  camera.aspect=w/h
  camera.setViewOffset(w,h,-($('panel').offsetWidth||0)/2,0,w,h)
  camera.updateProjectionMatrix()
}
addEventListener('resize',resize)
resize()
let last=performance.now()
renderer.setAnimationLoop(now=>{
  const dt=Math.min(.1,(now-last)/1000)
  last=now
  if(animating&&mesh){
    clock+=dt
    const role=$('role').value
    const person={...current,role:role==='rest'?'':role||current.role,path:[],
      gear:role==='porter'||role==='produce'?4:current.gear,porter:role==='porter'}
    const pose={seconds:clock,rest:role==='rest'?1:0,slope:role==='porter'?.5:0}
    const weights=expression(person,pose)
    for(const key of table)set(key.name,weights[keySlot[key.name]]??0)
    const cycle=(clock+current.variant*12.96)%(3.31+1.843*current.variant)
    set('blink',smooth(0,.074,cycle)*(1-smooth(.093,.192,cycle)))
  }
  look()
  renderer.render(scene,camera)
})
// Tools can drive the page: window.faceLab.set('smile',.8)
window.faceLab={set:(name,v)=>set(name,v),get mesh(){return mesh},rebuild,people,turn,
  pick(i){$('person').value=i;$('person').onchange()},
  ready:()=>!!mesh}
rebuild()
