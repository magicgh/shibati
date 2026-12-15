import { grade } from '../geography.js'
import { gustAt } from './atmosphere.js'
import { canopyShader } from './canopy.js'
import { hideOutside } from './cull.js'
import {
  Scene, NodeMaterial, DoubleSide, OrthographicCamera,
  RenderTarget, NearestFilter, Vector2, Vector3, Frustum, Matrix4
} from 'three/webgpu'
import {
  attribute, uniform, vec2, vec3, vec4, float, int, abs, mix, floor, clamp, smoothstep,
  max, min, dot, length, texture, fract, sin, Fn, select, varying, If, Discard
} from 'three/tsl'
import { M } from '../math.js'

const planeHeight=p=>p.y.add(p.z.mul(grade))
const project=(p,u)=>p.xz.sub(u.slope.mul(planeHeight(p))).sub(u.area.xy).div(u.area.z).add(.5)

// Both passes use identical displaced vertices so shadows move with the cloth.
export function displacement(u,pos,a) {
  const wave=u.time.mul(1.43).add(pos.x.mul(.82)).add(pos.z.mul(.54))
  const is=id=>abs(a.z.sub(id)).lessThan(.3)
  const softness=select(is(M.ivy),a.y.mul(.066),select(is(M.leaf).or(is(M.creeper)).or(is(M.flower)),a.y.mul(.021),0))
  const curl=sin(wave.add(pos.x.mul(3.4)).sub(pos.z.mul(2.8)))
  const hem=select(is(M.laundry),a.y.oneMinus().mul(.11),0)
  const open=attribute('occlusion','vec4').y
  const strength=gustAt(u,pos).mul(clamp(open.mul(.84).add(.29),.26,1))
  const stream=vec3(u.drift.x,.0,u.drift.y)
  const billow=vec3(curl.mul(.61),sin(wave).mul(.15),sin(wave.mul(1.27)).mul(.74))
    .add(stream.mul(.53)).mul(hem).mul(strength)
  return pos.add(billow).add(vec3(sin(wave),sin(wave.mul(.71)).mul(.23),sin(wave.mul(.55))).add(stream.mul(.46)).mul(softness).mul(strength))
}

// The near cascade follows the walker. The distant map spans the entire district.
// Encode two bytes of height in an ordinary color target on both WebGL and WebGPU.
export function sunPass(u,maps){
  const target=new RenderTarget(1,1,{minFilter:NearestFilter,magFilter:NearestFilter})
  const mat=new NodeMaterial()
  mat.side=DoubleSide
  const camera=new OrthographicCamera(-76,76,76,-76,.01,245)
  camera.layers.set(1)
  camera.rotation.x=-Math.PI/2
  const reach=new Frustum(),oblique=new Matrix4()
  u.area=uniform(new Vector3(0,0,34))
  u.slope=uniform(new Vector2())
  u.nearSize=uniform(2048)
  maps.closeShadow=target.texture
  const coord=attribute('surfaceUV','vec3')
  const pos=displacement(u,attribute('position','vec3'),coord)
  const h=planeHeight(pos)
  const value=varying(h.add(10).div(48))
  const displayPos=varying(pos)
  const crown=canopyShader(u,maps,p=>{
    const h=planeHeight(p)
    const height=varying(h.add(10).div(48))
    return {
      vertex:Fn(()=>{
        const xy=project(p,u).mul(2).sub(1).mul(vec2(1,-1))
        return vec4(xy,float(54).sub(h).div(95),1)
      })(),
      fragment:Fn(()=>{
        const value=clamp(height,0,.99999).mul(255)
        return vec4(floor(value).div(255),fract(value),0,1)
      })()
    }
  })
  mat.vertexNode=Fn(()=>{
    const xy=project(pos,u).mul(2).sub(1).mul(vec2(1,-1))
    return vec4(xy,float(54).sub(h).div(95),1)
  })()
  mat.fragmentNode=Fn(()=>{
    const leaf=abs(coord.z.sub(M.ivy)).lessThan(.3).or(abs(coord.z.sub(M.leaf)).lessThan(.3))
      .or(abs(coord.z.sub(M.creeper)).lessThan(.3))
    If(leaf,()=>{
      const alpha=texture(maps.surfaces,coord.xy).depth(int(coord.z.add(.1))).level(0).r
      const proxy=abs(coord.z.sub(M.ivy)).lessThan(.3).and(u.canopy.greaterThan(.5))
      const fade=smoothstep(14,22,length(displayPos.sub(u.eye))).oneMinus().mul(.89)
      If(alpha.lessThan(float(.23).add(select(proxy,fade,0))),()=>{Discard()})
    })
    const encoded=clamp(value,0,.99999).mul(255)
    return vec4(floor(encoded).div(255),fract(encoded),0,1)
  })()
  return {
    resize(quality){
      const size=quality==='4k'?3072:quality==='720p'?1024:quality==='2k'?2560:2048
      u.nearSize.value=size
      target.setSize(size,size)
    },
    render(renderer,scene,eye,sky) {
      // Snap the light-space origin to its texel grid to eliminate shimmer.
      const extent=34,scale=u.nearSize.value/extent
      const h=eye.y-1.5+grade*eye.z
      const cx=eye.x-sky.A*h+Math.sin(eye.yaw)*4
      const cz=eye.z-sky.B*h+Math.cos(eye.yaw)*4
      u.area.value.set(Math.round(cx*scale)/scale,Math.round(cz*scale)/scale,extent)
      u.slope.value.set(sky.A,sky.B)
      camera.position.set(eye.x,90,-eye.z)
      // The box round the eye passes far more street than can fall on this
      // map. Keep only cells that the oblique projection of the vertex
      // shader above can place on it, with a metre to spare for swaying
      // cloth. Three's z is the negated model z. The depth row spans every
      // height the shader keeps.
      const k=1/(extent*.5+1),{x:ax,y:az}=u.area.value,A=sky.A,B=sky.B
      reach.setFromProjectionMatrix(oblique.set(
        k,-A*k,A*grade*k,-ax*k,
        0,B*k,(1-B*grade)*k,az*k,
        0,-.005,.005*grade,0,
        0,0,0,1))
      renderer.setRenderTarget(target)
      if(sky.flux>.0001){
        const hidden=hideOutside(scene,reach)
        scene.overrideMaterial=mat
        renderer.render(scene,camera)
        if(u.canopy.value>.5){
          const clear=renderer.autoClear
          renderer.autoClear=false
          scene.overrideMaterial=crown
          camera.layers.set(2)
          renderer.render(scene,camera)
          camera.layers.set(1)
          renderer.autoClear=clear
        }
        scene.overrideMaterial=null
        for(const o of hidden)o.visible=true
      }else renderer.clear()
    },
    dispose(){target.dispose();mat.dispose();crown.dispose()}
  }
}

export function nearShadow(u,maps,p,normal,nl,broad){
  const vis=float(0).toVar()
  If(u.flux.greaterThan(.0001),()=>{
    const pixel=u.area.z.div(u.nearSize)
    const offset=normal.mul(pixel.mul(1.16))
    const st=project(p.add(offset),u)
    const d=max(abs(st.x.sub(.5)),abs(st.y.sub(.5)))
    vis.assign(broad)
    If(d.lessThan(.499),()=>{
      const h=planeHeight(p)
      const bias=abs(nl).oneMinus().mul(1.46).add(.36).mul(pixel)
      const center=st.mul(u.nearSize).sub(.5)
      const origin=floor(center).add(.5)
      const q=fract(center)
      // Four taps in each direction, continuously weighted at texel edges.
      const light=float(0).toVar()
      const total=float(0).toVar()
      for(let i=-1;i<3;i++)for(let j=-1;j<3;j++){
        const off=vec2(i,j)
        const raw=texture(maps.closeShadow,origin.add(off).div(u.nearSize)).level(0).rg
        const depth=dot(raw,vec2(48,48/255)).sub(10)
        const dist=q.sub(off)
        const weight=max(0,float(1).sub(dot(dist,dist).mul(.239)))
        const test=smoothstep(-.012,.012,h.add(bias).sub(depth))
        light.addAssign(test.mul(weight))
        total.addAssign(weight)
      }
      vis.assign(mix(light.div(total),broad,smoothstep(.35,.49,d)))
    })
  })
  return vis
}
