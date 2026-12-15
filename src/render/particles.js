import {
  BufferGeometry, InterleavedBuffer, InterleavedBufferAttribute, BufferAttribute,
  Mesh, NodeMaterial, StreamDrawUsage, DoubleSide, CustomBlending,
  SrcAlphaFactor,OneMinusSrcAlphaFactor,ZeroFactor,OneFactor
} from 'three/webgpu'
import {attribute, texture, Fn, If, vec2, vec3, vec4, int, smoothstep, dot, abs, mix, sin, max, clamp,
  fract, floor, atan, length, select, positionLocal} from 'three/tsl'
import {airborne,splash,streak,bead} from '../air.js'
import {field,grade} from '../geography.js'
import {glareLamps} from '../rainDrops.js'
import {wetLamps} from './water.js'
import {smooth} from '../math.js'

function particleMaterial(u,maps){
  const material=new NodeMaterial()
  material.side=DoubleSide
  material.transparent=true
  material.forceSinglePass=true
  material.depthWrite=false
  // Blend light without corrupting the distance in the alpha channel.
  material.blending=CustomBlending
  material.blendSrc=SrcAlphaFactor
  material.blendDst=OneMinusSrcAlphaFactor
  material.blendSrcAlpha=ZeroFactor
  material.blendDstAlpha=OneFactor
  const params=attribute('particle','vec3')
  const uv=attribute('uv','vec2')
  material.fragmentNode=Fn(()=>{
    const kind=params.x,opacity=params.y,seed=params.z
    const alpha=opacity.toVar()
    const c=vec3(.68,.715,.704).toVar()
    const r2=dot(uv,uv)
    // A wet highlight follows the sky and picks up a nearby bulb only while
    // its circuit is on. seed carries signed lamp intensity on water quads.
    const sky=u.ambient.mul(.48).add(u.horizon.mul(.24)).add(u.zenith.mul(.16))
    const lamp=mix(vec3(.51,.77,1),vec3(1,.59,.28),smoothstep(-.01,.01,seed))
    const glint=sky.add(lamp.mul(abs(seed)).mul(u.lampGain))
    If(kind.lessThan(.5),()=>{
      // A drop at terminal speed blurs into an even streak with soft ends.
      const head=smoothstep(-1,-.8,uv.y)
      const tail=smoothstep(.5,1,uv.y).oneMinus()
      alpha.mulAssign(smoothstep(0,1,abs(uv.x)).oneMinus().mul(head).mul(tail))
      c.assign(glint)
    }).ElseIf(kind.lessThan(1.5),()=>{
      const w=uv.mul(.26).add(vec2(seed.mul(.379),seed.mul(.28).add(u.time.mul(.038).add(sin(u.time.mul(.77).add(seed)).mul(.02)))))
      const turb=texture(maps.surfaces,w).depth(int(0)).level(1).r
      const shape=r2.add(turb.sub(.56).mul(1.45))
      alpha.mulAssign(smoothstep(-.14,1,shape).oneMinus())
      c.assign(vec3(1.12,.984,.81).mul(turb.mul(.66).add(.61)))
    }).ElseIf(kind.lessThan(2.5),()=>{
      alpha.mulAssign(smoothstep(.07,1,r2).oneMinus())
      c.assign(glint.mul(1.35))
    }).ElseIf(kind.lessThan(4.5),()=>{
      // A heavy drop tapers into a short neck above a refracting lower bead.
      const q=vec2(uv.x.mul(uv.y.mul(.39).add(1.12)),uv.y)
      const lobe=q.sub(vec2(-.18,-.37))
      const spot=smoothstep(.015,.39,dot(lobe,lobe)).oneMinus()
      const rim=smoothstep(.21,.94,dot(q,q))
      alpha.mulAssign(smoothstep(.38,1,dot(q,q)).oneMinus())
      c.assign(glint.mul(spot.mul(1.63).add(rim.mul(.78)).add(.34)))
    }).Else(()=>{
      // Rain beyond the simulated columns, one depth slab per layer. seed is
      // the slab's distance. Drops keep falling along the wind as the head
      // turns; the walls and the depth test cut each slab where it belongs.
      const p=positionLocal.mul(vec3(1,1,-1))
      const d=p.sub(u.eye)
      const reach=max(length(d.xz),.01)
      const lean=dot(u.drift.xy,vec2(d.z,d.x.negate()).div(reach)).mul(u.wind).mul(.074)
      // A whole number of columns around the eye leaves no seam where the angle wraps.
      const spacing=seed.mul(Math.PI*2/838)
      const across=atan(d.x,d.z).mul(seed).add(p.y.mul(lean)).div(spacing)
      const column=floor(across).mod(838)
      const k=fract(sin(column.mul(12.9898).add(seed.mul(7.233))).mul(43758.5453))
      const k2=fract(k.mul(613.37).add(.37))
      const offset=fract(across).sub(k.mul(.6).add(.2)).mul(spacing)
      const fall=k2.mul(1.8).add(5.6),cycle=k.mul(.7).add(1.05)
      const along=fract(p.y.add(u.time.mul(fall)).div(cycle).add(k2.mul(7.31))).mul(cycle).div(fall.div(36))
      const core=max(0,abs(offset).div(seed.div(u.angles.z)).oneMinus())
      const ends=smoothstep(0,.2,along).mul(smoothstep(.7,1,along).oneMinus())
      const live=clamp(u.rain.mul(1.25).sub(k2).mul(8),0,1)
      // No rain under an awning or a ceiling, read from the contact field.
      const patch=texture(maps.floor,p.xz.sub(vec2(field.x0,field.z0)).div(vec2(field.w,field.h))).level(0)
      const ground=patch.b.mul(255/field.unit).sub(field.zero).sub(p.z.mul(grade))
      const roofed=smoothstep(.3,.75,patch.g).oneMinus().mul(smoothstep(3.3,4.4,p.y.sub(ground)).oneMinus())
      alpha.mulAssign(core.mul(ends).mul(live).mul(select(patch.b.greaterThan(.996),1,roofed.oneMinus())))
      c.assign(sky)
    })
    return vec4(c,alpha)
  })()
  return material
}

export function particles(scene,u,maps) {
  const capacity=16000
  const geo=new BufferGeometry()
  const data=new Float32Array(capacity*4*8)
  const buffer=new InterleavedBuffer(data,8)
  buffer.setUsage(StreamDrawUsage)
  geo.setAttribute('position',new InterleavedBufferAttribute(buffer,3,0))
  geo.setAttribute('uv',new InterleavedBufferAttribute(buffer,2,3))
  geo.setAttribute('particle',new InterleavedBufferAttribute(buffer,3,5))
  const ix=new Uint16Array(capacity*6)
  for(let k=0;k<capacity;k++){
    const j=k*4
    ix.set([j,j+1,j+2,j,j+2,j+3],k*6)
  }
  geo.setIndex(new BufferAttribute(ix,1))
  const mat=particleMaterial(u,maps)
  const mesh=new Mesh(geo,mat)
  mesh.name='weather'
  mesh.frustumCulled=false
  scene.add(mesh)
  return {
    draw(state,t,eye){
      // The water film on the street reflects the nearest powered lamps.
      const glare=state.sky.climate.wetness>.3||state.sky.climate.pools>.01?glareLamps(state,eye,state.world.compact?5:12):[]
      const gain=state.sky.lampGain??1
      wetLamps.count.value=glare.length
      glare.forEach((l,i)=>{
        const w=l.warm,k=l.strength*gain
        wetLamps.spots[i].set(l.p[0],l.p[1],l.p[2],324)
        wetLamps.tints[i].set((1.85*w+.54*(1-w))*k,(.74*w+1.05*(1-w))*k,(.29*w+.94*(1-w))*k,0)
      })
      const s=Math.sin(eye.yaw),c=Math.cos(eye.yaw)
      const sp=Math.sin(eye.pitch),cp=Math.cos(eye.pitch)
      // Cull before copying the interleaved vertices. Focal length and both
      // dimensions use drawing-buffer pixels, including on portrait phones.
      const focal=u.angles?.value.z
      const tanX=focal?u.resolution.value.x/(2*focal):Infinity
      const tanY=focal?u.resolution.value.y/(2*focal):Infinity
      let k=0,n=0
      airborne(state,t,eye,(kind,x,y,z,w,h,a,seed,fallZ=0,vy=0,light=0)=>{
        if(n>=capacity||a<.004)return
        const dz=(x-eye.x)*s+(z-eye.z)*c
        const forward=dz*cp+(y-eye.y)*sp
        const margin=w+h
        if(forward<.12||Math.abs((x-eye.x)*c-(z-eye.z)*s)>forward*tanX+margin||
          Math.abs((y-eye.y)*cp-dz*sp)>forward*tanY+margin)return
        let ax=c*w*.5,ay=0,az=-s*w*.5,by=h*.5,bx=0,bz=0
        if(kind===streak||kind===bead){
          bx=-by*seed;bz=-by*fallZ;seed=light
        }else if(kind===splash){
          // Align the motion blur to the camera-plane component of velocity.
          const u=seed*c-fallZ*s,v=vy*cp-(seed*s+fallZ*c)*sp
          const len=Math.sqrt(u*u+v*v)
          const right=len>1e-5?u/len:0,up=len>1e-5?v/len:1
          const rw=w*.5
          ax=(c*up+s*sp*right)*rw;ay=-cp*right*rw;az=(-s*up+c*sp*right)*rw
          bx=(c*right-s*sp*up)*by;bz=(-s*right-c*sp*up)*by;by*=cp*up
          seed=light
        }else{by*=cp;bx=-s*sp*h*.5;bz=-c*sp*h*.5}
        for(let j=0;j<4;j++){
          const p=j===1||j===2?1:-1,q=j<2?-1:1
          data[k++]=x+p*ax+q*bx;data[k++]=y+p*ay+q*by;data[k++]=-z-p*az-q*bz
          data[k++]=p;data[k++]=q;data[k++]=kind;data[k++]=a;data[k++]=seed
        }
        n++
      },focal?1/focal:.0017)
      const rain=state.sky.climate.rain
      if(rain>.04&&focal){
        // Slabs of rain behind the simulated columns, as camera-facing planes.
        const fx=s*cp,fy=sp,fz=c*cp,ux=-s*sp,uy=cp,uz=-c*sp
        const strength=.15*smooth(.04,.75,rain)
        for(const r of state.world.compact?[9,17]:[7.5,12,19,30]){
          if(n>=capacity)break
          const x=eye.x+fx*r,y=eye.y+fy*r,z=eye.z+fz*r
          const w=r*tanX*1.03,h=r*tanY*1.03
          for(let j=0;j<4;j++){
            const p=j===1||j===2?1:-1,q=j<2?-1:1
            data[k++]=x+p*c*w+q*ux*h;data[k++]=y+q*uy*h;data[k++]=-(z-p*s*w+q*uz*h)
            data[k++]=p;data[k++]=q;data[k++]=5;data[k++]=strength*Math.sqrt(7.5/r);data[k++]=r
          }
          n++
        }
      }
      mesh.visible=!!n
      if(!n)return
      geo.setDrawRange(0,n*6)
      buffer.clearUpdateRanges()
      buffer.addUpdateRange(0,k)
      buffer.needsUpdate=true
    },
    dispose(){scene.remove(mesh);geo.dispose();mat.dispose()}
  }
}
