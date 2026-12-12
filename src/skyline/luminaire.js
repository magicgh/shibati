import { Discard, If, abs, clamp, dot, exp, floor, max, min, select, smoothstep, vec2, vec3 } from 'three/tsl'
import { M } from '../math.js'

// Only the narrow luminous surfaces constructed in illumination.js use
// this marker. A switched-off fitting reveals the original daylight wall.
export function glowSkyline(u,a,range,power,color,result){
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
    const hot=select(point,bulb,select(bar,tube,select(type.equal(4),fan,edge.mul(.731))))
    const spread=select(point,pool,select(bar,exp(across.mul(-2.83)),edge))
    const radiant=select(type.equal(5),1.16,select(point,1.58,2.84))
    const level=dusk.mul(min(9.31,range.mul(.0078).add(1.53))).mul(radiant)
    const haze=spread.mul(clamp(u.air.z.mul(.13).add(u.rain.mul(.04)).add(.034),.03,.19))
    const light=color.mul(color).mul(hot).add(color.mul(haze)).mul(level)
    result.assign(vec3(.0024,.0037,.0041).add(u.ambient.mul(.028)).add(light))
  })
}
