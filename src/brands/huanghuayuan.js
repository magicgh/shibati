import { M, TAU, sin, cos } from '../math.js'
import { ink } from './print.js'
import { face, back, neck, glaze } from './huanghuayuanInk.js'

export const size = { w:.071, h:.248, d:.071 }

// Height, radius, value, and the surface that ends at this contour. The
// paper uses the same vertices as the glass, including the side seams.
const labelLo=.067, labelHi=.517, foilLo=.765, foilHi=.898
const profile=[
  [0,.834],[.014,.954],[.037,.993],[.043,.979,1,'rib'],
  [labelLo,1],[labelHi,1,1,'paper'],[.56,.985],[.589,.932],[.624,.8],
  [.668,.647],[.699,.568],[foilLo,.514],[foilHi,.432,1,'foil'],
  [.905,.454,.76,'skirt'],[.913,.47,.99,'cap'],[.923,.467,.82,'ring'],
  [.991,.47,1,'knurl'],[.998,.436,1.2,'cap'],[1,.37,1.08,'cap']
]
const simple=[
  [0,.879],[labelLo,1],[labelHi,1,1,'paper'],[.583,.941],
  [.664,.632],[foilLo,.514],[foilHi,.43,1,'foil'],
  [.922,.476,.8,'ring'],[.986,.466,1,'knurl'],[1,.369,1.18,'cap']
]

export default function huanghuayuan(f,options={}){
  const {seed=1,lite=false,empty=false,fill=1}=options
  const diameter=options.w??options.d??(options.h?options.h*size.w/size.h:size.w)
  const height=options.h??(diameter*size.h/size.w)
  const radius=diameter*.5
  const sections=lite?8:20
  const unsealed=empty||fill<.995
  let rows=lite?simple:profile
  const line=empty?0:Math.max(0,Math.min(1,fill))*.824
  if(line>labelHi+.006&&line<foilLo-.006) {
    // Part-used bottles on the counter have a narrow tea-coloured meniscus.
    rows=rows.slice()
    const k=rows.findIndex(a=>a[0]>=line)
    const a=rows[k-1],b=rows[k]
    if(b[0]-line>.002&&line-a[0]>.002) {
      const r=a[1]+(b[1]-a[1])*(line-a[0])/(b[0]-a[0])
      rows.splice(k,0,[line-.001,r,.72],[line+.001,r,1.33,'surface'])
    }
  }
  const phase=.31*sin(seed*.79)
  const rip=.58+.35*cos(seed*.69)
  const offset=.134*sin(seed*15.73)
  const deflect=u=>u+(u===0||u===1?0:offset*sin(Math.PI*u))
  const dark=0x20171a
  let lower
  for(let j=0;j<rows.length;j++){
    const [y,r,value=1,material]=rows[j]
    const prev=rows[Math.max(0,j-1)],next=rows[Math.min(rows.length-1,j+1)]
    const slope=y===labelHi||y===labelLo?0:(next[1]-prev[1])*radius/((next[0]-prev[0])*height)
    const unit=1/Math.sqrt(1+slope*slope),ring=[]
    for(let k=0;k<sections;k++){
      const t=(k/sections-.5)*TAU
      const sn=sin(t),cn=cos(t)
      // Used sleeves part just below the tamper ring. The irregular edge
      // and the little exposed skirt share all their vertices.
      let rise=y
      if(unsealed&&material==='foil')
        rise-=.004+.003*sin(t*5+seed)+.017*Math.max(0,cos(t-rip))**32
      if(y===labelLo||y===labelHi)rise+=.0018*sin(t+.46*seed)

      ring.push({
        p:f.at(sn*radius*r,height*rise,-cn*radius*r),
        n:f.dir([sn*unit,-slope*unit,-cn*unit]),
        matte:.94+.084*cn+.035*sin(t*3+phase)
      })
    }
    if(lower)for(let i=0;i<sections;i++){
      const k=(i+1)%sections
      const points=[lower[i],lower[k],ring[k],ring[i]]
      let m=M.glass,col=dark,shade=points.map(p=>p.matte*value),uv
      const x=(i+sections*.75)%sections
      const u=(x%(sections/2))*2/sections
      if(material==='paper'||material==='foil'){
        const id=material==='foil'?neck:x<sections/2?face:back
        ;[m,col,uv]=ink(f,id,u,0,2/sections,1)
        if(unsealed){
          // A spent, glazed collar and a handled paper label have different
          // amounts of grease. Keep the graphics on the shared print sheet.
          const foil=material==='foil'
          const dull=foil ? .09 : .047
          for(let a=0;a<4;a++){
            const t=(((a===1||a===2)?i+1:i)/sections-.5)*TAU
            const blot=Math.max(0,cos(t-rip))**10
            shade[a]*=1-dull*(a<2 ? .23 : 1)*(1+1.7*blot)
          }
        }
      }else if(material==='surface'){
        col=0x663a16
        shade=[.63,.62,1.46,1.38]
      }else if(material==='rib'){
        col=0x2d1d15
        shade=[.49,.51,.96,.91]
      }else if(!material||material==='knurl'){
        // A bowed strip of light from the open door, distorted at the
        // shoulder. Vary its axial location without breaking the side seam.
        const heel=y<=labelLo,knurl=material==='knurl'
        const start=heel?0:knurl?prev[0]:labelHi
        const rise=heel?labelLo:knurl?y-prev[0]:foilLo-labelHi
        const v=heel?22:knurl?2:41
        const span=heel?15:knurl?15:70
        const u1=knurl?u:deflect(u),u2=knurl?u+2/sections:deflect(u+2/sections)
        ;[m,col,uv]=ink(f,glaze,u1,(v+(prev[0]-start)*span/rise)/112,u2-u1,(y-prev[0])*span/(112*rise))
        if(!knurl){
          const light=(y>line?1.24:1)*(.93+.07*cos(seed*.82))
          shade=points.map(p=>p.matte*light)
        }
      }else{
        m=material==='skirt'&&unsealed?M.glass:M.plain
        col=m===M.glass?0x5c3916:material==='ring'?0xc98617:0xf7ce22
      }
      f.w.emit(...points.map(p=>p.p),m,col,shade,uv,points.map(p=>p.n))
    }
    if(!j||j===rows.length-1){
      const center=f.at(0, j ? .9986*height : 0, 0)
      for(let i=0;i<sections;i+=2){
        const a=ring[i].p,b=ring[i+1].p,c=ring[(i+2)%sections].p
        f.w.emit(center,j?a:c,b,j?c:a,j?M.plain:M.glass,j?0xefbd28:dark,j?1.03:.48)
      }
    }
    lower=ring
  }
}
