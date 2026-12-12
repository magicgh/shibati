import { abs, clamp, cos, dot, float, floor, fract, int, length, max, mix, normalize, pow, sin,
  smoothstep, texture, vec2, vec3 } from 'three/tsl'
import { M } from './math.js'

// A bubble starts small, expands and bursts. Its rim is darker opposite the
// light. Jittering each site and using two scales keeps the boil irregular.
function bubbles(p,t,count,speed){
  const cell=p.mul(count)
  const seed=fract(dot(floor(cell),vec2(.34197,.77621)).mul(91.371))
  const phase=fract(seed.add(t.mul(speed).mul(seed.add(.55))))
  const delta=fract(cell).sub(.5).add(fract(vec2(seed.mul(4.37),seed.mul(9.42))).sub(.5).mul(.308))
  const radius=phase.mul(.22).add(.029)
  const d=length(delta)
  const border=smoothstep(.018,.057,abs(d.sub(radius))).oneMinus()
  const cover=smoothstep(.03,.22,phase).mul(smoothstep(.72,.967,phase).oneMinus())
  const point=length(delta.add(radius.mul(.49))).div(radius)
  const glint=smoothstep(.15,.57,point).oneMinus()
  const halo=clamp(delta.x.add(delta.y).mul(-3.1).add(.452),0,1)
  return border.mul(halo).mul(.57).add(glint.mul(.61)).mul(cover)
}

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
  const oil=noise(wave.mul(.631).add(swirl),M.plain).r
  const churn=fleck.g.mul(.57).add(micro.g.mul(.38)).add(rolling.mul(.146))
  const emulsion=smoothstep(.83,1.07,churn.add(oil.mul(.31)))
  // A shallow pool of transparent hot red oil has a cooler dark rim.
  const meniscus=smoothstep(.415,.504,distance)
  const base=float(1.16).sub(meniscus.mul(.54)).mul(fleck.r.mul(.96).add(.12))
  const color=result.mul(base).mul(mix(vec3(.89,.38,.29),vec3(1.71,3.1,1.83),emulsion))
  const slope=fleck.ba.add(micro.ba.mul(.38)).sub(.692)
  const normal=normalize(vec3(slope.x.mul(1.23),1,slope.y.mul(1.37)))
  const halfVector=normalize(vec3(.064,.997,-.15).sub(dir))
  const highlight=pow(max(0,dot(halfVector,normal)),173)
  const sparkle=smoothstep(.67,.85,micro.r).mul(smoothstep(.61,.85,churn)).mul(.78)
  const edge=pow(clamp(dot(dir,normal).negate(),0,1).oneMinus(),4)
  const gloss=highlight.mul(.77).add(sparkle).add(edge.mul(.28))
  const skin=vec3(1,.69,.35).mul(gloss).mul(meniscus.oneMinus())
  const effervescence=bubbles(wave,t,16,1.17).mul(rolling.add(.35))
    .add(bubbles(wave,t,34,.82).mul(emulsion.add(.12)))
  const foam=effervescence.add(emulsion.mul(.42)).mul(meniscus.oneMinus())
  const mixOil=vec3(.097,.011,.001).mul(churn).mul(oil)
  result.assign(color.add(skin).add(mixOil).add(vec3(1,.459,.116).mul(foam)))
}
