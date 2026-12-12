import { abs, clamp, cos, exp, max, mix, rng, sin, smooth, tint, unit, M, PI, TAU } from './math.js'
import { grid, filament, colorMix } from './humanMesh.js'

function scalp(f,p,lod,head){
  const {feminine,hair,age,variant=.5,cap,hairStyle:style=0}=p
  const mature=smooth(.47,.94,age)
  const short=!feminine&&(style===2||style===0&&age>.78)
  const pulled=feminine&&(style===1||style===3)
  const side=variant<.54?1:-1
  const direction=side*(short?.14:pulled?.36:.57)
  const line=feminine?(pulled?.055:.043):.047+.016*mature
  const high=cap?.115:short?.116:pulled?.121:.125+.011*variant
  const volume=cap?.0034:short?.004:pulled?.007:.0093
  const hue=colorMix(hair,0x55483c,.116)
  // Start at the nape or temple and follow the head surface to the crown.
  // The warp is applied to the geometry so the grain follows the same locks.
  function point(a,t){
    const s=sin(a),c=cos(a),temple=abs(c)
    const front=smooth(.18,.72,s)
    const back=-.056+.024*smooth(-.96,-.42,s)+.041*smooth(-.49,-.048,s)
    const recession=.017*mature*temple+.005*max(0,cos(7*a+1.9))
    const wave=.0011*sin(13*a+4*variant)+.00069*sin(23*a+4)
    const brow=line+(feminine?.0056*sin(a*3+variant*3):recession)-.0073*abs(c)**3
    const sideburn=.029*exp(-116*(s-.211)*(s-.211))*temple
    const boundary=mix(back-sideburn,brow,front)+wave
    const curve=sin(t*PI*.5)
    const v=mix(boundary,.110998,curve)
    const a1=a+direction*t*(1.22-.62*t)*(.38+.62*front)
    const cx=cos(a1),cz=sin(a1)
    const [,z,w,d]=head.section(v)
    const loft=smooth(.029,.111,v)
    const k=sin(PI*t)**.7
    const root=smooth(.001,.037,t)
    const part=exp(-173*(c-.391*side)**2)*front
    const twist=sin(a*16+variant*12)+.56*cos(a*24+t*1.133)
    const relief=.00113*twist-.00171*part
    const thickness=(volume+relief+.0036*max(0,-cz))*k+.0024*root*(1-t)-.0021*(1-root)
    const rise=(high-.111)*loft*loft+.0026*front*sin(t*PI)+k*relief
    const hide=cap?smooth(.009,.066,v):0
    const x=(w*(1-.101*hide)+thickness)*cx+.0078*direction*loft
    const y=v+rise-.009*hide
    const depth=z+(cz<0?cz:cz**.725)*d*(1-.141*hide)+cz*thickness-.0041*loft
    const gray=mature*(.47+.32*sin(52*a))*(1-smooth(.025,.079,y))*temple
    const tone=tint(colorMix(hue,0x766e61,gray),1+.097*twist-.193*part)
    const oc=.876+.116*k-.11*(1-root)
    const col=colorMix(tone,p.skin,.287*(1-root))
    return [x,y,depth,oc,col,null,a/TAU,t]
  }
  const n=[68,32,17,11][lod],rings=[18,11,7,5][lod]
  grid(f,n,rings,M.hair,hair,(u,v)=>point(TAU*u,v**1.21),true)
  if(feminine&&!pulled&&!cap)drape(f,p,lod,style===2,point)
  if(lod>1||cap)return
  const random=rng(100371*variant+931*style)
  const nLocks=lod===0?76:23
  for(let i=0;i<nLocks;i++){
    const a=TAU*(i+random(.04,.92))/nLocks
    const start=random(.003,.06)
    const length=random(.42,.87)*(short?.43:pulled?.86:1)
    const width=random(.018,.064)*(lod===0?1:1.35)
    const bulge=random(.00061,.0018)
    const wisps=random(.00031,.0061)*(short?.43:1)
    const tone=tint(hue,random(.868,1.32))
    const n=lod===0?7:4
    grid(f,lod===0?2:1,n,M.hair,tone,(u,v)=>{
      const t=start+length*v
      const q=a+(u-.5)*width*(.036+sin(PI*v)**.72)+.019*sin(v*4.93+i)
      const pos=point(q,t)
      const h=bulge*(.26+.74*sin(PI*u))*(.49+.51*sin(PI*v))
      const normal=unit([cos(q),clamp((pos[1]-.025)/.046),sin(q)])
      return [pos[0]+normal[0]*h,pos[1]+normal[1]*h-wisps*(1-v)**4,
        pos[2]+normal[2]*h,pos[3],tone,normal,.017*u+q/TAU,t]
    })
  }
  if(lod===0){
    const sideRoots=short?55:105
    for(let i=0;i<sideRoots;i++){
      const a=random(.04,PI-.04)
      const length=random(.087,.39)*(short?.65:1)
      const fly=random(.0006,.0041)
      const normal=unit([cos(a),.096,sin(a)])
      const samples=[]
      for(let j=0;j<5;j++){
        const t=j*.25,q=a+.034*side*sin(t*PI)
        const p=point(q,.014+t*length)
        const d=.00053+fly*.46*sin(PI*t)
        samples.push([p[0]+normal[0]*d,p[1]-fly*(1-t)**3,p[2]+normal[2]*d,.000066+.00018*sin(PI*t),.93])
      }
      filament(f,samples,normal,M.hair,tint(hue,random(.86,1.72)))
    }
  }
}

function ponytail(f,p,lod){
  const n=[22,13,8,6][lod],rows=[15,10,7,5][lod]
  const length=.16+.063*p.variant
  function lock(a,t){
    const twist=.91+.081*sin(7*a+t*3)+.054*cos(11*a+1.51*t)
    const r=.021+.017*sin(PI*t)-.017*smooth(.71,1,t)
    const tip=smooth(.63,1,t)
    const x=.009*sin(t*5.64)+r*twist*cos(a)
    const y=.016-length*t+.013*sin(a*5)*tip
    const z=-.098-.065*sin(.878*PI*t**.649)+r*twist*sin(a)
    return [x,y,z,.836+.16*twist,tint(p.hair,1+.19*cos(9*a))]
  }
  grid(f,n,rows,M.hair,p.hair,(u,v)=>lock(-TAU*u,v),true)
  if(lod<=1){
    f.bar([0,.015,-.101],[0,-.003,-.127],.023,M.cloth,p.trim,12,.022)
    for(let i=0;i<14;i++){
      const a=i*TAU/14
      const path=[]
      for(let j=0;j<8;j++){
        const [x,y,z]=lock(a,.42+j*.082)
        path.push([x+.004*cos(a),y-.002*j,z+.004*sin(a),.00074-.000091*j,.95])
      }
      filament(f,path,[cos(a),0,sin(a)],M.hair,tint(p.hair,.85+.37*abs(sin(31*a))))
    }
  }
}
function drape(f,p,lod,long,scalp){
  const end=(long?-.203:-.086)-.017*p.variant
  const n=[48,24,14,9][lod],rows=[23,13,9,6][lod]
  // Reach around the temple in the same direction as the parting. The
  // outer locks follow the crown first, then fall freely past the ears.
  function point(u,t,inside=false){
    const k=sin(PI*t),fall=smooth(.41,1,t)
    const edge=1-2*u
    const a=PI*(.822+1.356*u-.057*edge*fall)+.025*sin(4.33*t+u*5.2)
    const cx=cos(a),cz=sin(a)
    const contact=scalp(a,0)[1]
    const target=.109-.191*t
    const h=clamp((target-contact)/(.111-contact))
    const root=scalp(a,.63662*Math.asin(h))
    const flow=smooth(.057,.462,t)
    const fold=.0026*cos(a*12+2.21*t)+.0017*sin(a*23-1.64*t)
    const wave=.0054*sin(PI*t*2.63+4.57*u)
    const r=(long?.093:.091)+fold+.005*k+wave*fall
      -(inside?.013:0)-.0034*(1-smooth(.3,.66,t))
    const dist=max(0,t-.414)/.586
    const x=cos(a)*r+.0041*sin(4*t)
    const y=.032-(.032-end)*dist+.184*max(0,.414-t)
      +(.0094*sin(4*a)+.0061*sin(14*a)+.0033*sin(23*a))*fall
    const z=-.015+(r+.007)*cz+.51*fold
      -(long?.024:.006)*fall*(.5-cz)+.012*smooth(.48,1,t)*abs(edge)**4
    const col=tint(p.hair,.98+.146*cos(a*15))
    return [mix(root[0]-.0018*cx,x,flow),mix(root[1]-.002,y,flow),
      mix(root[2]-.0018*cz,z,flow),.885+.11*k,col,null,u,t]
  }
  grid(f,n,rows,M.hair,p.hair,(u,t)=>point(u,t))
  if(lod<=1){
    for(const edge of [0,1]){
      grid(f,4,rows,M.hair,p.hair,(u,t)=>{
        const a=point(edge,t),b=point(edge,t,true),s=sin(u*PI)*.004
        return [mix(a[0],b[0],u)+s*(edge===1?-1:1),a[1],mix(a[2],b[2],u)+s,.88+.11*u]
      })
    }
    grid(f,n,2,M.hair,p.hair,(u,t)=>{
      const a=point(u,1),b=point(u,1,true)
      return [mix(a[0],b[0],t),a[1]-.003*sin(t*PI),mix(a[2],b[2],t),.68]
    })
    if(lod===0)for(let i=0;i<67;i++){
      const u=i/66,a=PI*(.827+1.346*u),path=[]
      const normal=unit([cos(a),0,sin(a)])
      const length=.009+.006*sin(i*3.15)+.0054*cos(i*7.13)
      for(let j=0;j<8;j++){
        const t=.396+j*.0862
        const [x,y,z]=point(u,t)
        const s=.0018+.0021*sin(t*PI)+.002*sin(t*6.28+1.43*i)
        path.push([x+s*normal[0],y-length*t**4,z+s*normal[2],.00067-.000086*j,.96])
      }
      filament(f,path,normal,M.hair,tint(p.hair,1.17+.31*sin(13*a)))
    }
  }
}

function bun(f,p,lod){
  const n=[26,16,10,7][lod]
  grid(f,n,lod===0?12:8,M.hair,p.hair,(u,v)=>{
    const a=TAU*u+v*.93
    const r=.052*max(.003,sin(PI*v))*(.973+.041*sin(a*9+v*4))
    return [.006+r*cos(a),.031-.051*cos(v*PI),-.103+r*sin(a)*.85,.81+.18*sin(v*PI)]
  },true)
}

function cap(f,p,lod){
  const cloth=p.gear===4?0x706147:p.style===0?0x374251:0x50473a
  const dark=tint(cloth,.72),thread=tint(cloth,1.32)
  const knit=p.coat&&p.style===0&&p.variant<.64
  const n=[48,24,13,9][lod],steps=[12,8,6,4][lod]
  const angle=TAU*(.452+p.variant*.012)
  function dome(a,t){
    const arch=sin(t*PI*.5)
    const k=max(.002,cos(t*PI*.5)**.77)
    const seam=.00123*(1-abs(sin(3*(a-angle))))
    const d=sin(a)
    const r=(knit?.093:.09)-seam+.0019*sin(a*12+t*1.7)*sin(PI*t)
    const y=(knit?.006:.024)+arch*(knit?.145:.109)+.007*d*k
    const x=r*k*cos(a)
    const z=(r+.014+.009*max(0,-d))*k*d-.004
    return [x,y,z,.84+.15*arch]
  }
  grid(f,n,steps,M.cloth,cloth,(u,t)=>dome(u*TAU,t),true)
  const band=knit?.048:.014
  grid(f,n,3,M.cloth,knit?cloth:dark,(u,v)=>{
    const a=u*TAU
    const [x,y,z]=dome(a,0)
    const r=knit?.0056+.00163*cos(a*21):.0014
    return [x+cos(a)*r,y+v*band,z+sin(a)*r,.86+.14*v]
  },true)
  if(knit)return
  if(lod<=1){
    for(let j=0;j<6;j++){
      const a=angle+TAU*j/6
      const path=[]
      const normal=unit([cos(a),.63,sin(a)])
      for(let k=0;k<=10;k++){
        const [x,y,z]=dome(a,k*.1)
        path.push([x+.00125*normal[0],y+.001*normal[1],z+.00125*normal[2],.0011,.87])
      }
      filament(f,path,normal,M.cloth,dark)
      const u=a+PI/6
      const [x,y,z]=dome(u,.493)
      f.bar([x,y,z],[x+.0023*cos(u),y+.0019,z+.0023*sin(u)],.0023,M.plain,dark,5,.00189,true)
    }
    f.bar([0,.131,-.004],[0,.137,-.004],.0089,M.cloth,dark,9,.0071,true)
  }
  const brim=(u,v)=>{
    const a=u*2-1,k=a*a
    const x=.0895*sin(1.114*a)*(1-.042*v)
    const y=.041-.0037*k-.011*v-.014*k*v
    const z=.104*cos(1.114*a)-.01+.074*v*(1-.244*k)
    return [x,y,z]
  }
  grid(f,lod<=1?19:9,lod===0?6:2,M.cloth,cloth,(u,v)=>brim(u,v))
  if(lod<=1){
    grid(f,19,1,M.cloth,dark,(u,v)=>{
      const [x,y,z]=brim(u,1)
      return [x,y-.0038*v,z]
    })
    for(let j=0;j<(lod===0?3:1);j++){
      const path=[]
      for(let k=0;k<=22;k++){
        const [x,y,z]=brim(k/22,.925-.083*j)
        path.push([x,y+.00081,z,.00044,1])
      }
      filament(f,path,[0,1,.1],M.cloth,thread)
    }
  }
}
function haircut(f,p,lod,head){
  scalp(f,p,lod,head)
  if(p.feminine){
    if(p.hairStyle===1)ponytail(f,p,lod)
    else if(p.hairStyle===3)bun(f,p,lod)
  }
  if(p.cap)cap(f,p,lod)
}
export { haircut }
