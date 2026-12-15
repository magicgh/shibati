import { cornea } from './portraitCornea.js'
import { Discard, If, abs, atan, attribute, clamp, cos, cross, dFdx, dFdy, dot, float, floor, fract, fwidth, int, length, max, mix, mod, normalize, pow, sign,
  sin, texture, select, smoothstep, vec2, vec3 } from 'three/tsl'
import { M } from './math.js'
import { pocketDevice } from './device.js'

// The small exposed portion of each cornea has a second coordinate space,
// centred on the pupil. Keep the same opaque draw as the rest of the rig.
export function shadePortrait(u,maps,a,dir,normal,result,ac,lit,range){
  // How far one pixel reaches across the hair coordinates. A fibre finer
  // than about two pixels fades out of the cut edges instead of breaking
  // up into speckle, leaving the broader tufts.
  const reach=fwidth(a.xy).toVar()
  // How far one pixel spans at this distance, in metres. Unlike the
  // derivatives of the hair coordinates, which jump from one triangle to
  // the next, this changes smoothly along a strand.
  const pixel=max(length(dFdx(dir)),length(dFdy(dir))).mul(range).toVar()
  const fibre=(x,y)=>smoothstep(.33,.62,reach.x.mul(x).add(reach.y.mul(abs(y))).mul(.159)).oneMinus()
  const hair=abs(a.z.sub(M.hair)).lessThan(.3)
  // A ribbon one hair wide (a loose hair at the temple, a flyaway) runs 0
  // to 1 across in its first coordinate. Narrower than about a pixel it
  // would only break into dashes, so it is left out.
  If(hair.and(a.y.greaterThan(-.01)).and(a.y.lessThan(1.01)).and(reach.x.greaterThan(1)),()=>{Discard()})
  // Locks, brushed waves and the curls in front of the ear run 8 to 9
  // along. Across, a lock or a wave spans about .05 to .07 of the first
  // coordinate, and goes below two thirds of a pixel.
  const band=hair.and(a.y.greaterThanEqual(8)).and(a.y.lessThan(9.01))
  const curl=band.and(a.x.greaterThan(4.99)).and(a.x.lessThan(5.03))
  If(band.and(curl.not()).and(reach.x.greaterThan(.083)),()=>{Discard()})
  // A curl (tagged from 5, .023 across) is creased down its middle into
  // two faces about 2.5 mm wide at the root, narrowing to the tip. Cut
  // triangle by triangle, a face near a pixel wide breaks into dashes, so
  // the curl ends where its faces narrow below a pixel and a fifth at this
  // distance. A face seen nearly edge-on, under half a pixel, goes too.
  const along=a.y.sub(8)
  const face=along.mul(along).mul(-.959).add(1).mul(.0025)
  If(curl.and(face.lessThan(pixel.mul(1.2)).or(reach.x.greaterThan(.023))),()=>{Discard()})
  // Locks on the scalp run from 10 along: humanHair.js codes where each
  // starts and its length in the whole part of the two coordinates, and its
  // widest span. A lock narrows to its two ends; like the curls it ends
  // where it is narrower than a pixel and a fifth at this distance rather
  // than breaking into dots, and a face seen nearly edge-on goes too.
  const lock=hair.and(a.y.greaterThan(9.5))
  const code=floor(a.y.sub(10).mul(.5))
  const lockT=a.y.sub(10).sub(code.mul(2))
  const wide=floor(code.mul(.01).add(.001))
  const begin=floor(a.x.sub(9.75).mul(.5))
  const lockX=a.x.sub(10).sub(begin.mul(2))
  const lockV=clamp(lockT.sub(begin.mul(.005)).div(max(code.sub(wide.mul(100)).mul(.01),.01)),0,1)
  const lockWidth=pow(max(sin(lockV.mul(3.1416)),0),.72).add(.032).mul(wide.mul(.0005/1.032))
  If(lock.and(lockWidth.lessThan(pixel.mul(1.2)).or(reach.x.greaterThan(.083))),()=>{Discard()})
  // Hairs lying on the skin are about a fifth of a millimetre wide: brows
  // and beards (tagged from 6) and the paler baby hairs on bare skin (from
  // 8). Once a pixel spans 1.4 mm, or half a millimetre for the baby hairs,
  // they would only scatter dots.
  const perPixel=max(reach.x.div(.005),reach.y.div(.004))
  If(abs(a.z.sub(M.skin)).lessThan(.3).and(a.x.greaterThan(5)).and(perPixel.greaterThan(select(a.x.greaterThan(7.5),.5,1.4))),()=>{Discard()})
  // Taper the tips of the fringe into interleaved fibres. The pattern
  // stays on the lock as the wearer turns and walks.
  If(hair.and(a.y.greaterThan(2.78)).and(a.y.lessThan(3.02)),()=>{
    // Fibres give way to clumps as they shrink below a pixel or two.
    const fine=fibre(891,3.72)
    const grain=sin(a.x.mul(891).sub(a.y.mul(3.72))).mul(fine.mul(.021))
      .add(sin(a.x.mul(2146).add(a.y.mul(4.6))).mul(fibre(2146,4.6).mul(.014)))
      .add(sin(a.x.mul(397).add(a.y.mul(1.9))).mul(fine.oneMinus().mul(fibre(397,1.9)).mul(.017)))
    const edge=sin(a.x.mul(164).sub(a.y.mul(2.9))).mul(fibre(164,2.9).mul(.023))
      .add(sin(a.x.mul(67)).mul(fibre(67,0).mul(.021))).add(grain).add(2.896)
    If(a.y.greaterThan(edge),()=>{Discard()})
  })
  const bundle=a.y.greaterThanEqual(8).and(a.y.lessThan(9.08)).or(lock)
  // A coded lock shades from the same place along the scalp as before.
  const grainUV=select(lock,vec2(lockX,lockT.add(8)),a.xy)
  If(hair.and(a.y.lessThan(-.99).or(bundle).or(a.y.greaterThan(1.981).and(a.y.lessThan(3.02)))),()=>{
    // A rough highlight follows the brushed grain as it turns away from
    // the crown. The cap of a close cut breaks into shorter fibres.
    const clipped=a.y.lessThan(-2.9)
    const noise=texture(maps.surfaces,grainUV.mul(vec2(.91,1.27))).depth(int(M.hair)).level(0)
    const buzz=a.y.lessThan(-4.91)
    const profile=attribute('pigment','vec3')
    const grey=smoothstep(.146,.481,profile.g)
    const base=a.y.lessThan(-.99)
    const root=a.y.add(select(buzz,6,select(clipped,4,2)))
    const fine=fibre(1721,11.36)
    const hairs=sin(a.x.mul(1721).sub(root.mul(11.36))).mul(fine.mul(.014))
      .add(sin(a.x.mul(3449).add(root.mul(3.17))).mul(fibre(3449,3.17).mul(.017)))
      .add(sin(a.x.mul(587).sub(root.mul(5.3))).mul(fine.oneMinus().mul(fibre(587,5.3)).mul(.012)))
      .add(sin(a.x.mul(233).add(root.mul(1.7))).mul(fibre(233,1.7).mul(.009)))
    If(base.and(root.lessThan(hairs.add(.026))),()=>{Discard()})
    const crop=texture(maps.surfaces,grainUV.mul(vec2(.91,2.33))).depth(int(M.detail)).level(0)
    const grain=crop.r.sub(.565)
    const flow=select(buzz,grain.mul(1.96),noise.r.sub(.651))
    const view=normal.y.mul(.926).add(dir.y.mul(.411)).sub(.566)
      .add(flow.mul(.284)).add(grain.mul(.093))
    const sheen=smoothstep(.019,.284,abs(view)).oneMinus()
    const response=select(clipped,.419,select(bundle,.837,1))
    const litSky=u.dayMix.mul(ac.y)
    const gloss=sheen.mul(.0169).mul(litSky).mul(response)
    const silver=grey.mul(.634).add(.124)
    const spread=lit.mul(u.flux).mul(.408).add(.09).mul(silver)
    result.mulAssign(spread.oneMinus())
    // Adjacent dark and silver fibres reflect differently across the
    // parting. Fade fine streaks before the face is only a few pixels high.
    const close=smoothstep(1.139,4.535,range).oneMinus()
    const contrast=select(clipped,.69,select(bundle,.453,.281))
    const glossTint=mix(vec3(.871,.917,1),vec3(.983,.951,.914),grey)
    const glimmer=glossTint.mul(gloss).mul(flow.mul(1.117).add(1))
    result.addAssign(glimmer.add(vec3(.007,.0064,.0058).mul(grey).mul(litSky)))
    result.mulAssign(max(.41,float(1).add(flow.mul(contrast).mul(close))))
  })
  If(a.z.lessThan(.3).and(abs(a.x.add(64)).lessThan(3.92)).and(a.y.greaterThan(4)),()=>{
    cornea(u,a,dir,normal,result,ac,lit,range)
  })
  If(abs(a.z.sub(M.skin)).lessThan(.3),()=>{
    // Hands, nape and face share one lighting model at every distance.
    // Light entering the skin re-emerges a few millimetres away, mostly as
    // red, so the terminator and the planes turned away from the sky stay
    // warm instead of going grey. The pigment and the shadow-map sample
    // belong to this fragment, so direct light never bleeds through a hat.
    const dye=attribute('pigment','vec3')
    const ndl=dot(normal,u.sun)
    const day=clamp(lit.mul(u.flux),0,1)
    const edge=smoothstep(-.46,.06,ndl).mul(smoothstep(.64,.04,ndl))
    const skin=dye.mul(dye).mul(ac.x)
    result.addAssign(skin.mul(vec3(.25,.064,.026)).mul(edge).mul(day))
    const turned=clamp(normal.y.negate().add(.15),0,1)
    result.mulAssign(vec3(1).add(vec3(.085,-.012,-.06).mul(turned)))
    // Sky reflected in the oily film. Rough skin keeps most of the Fresnel
    // rise at the silhouette, where it separates a cheek from the lane.
    const facing=clamp(dot(dir,normal).negate(),0,1)
    const ray=dir.add(normal.mul(facing.mul(2)))
    const sky=smoothstep(-.06,.72,ray.y)
    const fresnel=pow(facing.oneMinus(),5).mul(.115).add(.017)
    const light=sky.mul(fresnel).mul(ac.x).mul(ac.y).mul(u.dayMix)
    result.addAssign(vec3(.94,.96,1).mul(light))
    If(a.y.greaterThan(4).and(range.lessThan(8.6)),()=>{
      complexion(u,maps,a,normal,result,range,dir,ac,lit)
    })
  })
}

// Diffuse sky on skin. The lane admits daylight from above and along its
// length, so planes turned down (under the brow, nose, lower lip and jaw)
// fall into shade while the forehead and cheekbones catch the sky. The
// floor term is the flagstones and walls bouncing a little back up.
// The zenith of the sky is two to three times brighter than the horizon,
// the walls and paving opposite the sun are sunlit and send a level fill
// from that side, and the steps return a little light from below. That
// keeps the planes of a face apart in shade without a key light. Walls
// return some light even where little sky shows, mostly sideways.
export function skinSky(normal,ac,sun){
  const up=clamp(normal.y.mul(.5).add(.5),0,1)
  const dome=up.mul(up).mul(.72).add(up.mul(.28))
  const away=normalize(vec3(sun.x.negate(),.42,sun.z.negate()))
  const side=clamp(dot(normal,away).mul(.5).add(.5),0,1)
  const ground=clamp(normal.y.negate(),0,1)
  const walls=normal.y.mul(normal.y).oneMinus().mul(.025).add(.045)
  return dome.mul(1.3).add(side.mul(side).mul(.22)).add(ground.mul(.1)).mul(.8).add(.02).mul(ac.y).add(walls)
    .mul(normal.x.mul(.07).add(normal.z.mul(.045)).add(1))
}
// Wrapped sun on skin: a shallow terminator, and a little less than full
// Lambert at normal incidence, as part of the light leaves sideways.
export function skinWrap(nl){
  return clamp(nl.mul(.7).add(.17),0,.87)
}

// Hash without sine (Hoskins): two values in 0..1 for a lattice point.
function lattice(c){
  const q=fract(vec3(c.x,c.y,c.x).mul(vec3(.1031,.103,.0973)))
  const r=q.add(dot(q,q.yzx.add(33.33)))
  return fract(r.xx.add(r.yz).mul(r.zy))
}
// Gradient noise with its exact derivative (after Quilez).
function gradientNoise(p){
  const i=floor(p),f=fract(p)
  const w=f.mul(f).mul(f).mul(f.mul(f.mul(6).sub(15)).add(10))
  const dw=f.mul(f).mul(30).mul(f.mul(f.sub(2)).add(1))
  const ga=lattice(i).mul(2).sub(1),gb=lattice(i.add(vec2(1,0))).mul(2).sub(1)
  const gc=lattice(i.add(vec2(0,1))).mul(2).sub(1),gd=lattice(i.add(vec2(1,1))).mul(2).sub(1)
  const va=dot(ga,f),vb=dot(gb,f.sub(vec2(1,0))),vc=dot(gc,f.sub(vec2(0,1))),vd=dot(gd,f.sub(vec2(1,1)))
  const k=va.sub(vb).sub(vc).add(vd)
  const value=va.add(w.x.mul(vb.sub(va))).add(w.y.mul(vc.sub(va))).add(w.x.mul(w.y).mul(k))
  const slope=ga.add(gb.sub(ga).mul(w.x)).add(gc.sub(ga).mul(w.y)).add(ga.sub(gb).sub(gc).add(gd).mul(w.x.mul(w.y)))
    .add(dw.mul(vec2(w.y.mul(k).add(vb).sub(va),w.x.mul(k).add(vc).sub(va))))
  return {value,slope}
}

// The fine relief of facial skin, as a bent normal: a slight unevenness a
// centimetre across, the finer orange-peel texture and pores of the nose,
// cheeks and chin, the fine horizontal lines of the forehead and the fan
// of crow's feet, both deepening with age. Lips and young skin are
// smoother. Each scale fades out before one cycle spans fewer than about
// three pixels, so nothing sparkles or forms moire as a face moves or
// recedes; past a few metres only the broad unevenness is left and then
// nothing. Phones skip it.
export function skinRelief(a,pos,normal,range,skin,maps){
  if(pocketDevice())return
  // Screen derivatives are taken where every pixel of a quad runs the
  // same code, before any branch.
  const dpx=dFdx(pos).toVar(),dpy=dFdy(pos).toVar()
  const dux=dFdx(a.xy).mul(vec2(200,250)).toVar(),duy=dFdy(a.xy).mul(vec2(200,250)).toVar()
  // Hairs lying on the skin (brows, beards, baby hairs) are left alone.
  If(skin.and(a.y.greaterThan(4)).and(a.x.lessThan(5)).and(range.lessThan(6)),()=>{
    const p=vec2(fract(a.x).sub(.5).mul(200),fract(a.y).sub(.5).mul(250))
    const age=mod(floor(a.y).sub(4),16).div(15)
    const group=floor(a.y.sub(4).div(32))
    const lip=a.x.greaterThan(2).and(a.x.lessThan(5))
    const d=abs(p.x)
    // Millimetres of skin under one pixel.
    const pixel=max(length(dux),length(duy))
    const keep=size=>smoothstep(.2,.42,pixel.div(size)).oneMinus()
    const nose=smoothstep(.35,1.1,length(vec2(p.x.mul(.06),p.y.add(22).mul(.035)))).oneMinus()
    const cheek=smoothstep(.2,1.2,length(vec2(d.sub(40).mul(.045),p.y.add(30).mul(.06)))).oneMinus()
    const chin=smoothstep(.3,1.15,length(vec2(p.x.mul(.052),p.y.add(93).mul(.075)))).oneMinus()
    const brow=smoothstep(15,31,p.y).mul(smoothstep(41,68,p.y).oneMinus()).mul(smoothstep(22,48,d).oneMinus())
    const textured=clamp(nose.add(cheek.mul(.8)).add(chin.mul(.7)).add(brow.mul(.45)),.25,1)
      .mul(select(lip,.3,1)).mul(age.mul(.6).add(.7))
    const shift=vec2(group.mul(17.3),group.mul(9.1))
    const broad=gradientNoise(p.div(8).add(shift))
    const peel=gradientNoise(p.div(2.4).sub(shift))
    const pores=gradientNoise(p.div(.62).add(shift.yx))
    const slope=broad.slope.mul(keep(8).mul(.04))
      .add(peel.slope.mul(keep(2.4).mul(textured).mul(.04)))
      .add(pores.slope.mul(keep(.62).mul(textured).mul(.08))).toVar()
    // Fine forehead lines: interrupted, wavering, more with age.
    const wave=p.y.add(broad.value.mul(2.2)).add(sin(p.x.mul(.09).add(group)).mul(1.3))
    const lines=brow.mul(age.mul(.055).add(.012)).mul(smoothstep(-.15,.35,peel.value.add(broad.value)))
      .mul(keep(3.3)).mul(select(lip,0,1))
    slope.addAssign(vec2(0,cos(wave.mul(1.904)).mul(lines)))
    // Crow's feet radiate from just beyond the outer corner of each eye.
    const corner=vec2(d.sub(41),p.y.add(1))
    const reachOut=length(corner)
    const spoke=atan(corner.y,corner.x)
    const fan=smoothstep(4,9,reachOut).mul(smoothstep(14,24,reachOut).oneMinus()).mul(smoothstep(-.2,.4,corner.x.div(reachOut)))
      .mul(age.mul(age).mul(.035).add(.003)).mul(keep(reachOut.mul(.21)))
    const across=cos(spoke.mul(30).add(broad.value.mul(3)))
      .mul(fan).mul(30).div(max(reachOut,1))
    slope.addAssign(vec2(corner.y.negate(),corner.x).div(max(reachOut,1)).mul(across).mul(vec2(sign(p.x),1)))
    // On old faces the creases complexion() paints are pressed into the
    // surface as well, so they catch the light. Their slope comes from
    // the painted depth half a millimetre away.
    const old=smoothstep(.6,.9,age).mul(keep(4)).mul(select(lip,0,1))
    If(old.greaterThan(.001),()=>{
      const level=float(3).sub(smoothstep(.261,1.62,float(1).div(max(pixel,.001))).mul(3))
      const grain=texture(maps.surfaces,p.mul(.0217).add(group.mul(.173))).depth(int(M.skin)).level(level).g.sub(.508)
      const depth=q=>clamp(ageLines(q.x,q.y,age,grain,group,old),0,.62)
      const centre=depth(p)
      const dx=depth(p.add(vec2(.5,0))).sub(centre)
      const dy=depth(p.add(vec2(0,.5))).sub(centre)
      slope.subAssign(vec2(dx,dy).mul(old.mul(.8)))
    })
    // Bend the normal along the surface gradient of that relief.
    const hx=dot(slope,dux).mul(.001),hy=dot(slope,duy).mul(.001)
    const r1=cross(dpy,normal),r2=cross(normal,dpx)
    const det=dot(dpx,r1)
    const bent=normal.mul(abs(det)).sub(r1.mul(hx).add(r2.mul(hy)).mul(sign(det)))
    normal.assign(normalize(mix(normal,normalize(bent),smoothstep(3.5,6,range).oneMinus())))
  })
}

// Soft compression along one side of a fold and a little bounced light
// along the opposite ridge. Width and offset are in facial millimetres.
function crease(d,w,scale=1) {
  const width=float(w).mul(scale)
  const line=smoothstep(.021,width,abs(d)).oneMinus()
  const roll=smoothstep(.03,width.mul(1.61),abs(d.add(width.mul(.87)))).oneMinus()
  return line.sub(roll.mul(.499))
}

function ageLines(x,y,age,grain,seed,old) {
  // Old creases are wider as well as deeper.
  const wide=old.mul(.6).add(1)
  const groove=(d,w)=>crease(d,w,wide)
  const d=abs(x)
  const wave=sin(x.mul(.247).add(seed.mul(.73)).add(age.mul(4))).mul(.64)
    .add(sin(x.mul(.072).add(seed)).mul(1.19)).add(grain.mul(2.19))
  const forehead=y.sub(wave).add(d.mul(.034)).add(sin(seed.mul(3.36)).mul(2.71))
  const interrupted=sin(x.mul(.191).sub(1.42).add(seed.mul(.237))).mul(.417).add(.553)
  const middle=groove(forehead.sub(33.97),.82).mul(interrupted)
  const upper=groove(forehead.sub(42.3).add(sin(x.mul(.13))),.64)
    .mul(smoothstep(21,46,d).oneMinus()).mul(.63)
  const lower=groove(forehead.sub(27.6).sub(cos(x.mul(.135)).mul(.79)),.73)
    .mul(smoothstep(14,32,d)).mul(.77)
  const cross=sin(x.mul(.097).add(seed.mul(1.06)).add(y.mul(.811))).mul(.262)
    .add(sin(y.mul(.713).sub(x.mul(.212))).mul(.221)).add(.727)
  const front=middle.add(upper).add(lower).mul(smoothstep(24,51,d).oneMinus()).mul(cross)
  const furrow=groove(d.sub(7).sub(y.sub(16).mul(.23)).add(wave.mul(.31)),.89)
    .mul(smoothstep(9,18,y)).mul(smoothstep(19,31,y).oneMinus())
  const dx=d.sub(31)
  const z=y.add(10.47).sub(dx.mul(dx).mul(.015)).add(grain.mul(1.89)).add(wave.mul(.48))
  const eyelid=groove(z,.88).add(groove(z.add(3.69).add(wave.mul(.51)),.61).mul(.67))
    .mul(smoothstep(8,17,abs(dx)).oneMinus())
  const outer=d.sub(43.4).add(cos(seed.mul(.93)))
  const corner=y.add(.92).add(grain.mul(2)).add(wave.mul(.47))
  const fan=groove(corner.add(outer.mul(.39)).add(.81),.85)
    .add(groove(corner.sub(outer.mul(.17)).sub(.39),.68).mul(.72))
    .add(groove(corner.add(outer.mul(.84)).add(.73),.58).mul(.48))
    .mul(smoothstep(-2,4,outer)).mul(smoothstep(6,16,outer).oneMinus())
  // Past about .6 the creases under the eyes and the crow's feet deepen
  // faster than the rest.
  const upperFace=front.mul(.453).add(furrow.mul(.31)).add(eyelid.mul(old.mul(.15).add(.194)))
    .add(fan.mul(old.mul(.2).add(.214)))

  // The creases around the cheeks and mouth deepen on older faces.
  const cheek=d.sub(41).add(y.add(32).mul(.72)).add(wave)
  const lowerFace=groove(cheek.add(sin(y.mul(.31)).mul(.76)),.78)
    .add(groove(cheek.sub(3.73).add(grain),.59).mul(.61))
    .mul(smoothstep(-58,-32,y)).mul(smoothstep(-31,-9,y).oneMinus())
  const smile=d.sub(25.1).add(y.add(58).mul(.29)).add(wave.mul(.54))
  const lip=groove(smile.add(1.64),.82).add(groove(smile.sub(1.94),.61).mul(.42))
    .mul(smoothstep(-78,-68,y)).mul(smoothstep(-56,-37,y).oneMinus())
  const folds=groove(d.sub(12).sub(y.add(50).mul(.36)).add(grain),.87)
    .mul(smoothstep(-57,-53,y)).mul(smoothstep(-51,-39,y).oneMinus())
  // The nasolabial fold bows out from the wing of the nose to pass just
  // outside the mouth corner. Its light side is the cheek.
  const s=clamp(y.add(37).div(-24),0,1)
  const nasal=d.sub(s.mul(8.5).add(19).add(sin(s.mul(3.1416)).mul(2.8))).add(grain.mul(1.5)).negate()
  const nasolabial=groove(nasal,1.1).add(groove(nasal.add(2.2),.7).mul(.35))
    .mul(smoothstep(-66,-60,y)).mul(smoothstep(-39,-34,y).oneMinus())
  const weight=age.mul(age).mul(age)
  // Old faces weather: the same creases, deeper, most of all around the
  // mouth and cheeks.
  return upperFace.mul(age).mul(old.mul(.6).add(1))
    .add(lowerFace.mul(.132).add(lip.mul(.17)).add(folds.mul(.151)).add(nasolabial.mul(.16))
      .mul(weight).mul(old.mul(1.6).add(1)))
}

function complexion(u,maps,a,normal,result,range,dir,ac,lit){
  const male=mod(floor(a.y).sub(4),32).greaterThan(15)
  const group=floor(a.y.sub(4).div(32))
  const age=mod(floor(a.y).sub(4),16).div(15)
  const p=vec2(fract(a.x).sub(.5).mul(200),fract(a.y).sub(.5).mul(250))
  const pixels=u.angles.z.div(range).mul(.001)
  const fade=smoothstep(.261,1.62,pixels)
  const near=smoothstep(4.6,8.42,range).oneMinus()
  const face=smoothstep(-124,-104,p.y).mul(near)
  const lip=a.x.greaterThan(2).and(a.x.lessThan(5))
  const lower=a.x.lessThan(3)
  // Fine hairs lying on the skin are tagged past 5 and do not glisten.
  const strand=a.x.greaterThan(5)
  const d=abs(p.x)
  const pigment=texture(maps.surfaces,a.xy).depth(int(M.skin)).level(1)
  const fine=texture(maps.surfaces,p.mul(.0217).add(group.mul(.173))).depth(int(M.skin)).level(float(3).sub(fade.mul(3)))
  const pores=texture(maps.surfaces,p.mul(.0139).sub(group.mul(.126))).depth(int(M.detail)).level(float(2.87).sub(fade.mul(2.87)))
  const rough=pores.r.sub(.568)
  const grain=fine.g.sub(.508)
  const uneven=fine.r.sub(.746)
  // Old faces get deeper creases, only where they are two pixels wide.
  const old=smoothstep(.6,.9,age).mul(smoothstep(.6,1.2,pixels))
  const lines=clamp(ageLines(p.x,p.y,age,grain,group,old),-.1,.62).mul(fade)
  // Skin has much finer colour structure than the general material atlas.
  // Rebalance its low frequencies, keeping the ear/neck colour continuous.
  const low=pigment.r.sub(.747)
  const blood=pigment.g.sub(.51)
  const neutral=vec3(1).sub(low.mul(1.76)).sub(vec3(-.088,.249,.318).mul(blood))
  const detail=vec3(1).add(vec3(1.76,2.11,2.32).mul(uneven))
    .add(vec3(.176,.237,.287).mul(rough).mul(fade))
    .add(vec3(.048,-.078,-.103).mul(grain))
  const patch=grain.mul(.466).add(rough.mul(.328))
  const pore=smoothstep(.013,.053,abs(fine.a.sub(.5))).mul(fade)
  const tone=detail.mul(neutral).mul(lines.oneMinus())
    .mul(pore.mul(age.mul(.091).add(.077)).oneMinus())
  result.mulAssign(mix(vec3(1),tone,face))

  // Blood under thin skin shows in the creases, where little light
  // returns from the surface itself.
  const occluded=ac.x.mul(.993).oneMinus()
  result.addAssign(occluded.mul(u.dayMix).mul(vec3(.03,.0085,.005)).mul(face))

  // The oily T-zone (forehead, nose, chin) reflects a tighter, brighter
  // image of the sun and sky than the drier cheeks. Older skin is drier.
  const nose=length(vec2(p.x.mul(.051),p.y.add(17).mul(.032)))
  const bridge=smoothstep(.471,1.133,nose).oneMinus()
  const forehead=smoothstep(15,31,p.y).mul(smoothstep(41,68,p.y).oneMinus()).mul(smoothstep(48,22,d))
  const chin=smoothstep(1.15,.3,length(vec2(p.x.mul(.052),p.y.add(93).mul(.075))))
  const cheek=length(vec2(d.sub(43),p.y.add(24)).mul(vec2(.052,.081)))
  const cheekbone=smoothstep(.211,1.33,cheek).oneMinus()
  const tzone=clamp(bridge.add(forehead.mul(.85)).add(chin.mul(.55)),0,1)
  const oil=tzone.mul(.8).add(cheekbone.mul(.3)).add(.25).mul(age.mul(-.4).add(1))
  const variance=rough.mul(1.63).sub(pore.mul(.487)).add(1)
  const facing=clamp(dot(dir,normal).negate(),0,1)
  const schlick=pow(facing.oneMinus(),5).mul(.3).add(.028)
  const half=normalize(u.sun.sub(dir))
  const shine=mix(float(12),float(52),tzone)
  const sunlit=clamp(dot(normal,u.sun),0,1).mul(lit).mul(u.flux)
  const glint=pow(max(0,dot(normal,half)),shine).mul(shine.add(2).mul(.125))
    .mul(schlick).mul(sunlit).mul(oil).mul(variance)
  const ray=dir.sub(normal.mul(dot(dir,normal).mul(2)))
  const strip=smoothstep(.12,.86,ray.y)
  const lamps=ac.z.add(ac.w).mul(u.lampGain)
  const litSky=ac.y.mul(u.dayMix)
  const gloss=strip.mul(schlick).mul(oil).mul(variance).mul(ac.x).mul(tzone.mul(1.6).add(.6))
  const spectralGloss=vec3(.82,.92,1).mul(litSky).add(vec3(1,.6,.36).mul(lamps.mul(.4)))
  result.addAssign(spectralGloss.mul(gloss).add(vec3(1.9,1.52,1.18).mul(glint)).mul(face).mul(select(strand,.2,1)))

  // Irregular sun exposure: sparse larger marks share the cheek with
  // smaller broken patches, especially between the cheekbone and ear.
  const exposed=length(vec2(d.sub(44),p.y.add(32)).mul(vec2(.046,.054)))
  const cell=p.mul(.146).add(grain.mul(.109))
  const id=dot(floor(cell),vec2(12.36,81.293))
  const seed=fract(sin(id.add(age.mul(15)).add(group.mul(1.417))).mul(1736.1))
  const jitter=fract(vec2(seed.mul(13.39),seed.mul(7.86))).sub(.5).mul(.533)
  const spot=length(fract(cell).sub(.5).add(jitter)).add(patch.mul(.147))
  const size=seed.mul(.187).add(.037)
  const fleck=smoothstep(.01,size,spot).oneMinus().mul(smoothstep(.566,.807,seed))
  const zone=smoothstep(.54,1.32,exposed).oneMinus().mul(smoothstep(-12,1,p.y).oneMinus())
  const freckle=smoothstep(.123,.319,patch).mul(.36)
  const stain=zone.mul(fleck.add(freckle)).mul(age.mul(.496).add(.109)).mul(fade)
  result.mulAssign(vec3(1).sub(vec3(.674,.883,.917).mul(stain)))

  If(male.and(lip.not()),()=>{
    // Follicles are fine in a clean shave, dark at the jaw and chin.
    const moustache=length(vec2(p.x.mul(.052),p.y.add(49).mul(.213)))
    const jaw=p.y.negate().add(d.mul(.331))
    const stubble=smoothstep(73,94,jaw).add(smoothstep(.42,1.179,moustache).oneMinus())
    const hair=smoothstep(.044,.246,rough.negate()).mul(fade)
    const strength=hair.mul(.561).add(.166).mul(age.mul(.46).add(.54))
    result.mulAssign(vec3(1).sub(vec3(.291,.236,.143).mul(stubble).mul(strength)))
  })
  If(lip,()=>{
    const wetness=sin(p.x.mul(4.24).add(p.y.mul(.406)).add(grain.mul(4.36)))
    const wet=pow(max(0,normal.y),1.85).mul(select(lower,.034,.0067))
    const sheen=wetness.mul(.327).add(1).mul(wet).mul(litSky.add(lamps.mul(.27)))
    result.mulAssign(wetness.mul(fade).mul(.054).add(1))
    result.addAssign(vec3(1,.81,.73).mul(sheen))
  })
}
