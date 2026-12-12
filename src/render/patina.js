import { mineralLayer, gritLayer } from '../mineral.js'
import { M } from '../math.js'
import { vec2, vec3, select, dot, max, float, int, clamp, smoothstep, mix, texture, abs } from 'three/tsl'

// Pores up to a millimetre across must stay in place as the camera passes a
// repaired joint. Use continuous world coordinates for the two fine bands,
// retaining the stone worker's own grain orientation for the coarser relief.
export function patina(u,maps,is,UV,grain,facing,ray,range,altitude,dirt,damp,open,macro,value,pigment){
  const rock=is(M.stone)
  const wall=is(M.brick).or(is(M.render)).or(is(M.peel)).or(is(M.block)).or(is(M.concrete))
  const mineral=wall.or(rock)
  const influence=select(mineral,smoothstep(16,42,range).oneMinus(),0)
  const near=influence.mul(smoothstep(1.9,7.5,range).oneMinus())
  const geode=texture(maps.surfaces,UV).depth(int(mineralLayer)).toVar()
  const grit=t=>texture(maps.surfaces,t).depth(int(gritLayer)).toVar()
  const sand=grit(grain.mul(4.42))
  const matrix=vec2(.807,.591)
  const q=vec2(dot(grain,matrix),dot(grain,vec2(-.591,.807)))
  // The fine layer shifts under the topmost grains at a grazing angle. Limit
  // travel to less than a millimetre so grazing surfaces can still be filtered.
  const flat=abs(facing.y).greaterThan(.72)
  const grazing=max(.28,dot(facing,ray.negate()))
  const view=select(flat,ray.xz,vec2(ray.x.add(ray.z),ray.y))
  const h=sand.g.sub(.506).add(geode.r.sub(.49).mul(.53))
  const shift=view.mul(h.mul(.019).mul(near).div(grazing))
  const quartz=grit(q.mul(12.19).add(shift))
  const pit=smoothstep(.057,.427,geode.r).oneMinus()
  const pores=smoothstep(.092,.411,sand.g).oneMinus()
  const tide=smoothstep(.02,1.56,altitude).oneMinus()
  const shelter=clamp(open.oneMinus().mul(.81).add(dirt.mul(.38)).add(tide.mul(.31)))
  const salt=smoothstep(.55,.86,geode.b).mul(macro.mul(.45).add(.65))
  const wick=smoothstep(.18,.48,geode.b).oneMinus().mul(shelter.add(.37))
  const growth=select(rock,geode.g,geode.a).mul(shelter)
    .mul(macro.mul(.76).add(.54)).mul(u.wetness.mul(.53).add(.76))
  const soot=select(rock,pit.mul(.157),wick.mul(.18))
  const gritLight=sand.r.sub(.517).mul(.61).add(quartz.r.sub(.517).mul(.34)).sub(pores.mul(.076))
  const grind=near.mul(gritLight).mul(float(1).sub(damp.mul(.57)))
  const bleaching=select(wall,salt.mul(.131),0)
  value.mulAssign(float(1).add(grind).add(influence.mul(bleaching.sub(soot).sub(growth.mul(.147)))))
  const mineralColor=select(wall,mix(pigment,vec3(.77,.737,.635),salt.mul(.362)),pigment)
  pigment.assign(mix(pigment,mix(mineralColor,vec3(.285,.339,.187),clamp(growth.mul(.69))),influence))
  const slopes=sand.ba.sub(128/255).mul(1.27)
  const fines=quartz.ba.sub(128/255)
  const grainNormal=vec2(dot(fines,vec2(.807,-.591)),dot(fines,matrix))
  const relief=float(1).sub(damp.mul(.57)).mul(near)
  return slopes.add(grainNormal.mul(.83)).mul(relief)
}
