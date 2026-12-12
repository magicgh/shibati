import {
  BufferGeometry, InterleavedBuffer, InterleavedBufferAttribute, BufferAttribute,
  Mesh, NodeMaterial, DynamicDrawUsage, DoubleSide, CustomBlending,
  SrcAlphaFactor,OneMinusSrcAlphaFactor,ZeroFactor,OneFactor
} from 'three/webgpu'
import {attribute, texture, Fn, If, vec2, vec3, vec4, int, smoothstep, dot, abs, mix, sin, max} from 'three/tsl'
import {airborne,splash,streak} from '../air.js'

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
    If(kind.lessThan(.5),()=>{
      alpha.mulAssign(smoothstep(0,1,abs(uv.x)).oneMinus().mul(max(0,uv.y.oneMinus().mul(.5))))
      c.mulAssign(day)
    }).ElseIf(kind.lessThan(1.5),()=>{
      const w=uv.mul(.26).add(vec2(seed.mul(.379),seed.mul(.28).add(u.time.mul(.19))))
      const turb=texture(maps.surfaces,w).depth(int(0)).level(1).r
      const shape=r2.add(turb.sub(.56).mul(1.45))
      alpha.mulAssign(smoothstep(-.14,1,shape).oneMinus())
      c.assign(vec3(1.12,.984,.81).mul(turb.mul(.66).add(.61)))
    }).ElseIf(kind.lessThan(2.5),()=>{
      alpha.mulAssign(smoothstep(.005,.31,abs(r2.sub(.57))).oneMinus())
      c.mulAssign(day)
    }).Else(()=>{
      alpha.mulAssign(max(0,r2.oneMinus()))
      c.assign(vec3(1.21,1.03,.759).mul(day))
    })
    return vec4(c,alpha)
  })()
  return material
}

export function particles(scene,u,maps) {
  const capacity=6656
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
      let k=0,n=0
      airborne(state,t,eye,(kind,x,y,z,w,h,a,seed,fallZ=0)=>{
        if(n>=capacity||a<.004)return
        const forward=((x-eye.x)*s+(z-eye.z)*c)*cp+(y-eye.y)*sp
        if(forward<.12)return
        let ax=c*w*.5,az=-s*w*.5,by=h*.5,bx=0,bz=0
        if(kind===splash){by=0;bz=c*h*.5;bx=s*h*.5}
        else if(kind===streak){bx=-by*seed;bz=-by*fallZ}
        else{by*=cp;bx=-s*sp*h*.5;bz=-c*sp*h*.5}
        for(let j=0;j<4;j++){
          const p=j===1||j===2?1:-1,q=j<2?-1:1
          data[k++]=x+p*ax+q*bx;data[k++]=y+q*by;data[k++]=-z-p*az-q*bz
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
