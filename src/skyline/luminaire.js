import { Discard, If, abs, clamp, dot, exp, floor, fract, length, max, min, mix, pow, select, sin, smoothstep, vec2, vec3 } from 'three/tsl'
import { M } from '../math.js'

// The lanes are lit by their own doorways and lamps. Away from them a wall
// at night only receives the dim, warmer glow of the city under the cloud,
// so the masses stay darker than the sky just above the skyline.
export function cityShade(u,pos){
  const box=(x,z,w,d)=>length(max(abs(pos.xz.sub(vec2(x,z))).sub(vec2(w,d)),vec2(0)))
  const outside=smoothstep(8,70,min(box(2,123,30,145),box(-103,100,75,88)))
  const night=smoothstep(.05,.6,u.dayMix).oneMinus()
  return mix(vec3(1),vec3(.42,.27,.19),outside.mul(night))
}

const hash=(p,k)=>fract(sin(p.add(k)).mul(43758.5453))

// A lamp is far brighter than anything it lights. Light scattered forward
// in the river mist still reaches the eye as a soft glow after the wall
// behind it has gone. Compensates part of the extinction applied later.
export const pierce=fog=>clamp(pow(max(fog.oneMinus(),.00001),-.55),1,60)

// A lit cell of the coarse window grid shows the room behind it, not the
// tint of the glass: fluorescent tubes, bulbs, a curtain or a television.
export function roomTint(a,color){
  const cell=floor(a.xy.mul(5))
  const seed=dot(cell,vec2(12.9898,78.233)).add(dot(color,vec3(311.7,127.1,74.7)))
  const pick=hash(seed,0),level=hash(seed,17.3).mul(.62).add(.5)
  const tube=vec3(.66,.79,.86),bulb=vec3(.95,.6,.29),warm=vec3(.9,.74,.5)
  const cloth=select(pick.greaterThan(.93),vec3(.84,.52,.5),vec3(.9,.42,.24))
  const screen=vec3(.34,.45,.78)
  const tint=select(pick.lessThan(.36),tube,select(pick.lessThan(.62),bulb,
    select(pick.lessThan(.78),warm,select(pick.lessThan(.86),screen,cloth))))
  return tint.mul(level)
}

// Only the narrow luminous surfaces constructed in illumination.js use
// this marker. A switched-off fitting reveals the original daylight wall.
export function glowSkyline(u,a,range,power,color,result,fog){
  If(abs(a.z.sub(M.night)).lessThan(.25).and(abs(a.x.add(2048)).lessThan(1.1)),()=>{
    const type=floor(a.y.mul(.125).add(.5))
    const q=vec2(a.x.add(2048),a.y.sub(type.mul(8)))
    const point=type.equal(1)
    const bar=type.equal(2).or(type.equal(3))
    const horizontal=type.equal(2)
    const across=abs(select(horizontal,q.y,q.x))
    const along=abs(select(horizontal,q.x,q.y))
    const radius=dot(q,q)
    const dusk=smoothstep(.181,.791,u.dayMix).oneMinus().mul(power)
    If(dusk.lessThan(.021).or(point.and(radius.greaterThan(.965))),()=>{Discard()})

    // Narrow tubes, individual lamps and reflected light on concrete
    // have different falloff. The same depth and fog tests as the tower
    // keep all light behind the intervening eaves and overhead wires.
    const pool=exp(radius.mul(-4.91))
    const bulb=exp(radius.mul(-38)).mul(2.13).add(pool.mul(.27))
    const tube=exp(across.mul(across).mul(-19.7)).mul(.92)
      .add(exp(across.mul(-2.87)).mul(.21)).mul(smoothstep(.843,1,along).oneMinus())
    const fan=exp(q.x.mul(q.x).mul(-3.67)).mul(smoothstep(-.93,.97,q.y).oneMinus())
      .mul(smoothstep(-1,-.82,q.y)).mul(.24)
    const edge=smoothstep(.754,1,max(abs(q.x),abs(q.y))).oneMinus()
    // A room is brightest under its ceiling lamp. The sash bars stay dark
    // and a drawn curtain dims one side of some windows.
    const id=hash(dot(color,vec3(91.7,47.3,13.9)),3.1)
    const bars=smoothstep(.05,.11,abs(q.x.sub(id.sub(.5).mul(.5))))
      .mul(smoothstep(.04,.09,abs(q.y.sub(.42))))
    const side=select(id.greaterThan(.79),q.x,q.x.negate()).add(id.sub(.79).mul(1.5))
    const curtain=select(id.greaterThan(.58),smoothstep(-.12,.12,side).mul(.55),0)
    const room=q.y.mul(.18).add(.84).mul(bars.mul(.82).add(.18)).mul(curtain.oneMinus())
    const hot=select(point,bulb,select(bar,tube,select(type.equal(4),fan,edge.mul(.731).mul(select(type.equal(5),room,1)))))
    const spread=select(point,pool,select(bar,exp(across.mul(-2.83)),edge))
    const radiant=select(type.equal(5),1.16,select(point,1.58,2.84))
    const level=dusk.mul(min(9.31,range.mul(.0078).add(1.53))).mul(radiant).mul(pierce(fog))
    const haze=spread.mul(clamp(u.air.z.mul(.13).add(u.rain.mul(.04)).add(.034),.03,.19))
    const light=color.mul(color).mul(hot).add(color.mul(haze)).mul(level)
    result.assign(vec3(.0024,.0037,.0041).add(u.ambient.mul(.028)).add(light))
  })
}
