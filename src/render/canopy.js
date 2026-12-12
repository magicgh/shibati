import { gustAt, extinction } from './atmosphere.js'
import {
  InstancedBufferGeometry, BufferAttribute, InstancedBufferAttribute, StreamDrawUsage,
  Mesh, DoubleSide, NodeMaterial, Frustum, Matrix4, Sphere
} from 'three/webgpu'
import {
  attribute, varying, vec2, vec3, vec4, float, int, Fn, If, Discard, sin, cos,
  clamp, min, max, abs, dot, pow, mix, smoothstep, normalize, length, texture, exp, select
} from 'three/tsl'
import { M } from '../math.js'
import { figModel } from '../sprig.js'
import { nearShadow } from './sun.js'

function leaves(u) {
  const pos=attribute('position','vec3')
  const localNormal=attribute('faceNormal','vec3')
  const midrib=attribute('petiole','vec3')
  const leaf=attribute('leafUV','vec3')
  const seed=attribute('cluster','vec4')
  const rotation=attribute('rotationCS','vec4')
  const info=attribute('calendarTint','vec4')
  const color=attribute('pigment','vec3')
  const c=rotation.x,s=rotation.y,ct=rotation.z,st=rotation.w
  const rotate=q=>{
    const x=q.x.mul(ct).sub(q.y.mul(st)),y=q.x.mul(st).add(q.y.mul(ct))
    return vec3(c.mul(x).add(s.mul(q.z)),y,c.mul(q.z).sub(s.mul(x)))
  }
  const green=leaf.z.greaterThanEqual(0)
  const date=u.doy.sub(info.x).add(leaf.z.mul(11).sub(5))
  const spring=smoothstep(72,100,date).mul(smoothstep(102,125,date).oneMinus())
  const sprout=smoothstep(96,119,date).mul(smoothstep(122,178,date).oneMinus())
  const cut=smoothstep(81,101,date).mul(smoothstep(104,122,date).oneMinus())
  const density=float(.98).sub(cut.mul(.58))
  const unfold=smoothstep(leaf.z.sub(.112),leaf.z.add(.031),density)
  const lod=smoothstep(14,22,length(seed.xyz.sub(u.eye))).oneMinus()
  const size=select(green,unfold.mul(float(1).sub(sprout.mul(.17))).mul(lod),1)
  const time=u.time
  const windPhase=seed.x.mul(.18).add(seed.z.mul(.57)).add(time.mul(1.44))
  const t=windPhase.add(pos.x.mul(3.9)).add(pos.z.mul(.81))
  const gust=gustAt(u,seed)
  const stiffness=pos.x.mul(.049).mul(gust)
  const breeze=vec3(sin(windPhase),sin(t).mul(.37),cos(windPhase.mul(.76))).add(vec3(u.drift.x,0,u.drift.y).mul(.64)).mul(stiffness)
  const flutter=sin(t.mul(2.23).add(leaf.z.mul(5.45))).mul(gust).mul(.027)
  const drag=select(green,leaf.y.mul(size).mul(flutter.sub(u.crown.w.mul(.14))),0)
  const q=mix(midrib,pos,size)
  const p=seed.xyz.add(rotate(q).mul(seed.w)).add(breeze).add(vec3(drag.mul(.46),drag,0))
  const turn=clamp(spring.mul(leaf.z.mul(.81).add(.83)),0,1)
  const tint=vec3(1).add(vec3(1.23,.23,-.33).mul(turn))
    .add(vec3(.39,.34,-.03).mul(sprout))
  const pigment=select(green,color.mul(tint).mul(info.y),color)
  const n=rotate(localNormal)
  return {p,n,pigment,leaf,info}
}

// Branches and leaves use the same vertex deformation in the main and sun passes.
export function canopyShader(u,maps,shadow) {
  const mat=new NodeMaterial()
  mat.side=DoubleSide
  const {p,n,pigment,leaf,info}=leaves(u)
  if(shadow) {
    const clip=shadow(p)
    mat.vertexNode=clip.vertex
    mat.fragmentNode=clip.fragment
    return mat
  }
  const world=varying(p),normal=varying(n),color=varying(pigment)
  mat.positionNode=p
  mat.fragmentNode=Fn(()=>{
    const v=world.sub(u.eye),d=length(v),dir=normalize(v)
    const N=normalize(select(dot(normal,dir).greaterThan(0),normal.negate(),normal))
    const facing=max(.001,dot(N,dir.negate()))
    const green=leaf.z.greaterThanEqual(0)
    const nl=dot(N,u.sun)
    const sun=nearShadow(u,maps,world,N,nl,float(.71))
    const leafTexture=texture(maps.surfaces,leaf.xy).depth(int(M.ficus))
    const detail=select(green,leafTexture.r.mul(255/191),float(.88))
    const albedo=color.mul(detail)
    const through=pow(max(0,dot(dir,u.sun)),2.3)
    const transmitted=vec3(.95,1.27,.39).mul(max(0,nl.negate()).mul(.63).add(through.mul(.71)))
    const direct=select(green,transmitted.add(max(0,nl)).add(.065),vec3(max(0,nl)))
    const sky=select(green,vec3(.9,1,.94).mul(N.y.mul(.21).add(.4)),vec3(.29))
    const lamp=vec3(1.3,.68,.28).mul(info.z).add(vec3(.41,.8,.76).mul(info.w)).mul(u.lampGain)
    const key=direct.mul(sun).mul(u.sunPower)
    const lighting=sky.mul(u.ambient).mul(.79).add(lamp).add(key)
    const result=albedo.mul(albedo).mul(lighting).toVar()
    If(green,()=>{
      const half=normalize(u.sun.sub(dir))
      const gloss=pow(max(0,dot(N,half)),39)
      const edge=pow(facing.oneMinus(),3).mul(.044).mul(u.dayMix)
      const highlight=gloss.mul(sun).mul(u.flux).mul(u.wetness.mul(.25).add(.09))
      result.addAssign(vec3(.81,.98,.99).mul(highlight.add(edge)))
    })
    const mist=extinction(u,world,d)
    return vec4(mix(result,u.haze,mist),d)
  })()
  return mat
}

function prepare(world){
  if(world.foliage)return world.foliage
  const batches=Array.from({length:4},()=>[])
  for(const s of world.sprays??[]){
    const [x,y,z]=s.root
    let warm=0,cool=0
    for(const lamp of world.lamps){
      const [lx,ly,lz]=lamp.p,d=(x-lx)**2+(y-ly)**2+(z-lz)**2
      if(d>=lamp.r**2)continue
      const gain=lamp.strength*(1-d/lamp.r**2)**2/(1.61+d)
      warm+=gain*lamp.warm;cool+=gain*(1-lamp.warm)
    }
    const rotation=[Math.cos(s.yaw),Math.sin(s.yaw),Math.cos(s.tilt),Math.sin(s.tilt)]
    batches[s.variant].push({
      x,y,z,origin:[x,y,z,s.scale],rotation,info:[s.offset,s.tone,warm,cool]
    })
  }
  return world.foliage=batches
}

function branchBatch(model,material,sprays){
  const geo=new InstancedBufferGeometry()
  for(const [field,data] of [['position',model.positions],['faceNormal',model.normals],
    ['leafUV',model.uv],['petiole',model.roots],['pigment',model.colors]])
    geo.setAttribute(field,new BufferAttribute(data,3))
  geo.setIndex(new BufferAttribute(model.index,1))
  const attr=key=>{
    const a=new InstancedBufferAttribute(new Float32Array(sprays.length*4),4)
    a.setUsage(StreamDrawUsage);geo.setAttribute(key,a)
    return a
  }
  const seed=attr('cluster'),rotation=attr('rotationCS'),info=attr('calendarTint')
  const mesh=new Mesh(geo,material)
  mesh.name='Ficus virens'
  mesh.scale.z=-1
  mesh.layers.enable(2)
  mesh.frustumCulled=false
  // Keep the complete nearby set for the sun. Main and reflected views
  // look in different directions and need independent instance selections.
  const near=[],sent=[],frustum=new Frustum(),matrix=new Matrix4(),sphere=new Sphere()
  let radius=0
  for(const b of [model.positions,model.roots]){
    for(let i=0;i<b.length;i+=3)radius=Math.max(radius,Math.hypot(b[i],b[i+1],b[i+2]))
  }
  // The blade stays between its petiole and its full extent. Bound the
  // shader's wind displacement (gust <= 2.6 * 1.31) plus flutter and droop.
  const margin=(radius*.049+.007)*3.41*2.11+.16
  function cull(eye){
    near.length=0
    for(const e of sprays){
      const d=(e.x-eye.x)**2+(e.y-eye.y)**2+(e.z-eye.z)**2
      if(d<=23*23)near.push(e)
    }
    mesh.visible=near.length>0
  }
  mesh.onBeforeRender=(_renderer,_scene,camera)=>{
    const clip=camera.isPerspectiveCamera
    if(clip)frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem)
    let n=0,changed=false
    for(const e of near){
      if(clip){
        sphere.center.set(e.x,e.y,-e.z)
        sphere.radius=radius*e.origin[3]+margin
        if(!frustum.intersectsSphere(sphere))continue
      }
      if(sent[n]!==e){
        sent[n]=e
        seed.array.set(e.origin,n*4);rotation.array.set(e.rotation,n*4);info.array.set(e.info,n*4)
        changed=true
      }
      n++
    }
    geo.instanceCount=n
    if(changed)for(const a of [seed,rotation,info]){
      a.clearUpdateRanges()
      a.addUpdateRange(0,n*4)
      a.needsUpdate=true
    }
  }
  return {mesh,cull}
}

export function foliage(scene,u,maps,world,enabled=true){
  if(!enabled)return {cull(){},dispose(){}}
  const material=canopyShader(u,maps)
  const batches=prepare(world).map((sprays,i)=>{
    const batch=branchBatch(figModel(i),material,sprays)
    scene.add(batch.mesh)
    return batch
  })
  u.canopy.value=1
  let oldX=Infinity,oldY=Infinity,oldZ=Infinity
  return {
    cull(eye){
      if((eye.x-oldX)**2+(eye.y-oldY)**2+(eye.z-oldZ)**2<.36)return
      oldX=eye.x;oldY=eye.y;oldZ=eye.z
      for(const q of batches)q.cull(eye)
    },
    dispose(){
      for(const {mesh} of batches){scene.remove(mesh);mesh.geometry.dispose()}
      material.dispose()
    }
  }
}
