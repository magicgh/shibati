import { mineralLayer, gritLayer } from '../mineral.js'
import { M } from '../math.js'
import { grime } from './grime.js'
import { vec2, vec3, select, dot, max, float, int, clamp, smoothstep, mix, texture, abs, min, fract, floor, sin, If, uniformArray } from 'three/tsl'

// The brick scan offsets every course by the same hash as mineral.js, so
// a shader can name the brick under a fragment and age it on its own.
const hash=(x,y)=>{let t=Math.imul(x,36793)^Math.imul(y,72373);t=Math.imul(t^(t>>>13),0x5bd1e995);return ((t^(t>>>16))>>>0)/4294967296}
const courses=uniformArray(Array.from({length:32},(_,row)=>hash(row,12)*.23),'float')

// Pores up to a millimetre across must stay in place as the camera passes a
// repaired joint. Use continuous world coordinates for the two fine bands,
// retaining the stone worker's own grain orientation for the coarser relief.
export function patina(u,maps,is,weathered,stain,UV,grain,facing,ray,range,altitude,dirt,damp,open,macro,value,pigment){
  const rock=is(M.stone)
  const wall=weathered.or(is(M.brick)).or(is(M.render)).or(is(M.peel)).or(is(M.block)).or(is(M.concrete))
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
  // The buried wall and all its separate losses share one running bond.
  // Joints are measured in metres, with coarse sand and smoke-darkened beds.
  // This also prevents the typical square shadow of a magnified texture cell.
  const cut=is(M.wallBrick)
  const plaster=is(M.peel).or(is(M.render)).or(cut)
  const lipNormal=vec2(0).toVar()
  If(plaster,()=>{
    const nearBed=smoothstep(5,19,range).oneMinus()
    const noise=sand.r.sub(.511).mul(.583).add(quartz.r.sub(.519).mul(.43))
    const field=macro.sub(.51).mul(.324).add(noise.mul(.81)).add(geode.b.sub(.494).mul(.18))
    const erosion=stain.add(field.mul(.82))
    const bare=select(cut,1,smoothstep(.627,.763,erosion))
    const lip=select(cut,0,smoothstep(.507,.624,erosion).sub(smoothstep(.631,.696,erosion)))
    const bed=grain.y.mul(32/2.45).add(noise.mul(.269)).add(macro.mul(.119))
    const j=floor(bed)
    const course=grain.x.mul(10/2.45).add(j.mul(.5)).add(sin(j.mul(8.969)).mul(.101))
      .add(noise.mul(.116)).add(macro.mul(.059))
    const dx=fract(course.add(.5)).sub(.5),dy=fract(bed.add(.5)).sub(.5)
    const realWidth=abs(dx).mul(3.2)
    const edge=min(realWidth,abs(dy)).add(noise.mul(.119))
    const joint=smoothstep(.024,.09,edge).oneMinus().mul(nearBed)
    const bevel=smoothstep(.03,.078,edge).sub(smoothstep(.078,.135,edge)).mul(nearBed)
    const clay=sin(floor(course).mul(4.79).add(j.mul(19.117)))
    const red=vec3(.566,.371,.273)
    const solid=select(cut,mix(red,pigment,.54),red)
    const powder=vec3(.387,.359,.305)
    const brick=mix(solid,powder,joint.mul(.786))
    pigment.assign(mix(pigment,brick,bare))
    const firing=clay.mul(.127).mul(nearBed).add(.953).sub(joint.mul(.333)).add(bevel.mul(.084))
    value.mulAssign(mix(float(1),firing,bare).add(lip.mul(.138)))
    const slope=bevel.mul(bare).mul(.161)
    lipNormal.assign(select(realWidth.lessThan(abs(dy)),vec2(dx.mul(-48),0),vec2(0,dy.mul(-14))).mul(slope))
  })
  // A bed is one texel of the brick scan, which filtering spreads into a
  // faint blur. Thresholding the face channel restores a hard arris, and
  // decades of rain have washed the lime out of the joint to leave a
  // dark recess behind each brick edge.
  If(is(M.brick),()=>{
    const close=smoothstep(4,15,range).oneMinus()
    const gap=smoothstep(.16,.3,stain).oneMinus()
    const arris=smoothstep(.26,.4,stain).oneMinus().sub(gap)
    value.mulAssign(float(1).sub(gap.mul(.36).add(arris.mul(.09)).mul(close)))
    pigment.assign(mix(pigment,vec3(.3,.28,.245),gap.mul(.5).mul(close)))
    // A few soft or underfired bricks have lost their face, some are black
    // from a flue or a stove pipe, a few carry salt, and the odd one has
    // been knocked out of the wall altogether.
    const row=floor(UV.y.mul(32))
    const ring=row.sub(floor(row.div(32)).mul(32))
    const col=floor(UV.x.mul(10).add(ring.mul(.5)).add(courses.element(int(ring))))
    const id=fract(sin(row.mul(12.9898).add(col.mul(78.233))).mul(43758.5453))
    const face=gap.oneMinus().mul(smoothstep(30,60,range).oneMinus())
    const spalled=select(id.lessThan(.075),face,0)
    const sooty=select(id.greaterThan(.075).and(id.lessThan(.125)),face,0)
    const salty=select(id.greaterThan(.125).and(id.lessThan(.155)),face,0)
    const lost=select(id.greaterThan(.155).and(id.lessThan(.168)),face,0)
    const crumble=sand.r.sub(.5).mul(.9).add(quartz.r.sub(.5).mul(.6))
    value.mulAssign(float(1).sub(spalled.mul(crumble.mul(.25).add(.17))).sub(sooty.mul(.2)).sub(lost.mul(.62))
      .add(salty.mul(.1)).add(fract(id.mul(7.13)).sub(.5).mul(.16).mul(face)))
    pigment.assign(mix(pigment,vec3(.43,.33,.27),spalled.mul(.45)))
    pigment.assign(mix(pigment,vec3(.17,.16,.15),sooty.mul(.66).add(lost.mul(.8))))
    pigment.assign(mix(pigment,vec3(.78,.76,.69),salty.mul(.55)))
  })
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
  grime(u,maps,is,wall,grain,facing,range,altitude,open,dirt,value,pigment)
  const slopes=sand.ba.sub(128/255).mul(1.27)
  const fines=quartz.ba.sub(128/255)
  const grainNormal=vec2(dot(fines,vec2(.807,-.591)),dot(fines,matrix))
  const relief=float(1).sub(damp.mul(.57)).mul(near)
  return slopes.add(grainNormal.mul(.83)).mul(relief).add(lipNormal)
}
