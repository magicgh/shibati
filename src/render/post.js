import { HalfFloatType, LinearFilter, RenderTarget, QuadMesh, NodeMaterial } from 'three/webgpu'
import {
  Fn, If, Loop, Break, texture, vec2, vec3, vec4, float, screenUV, screenCoordinate,
  max, min, abs, clamp, sqrt, pow, length, dot, normalize, fract, smoothstep, mix
} from 'three/tsl'

// Signed distance in the fourth channel avoids an extra raster pass for the wet limestone.
function surface(withDepth = false) {
  return new RenderTarget(1, 1, {
    type: HalfFloatType,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    depthBuffer: withDepth,
  })
}

function screenPass(f) {
  const mat = new NodeMaterial()
  mat.depthWrite = mat.depthTest = false
  mat.fragmentNode = Fn(f)()
  return new QuadMesh(mat)
}

const luma = c => dot(c, vec3(.25,.64,.11))
const noise = p => fract(fract(dot(p, vec2(.06711056, .00583715))).mul(52.982))
const signs = [[1,1],[-1,1],[-1,-1],[1,-1]]

function bloom(target,u,stride,filter){
  return screenPass(()=>{
    const step=vec2(stride).div(u.resolution)
    const color=vec3(0).toVar()
    for(const [x,y] of signs) {
      const light=texture(target.texture,screenUV.add(vec2(x,y).mul(step))).rgb
      if(filter) color.addAssign(light.mul(clamp(luma(light).mul(.76),0,1)))
      else color.addAssign(light)
    }
    return vec4(min(color.mul(.25),vec3(6)),1)
  })
}

function finish(target,glare,u,trace){
  return screenPass(()=>{
    const uv=screenUV
    const pixel=vec2(1).div(u.resolution)
    const sample=at=>texture(target.texture,at).level(0)
    const center=sample(uv).toVar()
    const d=abs(center.a)
    const focal=u.angles.z
    const ray=uv.sub(.5).mul(u.resolution).mul(vec2(1,-1)).div(focal)
    const random=noise(screenCoordinate)
    const color=center.rgb.toVar()
    const ao=float(1).toVar()
    const l=luma(center.rgb)
    const lo=l.toVar(),hi=l.toVar(),sum=vec3(0).toVar()
    // Paired depth taps cancel the slope of a flat tread. A depth discontinuity
    // much larger than the sample footprint is a silhouette, not a cavity.
    const occlusion=(a,b,r)=>{
      const h=d.sub(abs(a.a)),k=d.sub(abs(b.a))
      const width=d.mul(r).mul(2.7).div(focal)
      const edge=smoothstep(width.mul(2.6),width.mul(4.5),max(abs(h),abs(k)))
      const concavity=clamp(h.add(k).div(max(.0001,width)).sub(.024),0,1)
      ao.subAssign(concavity.mul(edge.oneMinus()).mul(.091))
    }
    for(const [x,y] of [[1,0],[0,1]]){
      const off=vec2(x,y).mul(pixel)
      const a=sample(uv.add(off)),b=sample(uv.sub(off))
      for(const c of [a,b]){
        const val=luma(c.rgb)
        hi.assign(max(hi,val));lo.assign(min(lo,val));sum.addAssign(c.rgb)
      }
      occlusion(a,b,1)
    }
    const contrast=hi.sub(lo).div(hi.add(.052))
    color.assign(mix(color,sum.mul(.25),smoothstep(.24,.99,contrast).mul(.21)))
    If(d.lessThan(32),()=>{
      const radius=clamp(focal.mul(.165).div(d),3,24)
      for(const [x,y] of [[1,0],[0,1],[.707,.707],[.707,-.707]]){
        const off=vec2(x,y).mul(pixel).mul(radius)
        occlusion(sample(uv.add(off)),sample(uv.sub(off)),radius)
      }
    })
    color.mulAssign(max(.56,ao))
    trace?.apply(color,uv,d)
    const fallback=trace?trace.active.lessThan(.5):center.a.lessThan(0)
    If(center.a.lessThan(0).and(d.lessThan(24)).and(fallback),()=>{
      const sp=u.angles.x,cp=u.angles.y
      const fy=ray.y.mul(cp).add(sp),fz=cp.sub(ray.y.mul(sp))
      const refl=vec3(ray.x,fy.mul(cp).add(sp.mul(fz)).negate(),fz.mul(cp).sub(fy.mul(sp)))
      const incoming=normalize(vec3(ray,1)).mul(d)
      const rough=vec2(random.sub(.5),noise(screenCoordinate.yx).sub(.5)).mul(pixel)
      const step=float(.139).add(random.mul(.05)).toVar()
      Loop(18,()=>{
        const test=incoming.add(refl.mul(step))
        const st=test.xy.mul(vec2(1,-1)).mul(focal).mul(pixel).div(test.z)
          .add(rough.mul(step.add(1.5))).add(.5)
        const radius=max(abs(st.x.sub(.5)),abs(st.y.sub(.5)))
        If(radius.greaterThan(.496).or(test.z.lessThan(.04)),()=>{Break()})
        const hit=sample(st)
        const diff=length(test).sub(abs(hit.a))
        If(diff.greaterThan(0).and(diff.lessThan(step.mul(.23).add(.067))).and(step.greaterThan(.194)),()=>{
          const fresnel=pow(clamp(abs(fy).oneMinus(),0,1),3).mul(.43).add(.07)
          const intensity=u.wetness.mul(1.23).mul(fresnel).mul(smoothstep(0,.7,step))
            .mul(smoothstep(.39,.5,radius).oneMinus())
          color.addAssign(min(hit.rgb,vec3(2.3)).mul(intensity))
          Break()
        })
        step.mulAssign(1.289)
      })
    })
    const r2=dot(ray,ray)
    const falloff=r2.mul(.14).div(r2.add(.73)).oneMinus()
    const glow=texture(glare.texture,uv).rgb.mul(vec3(.135,.11,.097))
    const x=max(vec3(.00001),color.mul(falloff).add(glow).mul(u.exposure))
    const curve=x.mul(x.mul(1.84).add(.16)).div(x.mul(x.mul(1.82).add(.76)).add(.19))
    const film=sqrt(clamp(curve,0,1))
    const vignette=smoothstep(.15,1.7,r2).mul(.16).oneMinus()
    const grain=random.add(noise(screenCoordinate.yx).mul(.57)).sub(.785).mul(.021)
    const grade=mix(vec3(luma(film)),film,.955).mul(vec3(1.012,.991,.951))
    // Daylight has a soft toe. Let unlit pixels reach black after dusk
    // without lowering the exposure of the lamps or the moon.
    const daylight=smoothstep(-.188,-.062,u.sun.y)
    const toe=mix(vec3(-.006),vec3(.019,.03,.036),daylight)
    const dither=grain.mul(daylight.mul(.69).add(.31))
    return vec4(max(vec3(0),grade.mul(vignette).add(dither).add(toe)),1)
  })
}

export function darkroom(u,trace){
  const hdr=surface(true),quarter=surface(),a=surface(),b=surface()
  const first=bloom(hdr,u,1,true)
  const spread=bloom(quarter,u,3,false)
  const blur=bloom(a,u,9,false)
  const film=finish(hdr,b,u,trace)
  return {
    resize(w,h) {
      trace?.resize(w,h)
      hdr.setSize(w,h)
      quarter.setSize(Math.ceil(w/4),Math.ceil(h/4))
      for(const dim of [a,b])dim.setSize(Math.ceil(w/8),Math.ceil(h/8))
    },
    render(renderer,scene,camera,eye) {
      renderer.setRenderTarget(hdr)
      renderer.render(scene,camera)
      trace?.draw(hdr,eye)
      renderer.setRenderTarget(quarter)
      first.render(renderer)
      renderer.setRenderTarget(a)
      spread.render(renderer)
      renderer.setRenderTarget(b)
      blur.render(renderer)
      renderer.setRenderTarget(null)
      film.render(renderer)
    },
    dispose() {
      trace?.dispose()
      for(const rt of [hdr,quarter,a,b])rt.dispose()
      for(const effect of [first,spread,blur,film])effect.material.dispose()
    }
  }
}
