import { abs, clamp, cos, cross, exp, floor, hypot, max, min, mix, rng, sin, smooth, sub, tint, unit, M, PI, TAU } from './math.js'
import { grid, filament, colorMix } from './humanMesh.js'
import { hairPlan, forelock, temples, brushedWaves, looseLengths, greyWisps } from './portraitLocks.js'
import { print, textile } from './wardrobe.js'

function scalp(f,p,lod,head){
  const {feminine,hair,age,variant=.5,cap,hairStyle:style=0}=p
  const plan=hairPlan(p)
  const {mature,bald,buzz,waved,short,pulled,side,thin,direction,high,volume,hairline,bangs}=plan
  if(bald)return receding(f,p,lod,head)
  const hue=buzz?colorMix(hair,p.skin,.169):colorMix(hair,0x57483c,.074)
  const rootTint=colorMix(tint(p.skin,1.046),hair,.091)
  // Track a root from the hairline to the crown. An asymmetric parting
  // steers nearby locks in opposite directions. Short grey hair thins at
  // the temples and along the crown, leaving the scalp visible.
  function point(a,t){
    const c=cos(a),s=sin(a),front=smooth(.18,.72,s)
    const curve=sin(t*PI*.5)
    const v=mix(hairline(a),.110997,curve)
    const fan=1-1.177*smooth(.079,.699,c*side)*front
    const flow=smooth(.007,.139,t)
    const ripple=flow*(waved?.031*sin(9*a+6.8*t+variant*6)+.017*cos(7*a+12*t):
      short?.017*sin(17*a+11*t):.021*sin(7*a+6*t))
    const a1=a+direction*t*(1.186-.747*t)*(.47+.53*front)*fan+ripple
    const cx=cos(a1),cz=sin(a1)
    const row=head.sectionMM(v*1000)
    const w=row[2]*.001
    const z=.001*(cz>0&&v<.042
      ?head.tissue(cx*row[2],row,cz,false)
      :row[1]+(cz>0?cz**.725:cz)*row[3])
    const loft=smooth(.03,.111,v)
    const k=max(0,sin(PI*t))**.71
    const root=smooth(.002,.042,t)
    const part=exp(-112*(c-.397*side)**2)*front*(short?.17:pulled?.34:1)
    const twist=.67*sin(a*15+variant*11)+.46*cos(a*29+t*1.133)+.31*sin(a*43-t*2.6)
    const wave=waved?.0036*cos(9*a+1.56*sin(5.9*t))*sin(10.8*t+a):0
    const relief=(buzz?.00023:short?.00117:.000932)*twist-.0021*part+wave
    const sparse=thin*smooth(.39,.94,s+.61*loft)
    const taper=short?.51+.49*smooth(.008,.083,v):1
    const thickness=((volume+relief+.0037*max(0,-cz))*k+.0021*root*(1-t))*taper
      *(1-.58*sparse)-.00047*(1-root)
    const rise=((high-.111)*loft**2+.003*front*k+k*relief)*(1-.51*thin)*root
    const hide=cap?smooth(.009,.066,v):0
    const x=(w*(1-.101*hide)+thickness)*cx+.0047*direction*loft*root
    const y=v+rise-.009*hide
    const depth=z*(1-.127*hide)+cz*thickness-.0013*loft*root
    const gray=mature*(.327+.134*sin(42*a))*(1-smooth(.023,.094,y))*abs(c)
    const tone=tint(colorMix(hue,0xaba79e,gray),1+.077*twist-.121*part)
    const oc=.848+.144*k+.062*(1-root)
    // Under a fringe the hair falls over the hairline from the crown, so the
    // pale roots stay hidden at the front instead of showing above it.
    const fade=(1-smooth(.006,.137+.069*thin,t))*(.926+.074*sin(43*a))*(bangs?1-front:1)
    const light=buzz?.227*(1-smooth(.016,.081,v)):short?.079*(1-smooth(.022,.073,v)):0
    const col=colorMix(tone,rootTint,clamp(fade+sparse*sparse*.33+light))
    return [x,y,depth,oc,col,null,4*a/TAU-3,t-(buzz?6:short?4:2)]
  }
  const n=[waved?106:92,36,17,11][lod],rings=[waved?21:19,11,7,5][lod]
  grid(f,n,rings,M.hair,hair,(u,v)=>point(TAU*u,v**1.38),true)
  if(feminine&&!pulled&&!cap&&!waved)drape(f,p,lod,style===2,point)
  if(bangs&&lod<=2)forelock(f,p,lod,head,plan,point)
  if(waved&&!cap)brushedWaves(f,p,lod,point)
  if(!cap)temples(f,p,lod,head,plan,point)
  if(pulled&&!cap)looseLengths(f,p,head,point,lod)
  if(plan.thinning&&lod===0)greyWisps(f,p,point)
  if(lod>1)return

  const random=rng(100371*variant+931*style)
  const nLocks=buzz?0:cap?18:lod===0?short?83:waved?36:58:19
  for(let i=0;i<nLocks;i++){
    const a=TAU*(i+random(.04,.92))/nLocks
    const start=random(.009,short?.68:.076)
    const length=random(.51,.88)*(short?.206:pulled?.83:1)
    const width=random(.017,.059)*(lod===0?1:1.36)
    const bulge=random(.00052,short?.00294:waved?.0027:.0017)
    const wisps=random(.00053,.0049)*(short?.41:1)
    const tone=tint(hue,random(.895,1.295-.121*mature))
    const n=lod===0?short?4:7:4
    // Tag the lock with where it starts and its length along the scalp, in
    // steps of .005 and .01, and with its widest span in half millimetres.
    // The hair shader uses them to end the lock cleanly where it narrows
    // below a pixel or so. The shape is unchanged.
    const mid=start+length*.5,ends=sub(point(a+.516*width,mid),point(a-.516*width,mid))
    const span=min(15,floor(hypot(...ends)*2000+.5))
    const across=10+2*floor(start*200+.5),along=10+2*(floor(length*100+.5)+100*span)
    grid(f,lod===0?2:1,n,M.hair,tone,(u,v)=>{
      const t=start+length*v
      const q=a+(u-.5)*width*(.032+sin(PI*v)**.72)+.013*sin(v*4.93+i)
      const pos=point(q,t)
      const h=bulge*(.19+.81*sin(PI*u))*(.39+.61*sin(PI*v))
      const normal=unit([cos(q),clamp((pos[1]-.012)/.079),sin(q)])
      return [pos[0]+normal[0]*h,pos[1]+normal[1]*h-wisps*(1-v)**4,
        pos[2]+normal[2]*h,pos[3],tone,normal,across+.049*u+q/TAU,along+t]
    })
  }
  if(lod!==0)return
  const strands=buzz?263:cap?81:short?486:267
  for(let i=0;i<strands;i++){
    const atRoot=short?i%3===0:i%5!==0
    const a=i%3===0?random(.04,PI-.04):TAU*(i+random())/strands
    const start=atRoot?random(.001,.034):random(.11,.68)
    const length=random(.161,.66)*(buzz?.091:short?.246:1)
    const fly=random(.001,.0056)*(buzz?.24:pulled?.63:1)
    const offset=random(.0006,buzz?.0013:short?.0051:.0034)*(atRoot?.65:1.14)
    const normal=unit([cos(a),.193+start,sin(a)])
    const wave=short?random(-.083,.071):random(-.023,.041)
    const width=random(.000077,short?.000273:.00019)
    const samples=[],count=short?3:5
    for(let j=0;j<=count;j++){
      const t=j/count,q=a+wave*side*sin(t*PI)+.009*t*cos(3.1*i)
      const v=start+t*length*(1-start)
      const pos=point(q,v)
      const d=.00081+offset*sin(PI*t)
      samples.push([pos[0]+normal[0]*d,pos[1]-fly*(1-t)**3+normal[1]*d,
        pos[2]+normal[2]*d,width*(.21+.79*sin(PI*t)**.62),.99])
    }
    const white=random()<mature**2*(.098+.146*abs(cos(a)))
    const col=white?0x9e9a93:tint(hue,random(.812,age>.81?1.276:1.741))
    filament(f,samples,normal,M.hair,col)
  }
}

// Some older men retain a horseshoe of hair above the nape and ears.
// The uncovered crown is the same continuous skin as the forehead.
function receding(f,p,lod,head){
  const {hair,variant,skin}=p
  const count=[72,29,15,9][lod],rows=[15,9,6,4][lod]
  const random=rng(188175*variant+489)
  const loss=clamp(.61+.32*sin(variant*17)+.26*head.mature)
  const extent=.84-.37*loss
  function point(u,v){
    const a=PI-extent+u*(PI+extent*2)
    const s=sin(a),c=cos(a)
    const nape=-.058+.011*smooth(-1,-.46,s)+.061*smooth(-.64,-.047,s)
    const temple=.027*exp(-82*(s-.23)**2)*abs(c)
    const base=nape-temple+.021*smooth(.27,.67,s)+.0021*sin(13*a)
    const crown=.108-.013*loss-(.019+.012*loss)*smooth(-.96,.21,s)
    const top=mix(crown,.035,smooth(.054,.76,s))+.00176*cos(11*a)+.00111*sin(31*a)
    const y=mix(base,top,v)
    const section=head.sectionMM(y*1000)
    const z=.001*head.tissue(c*section[2],section,s,false)
    const side=smooth(0,.069,u)*smooth(1,.931,u)
    const border=side*smooth(0,.11,v)*smooth(1,.753,v)
    const curl=.00153*cos(27*a+3.21*v)+.00073*sin(17*a-6.3*v)
    const lift=(.00289+curl+.00256*max(0,-s))*border-.00047
    const shade=tint(hair,.93+.24*cos(33*a)+.09*cos(56*a+v*1.5))
    const tone=colorMix(tint(skin,1.047),shade,border*(.93+.07*sin(67*a)))
    return [.001*c*section[2]+lift*c,y,z+lift*s,.934,tone,null,u*3.67,v-4]
  }
  grid(f,count,rows,M.hair,hair,(u,v)=>point(u,v))
  if(lod!==0)return
  for(let i=0;i<359;i++){
    const u=(i+random())/359
    const normal=[cos(PI-extent+u*(PI+2*extent)),.21,sin(PI-extent+u*(PI+2*extent))]
    const v=random(.091,.81)
    const len=random(.124,.397)
    const sweep=random(.013,.043)*(u<.5?1:-1)
    const width=random(.000089,.000248)
    const points=[]
    for(let j=0;j<=4;j++){
      const t=j*.25
      const [x,y,z]=point(u+sweep*t,v+len*t*(1-.4*v))
      const lift=.00081+.00151*sin(t*PI)
      points.push([x+normal[0]*lift,y+.00062*t,z+normal[2]*lift,width*(1-.82*t),.94])
    }
    filament(f,points,normal,M.hair,tint(hair,random(.71,1.69)))
  }
}

function ponytail(f,p,lod){
  const n=[22,13,8,6][lod],rows=[19,12,7,5][lod]
  const length=.147+.069*p.variant-.029*p.age
  const y0=.041-.029*p.age
  // Keep the cross-section perpendicular to the tail as it first emerges
  // from the gathered hair, passes through the elastic and falls vertically.
  function lock(a,t,elastic=false){
    const bend=exp(-7.31*t)
    const dy=-length,dz=-.607*bend+.033*t
    const d=Math.sqrt(dy*dy+dz*dz)
    const twist=.93+.081*sin(7*a+t*3)+.054*cos(11*a+1.51*t)
    const pinch=smooth(0,.085,t)
    const r=elastic?.0195:(.016+.0131*(1-pinch)+.0175*sin(PI*t)-.0067*smooth(.71,1,t))*twist
    const tip=smooth(.67,1,t)
    const x=.009*sin(t*5.64)+r*cos(a)+.036*sin(p.variant*18)*smooth(.17,.97,t)
    const y=y0-length*t-dz/d*r*sin(a)+(.012*sin(a*5)+.0071*sin(a*11))*tip
    const z=-.081-.083*(1-bend)+.0165*t*t+dy/d*r*sin(a)
    const shade=elastic?.87:.817+.181*twist-.081*pinch*(1-smooth(.097,.194,t))
    return [x,y,z,shade,elastic?null:tint(p.hair,1+.19*cos(9*a)),null,a/TAU,2+t]
  }
  grid(f,n,rows,M.hair,p.hair,(u,v)=>lock(TAU*u,v**1.26),true)
  if(lod<=1){
    const color=colorMix(p.trim,0x1c1717,.693)
    grid(f,22,5,M.cloth,color,(u,v)=>{
      const p=lock(u*TAU,.064+.038*v,true)
      return [p[0],p[1],p[2],.79+.217*sin(PI*v)]
    },true)
    for(let i=0;i<14;i++){
      const a=i*TAU/14
      const path=[]
      for(let j=0;j<8;j++){
        const [x,y,z]=lock(a,.42+j*.082)
        path.push([x+.004*cos(a),y-.002*j,z-.004*sin(a),.00071-.00009*j,.95])
      }
      filament(f,path,[cos(a),0,-sin(a)],M.hair,tint(p.hair,.85+.37*abs(sin(31*a))))
    }
  }
}
function drape(f,p,lod,long,scalp){
  const end=(long?-.19:-.102)-.024*p.variant
  const n=[48,24,14,9][lod],rows=[23,13,9,6][lod]
  // Reach around the temple in the same direction as the parting. The
  // outer locks follow the crown first, then fall freely past the ears.
  function point(u,t,inside=false){
    const k=sin(PI*t),fall=smooth(.41,1,t)
    const edge=1-2*u
    const sweep=long?smooth(.27,.91,edge*(p.variant<.5?-1:1)):0
    const tucked=.314*sweep*smooth(.39,.91,t)
    const a=PI*(.815+1.37*u+(-.028*fall+tucked)*edge)+.032*sin(4.37*t+u*5.2)
    const cx=cos(a),cz=sin(a)
    const contact=scalp(a,0)[1]
    const target=.109-.191*t
    const h=clamp((target-contact)/(.111-contact))
    const root=scalp(a,.63662*Math.asin(h))
    const flow=smooth(.057,.462,t)
    const fold=.0026*cos(a*12+2.21*t)+.0017*sin(a*23-1.64*t)
    const wave=.0054*sin(PI*t*2.63+4.57*u)
    const r=(long?.093:.091)+fold+.005*k+wave*fall
      -(inside?.011+.014*fall:0)-.0034*(1-smooth(.3,.66,t))
    const dist=max(0,t-.414)/.586
    const x=cos(a)*r*(1+(long?.061:-.114)*fall)+.0051*sin(4*t+u*3.1)
    const y=.032-(.032-end)*dist+.184*max(0,.414-t)+(inside?.009*fall:0)
      +(.0094*sin(4*a)+.0088*sin(14*a)+.0053*sin(23*a))*fall
    const z=-.015+(r+.007)*cz+.51*fold
      -(long?.024:.006)*fall*(.5-cz)+(long?.062:.012)*smooth(.51,.97,t)*abs(edge)**4
      -(long?.076:0)*sweep*fall
    const col=tint(p.hair,.98+.146*cos(a*15))
    return [mix(root[0]-.0018*cx,x,flow),mix(root[1]-.002,y,flow),
      mix(root[2]-.0018*cz,z,flow),inside?.51:.885+.11*k,col,null,u*2.83,t+2]
  }
  grid(f,n,rows,M.hair,p.hair,(u,t)=>point(u,t))
  if(lod<=1){
    grid(f,n,6,M.hair,p.hair,(u,v)=>point(u,.41+v*.59,true))
    for(const edge of [0,1]){
      grid(f,4,rows,M.hair,p.hair,(u,t)=>{
        const a=point(edge,t),b=point(edge,t,true),s=sin(u*PI)*.004
        return [mix(a[0],b[0],u)+s*(edge===1?-1:1),mix(a[1],b[1],u),mix(a[2],b[2],u)+s,.88+.11*u,null,null,u*.11,t+2]
      })
    }
    if(lod===0)for(let i=0;i<67;i++){
      const u=i/66,a=PI*(.827+1.346*u),path=[]
      const normal=unit([cos(a),0,sin(a)])
      const length=.017+.011*sin(i*3.15)+.0094*cos(i*7.13)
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

// A low cloth cap with a lightly gathered crown and narrow peak.
function clothCap(f,p,lod){
  const cloth=p.porter?0x4e4842:p.variant>.62?0x393e46:p.style===0?0x373937:0x584e40
  const band=tint(cloth,.741)
  const n=[48,24,13,9][lod],steps=[14,9,6,5][lod]
  function dome(a,t){
    const k=max(.001,cos(t*PI*.5)**.806),rise=sin(t*PI*.5)
    const c=cos(a),s=sin(a)
    const brim=max(0,s)**4
    const eased=smooth(0,.137,t)*(1-smooth(.16,.638,t))
    const seam=(1-abs(sin(4*a)))**11
    const roll=.0127*eased+.0019*sin(11*a+3*t)*sin(t*PI)-.00113*seam
    const tab=.0043*cos(a-.35)*k
    const x=c*(.0851+roll)*k+.0029*rise
    const y=.024+.102*rise+.0042*s*k+tab-.0097*eased*brim
    const z=-.004+s*(.102+roll+.0161*brim*eased)*k
    return [x,y,z,.79+.202*rise-.118*seam+.046*sin(a*15+t*2.1)]
  }
  grid(f,n,steps,M.cloth,cloth,(u,v)=>dome(TAU*u,v),true)
  grid(f,n,3,M.cloth,band,(u,v)=>{
    const a=TAU*u,[x,y,z]=dome(a,0)
    const k=.0014+.0017*sin(v*PI)
    return [x+cos(a)*k,y-.002+.019*v,z+sin(a)*k,.96-.24*v]
  },true)
  const peak=(u,v)=>{
    const a=(u*2-1)*1.123
    const x=.083*sin(a)*(1+.038*v)
    const y=.032-.0063*sin(a)**2-.009*v+.0021*cos(a)
    const z=.099*cos(a)+.044*v*max(0,sin(u*PI))**.68
    return [x,y,z]
  }
  grid(f,lod<=1?24:10,lod===0?5:2,M.cloth,cloth,(u,v)=>peak(u,v))
  if(lod>1)return
  grid(f,24,1,M.cloth,band,(u,v)=>{
    const [x,y,z]=peak(u,1)
    return [x,y-.0037*v,z]
  })
  const st=[]
  for(let i=0;i<=24;i++){
    const [x,y,z]=peak(i/24,.904)
    st.push([x,y+.00063,z,.00037,.943])
  }
  filament(f,st,[0,1,.14],M.cloth,tint(cloth,1.38))
  for(let i=0;i<8;i++){
    const a=i*PI/4
    const st=[]
    for(let j=0;j<=steps;j++){
      const k=.0011*(1-j/steps)
      const [x,y,z]=dome(a,j/steps)
      st.push([x+k*cos(a),y+.00052,z+k*sin(a),.00084,.811])
    }
    filament(f,st,unit([cos(a),.47,sin(a)]),M.cloth,band)
  }
  f.bar([.003,.125,-.004],[.003,.13,-.004],.0062,M.cloth,band,9,.0054,true)
}

// Every hat sits on the oval band of the cloth cap, over which the
// flattened hair was fitted. Crowns grown out from it clear the hair.
function hatBand(a,grow=0){
  const s=sin(a)
  return [(.09+grow)*cos(a),.024+.007*s,(.104+grow+.009*max(0,-s))*s-.004]
}
// A small round button or bobble with its own normals.
function knob(f,[x,y,z],r,color,lod,material=M.plain,fuzz=0){
  grid(f,[12,8,6,5][lod],[8,5,4,3][lod],material,color,(u,v)=>{
    const a=u*TAU,b=PI*(.94*v-.47)
    const n=[cos(b)*cos(a),sin(b),cos(b)*sin(a)]
    const k=r*(1+fuzz*sin(7*a+3*b)*sin(5*b-2*a))
    return [x+k*n[0],y+k*n[1],z+k*n[2],.78+.2*v,null,n]
  },true)
}

// A woven straw hat. The braid runs in rings from the top of the crown to
// the bound edge of the wide brim, which droops a little and is never quite
// even. It is worn pushed back, off the eyebrows.
function strawHat(f,p,lod){
  const straw=[0xcdb27b,0xc0a26a,0xd6bf8d,0xb69860][floor(p.variant*4)%4]
  const ribbon=[0x2b2725,0x7a2c25,0x2d3b54,0x3d4934][floor(p.variant*17)%4]
  const n=[48,24,14,9][lod],rings=[14,6,3,2][lod],rows=[10,4,2,1][lod]
  const tilt=.003+.004*sin(p.variant*29)**2
  const top=.156+.014*p.variant
  const braid=(j,a)=>lod>1?straw:tint(straw,(j%2?.9:1.06)+.02*sin(a*3+j*2.1))
  const crown=(a,v)=>{
    const [x,y,z]=hatBand(a,.012)
    const phi=v*PI*.5,k=max(.004,cos(phi)**.45)
    return [x*k,y+(top-y)*sin(phi)**.66+tilt*sin(a),(z+.004)*k-.004]
  }
  const brim=(a,s)=>{
    const [x,y,z]=hatBand(a,.012),c=cos(a),d=sin(a)
    const reach=(.097+.012*max(0,d))*s
    const droop=.02*s**1.7+.0045*sin(5*a+7*p.variant)*s*s
    return [x+c*reach,y+.002+tilt*d*(1+s)-droop,z+d*reach]
  }
  // The sewn braid runs around the hat, and so do the fibres of the straw
  // texture: it repeats six times around, about a hand's width each. The
  // seam stays open to allow that, and normals come from the surface
  // itself so it does not show.
  const sheet=(surface,height,shade,ring,across)=>grid(f,n,height,M.cloth,straw,(u,v,i,j)=>{
    const a=u*TAU,e=.001
    const around=sub(surface(a+e,v),surface(a-e,v))
    const up=sub(surface(a,min(1,v+e)),surface(a,max(0,v-e)))
    return [...surface(a,v),shade(v),braid(j+ring,a),unit(cross(up,around)),across*v,6*u]
  })
  sheet(crown,rings,v=>.82+.16*v,0,1.8)
  sheet(brim,rows,v=>.79+.18*v,1,1)
  if(lod>2)return
  grid(f,n,lod?1:2,M.cloth,ribbon,(u,v)=>{
    const a=u*TAU,[x,y,z]=hatBand(a,.0145)
    return [x,y+.002+tilt*sin(a)+.016*v,z,.8+.16*sin(PI*v)]
  },true)
  if(lod>1)return
  const binding=tint(straw,.78)
  for(let i=0;i<n;i++)f.bar(brim(TAU*i/n,1),brim(TAU*(i+1)/n,1),.0021,M.cloth,binding,3)
}

// The soft cap of the sixties and seventies that old men still wear: a
// tall crown opening out to a flat top, a flap folded up around the back
// and sides, a short stiff peak and, on army surplus, the red star.
function armyCap(f,p,lod){
  const kind=floor(p.variant*7)%7
  const cloth=[0x5b6440,0x535c3a,0x626a47,0x4b5536,0x59603f,0x3f4c5e,0x55585a][kind]
  const star=kind<5&&p.variant*31%1<.55
  const edge=tint(cloth,.76)
  const n=[44,24,14,9][lod],rings=[11,7,4,3][lod]
  const wall=a=>.07+.016*max(0,sin(a))
  function crown(a,v){
    const [x,y,z]=hatBand(a,.005)
    if(v<=.6){
      const t=v/.6,spread=1+.1*t**1.3
      return [x*spread,y+wall(a)*t+.0015*sin(PI*t),(z+.004)*spread-.004]
    }
    const q=(v-.6)/.4,k=1.1*max(.003,cos(q*PI*.5))
    return [x*k,mix(y+wall(a),.116,sin(q*PI*.5))+.004*sin(q*PI),(z+.004)*k-.004]
  }
  grid(f,n,rings,M.cloth,cloth,(u,v)=>{
    const a=u*TAU,crease=.04*sin(3*a+5*p.variant)*sin(PI*min(1,v/.6))
    return [...crown(a,v),.8+.16*min(1,v/.6)+crease]
  },true)
  // The flap runs from one side of the peak around the back to the other.
  const span=1.02
  grid(f,lod?10:26,lod?1:3,M.cloth,tint(cloth,.94),(u,v)=>{
    const a=PI*.5-span-u*(TAU-2*span),[x,y,z]=crown(a,.012+.21*v)
    const out=.0026+.0022*sin(PI*v)
    return [x+cos(a)*out,y,z+sin(a)*out,.82+.14*v]
  })
  const peak=(u,v)=>{
    const w=2*u-1,a=PI*.5-w*1.05,[x,y,z]=hatBand(a,.006)
    const out=.05*v*(1-.42*w*w)
    return [x+cos(a)*out,y-.002-.021*v*(1-.2*w*w),z+sin(a)*out]
  }
  grid(f,lod?8:20,lod?2:5,M.cloth,tint(cloth,.86),(u,v)=>[...peak(u,v),.78+.2*v])
  if(lod>1)return
  grid(f,lod?8:20,1,M.cloth,edge,(u,v)=>{
    const [x,y,z]=peak(u,1)
    return [x,y-.003*v,z,.7]
  })
  for(const sign of [-1,1]){
    const a=PI*.5+sign*(span+.06),[x,y,z]=crown(a,.11)
    knob(f,[x+cos(a)*.0052,y,z+sin(a)*.0052],.0034,edge,lod)
  }
  if(star){
    const [x,y,z]=crown(PI*.5,.24)
    grid(f,10,1,M.plain,0xb3261e,(u,v,i)=>{
      const t=PI*.5+u*TAU,r=(i%2?.0033:.0084)*v
      return [x+r*cos(t),y+r*sin(t),z+.0016+.0006*(1-v),1.04,null,unit([0,.12,1])]
    })
  }
  if(lod===0){
    const stitch=Array.from({length:23},(_,i)=>{
      const [x,y,z]=peak(i/22,.86)
      return [x,y+.0007,z,.00042,.95]
    })
    filament(f,stitch,unit([0,1,.3]),M.cloth,tint(cloth,1.3))
  }
}

const capColors={
  summer:[0xd9d4c6,0xbda97f,0x5b7aa1,0x9e3a30,0x6c7a55,0xe3e0d6,0x2f4f7a],
  cool:[0x2f3b52,0x55585a,0x56603f,0x2b2c2e,0x5a4636,0x8b7c5a]
}
const knitColors=[0x7b2f35,0x2f3a52,0x5b5b5e,0xa8843a,0x5a4232,0x3f5a4b,0x9c4655,0x2c2c30]

function cap(f,p,lod){
  const hat=p.hat
  if(hat==='straw')return strawHat(f,p,lod)
  if(hat==='army')return armyCap(f,p,lod)
  if(hat==='flat'||!hat&&p.age>.677&&!p.feminine&&(p.variant>.271||p.hairStyle===3)&&!p.warm)return clothCap(f,p,lod)
  const knit=hat?hat==='knit':p.coat&&p.style===0&&p.variant<.64
  const post=hat==='post',peaked=hat==='cap'||post
  const choose=list=>list[floor(p.variant*7*list.length)%list.length]
  const cloth=hat==='knit'?choose(knitColors):post?0x2e573c:hat==='cap'?choose(p.warm?capColors.summer:capColors.cool):
    p.porter?0x756347:p.role==='produce'?0x625338:p.role==='repair'?0x3c4a52:
    p.style===0?0x374251:p.variant<.28?0x626047:p.variant>.69?0x343733:0x50473a
  const dark=tint(cloth,.72),thread=tint(cloth,1.32)
  const n=[48,24,13,9][lod],steps=[12,8,6,4][lod]
  const angle=TAU*(.452+p.variant*.012)
  const rib=knit&&lod<=1
  function dome(a,t){
    const arch=sin(t*PI*.5)
    const k=max(.002,cos(t*PI*.5)**(knit?.9:.77))
    const seam=.00123*(1-abs(sin(3*(a-angle))))
    const d=sin(a)
    // The two front panels of a peaked cap are stiffened and stand upright.
    const panel=peaked?max(0,d)**2*sin(PI*t):0
    const r=(knit?.094:.09)-seam+.0019*sin(a*12+t*1.7)*sin(PI*t)
    const y=(knit?.006:.024)+arch*(knit?.136:.109)+.007*d*k+.007*panel
    const x=r*k*cos(a)
    const z=(r+.014+.009*max(0,-d))*k*d-.004+.006*panel
    const fading=.084*arch+.033*cos(22*a+1.21*t)+.061*sin(19*a+2.87*t)*sin(t*PI)
    return [x,y,z,.841+.124*arch,tint(cloth,1+fading*(knit?.45:1)),null,a/TAU,rib?textile(print.rib,y):t]
  }
  grid(f,n,steps,M.cloth,cloth,(u,t)=>dome(u*TAU,t),true)
  const band=knit?.048:.014
  grid(f,n,3,M.cloth,knit?cloth:dark,(u,v)=>{
    const a=u*TAU
    const [x,y,z]=dome(a,0)
    const r=knit?.0062+.0014*cos(a*21):.0014
    return [x+cos(a)*r,y+v*band,z+sin(a)*r,.86+.14*v,null,null,a/TAU,rib?textile(print.rib,y+v*band):v]
  },true)
  if(knit){
    // Women's and children's knitted hats more often carry a bobble.
    if(hat==='knit'&&p.variant*53%1<(p.feminine||p.age<.35?.7:.24)){
      const [x,y,z]=dome(0,1)
      knob(f,[x,y+.013,z],.019,tint(p.variant>.8?0xd8d2c4:cloth,1.06),lod,M.cloth,.05)
    }
    return
  }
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
    if(peaked){
      // A woven badge on the stiff front.
      const light=(cloth>>16)+((cloth>>8)&255)+(cloth&255)>400
      const logo=post?0xd2a83a:light?0x9c2f2a:0xdcd7ca
      grid(f,lod?2:4,lod?1:3,M.plain,logo,(u,v)=>{
        const a=PI*.5-(u-.5)*.26,[x,y,z]=dome(a,.22+.13*v)
        return [x+cos(a)*.0012,y,z+sin(a)*.0012,.97]
      })
    }
  }
  // The peak reaches well forward and curves down at both sides.
  const brim=(u,v)=>{
    const a=u*2-1,k=a*a
    const x=.0895*sin(1.114*a)*(1-.042*v)
    const y=.041-.0037*k-.019*v-.015*k*v
    const z=.104*cos(1.114*a)-.01+.084*v*(1-.244*k)
    return [x,y,z]
  }
  grid(f,lod<=1?19:9,lod===0?6:2,M.cloth,cloth,(u,v)=>brim(u,v))
  if(lod<=1){
    grid(f,19,lod?1:3,M.cloth,peaked?tint(cloth,.62):dark,(u,v)=>{
      const [x,y,z]=brim(u,v)
      return [x,y-.003,z,.66]
    })
    grid(f,19,1,M.cloth,dark,(u,v)=>{
      const [x,y,z]=brim(u,1)
      return [x,y-.003*v,z]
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
  const silver=smooth(.638,.977,p.age)*(.703+.236*sin(24.1*head.variant))*(p.feminine?.826:1)
  if(silver>0)p={...p,hair:colorMix(p.hair,0xdeddd9,silver)}
  scalp(f,p,lod,head)
  if(p.feminine){
    if(p.hairStyle===1&&p.age<=.903)ponytail(f,p,lod)
    else if(p.hairStyle===3)bun(f,p,lod)
  }
  if(p.cap)cap(f,p,lod)
}
export { haircut }
