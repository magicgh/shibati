import { M, PI, TAU, sin, cos, rng, tint, hypot, plus, sub, times, dot, unit, cross, blend } from './math.js'
import { aluminium, cylinder } from './interiorProps.js'
import { grid } from './humanMesh.js'
import { cartInk } from './doufunaoPrint.js'
import { curdPot, scoopful } from './doufunaoFood.js'

export const top=.84
export const vat=f=>f.child(-.317,top,.046)
const steel=0xaea998,bakelite=0x292522
const loop=0x7b776a,rim=.337,wall=.232

// A single bent tube has one surface through the elbows. Carry the same
// cross-section along a fillet at each corner so the ends never gape.
export function bentPipe(f,path,r,col,m=M.metal,n=8){
  const rows=[]
  let axis=Math.abs(path[1][1]-path[0][1])>Math.abs(path[1][0]-path[0][0])?[1,0,0]:[0,1,0]
  function add(p,t){
    const side=unit(cross(axis,t))
    axis=cross(t,side)
    const last=rows.at(-1)
    rows.push({p,side,axis,d:last?last.d+hypot(...sub(p,last.p)):0})
  }
  add(path[0],unit(sub(path[1],path[0])))
  for(let i=1;i<path.length-1;i++){
    const p=path[i],a=sub(p,path[i-1]),b=sub(path[i+1],p)
    const up=unit(a),out=unit(b)
    if(dot(up,out)>.997){
      add(p,unit(plus(up,out)))
      continue
    }
    const cut=Math.min(r*2.2,hypot(...a)*.45,hypot(...b)*.45)
    const first=plus(p,times(up,-cut)),last=plus(p,times(out,cut))
    const count=n>8?5:3
    for(let j=0;j<=count;j++){
      const t=j/count
      add(blend(blend(first,p,t),blend(p,last,t),t),unit(blend(up,out,t)))
    }
  }
  add(path.at(-1),unit(sub(path.at(-1),path.at(-2))))
  grid(f,n,rows.length-1,m,col,(u,v,i,j)=>{
    const {p,axis,side,d}=rows[j]
    const normal=plus(times(axis,cos(TAU*u)),times(side,sin(TAU*u)))
    return [...plus(p,times(normal,r)),.89+.17*normal[1],col,normal,u,d]
  },true)
}

function lugs(f){
  for(const s of [-1,1]){
    const g=f.child(wall*s,.235,0,-PI*s/2)
    g.box(0,0,-.001,.088,.067,.008,M.metal,loop)
    for(const i of [-1,1])for(const k of [-1,1]){
      const x=i*.032,y=k*.022
      g.bar([x,y,-.004],[x,y,-.011],.0049,M.metal,0x686358,7,.004,1)
    }
    g.bar([-.027,.002,-.013],[.027,.002,-.013],.011,M.metal,steel,8,.011,true)
    bentPipe(g,[[0,-.067,-.022],[-.053,-.067,-.022],[-.062,-.053,-.025],[-.054,-.014,-.019],
      [-.027,.002,-.013],[.027,.002,-.013],[.055,-.013,-.019],[.062,-.054,-.026],
      [.052,-.067,-.022],[0,-.067,-.022]],.0044,loop,M.glass,6)
    g.bar([-.043,-.067,-.022],[.043,-.067,-.022],.009,M.plain,0x413124,7,.009,true)
  }
}

export function vatShell(f){
  const ink=cartInk(f)
  cylinder(f,0,0,0,.223,.008,0x423527,M.plain,32)
  aluminium(f,[[.005,.215,.41],[.009,.233,.74],[.018,.236,.86],
    [.027,.236,.93],[.032,.232,.66],[.037,.232,.87]],steel,36)
  const n=40
  for(let i=0;i<n;i++){
    const p=(i,y)=>{
      const a=TAU*(i/n-.5)
      return [wall*sin(a),y,-wall*cos(a)]
    }
    f.face(p(i,.034),p(i+1,.034),p(i+1,.28),p(i,.28),M.sticker,0xffffff,
      [.81,.83,.965,.954],ink('jacket',i/n,0,1/n,1))
  }
  // A rolled stainless inner well, separate from the worn insulated jacket.
  aluminium(f,[[.277,.232,.49],[.28,.235,1.07],[.287,.235,.86],[.29,.231,.68],
    [.32,.231,.95],[.325,.238,1.13],[.331,.239,.81],[rim,.234,1.15],
    [rim,.219,1.04],[.333,.215,.71],[.317,.215,.89],[.04,.206,.48]],steel,40)
  cylinder(f,0,.037,0,.207,.003,0x787366,M.metal,28)
  f.w.detail(1,()=>lugs(f))
  // The top crosspiece and the rolled edge of the deck retain the lid
  // behind the urn while bowls are being filled.
  bentPipe(f,[[-.127,0,.307],[-.127,.03,.305],[-.127,.328,.308],[.127,.328,.308],
    [.127,.03,.305],[.127,0,.307]],.0062,loop,M.metal,6)
  f.box(0,.00895,.348,.348,.0179,.009,M.metal,0x777269)
  f.w.detail(2,()=>{
    for(const t of [-.121,.121]){
      f.box(t,.004,.314,.032,.008,.048,M.metal,steel)
      cylinder(f,t,.007,.328,.0047,.005,loop,M.metal,6)
    }
    const r=rng(841)
    for(let i=0;i<53;i++){
      const a=r(0,TAU),w=r(.011,.092),y=i%4?r(.012,.031):r(.292,.321)
      const d=y>.28?.2314:.23643
      const p=(t,h)=>[d*sin(t),h,-d*cos(t)]
      f.face(p(a,y),p(a+w,y+.0009),p(a+w*.83,y+.003),p(a,y+.0018),
        M.plain,i%2?0xbeb79d:0x796044)
    }
    for(let i=0;i<2;i++){
      const g=f.child(0,0,0,i?PI:0)
      g.box(0,.29,-.234,.035,.039,.009,M.metal,0x847562)
      g.bar([-.023,.301,-.245],[.023,.301,-.245],.006,M.glass,steel,7,.006,true)
      g.box(0,.261,-.249,.025,.067,.009,M.metal,loop)
      g.box(0,.231,-.251,.03,.009,.012,M.plain,bakelite)
    }
  })
}

function lid(f,open){
  // The same spun lid lies on the gasket or stands tipped in the rear rack.
  const a=open?1.417:0,c=cos(a),s=sin(a),rise=open?.241*s-.003*c:rim,shift=open?.2971:0
  const point=([x,y,z])=>[x,rise+y*c-z*s,shift+z*c+y*s]
  const g={
    face:(a,b,c,d,...rest)=>f.face(point(a),point(b),point(c),point(d),...rest),
    bar:(a,b,...rest)=>f.bar(point(a),point(b),...rest)
  }
  aluminium(g,[[0,.215,.54],[0,.239,.77],[.003,.241,1.1],[.009,.241,.86],
    [.013,.22,.98],[.019,.212,1.03],[.021,.189,.91],[.025,.18,1.14],
    [.035,.151,1],[.043,.112,.91],[.048,.065,.94],[.048,.017,.85]],
    0xb2b3aa,32)
  if(open){
    aluminium(g,[[.044,.019,.76],[.041,.118,.78],[.024,.182,.75],
      [.012,.189,.81],[.009,.215,.61],[0,.215,.84]],0xbcb9a9,24)
    cylinder(g,0,.034,0,.021,.01,0x62563f,M.metal,9,.021,true)
  }
  cylinder(g,0,.046,0,.047,.008,bakelite,M.plain,18,.043)
  cylinder(g,0,.053,0,.026,.022,0x40372b,M.plain,14,.018)
  cylinder(g,0,.071,0,.034,.009,bakelite,M.plain,18,.039)
  cylinder(g,0,.079,0,.039,.009,0x3b3028,M.plain,18,.034)
  cylinder(g,0,.088,0,.006,.0018,loop,M.metal,6)
  f.w.detail(3,()=>{
    // Keep stains and condensate on the facets of the actual pressed lid.
    // Their terminal drops collect towards +Z when the lid is upright.
    const r=rng(3347),step=TAU/(open?24:32)
    const skin=(d,t,depth=0)=>{
      const q=Math.abs(t-Math.round(t/step)*step)
      const rad=d*cos(step*.5)/cos(step*.5-q)
      const h=open?.041-(d-.118)*.017/.064:
        d<.151?.043-(d-.112)*.008/.039:.035-(d-.151)*.01/.029
      return [rad*cos(t),h+(open?-1:1)*(.00022+depth),rad*sin(t)]
    }
    for(let i=0;i<35;i++){
      const t=r(-PI,PI),d=r(.122,.174),width=r(.003,.019)
      const height=r(.00084,.00296)
      const p=skin(d,t+width,.00017),q=skin(d,t-width,.00017)
      const tip=skin(d+height*1.64,t)
      const wet=open&&i%5
      g.face(p,skin(d-height,t),q,tip,wet?M.glass:M.plain,
        wet?0xc0bca8:i%3?0x908676:0x645e4d,[.85,1.23,.72,.86])
    }
    if(open)for(let i=0;i<13;i++){
      const t=r(.28,PI-.28),x=r(.038,.125)*cos(t),z=r(.044,.089)*sin(t)
      const len=r(.01,.037),radius=r(.00054,.00161)
      const at=(u,k)=>{
        const xx=x+radius*k+.00123*sin(5*u+2*i),zz=z+u*len
        const angle=Math.atan2(zz,xx),q=Math.abs(angle-Math.round(angle/step)*step)
        const d=hypot(xx,zz)*cos(step*.5-q)/cos(step*.5)
        const h=d>.118?.041-(d-.118)*.017/.064:.044-(d-.019)*.003/.099
        return [xx,h-.00021,zz]
      }
      for(let j=0;j<5;j++){
        const a=j/5,b=a+.2
        g.face(at(a,-.31),at(a,.31),at(b,.31),at(b,-.31),M.glass,0xaba58c,[.86,1.2,1.16,.9])
      }
      const p=at(1,0)
      g.bar([p[0],p[1]+.00051,p[2]],[p[0],p[1]-.001,p[2]],radius,M.glass,0xcac8b2,5,radius*.72,1)
    }
  })
}

function skimmer(f,y,ink){
  // A shallow sheet-metal scoop, its shaft supported at the rolled rim.
  // A depleted pot tips the same handle more steeply.
  const p=f.child(0,y,0,.434)
  const lip=.013
  let slope=(rim-y-lip)/.158
  // Solve for tangency on the steeper of the two rolled edges. Radius is
  // measured perpendicular to the handle, including on the last steep dip.
  for(let i=0;i<4;i++){
    const radius=.009-.003*Math.min(.95,.158*hypot(1,slope)/.295)
    const rise=rim-y-lip+radius*hypot(1,slope)
    slope=Math.max(rise/.158,(rise-.004)/.154)
  }
  const bowl=(t,r,h)=>[.061*r*cos(t),h+.004*r*cos(t),.051*r*sin(t)]
  for(let j=0;j<20;j++){
    const t=j*TAU/20,u=(j+1)*TAU/20
    p.face(bowl(t,0,-.001),bowl(t,.66,.003),bowl(u,.66,.003),bowl(u,.66,.003),
      M.glass,0xbcb9a9,[.84,1,.96,.84])
    p.face(bowl(t,.66,.003),bowl(u,.66,.003),bowl(u,1,.009),bowl(t,1,.009),
      M.glass,tint(steel,.95+.21*cos(4*t)))
    p.bar(bowl(t,1,.009),bowl(u,1,.009),.0017,M.glass,0xd3d0c2,4)
  }
  scoopful(p,ink)
  const at=(d,z=0)=>[.061+d,lip+slope*d,z]
  const m=1/hypot(1,slope)
  // Riveted neck. The flattened strap lies against the inside of the
  // spoon instead of clipping through the well when the handle steepens.
  p.bar(at(-.004*m),at(.295*m),.009,M.glass,steel,8,.006,1)
  const tongue=(x,y,z)=>[x,y+z*z*2.68,z]
  for(let j=0;j<2;j++){
    const a=j?-1:1
    p.face(tongue(.033,.0067,0),tongue(.033,.0067,a*.0075),
      tongue(.061,.0131,a*.005),tongue(.062,.0132,0),M.glass,0x9b9585)
    const q=.039+j*.012,h=.0081+j*.0027
    p.bar([q,h-.001,0],[q,h+.00134,0],.0028,M.glass,0x756955,7,.0024,1)
  }
  p.bar(at(.284*m),at(.299*m),.012,M.metal,0x665a45,10,.012,1)
  p.bar(at(.296*m),at(.395*m),.012,M.wood,0x714727,9,.016,true)
  p.bar(at(.387*m),at(.403*m),.016,M.wood,0x52341f,9,.013,1)
  for(const d of [.305,.374,.382])p.bar(at(d*m),at((d+.003)*m),.0155,M.metal,0x665642,9)
  p.w.detail(3,()=>{
    const r=rng(28771)
    const atGrain=(d,t)=>{
      const [x,h]=at(d*m)
      const radius=.012+(.016-.012)*(d-.296)/.099
      const angle=TAU/9,s=t-angle*Math.floor(t/angle)-angle*.5
      const u=radius*cos(angle*.5)/cos(s)+.00029
      return [x-u*sin(t)*slope*m,h+u*sin(t)*m,u*cos(t)]
    }
    for(let i=0;i<17;i++){
      const a=r(.31,.345),b=a+r(.007,.031),t=r(0,TAU)
      const width=r(.026,.115)
      p.face(atGrain(a,t),atGrain(a,t+width),atGrain(b,t+width*.7),atGrain(b,t+.016),
        M.wood,i%2?0x4e321f:0x9a6c3a,[.77,.83,.91,.68])
    }
  })
}

export function serveVat(f,open,remaining,seed,steam,ink){
  lid(f,open)
  if(!open)return
  const y=.098+.188*remaining
  const r=.206+.009*(y-.04)/.277
  f.w.detail(2,()=>{
    curdPot(f,y,r,seed,ink,remaining)
    skimmer(f,y+.004,ink)
  })
  steam.push({pos:f.at(-.04,y+.022,.035),radius:.122,weight:.41,heat:'stove',offset:0})
}
