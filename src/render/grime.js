import { M } from '../math.js'
import { field, grade } from '../geography.js'
import { vec2, vec3, float, int, texture, attribute, smoothstep, mix, clamp, select, abs, floor, fract, max, min, sin, If } from 'three/tsl'

// Decades of damp on a hillside lane, measured in world metres so the
// pattern runs on across separate wall panels and paving pieces. Rain
// leaves long tracks under every slab edge and sill, groundwater wicks up
// to a ragged tide line with a salt crust, and splash-back keeps the
// plinth green. Ground floors are 3.22 m and upper storeys 2.83 m.
export function grime(u,maps,is,wall,grain,facing,range,altitude,open,dirt,value,pigment){
  const flat=abs(facing.y).greaterThan(.72)
  const upright=flat.not()
  const timber=is(M.wood).or(is(M.plank))
  const s=grain.x,y=grain.y
  const noise=t=>texture(maps.surfaces,t).depth(int(M.plain))
  // A rotated frame keeps tide lines and blotches off the texel axes.
  const turn=vec2(s.mul(.819).add(y.mul(.574)),y.mul(.819).sub(s.mul(.574)))
  const broad=noise(turn.mul(.067))
  const warp=broad.g.sub(.38)
  const fine=noise(turn.mul(.79).add(vec2(warp.mul(.41),warp.mul(-.29))))
  // Runoff is long in the fall line and narrow across it. On paving the
  // same sample spreads into spills, oil and wash-water stains.
  const runs=noise(select(flat,turn.mul(.31),vec2(s.mul(1.67).add(warp.mul(2.3)),y.mul(.061))))
  // The height field under a house is its own floor or the lane behind
  // it. Measure a facade from the paving just in front of it instead.
  // Under a party wall an estimate can land on a neighbour's higher
  // floor, so keep the lowest of three readings. Away from any paving the
  // field is blank and the wall keeps only its upper-storey weathering.
  const pos=attribute('position','vec3')
  const level=pos.y.add(pos.z.mul(grade))
  const paving=d=>{
    const b=texture(maps.floor,pos.xz.add(facing.xz.mul(d)).sub(vec2(field.x0,field.z0))
      .div(vec2(field.w,field.h))).b
    return select(b.greaterThan(.997),99,b.mul(255/field.unit).sub(field.zero))
  }
  const street=min(min(paving(.6),paving(1.5)),paving(0))
  const h=select(flat,altitude,select(street.greaterThan(50),9,max(0,level.sub(street))))
  const storey=h.sub(3.22).add(fine.g.sub(.38).mul(.55)).div(2.83)
  const tier=floor(storey)
  // One profile sample per storey: where its ledge drips and how far
  // the stain hangs before the wall dries it out.
  const ledge=noise(vec2(s.mul(.31).add(warp.mul(.9)),tier.mul(.373).add(.11)))
  const crest=noise(vec2(s.mul(.173).add(warp.mul(.53)),.31)).g
  const reach=smoothstep(40,115,range).oneMinus()
  const ragged=fine.r.sub(.5)
  const line=crest.mul(1.18).add(.2).add(ragged.mul(.4))
  const soaked=smoothstep(line.sub(.24),line.add(.02),h).oneMinus()
  const band=smoothstep(line.sub(.01),line.add(.035),h).mul(smoothstep(line.add(.05),line.add(.15),h).oneMinus())
  const splash=smoothstep(.04,ragged.mul(.22).add(.34),h).oneMinus()
  const t=fract(storey)
  const drop=t.oneMinus().mul(2.83)
  const sill=fract(t.oneMinus().add(.29)).mul(2.83)
  const hang=ledge.g.mul(2.1).add(.25)
  const source=max(smoothstep(.43,.6,ledge.r).mul(smoothstep(0,hang,drop).oneMinus()),
    smoothstep(.5,.66,ledge.g).mul(smoothstep(0,hang.mul(.7),sill).oneMinus()))
  // Narrow at the lip, the tracks part and widen as they run down.
  const below=min(drop,sill)
  const runoff=smoothstep(below.mul(.035).add(.545),below.mul(.02).add(.66),runs.r)
    .mul(source).mul(smoothstep(.15,.7,h))
  const blotch=smoothstep(.56,.78,broad.r.add(ragged.mul(.5)))
  const shelter=open.oneMinus()
  const mould=smoothstep(.66,.86,fine.g.add(shelter.mul(.3)).add(soaked.mul(.17)))
  const k=select(upright.and(wall),1,select(upright.and(timber),.72,0)).mul(reach)
  // Street-level soot and handling darken the lowest two storeys.
  const street2=smoothstep(.4,2.8,h).oneMinus().mul(.1)
  const darken=soaked.mul(u.wetness.mul(.1).add(.24)).add(splash.mul(.2))
    .add(runoff.mul(.42)).add(blotch.mul(.16)).add(mould.mul(.22)).add(street2)
  // Lime that is never splashed or streaked bleaches in the weather.
  const washed=clamp(float(1).sub(soaked).sub(runoff).sub(blotch).sub(mould)).mul(open)
  value.mulAssign(float(1).sub(darken.mul(k)).add(washed.mul(k).mul(.05)))
  pigment.assign(mix(pigment,vec3(.31,.31,.25),soaked.mul(.3).add(splash.mul(.34)).mul(k)))
  pigment.assign(mix(pigment,vec3(.19,.23,.15),mould.mul(.5).mul(k)))
  pigment.assign(mix(pigment,vec3(.27,.26,.23),runoff.mul(.5).mul(k)))
  const salt=band.mul(smoothstep(.44,.62,fine.g)).mul(k)
  value.mulAssign(salt.mul(.17).add(1))
  pigment.assign(mix(pigment,vec3(.86,.85,.79),salt.mul(.52)))
  // Whole sheets of render have dropped away from old outside walls,
  // mostly low down, leaving the brick and its mortar. A raw lip of
  // render rims each loss. Bricks follow the world courses of the wall.
  const coatWall=is(M.render).or(is(M.peel)).or(is(M.concrete))
  const mid=noise(turn.mul(.27).add(vec2(warp.mul(.7),warp.mul(-.5))))
  const lowBias=smoothstep(.3,3.2,h).oneMinus().mul(.12).add(splash.mul(.05))
  const shape=mid.r.add(fine.r.sub(.5).mul(.2)).add(lowBias)
  const kc=select(upright.and(coatWall).and(open.greaterThan(.2)),reach,0)
  const lost=smoothstep(.635,.655,shape).mul(kc)
  const rim=smoothstep(.6,.635,shape).mul(float(1).sub(smoothstep(.635,.655,shape))).mul(kc)
  // Courses laid out as in the plaster losses of patina.js. Far off the
  // joints blur away and the brick keeps a muted, dusty clay colour.
  const bed=y.mul(32/2.45).add(ragged.mul(.12))
  const row=floor(bed)
  const course=s.mul(10/2.45).add(row.mul(.5)).add(sin(row.mul(8.969)).mul(.101))
  const ex=fract(course.add(.5)).sub(.5),ey=fract(bed.add(.5)).sub(.5)
  const joint=smoothstep(.024,.09,min(abs(ex).mul(3.2),abs(ey))).oneMinus().mul(smoothstep(6,22,range).oneMinus())
  const clay=sin(floor(course).mul(4.79).add(row.mul(19.117))).mul(.08).add(.96)
  const brickTone=mix(vec3(.45,.33,.26).mul(clay),vec3(.37,.35,.31),joint.mul(.8))
  pigment.assign(mix(pigment,brickTone,lost))
  value.mulAssign(float(1).sub(lost.mul(joint.mul(.35).add(.08))).sub(rim.mul(.12)))
  pigment.assign(mix(pigment,vec3(.7,.68,.62),rim.mul(.35)))
  // Cement repairs, troweled over the worst losses in a greyer mix.
  const coat=is(M.render).or(is(M.peel)).or(is(M.concrete))
  const repair=smoothstep(.672,.688,fine.r.mul(.62).add(broad.g.mul(.55)))
    .mul(select(coat.and(upright),k,0))
  pigment.assign(mix(pigment,vec3(.56,.56,.53),repair.mul(.8)))
  value.mulAssign(repair.mul(ragged.mul(.1).sub(.03)).add(1))
  // Silt and wash-water darken the paving where sweeping never reaches.
  const ground=flat.and(is(M.stone).or(is(M.block)).or(is(M.concrete)))
  const kg=select(ground,reach,0)
  const spill=smoothstep(.6,.735,runs.r).mul(smoothstep(.3,.58,broad.g))
  const silt=smoothstep(.42,.74,fine.g).mul(clamp(dirt.mul(.7).add(shelter.mul(.55))))
  value.mulAssign(float(1).sub(kg.mul(spill.mul(.11).add(silt.mul(.11)))))
  pigment.assign(mix(pigment,vec3(.27,.25,.2),kg.mul(silt.mul(.33).add(spill.mul(.12)))))
  // Against a house front or a doorstep platform the broom never
  // reaches: a ragged band of silt and ash, greening where it stays shaded
  // and damp. The walkable record stops at those margins; treads of a
  // flight are all recorded, so their risers stay clean. The contact
  // shadow of pots and stall feet is left alone here: darkening it again
  // turned a small round shadow into something that read as a hole.
  If(ground,()=>{
    const off=(dx,dz)=>smoothstep(.9,.997,texture(maps.floor,pos.xz.add(vec2(dx,dz))
      .sub(vec2(field.x0,field.z0)).div(vec2(field.w,field.h))).b)
    const here=texture(maps.floor,pos.xz.sub(vec2(field.x0,field.z0)).div(vec2(field.w,field.h))).b
    const edge=max(max(off(.32,0),off(-.16,.28)),off(-.16,-.28)).mul(smoothstep(.9,.997,here).oneMinus())
    const gutter=edge.mul(clamp(ragged.mul(.9).add(.72))).mul(smoothstep(.25,.6,broad.r.add(fine.g.mul(.5))))
    const moss=gutter.mul(smoothstep(.42,.74,fine.g.add(shelter.mul(.22)).add(u.wetness.mul(.08))))
    value.mulAssign(float(1).sub(gutter.mul(reach).mul(.2)))
    pigment.assign(mix(pigment,vec3(.3,.27,.21),gutter.mul(reach).mul(.4)))
    pigment.assign(mix(pigment,vec3(.25,.3,.16),moss.mul(reach).mul(.45)))
  })
}
