import { abs, attribute, clamp, cos, cross, dot, floor, fract, length,
  max, mix, mod, pow, sin, smoothstep, vec2, vec3 } from 'three/tsl'

// The iris is present in the software renderer's vertex colours. Recover
// the flux on this exact fragment before drawing finer structures, so
// shadow, umbrellas and lamps continue to affect the entire eye together.
export function cornea(u,a,dir,n,result,ac,lit,range){
  const pigment=attribute('pigment','vec3')
  const sunlit=clamp(dot(n,u.sun).mul(lit).mul(u.flux),0,1)
  // Brows, lids and the tear margin intercept high-angle direct light
  // before it reaches the globe. This also keeps pupil contrast at noon.
  const hood=sunlit.mul(.521).oneMinus()
  const energy=result.div(max(pigment.mul(pigment),vec3(.001))).mul(hood).toVar()
  const packed=floor(a.y.add(4).mul(.125))
  const group=mod(packed.sub(1),32).add(1)
  const age=floor(packed.sub(1).div(32)).mul(1/3)
  const local=vec2(a.x.add(64),a.y.sub(packed.mul(8)))
  // Both eyes fixate on a point along the walk. A saccade is much
  // faster than the return. There is no tracking of the viewer.
  const clock=u.time.mul(.398).add(group.mul(.284))
  const phase=fract(clock),direction=floor(clock).mul(14.316).add(group.mul(2.65))
  const move=smoothstep(.142,.162,phase).mul(smoothstep(.398,.483,phase).oneMinus())
  const shift=vec2(sin(direction).mul(.139),cos(direction.mul(2.97)).mul(.061)).mul(move)
  const q=local.sub(shift)
  const radius=length(q)
  const pixel=range.div(max(3,u.angles.z)).mul(169)
  const edge=clamp(pixel.mul(.636),.034,.41)
  const detail=smoothstep(.047,.223,pixel).oneMinus()
  const iris=smoothstep(edge.negate(),edge,radius.sub(1)).oneMinus()
  const light=clamp(u.dayMix.mul(ac.y).mul(1.276).add(ac.z.add(ac.w).mul(u.lampGain).mul(.53)),0,1)
  // About 3 mm in daylight shade, opening towards 5 mm under lamps.
  const pupilSize=light.oneMinus().mul(.2).add(.285)
    .add(sin(group.mul(11.3)).mul(.031)).sub(age.mul(.069))
  const pupil=smoothstep(edge.negate(),edge,radius.sub(pupilSize)).oneMinus()
  const limbus=smoothstep(.744,.946,radius)
  const polar=q.div(radius.add(.004))
  const radial=sin(polar.x.mul(126).add(polar.y.mul(71)).add(radius.mul(11)))
    .add(cos(polar.y.mul(192).sub(polar.x.mul(51)).sub(radius.mul(7))))
  const ring=smoothstep(.032,.172,abs(radius.sub(pupilSize).sub(.138))).oneMinus()
  const silk=radial.mul(detail).mul(.084).add(ring.mul(.127)).add(1)
    .mul(cos(group.mul(18.72)).mul(.181).add(.957))
    .mul(q.y.mul(-.611).add(1.21))
  const pigmentIris=vec3(.066,.033,.018).mul(silk).mul(limbus.mul(.62).oneMinus())
  const senile=smoothstep(.8,.984,radius).mul(age.mul(age)).mul(.026)
  const lens=mix(pigmentIris.add(vec3(.694,.769,.841).mul(senile)),vec3(.007,.005,.0048),pupil)
  // The sclera is never paper white: a faint yellow in adults, more with
  // age, and pink towards both canthi. Neutral white turns blue in shade.
  const white=mix(vec3(.5,.41,.315),vec3(.47,.365,.27),age.mul(.7))
  const corner=smoothstep(1.22,2.27,abs(local.x))
  const vessels=sin(local.x.mul(8).add(local.y.mul(27)).add(sin(local.x.mul(17))))
  const pink=corner.mul(vessels.mul(detail).mul(.066).add(.342))
  // The globe turns away and sits deeper under the lids at both canthi.
  const turn=smoothstep(1.05,2.45,abs(local.x)).mul(.36).oneMinus()
  const sclera=white.mul(vec3(1).sub(vec3(.37,.85,.844).mul(pink))).mul(turn)
  // The upper lid and lashes shade the top of the globe from the sky.
  const lidShade=smoothstep(-.1,.78,local.y).mul(.52).oneMinus()
  result.assign(energy.mul(mix(sclera,lens,iris)).mul(lidShade))

  // Convex counter-reflection of the sky between roofs, a smaller
  // specular sun image and the diffuse sheen of lamps behind the camera.
  // No catchlight survives in a sealed, unlit room.
  const ray=dir.sub(n.mul(dot(dir,n).mul(2)))
  const right=cross(vec3(0,1,0),dir)
  const horiz=dot(ray,right).div(max(.064,length(right)))
  const wind=vec2(horiz.add(.248).add(sin(group.mul(.84)).mul(.068)),ray.y.sub(.069))
    .sub(shift.mul(.127))
  const broken=wind.y.add(wind.x.mul(.151)).add(sin(wind.x.mul(13)).mul(.041))
  const litBand=smoothstep(-.146,-.087,broken).mul(smoothstep(.139,.304,broken).oneMinus())
    .mul(smoothstep(.156,.623,abs(wind.x)).oneMinus())
  const main=smoothstep(.018,.112,length(wind.mul(vec2(.916,1.646)))).oneMinus()
  const small=smoothstep(.008,.078,length(wind.add(vec2(.195,-.053)))).oneMinus()
  const rim=smoothstep(.063,.289,wind.y).mul(smoothstep(.154,.534,abs(wind.x)).oneMinus())
  const window=litBand.mul(.038).add(main.mul(.38)).add(small.mul(.13)).add(rim.mul(.028))
  const lamps=vec3(1.166,.685,.471).mul(ac.z).add(vec3(.681,.859,1.071).mul(ac.w))
    .mul(u.lampGain).mul(.759)
  const sky=vec3(.847,.933,1).mul(ac.y).mul(u.dayMix)
  const sunlight=pow(max(0,dot(ray,u.sun)),479).mul(lit).mul(u.flux)
  const mask=smoothstep(.103,.538,ac.x).mul(smoothstep(3.73,8.47,range).oneMinus())
  const glint=sky.add(lamps).mul(window).add(vec3(1,.873,.704).mul(sunlight))
  result.addAssign(glint.mul(mask))
}
