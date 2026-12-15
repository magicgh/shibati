import { If, abs, attribute, cameraPosition, clamp, cos, dot, float, floor, fract, fwidth, length,
  max, min, mix, normalize, pow, reflect, select, sin, smoothstep, vec2, vec3 } from 'three/tsl'
import { M } from './math.js'
import { print } from './wardrobe.js'

// The pattern moves with the cloth, including bent sleeves and folded
// pockets. All regular detail fades into the base dye below pixel size.
export function shadeWardrobe(a,range,base,value){
  const size=fwidth(a.xy).toVar()
  const clothing=abs(a.z.sub(M.cloth)).lessThan(.3)
    .and(a.y.greaterThan(-192)).and(a.y.lessThan(-69))
  If(clothing.and(range.lessThan(23)),()=>{
    const narrow=a.y.lessThan(-128)
    const roll=a.y.add(select(narrow,192,128))
    const code=floor(roll.mul(1/3))
    const v=roll.sub(code.mul(3)).sub(1.5).mul(1/1.6)
    const u=a.x.mul(select(narrow,.375,1))
    const footprint=max(size.x.mul(select(narrow,.375,1)),size.y.mul(.625))
    const far=smoothstep(.0027,.013,footprint).oneMinus().mul(smoothstep(13,23,range).oneMinus())
    const sharp=smoothstep(.0003,.0025,footprint).oneMinus()
    const ink=base.mul(1).toVar()
    const active=n=>abs(code.sub(n)).lessThan(.1)
    const hide=active(print.leather)
    const thread=sin(u.mul(1319).add(sin(v.mul(66)))).mul(cos(v.mul(1421)))
    // A slight slub runs along the warp even on unprinted cotton.
    const grain=sin(u.mul(201).add(sin(v.mul(43)))).mul(.012)
      .add(thread.mul(.019).mul(sharp))
    value.mulAssign(grain.mul(far).mul(select(hide,.3,1)).add(1))
    const stripe=(x,w,b)=>smoothstep(float(w).sub(b),float(w).add(b),abs(fract(x).sub(.5))).oneMinus()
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
    }).ElseIf(active(print.camo),()=>{
      // Woodland surplus: olive, bark brown and black blots over the khaki
      // ground. Warped sines keep each blot rounded and irregular.
      const x=u.mul(11),y=v.mul(10.5)
      const b=footprint.mul(9).add(.035)
      const blot=(n,t)=>smoothstep(float(t).sub(b),float(t).add(b),n)
      const olive=sin(x.mul(1.7).add(sin(y.mul(1.3)).mul(1.9))).mul(sin(y.mul(2.1).add(sin(x.mul(1.1)).mul(1.7))))
      const bark=sin(x.mul(2.3).sub(sin(y.mul(1.9)).mul(1.4)).add(1.7)).mul(sin(y.mul(1.6).add(sin(x.mul(2.6)).mul(1.2)).add(.6)))
      const coal=sin(x.mul(3.1).add(sin(y.mul(2.9)).mul(1.1)).add(4.1)).mul(sin(y.mul(3.4).sub(sin(x.mul(2.2))).add(2.3)))
      ink.assign(mix(ink,vec3(.25,.29,.17),blot(olive,.18).mul(.92)))
      ink.assign(mix(ink,vec3(.36,.26,.17),blot(bark,.36).mul(.9)))
      ink.assign(mix(ink,vec3(.1,.1,.09),blot(coal,.58).mul(.94)))
    }).ElseIf(active(print.hound),()=>{
      // Broken check: a dark and a light square with two diagonal
      // twill-tooth squares between them.
      const p=vec2(u.mul(42),v.mul(40))
      const g=fract(p)
      const b=min(.3,footprint.mul(40).add(.05))
      const sx=smoothstep(float(.5).sub(b),float(.5).add(b),g.x)
      const sy=smoothstep(float(.5).sub(b),float(.5).add(b),g.y)
      const teeth=smoothstep(float(.5).sub(b),float(.5).add(b),fract(g.x.add(g.y).mul(2)))
      const dark=sx.oneMinus().mul(sy.oneMinus()).add(sx.mul(sy.oneMinus()).add(sy.mul(sx.oneMinus())).mul(teeth))
      const fade=smoothstep(.0011,.0045,footprint).oneMinus()
      ink.assign(mix(ink,mix(ink,vec3(.105,.1,.098),.78),dark.mul(fade).add(fade.oneMinus().mul(.38))))
    }).ElseIf(active(print.cord),()=>{
      // Corduroy wales run lengthwise. Lit crowns and shadowed grooves
      // remain as a slight sheen once the ribs are below pixel size.
      const wale=cos(u.mul(1700))
      ink.mulAssign(wale.mul(.11).mul(sharp).add(1))
      value.mulAssign(wale.mul(.07).mul(sharp).add(1))
    }).ElseIf(active(print.logo),()=>{
      // A cheap screen print on the chest of a market tee: a ringed badge
      // over three lines of lettering, slightly cracked from washing.
      const ground=base.r.add(base.g).add(base.b).greaterThan(1.35)
      const paint=select(ground,vec3(.62,.13,.11),vec3(.93,.9,.82))
      const second=select(ground,vec3(.13,.17,.29),vec3(.85,.66,.24))
      const x=fract(u).sub(.25).mul(1.1),y=v.sub(.33)
      const b=footprint.mul(1.2).add(.0016)
      const r=length(vec2(x,y))
      const ring=smoothstep(.046,.049,r).mul(smoothstep(.055,.058,r).oneMinus())
      const disc=smoothstep(.035,.038,r).oneMinus()
      const star=abs(fract(x.mul(40).add(y.mul(25))).sub(.5)).lessThan(.25).and(r.lessThan(.026))
      const lines=y.lessThan(-.072).and(y.greaterThan(-.135)).and(abs(x).lessThan(.095))
      const row=stripe(y.mul(48).add(.5),.24,b.mul(48))
      const letter=stripe(x.mul(80).add(sin(y.mul(310)).mul(.21)),.31,b.mul(80))
      const text=select(lines,row.mul(letter),0)
      const cracked=sin(u.mul(1630).add(v.mul(410))).mul(sin(v.mul(1270).sub(u.mul(380)))).lessThan(.82)
      const crisp=smoothstep(.003,.006,footprint).oneMinus()
      const graphic=max(ring,select(star,0,disc)).mul(select(cracked,1,.35)).mul(crisp)
      ink.assign(mix(ink,paint,graphic))
      ink.assign(mix(ink,second,text.mul(.9).mul(crisp)))
    }).ElseIf(hide,()=>{
      // A fine pebbled grain is pressed into the hide.
      const pebble=sin(u.mul(2600).add(sin(v.mul(1900)).mul(1.7))).mul(sin(v.mul(2300).sub(u.mul(900))))
      ink.mulAssign(pebble.mul(.045).mul(sharp).add(1))
    })
    base.assign(mix(base,ink,far))
    // Leather catches a soft sheen of the sky on its shoulders, folds and
    // edges. It is broad, so it stays on while the stitched detail fades.
    If(hide,()=>{
      // Street coordinates run along -z of the render camera.
      const eye=cameraPosition.mul(vec3(1,1,-1))
      const normal=normalize(attribute('faceNormal','vec3'))
      const view=normalize(eye.sub(attribute('position','vec3')))
      const side=select(dot(normal,view).lessThan(0),normal.negate(),normal)
      const mirror=reflect(view.negate(),side)
      const fresnel=pow(clamp(dot(side,view),0,1).oneMinus(),4)
      const sky=smoothstep(-.1,.8,mirror.y)
      const sheen=pow(max(mirror.y,0),3).mul(.22).add(fresnel.mul(sky).mul(.35))
      base.assign(mix(base,vec3(.5,.52,.55),min(sheen,.22).mul(smoothstep(13,23,range).oneMinus())))
    })
  })
}
