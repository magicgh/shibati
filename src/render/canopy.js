import { gustAt, extinction } from './atmosphere.js'
import {
  InstancedBufferGeometry, BufferAttribute, InstancedBufferAttribute, StreamDrawUsage,
  InterleavedBuffer, InterleavedBufferAttribute, Mesh, DoubleSide, NodeMaterial, Frustum, Matrix4, Sphere
} from 'three/webgpu'
import {
  attribute, varying, vec2, vec3, vec4, float, int, Fn, If, Discard, sin, cos,
  clamp, min, max, abs, dot, pow, mix, smoothstep, normalize, length, texture, exp, select, fract
} from 'three/tsl'
import { M } from '../math.js'
import { figModel } from '../sprig.js'
import { nearShadow } from './sun.js'

function leaves(u) {
  const pos=attribute('position','vec3')
  const localNormal=attribute('faceNormal','vec3')
  const midrib=attribute('petiole','vec3')
  const leaf=attribute('leafUV','vec3')
  const habit=attribute('habit','vec3')
  const seed=attribute('cluster','vec4')
  const rotation=attribute('rotationCS','vec4')
  const info=attribute('calendarTint','vec4')
  const crown=attribute('crownHabit','vec4')
  const color=attribute('pigment','vec3')
  const c=rotation.x,s=rotation.y,ct=rotation.z,st=rotation.w
  const rotate=q=>{
    const x=q.x.mul(ct).sub(q.y.mul(st)),y=q.x.mul(st).add(q.y.mul(ct))
    return vec3(c.mul(x).add(s.mul(q.z)),y,c.mul(q.z).sub(s.mul(x)))
  }
  const age=habit.x
  const green=habit.y.greaterThan(.5).and(habit.y.lessThan(1.5))
  const sheath=habit.y.greaterThan(1.5)
  // Each crown keeps its own calendar. An old leaf yellows for about two
  // weeks and falls; its replacement breaks bud a week later, unfolds
  // bronze and pale, and darkens over the following six weeks. Older
  // leaves low on a shoot go first, so a crown is briefly almost bare.
  const date=fract(u.doy.sub(info.x).div(365).add(2)).mul(365)
  const fall=float(84).add(leaf.z.mul(8)).add(age.oneMinus().mul(3.5))
  const bud=fall.add(5.5).add(leaf.z.mul(5))
  const yellow=smoothstep(fall.sub(17),fall.sub(1),date)
  const fallen=smoothstep(fall.sub(1),fall,date)
  const unfold=smoothstep(bud,bud.add(10),date)
  const fresh=fallen.mul(smoothstep(bud.add(4),bud.add(48),date).oneMinus())
  const bronze=fallen.mul(smoothstep(bud,bud.add(11),date).oneMinus())
  const stale=mix(float(1),smoothstep(195,360,date),fallen)
  const flush=smoothstep(bud.sub(8),bud.sub(1),date).mul(smoothstep(bud.add(5),bud.add(13),date).oneMinus())
  const lod=smoothstep(14,22,length(seed.xyz.sub(u.eye))).oneMinus()
  // Whole shoots are missing in places, opening sky holes in the crown.
  const open=smoothstep(crown.z,crown.z.add(.04),habit.z)
  // A leaf keeps its own size whatever the scale of the instanced spray.
  const norm=pow(seed.w,-.62)
  const present=mix(float(1),unfold,fallen).mul(open)
  const size=select(green,present.mul(norm).mul(lod),
    select(sheath,flush.mul(1.6).add(.3).mul(open).mul(norm).mul(lod),1))
  const time=u.time
  const windPhase=seed.x.mul(.18).add(seed.z.mul(.57)).add(time.mul(1.44))
  const t=windPhase.add(pos.x.mul(3.9)).add(pos.z.mul(.81))
  const gust=gustAt(u,seed)
  const stiffness=pos.x.mul(.049).mul(gust)
  const breeze=vec3(sin(windPhase),sin(t).mul(.37),cos(windPhase.mul(.76))).add(vec3(u.drift.x,0,u.drift.y).mul(.64)).mul(stiffness)
  // Thin new leaves flutter faster and further than leathery old ones.
  const flutter=sin(t.mul(float(2.23).add(leaf.z.mul(1.4))).add(leaf.z.mul(5.45))).mul(gust).mul(float(.034).sub(age.mul(.014)))
  const drag=select(green,leaf.y.mul(size).mul(flutter.sub(u.crown.w.mul(.14))),0)
  const q=mix(midrib,pos,size)
  const p=seed.xyz.add(rotate(q).mul(seed.w)).add(breeze).add(vec3(drag.mul(.46),drag,0))
  const turn=yellow.mul(fallen.oneMinus()).mul(leaf.z.mul(.5).add(.62))
  const ripe=mix(vec3(.78,.62,.19),vec3(.71,.42,.16),smoothstep(.62,.96,leaf.z))
  const young=mix(vec3(.6,.64,.3),vec3(.62,.47,.31),bronze)
  const tinted=mix(mix(color.mul(info.y),young,fresh.mul(.78)),ripe,turn)
  const dull=mix(tinted,tinted.dot(vec3(.3,.5,.2)).mul(vec3(1.02,1,.9)),stale.mul(.16))
  const pigment=select(green,dull,select(sheath,mix(color,vec3(.86,.62,.55),flush.mul(.4)),color))
  const n=rotate(localNormal)
  return {p,n,pigment,leaf,info,age:select(green,age,float(-1)),depth:pos.x,crown}
}

// Branches and leaves use the same vertex deformation in the main and sun passes.
export function canopyShader(u,maps,shadow) {
  const mat=new NodeMaterial()
  mat.side=DoubleSide
  const {p,n,pigment,leaf,info,age,depth,crown}=leaves(u)
  if(shadow) {
    const clip=shadow(p)
    mat.vertexNode=clip.vertex
    mat.fragmentNode=clip.fragment
    return mat
  }
  const world=varying(p),normal=varying(n),color=varying(pigment)
  const maturity=varying(age),inner=varying(depth),habit=varying(crown)
  mat.positionNode=p
  mat.fragmentNode=Fn(()=>{
    const v=world.sub(u.eye),d=length(v),dir=normalize(v)
    const back=dot(normal,dir).greaterThan(0)
    const N=normalize(select(back,normal.negate(),normal))
    const facing=max(.001,dot(N,dir.negate()))
    const green=maturity.greaterThanEqual(0)
    const nl=dot(N,u.sun)
    const sun=nearShadow(u,maps,world,N,nl,float(.71))
    const leafTexture=texture(maps.surfaces,leaf.xy).depth(int(M.ficus))
    const detail=select(green,leafTexture.r.mul(255/191),float(.88))
    // The underside is paler and matt. Old leaves low over the street
    // carry a film of dust on top until rain washes it off.
    const dust=habit.y.mul(smoothstep(.12,.55,u.wetness).oneMinus()).mul(maturity.mul(.6).add(.4))
      .mul(select(back,.25,1)).mul(select(green,1,0))
    const pale=select(back.and(green),color.mul(vec3(1.06,1.1,.98)).add(vec3(.035,.045,.03)),color)
    const albedo=mix(pale,vec3(.5,.48,.41),dust.mul(.42)).mul(detail).toVar()
    // Leaves deep inside the spray see less sky and less bounce.
    const cover=select(green,smoothstep(-.05,1.05,inner).mul(.5).add(.5).mul(habit.x.mul(.18).add(.84)),float(.7))
    const through=pow(max(0,dot(dir,u.sun)),3)
    // Light crossing the lamina is filtered yellow-green; veins and thick
    // old leaves pass less of it than thin new ones.
    const veins=leafTexture.g.mul(.5).add(.75)
    const thin=float(1.12).sub(maturity.mul(.34))
    const behind=max(0,nl.negate())
    const transmitted=color.mul(vec3(1.02,1.16,.42)).mul(veins).mul(thin)
      .mul(behind.mul(.42).add(through.mul(behind.sqrt()).mul(1.15)))
    const direct=select(green,vec3(max(0,nl)).add(.05),vec3(max(0,nl)))
    const sky=select(green,vec3(.9,1,.94).mul(N.y.mul(.21).add(.4)),vec3(.29))
    const lamp=vec3(1.3,.68,.28).mul(info.z).add(vec3(.41,.8,.76).mul(info.w)).mul(u.lampGain)
    const key=direct.mul(sun).mul(u.sunPower)
    const lighting=sky.mul(u.ambient).mul(.79).mul(cover).add(lamp).add(key)
    const result=albedo.mul(albedo).mul(lighting).toVar()
    If(green,()=>{
      result.addAssign(transmitted.mul(sun).mul(u.sunPower).mul(select(back,1.15,.8)))
      const half=normalize(u.sun.sub(dir))
      const gloss=pow(max(0,dot(N,half)),39)
      const polish=select(back,.25,float(1).sub(dust)).mul(maturity.mul(.5).add(.6))
      const edge=pow(facing.oneMinus(),3).mul(.05).mul(u.dayMix).mul(cover)
      const highlight=gloss.mul(sun).mul(u.flux).mul(u.wetness.mul(.25).add(.11))
      result.addAssign(vec3(.81,.98,.99).mul(highlight.add(edge)).mul(polish))
    })
    const mist=extinction(u,world,d)
    return vec4(mix(result,u.haze,mist),d)
  })()
  return mat
}

export const sprayVariants=6
function prepare(world){
  if(world.foliage)return world.foliage
  const batches=Array.from({length:sprayVariants},()=>[])
  const trees=world.trees??[]
  for(const [i,s] of (world.sprays??[]).entries()){
    const [x,y,z]=s.root
    let warm=0,cool=0
    for(const lamp of world.lamps){
      const [lx,ly,lz]=lamp.p,d=(x-lx)**2+(y-ly)**2+(z-lz)**2
      if(d>=lamp.r**2)continue
      const gain=lamp.strength*(1-d/lamp.r**2)**2/(1.61+d)
      warm+=gain*lamp.warm;cool+=gain*(1-lamp.warm)
    }
    const rotation=[Math.cos(s.yaw),Math.sin(s.yaw),Math.cos(s.tilt),Math.sin(s.tilt)]
    // Height in the crown, street dust on the lowest sprays, and the share
    // of shoots this spray has lost to shade, wind and pruning.
    const tree=trees[s.tree]
    const rise=tree?Math.min(1,Math.max(0,(y-tree.y)/tree.height)):.55
    const h=Math.sin(i*12.9898+s.offset*78.233)*43758.5453
    const noise=h-Math.floor(h)
    const dust=Math.max(0,Math.min(1,1.25-1.35*rise+.3*noise))
    const sparse=noise<.45?0:noise<.85?(noise-.45)*.4:.3
    batches[s.variant%sprayVariants].push({
      x,y,z,origin:[x,y,z,s.scale],rotation,info:[s.offset,s.tone,warm,cool],habit:[rise,dust,sparse,0]
    })
  }
  return world.foliage=batches
}

function branchBatch(model,material,sprays){
  const geo=new InstancedBufferGeometry()
  // WebGPU binds at most eight vertex buffers. The static leaf data share one.
  const fields=[['position',model.positions],['faceNormal',model.normals],['leafUV',model.uv],
    ['petiole',model.roots],['pigment',model.colors],['habit',model.habit]]
  const stride=3*fields.length,packed=new Float32Array(model.positions.length/3*stride)
  for(const [k,[,data]] of fields.entries())for(let i=0;i<data.length/3;i++)packed.set(data.subarray(3*i,3*i+3),i*stride+3*k)
  const shared=new InterleavedBuffer(packed,stride)
  for(const [k,[field]] of fields.entries())geo.setAttribute(field,new InterleavedBufferAttribute(shared,3,3*k))
  geo.setIndex(new BufferAttribute(model.index,1))
  const attr=key=>{
    const a=new InstancedBufferAttribute(new Float32Array(sprays.length*4),4)
    a.setUsage(StreamDrawUsage);geo.setAttribute(key,a)
    return a
  }
  const seed=attr('cluster'),rotation=attr('rotationCS'),info=attr('calendarTint'),habit=attr('crownHabit')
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
        seed.array.set(e.origin,n*4);rotation.array.set(e.rotation,n*4);info.array.set(e.info,n*4);habit.array.set(e.habit,n*4)
        changed=true
      }
      n++
    }
    geo.instanceCount=n
    if(changed)for(const a of [seed,rotation,info,habit]){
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
    const batch=branchBatch(figModel(i,world.compact),material,sprays)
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
