import { If, abs, cos, float, floor, fract, fwidth, length, max, min, mix, select,
  sin, smoothstep, vec2, vec3 } from 'three/tsl'
import { M } from './math.js'
import { print } from './wardrobe.js'

// The pattern moves with the cloth, including bent sleeves and folded
// pockets. All regular detail fades into the base dye below pixel size.
export function shadeWardrobe(a,range,base,value){
  const size=fwidth(a.xy).toVar()
  const clothing=abs(a.z.sub(M.cloth)).lessThan(.3)
    .and(a.y.greaterThan(-192)).and(a.y.lessThan(-72))
  If(clothing.and(range.lessThan(23)),()=>{
    const narrow=a.y.lessThan(-128)
    const roll=a.y.add(select(narrow,192,128))
    const code=floor(roll.mul(.25))
    const v=roll.sub(code.mul(4)).sub(2).mul(1/1.6)
    const u=a.x.mul(select(narrow,.375,1))
    const footprint=max(size.x.mul(select(narrow,.375,1)),size.y.mul(.625))
    const far=smoothstep(.0027,.013,footprint).oneMinus().mul(smoothstep(13,23,range).oneMinus())
    const sharp=smoothstep(.0003,.0025,footprint).oneMinus()
    const ink=base.mul(1).toVar()
    const thread=sin(u.mul(1319).add(sin(v.mul(66)))).mul(cos(v.mul(1421)))
    // A slight slub runs along the warp even on unprinted cotton.
    const grain=sin(u.mul(201).add(sin(v.mul(43)))).mul(.012)
      .add(thread.mul(.019).mul(sharp))
    value.mulAssign(grain.mul(far).add(1))
    const stripe=(x,w,b)=>smoothstep(float(w).sub(b),float(w).add(b),abs(fract(x).sub(.5))).oneMinus()
    const active=n=>abs(code.sub(n)).lessThan(.1)
    If(active(print.gingham).or(active(print.plaid)),()=>{
      const wide=active(print.plaid)
      const scale=select(wide,16,32),blur=min(.31,footprint.mul(scale).add(.014))
      const pair=(c)=>stripe(c,.16,blur).mul(.48).add(stripe(c.add(.28),.029,blur).mul(.61))
      const x=u.mul(scale),y=v.mul(scale)
      const warp=pair(x),weft=pair(y)
      const crossing=warp.add(weft).mul(.69)
      const dark=mix(ink,vec3(.112,.137,.156),.67)
      ink.assign(mix(ink,dark,crossing))
      const trace=stripe(x.sub(.214),.017,blur).add(stripe(y.sub(.214),.017,blur))
      ink.assign(mix(ink,vec3(.902,.788,.62),trace.mul(.52)))
    }).ElseIf(active(print.stripes),()=>{
      const y=v.mul(17).add(.1),blur=footprint.mul(18).add(.008)
      const pale=stripe(y,.178,blur).mul(.77).add(stripe(y.sub(.294),.034,blur).mul(.58))
      ink.assign(mix(ink,vec3(.91,.867,.745),pale))
    }).ElseIf(active(print.flower).or(active(print.pindot)),()=>{
      const floral=active(print.flower)
      const p=vec2(u.mul(16),v.mul(16))
      const offset=fract(floor(p.y).mul(.5)).mul(.824)
      const center=vec2(p.x.add(offset),p.y)
      const cell=floor(center),d=fract(center).sub(.5)
      const turn=sin(cell.x.mul(1.97).add(cell.y.mul(8.7))).mul(2.7)
      const x=cos(turn).mul(d.x).sub(sin(turn).mul(d.y))
      const y=sin(turn).mul(d.x).add(cos(turn).mul(d.y))
      const blur=min(.157,footprint.mul(12).add(.021))
      const dot=(r,w)=>smoothstep(float(w).sub(blur),float(w).add(blur),r).oneMinus()
      const stem=dot(length(vec2(x.add(.13),y.sub(.19).mul(.53))),.079)
      const branch=dot(length(vec2(x.mul(.66).add(.161),y.add(.089))),.065)
      const r=length(d)
      const leaf=min(1,stem.add(branch)).mul(select(floral,.89,0))
      ink.assign(mix(ink,vec3(.431,.58,.357),leaf))
      // Five petals from the fifth harmonic of the unit circle.
      const nx=x.div(r.add(.001)),nx2=nx.mul(nx)
      const petal=nx.mul(nx2.mul(nx2.mul(16).sub(20)).add(5))
      const rim=select(floral,petal.mul(.061).add(.174),.094)
      const hue=mix(vec3(.876,.527,.46),vec3(.974,.851,.66),turn.mul(.14).add(.51))
      ink.assign(mix(ink,hue,dot(r,rim).mul(.91)))
      ink.assign(mix(ink,vec3(.902,.733,.427),dot(r,.061).mul(select(floral,.96,0))))
    }).ElseIf(active(print.argyle),()=>{
      const d=vec2(u.mul(8),v.mul(7.2))
      const warp=abs(fract(d).sub(.5)),lozenge=warp.x.add(warp.y)
      const b=footprint.mul(11).add(.014)
      const shadow=vec3(.148,.173,.198)
      const gold=vec3(.743,.604,.381)
      const mixin=mix(shadow,gold,fract(floor(d.x).add(floor(d.y)).mul(.5)).mul(1.59))
      const panel=smoothstep(float(.41).sub(b),float(.41).add(b),lozenge).oneMinus()
      ink.assign(mix(ink,mixin,panel.mul(.63)))
      const thread=stripe(d.x.add(d.y),.016,b).add(stripe(d.x.sub(d.y),.016,b))
      ink.assign(mix(ink,vec3(.846,.785,.639),thread.mul(.43)))
    }).ElseIf(active(print.track),()=>{
      const chest=smoothstep(.28,.283,v).mul(smoothstep(.361,.364,v).oneMinus())
      const band=select(narrow,stripe(v.mul(5).sub(.153),.078,.018),chest)
      ink.assign(mix(ink,vec3(.884,.824,.693),band.mul(.72)))
    }).ElseIf(active(print.knit).or(active(print.rib)),()=>{
      const cord=cos(u.mul(955).add(sin(v.mul(942)).mul(.42)))
      const fleck=sin(v.mul(798).add(abs(fract(u.mul(128)).sub(.5)).mul(5)))
      ink.mulAssign(cord.mul(.048).add(fleck.mul(.063)).mul(sharp).add(1))
    }).ElseIf(active(print.oil).or(active(print.denim)).or(active(print.twill)),()=>{
      const nap=sin(u.mul(911).add(v.mul(972))).mul(.044).mul(sharp)
      ink.mulAssign(nap.add(1))
      If(active(print.oil),()=>{
        const stain=sin(u.mul(33).add(v.mul(26))).mul(sin(u.mul(53).sub(v.mul(49))))
          .add(sin(u.mul(271).add(v.mul(379))).mul(.146))
        ink.mulAssign(smoothstep(.447,.988,stain).mul(-.267).add(1))
      })
    })
    base.assign(mix(base,ink,far))
  })
}
