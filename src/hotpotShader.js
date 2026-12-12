import { clamp, cos, dot, float, int, length, max, mix, normalize, pow, sin,
  smoothstep, texture, vec2, vec3 } from 'three/tsl'
import { M } from './math.js'

// Interleaved oil and broth around the boiling centre. The two currents move
// at different speeds. Tiny tilted patches catch the long overhead tube and
// the light coming through the open front of the shop.
export function shadeBroth(u,maps,uv,dir,result) {
  const q=uv.sub(.5)
  const distance=length(q)
  const rolling=smoothstep(.05,.316,distance).oneMinus()
  const t=u.time
  // Fixed LOD keeps derivatives well defined inside the material branch.
  const noise=(p,m)=>texture(maps.surfaces,p).depth(int(m)).level(0)
  const pan=vec2(cos(t.mul(.71)),sin(t.mul(.87))).mul(.085)
  const swirl=vec2(q.y.negate(),q.x).mul(sin(t.mul(.77)).mul(.16))
  const eddy=noise(q.mul(1.12).add(pan).add(swirl),M.detail).g
  const turbulence=rolling.mul(.069).add(.023)
  const wave=q.add(vec2(sin(t.mul(2.5).add(q.y.mul(17))),cos(t.mul(3.1).add(q.x.mul(13))))
    .mul(turbulence).mul(eddy))
  const fleck=noise(wave.mul(.91).sub(pan.mul(.36)),M.stone)
  const micro=noise(wave.mul(1.73).add(pan.mul(.84)),M.detail)
  const churn=fleck.g.mul(.73).add(micro.g.mul(.24)).add(rolling.mul(.18))
  const emulsion=smoothstep(.624,.882,churn)
  // A shallow pool of transparent hot red oil has a cooler dark rim.
  const meniscus=smoothstep(.415,.504,distance)
  const base=float(1.06).sub(meniscus.mul(.61)).mul(fleck.r.mul(.54).add(.62))
  const color=result.mul(base).mul(mix(vec3(1,.56,.38),vec3(1.28,2.83,.78),emulsion))
  const slope=fleck.ba.add(micro.ba.mul(.38)).sub(.692)
  const normal=normalize(vec3(slope.x.mul(1.23),1,slope.y.mul(1.37)))
  const halfVector=normalize(vec3(.064,.997,-.15).sub(dir))
  const highlight=pow(max(0,dot(halfVector,normal)),84)
  const sparkle=smoothstep(.67,.85,micro.r).mul(smoothstep(.61,.85,churn)).mul(.78)
  const edge=pow(clamp(dot(dir,normal).negate(),0,1).oneMinus(),4)
  const gloss=highlight.mul(.91).add(sparkle).add(edge.mul(.28))
  const skin=vec3(1,.69,.35).mul(gloss).mul(meniscus.oneMinus())
  result.assign(color.add(skin).add(vec3(.079,.013,.001).mul(churn)))
}
