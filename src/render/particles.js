import {
  BufferGeometry, InterleavedBuffer, InterleavedBufferAttribute, BufferAttribute,
  Mesh, NodeMaterial, DynamicDrawUsage, DoubleSide, CustomBlending,
  SrcAlphaFactor,OneMinusSrcAlphaFactor,ZeroFactor,OneFactor
} from 'three/webgpu'
import {attribute, texture, Fn, If, vec2, vec3, vec4, int, smoothstep, dot, abs, mix, sin, max} from 'three/tsl'
import {airborne,splash,streak,bead} from '../air.js'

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
    const day=u.dayMix.mul(.76).add(.24)
    const r2=dot(uv,uv)
    // A wet highlight follows the sky and picks up a nearby bulb only while
    // its circuit is on. seed carries signed lamp intensity on water quads.
    const sky=u.ambient.mul(.48).add(u.horizon.mul(.24)).add(u.zenith.mul(.16))
    const lamp=mix(vec3(.51,.77,1),vec3(1,.59,.28),smoothstep(-.01,.01,seed))
    const glint=sky.add(lamp.mul(abs(seed)).mul(u.lampGain))
    If(kind.lessThan(.5),()=>{
      const head=smoothstep(-1,-.77,uv.y)
      const tail=smoothstep(-.63,1,uv.y).oneMinus()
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
    }).ElseIf(kind.lessThan(3.5),()=>{
      alpha.mulAssign(max(0,r2.oneMinus()))
      c.assign(vec3(1.21,1.03,.759).mul(day))
    }).Else(()=>{
      // A heavy drop tapers into a short neck above a refracting lower bead.
      const q=vec2(uv.x.mul(uv.y.mul(.39).add(1.12)),uv.y)
      const lobe=q.sub(vec2(-.18,-.37))
      const spot=smoothstep(.015,.39,dot(lobe,lobe)).oneMinus()
      const rim=smoothstep(.21,.94,dot(q,q))
      alpha.mulAssign(smoothstep(.38,1,dot(q,q)).oneMinus())
      c.assign(glint.mul(spot.mul(1.63).add(rim.mul(.78)).add(.34)))
    })
    return vec4(c,alpha)
  })()
  return material
}

export function particles(scene,u,maps) {
  const capacity=9344
  const geo=new BufferGeometry()
  const data=new Float32Array(capacity*4*8)
  const buffer=new InterleavedBuffer(data,8)
  buffer.setUsage(DynamicDrawUsage)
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
      })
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
