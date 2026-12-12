import { abs, clamp, cos, exp, floor, max, mix, rng, sin, smooth, tint, unit, M, PI, TAU } from './math.js'
import { grid, filament, colorMix } from './humanMesh.js'

// Keep the fringe, shaved temples and their soft contact shadow in
// registration as facial proportions, age and level of detail change.
export function hairPlan(p){
  const {feminine,age,variant=.5,cap,hairStyle:style=0}=p
  const mature=smooth(.423,.924,age)
  const bald=!feminine&&!cap&&age>.647&&(
    style===0&&variant>.312&&variant<.884||style===3&&variant>.483||age>.946&&variant<.221)
  const buzz=!feminine&&!cap&&(style===2&&variant<.581||style===0&&age<.421&&variant<.713)
  const waved=feminine&&(style===0&&age>.513||style===2&&age>.626||style===1&&age>.903)
  const pulled=feminine&&!waved&&(style===1||style===3)
  const short=buzz||!feminine&&(style===2||style===0)
  const swept=!cap&&!buzz&&!pulled&&(waved||style===1||style===2&&feminine||
    !feminine&&style===3&&variant>.24)
  const thinning=!feminine&&!bald&&!cap&&!buzz&&age>.706
  const bangs=!cap&&!buzz&&!bald&&!waved&&!thinning&&(!pulled||style===1&&variant>.446)
  const side=variant<.54?1:-1
  const thin=feminine?.081*mature:mature*clamp(.24+.43*sin(21*variant)+.34*(style===0))
  const direction=side*(short?.23:pulled?.31:style===1?.56:.51)
  const hairHeight=feminine?(pulled?.065:.061):.061+.007*mature+.014*thin
  const high=cap?.114:buzz?.113:short?.118:pulled?.12:waved?.124+.007*variant:.122+.008*variant
  const volume=cap?.0034:buzz?.0019:short?.0046:pulled?.006:waved?.014+.004*variant:.0096
  const lift=.0043*sin(variant*23)
  function hairline(a){
    const s=sin(a),c=cos(a),temple=abs(c)
    const front=smooth(.289,.843,s)
    const nape=-.061+.019*smooth(-1,-.43,s)+.062*smooth(-.71,-.061,s)
      +.00323*sin(11*a+variant*9)*max(0,-s)
    const sideburn=(feminine?.017:.032+lift)*exp(-67*(s-.279)**2)*temple
    const edge=nape-sideburn+.003*smooth(-.03,.29,s)
    const recession=(.004+.009*mature+.004*thin)*smooth(.236,.713,temple)
    const peak=-(.002+.004*variant)*exp(-41*(c-.046)**2)
    const wave=.00136*sin(13*a+4*variant)+.00113*sin(23*a+4)+.00057*sin(37*a)
    const parting=.00436*exp(-43*(c-.38*side)**2)
    const held=pulled?.0031*sin(a*3+variant*3)+.0038*abs(c):-.0047*cos(c*3.7-.96*side)+parting
    const brow=hairHeight+lift+(feminine?held:recession+peak+(short?0:held))
    return mix(edge,brow,front)+wave
  }
  function shade(a,y){
    if(sin(a)<.08||y<-.034)return 1
    const root=hairline(a)
    const cut=cap?.023+.008*sin(a):bald?root+.072*smooth(.32,.61,sin(a)):root
    const extension=bangs?(.014+.009*sin(variant*17))*smooth(.43,.82,sin(a)):0
    return 1-(cap?.36:buzz?.127:.237)*smooth(-.018,.004,y-cut+extension)
      *(1-smooth(.019,.057,y-cut))
  }
  return {mature,bald,buzz,waved,swept,short,pulled,side,thin,direction,high,volume,hairline,bangs,shade,thinning}
}

const front=[0,.129,1]
// Strands fan from one parting. The width and free length of each
// lock are independent, so their ends taper at several different depths.
export function forelock(f,p,lod,head,plan,point){
  const {variant,hair,feminine,age}=p
  const {side,short}=plan
  const swept=plan.swept||plan.pulled
  const old=smooth(.431,.817,age)
  const part=swept?-.262-.296*variant:-.141+.223*sin(variant*15)
  const drop=short?.011+.0032*cos(variant*9):feminine?.022+.009*cos(variant*31):.019+.008*sin(variant*17)
  const length=mix(drop,swept?.0031:.0077,old)*(plan.pulled?.61:1)
  const random=rng(70193*variant+93)
  const volume=short?.0035:swept?.0095:.0056
  for(const sign of [-1,1]){
    const width=sign===1?1.021:1.064
    const count=(sign===1?[34,14,8]:[20,9,5])[lod]
    function flow(u,t,tip=0,offset=0){
      const curl=max(0,sin(t*PI)),band=max(0,sin(PI*u))**.697
      const split=swept?.189:.041
      const k=mix(part,sign*width,u)
      const shift=split*(1-u)*t+.104*band*(1+.43*sign)*curl
      const angle=PI*.5+side*(k+sign*shift)
      const root=point(angle,.496*(1-t)+.002)
      const line=plan.hairline(angle)
      const slope=sign>0?1:.526
      const tuft=.0016*cos(27*u+3.8*t)+.00124*cos(53*u+variant*8)
      const fleck=.00216*sin(19*u)+.00157*cos(32*u+4)
      const base=mix(line,.061-.016*u*u,smooth(.11,.73,band)*.761)
      const y0=base+.0016-length*slope*band+.734*fleck+tip
      const y=mix(root[1],y0,smooth(.226,1,t))
      const x=clamp(root[0]-(swept?.0143:.0041)*side*sign*t*band,-.066,.066)
      const z=head.depth(x*1000,y*1000)*.001
      const h=(.00194+volume*curl+tuft)*(.417+.583*band)
      const col=tint(hair,1+.159*sin(u*47)+.089*sin(13*u+t))
      const depth=max(root[2]-.00164,z+h*smooth(.084,.512,t))+offset
      return [x,y,depth,.821+.171*curl,col,null,u*(sign>0?.74:.38),2+t]
    }
    grid(f,count,[10,7,4][lod],M.hair,hair,(u,v)=>flow(u,v,.0064*v*v),false,front)
    if(lod>0)continue
    const n=sign>0?31:19
    for(let i=0;i<n;i++){
      const u=(i+random())/n
      const w=random(.0083,.029)
      const end=random(-.0084,.0031)*(.47+.53*sin(u*PI))
      const curl=random(-.067,.083)
      const height=random(.0014,.0037)
      const color=tint(hair,random(.71,1.57))
      grid(f,2,6,M.hair,color,(v,j)=>{
        const t=.17+.825*j,band=sin(j*PI)
        const q=clamp(u+(2*v-1)*w*(1-.987*j**1.44)+curl*j*j)
        const lift=(height*(.38+.72*sin(v*PI))+.00093)*(.51+.49*band)
        const s=flow(q,t,end*t*t,lift)
        s[4]=color
        s[6]=.071*v+u
        s[7]=t
        return s
      },false,front)
    }
    for(let i=0;i<2*n;i++){
      const u=(i+random())/(2*n)
      const w=random(.000058,.000163)
      const end=random(-.0124,.0011)
      const q=random(-.036,.039)
      const path=[]
      for(let j=0;j<=5;j++){
        const t=.198+.16*j
        const [x,y,z]=flow(clamp(u+q*t),t,end*t*t,.00239)
        path.push([x,y,z,w*(1.042-.867*t),.951])
      }
      filament(f,path,front,M.hair,tint(hair,random(.851,1.79)))
    }
  }
}

// The short curl in front of the ear starts behind the temple contour.
// A few loose hairs lead it down the cheek, especially on tied-up hair.
export function temples(f,p,lod,head,plan,point){
  if(lod>1||plan.buzz)return
  const {waved,pulled,short}=plan
  const random=rng(p.variant*712908+881)
  const length=waved?.054:pulled?.043:p.feminine?.056:short?.026:.039
  for(const side of [-1,1]){
    const angle=side===1?.32:PI-.32
    const normal=unit([side,.06,.322])
    function path(t,a,extension,offset,swing){
      const root=point(a,.238)
      const y=root[1]-extension*t+.0032*sin(PI*t)
      const row=head.sectionMM(1000*y)
      const curve=a+side*(.017- .07*t+sin(PI*t+.62)*swing)
      const c=cos(curve),s=sin(curve)
      const x=c*row[2]*.001,z=.001*head.tissue(c*row[2],row,s,false)
      const lift=offset*(.246+.754*sin(.91*t*PI))
      return [mix(root[0],x+side*lift,smooth(0,.24,t)),y,
        mix(root[2],z+.39*lift,smooth(0,.23,t))]
    }
    const m=lod===0?(waved?14:8):5
    for(let i=0;i<m;i++){
      const a=angle+side*random(-.092,.107)
      const len=length*random(.728,1.133)
      const lift=random(.00147,waved?.0086:.0046)
      const twist=random(-.017,.106)
      const color=tint(p.hair,random(.84,1.53))
      grid(f,2,lod===0?7:4,M.hair,color,(u,t)=>{
        const w=.029*(1-.959*t*t)*(u*2-1)
        const v=path(t,a+w,len,lift*(.651+.349*sin(PI*u)),twist)
        return [...v,.828+.117*sin(PI*t),color,normal,u*.019,t]
      },false,normal)
    }
    if(lod>0)continue
    for(let i=0;i<33;i++){
      const a=angle+side*random(-.131,.142),st=[]
      const len=length*random(.663,1.22)
      const lift=random(.00241,.00711)
      const twist=random(-.08,.173),width=random(.000063,.000177)
      for(let j=0;j<=5;j++){
        const t=j/5
        st.push([...path(t,a,len,lift,twist),width*(1-.873*t),.986])
      }
      filament(f,st,normal,M.hair,tint(p.hair,random(.836,1.81)))
    }
  }
}

// Short waves around an older woman's parting. These sit on top of the
// scalp surface, following its flow instead of forming separate spheres.
export function brushedWaves(f,p,lod,point){
  if(lod>1)return
  const random=rng(floor(782174*p.variant)+587)
  const n=lod===0?47:18
  for(let i=0;i<n;i++){
    const a=TAU*(i+random())/n
    const direction=cos(a)<0?-1:1
    const sweep=direction*random(.038,.102)
    const arc=random(.0017,.0049)
    const width=random(.037,.087)
    const length=random(.397,.78)
    const hem=random(-.0002,.0063)
    const color=tint(p.hair,random(.759,1.376))
    grid(f,2,lod===0?12:5,M.hair,color,(u,v)=>{
      const twist=1.13*sin(v*PI)+.54*sin(2*v*PI)
      const q=a+sweep*twist+width*(2*u-1)*(.036+.964*sin(PI*v)**.61)
      const h=arc*(.54+.46*sin(PI*u))*(.296+.823*sin(v*PI))
      const r=point(q,.032+v*length)
      const n=unit([cos(q),.311+v,sin(q)])
      return [r[0]+n[0]*h,r[1]+n[1]*h-hem*(1-v)**3,r[2]+n[2]*h,
        .789+.169*sin(v*PI),color,n,q/TAU+.053*u,v-.19]
    })
  }
}

// Thin loose lengths escape just behind the ear on tied hairstyles.
// Their tips clear the collar as the head pitches on the steps.
export function looseLengths(f,p,head,point,lod){
  if(lod>1)return
  const random=rng(floor(p.variant*37241431))
  for(const side of [-1,1]){
    const a=side>0?-.312:PI+.312
    const n=lod===0?9:3
    const shape=random(-.32,.41)
    const length=p.hairStyle===1?.073:.054
    const normal=unit([side,.03,-.11])
    const w=head.wide
    for(let i=0;i<n;i++){
      const phi=a+side*random(-.109,.14)
      const root=point(phi,.27)
      const end=-length*random(.69,1.077)
      const wind=random(.0037,.0113)
      const width=random(.00049,.00149)
      const low=random(.053,.061)*w
      const color=tint(p.hair,random(.791,1.81))
      function curve(t){
        const k=sin(t*PI)
        const x=mix(root[0],side*(low+wind*sin(t*4.6+shape)),smooth(.36,.893,t))
        const z=root[2]-.027*smooth(.13,.671,t)+.016*t*t+wind*.5*k
        const y=mix(root[1],end,t)
        return [x+side*.0041*k,y,z]
      }
      grid(f,2,lod===0?8:5,M.hair,color,(u,t)=>{
        const [x,y,z]=curve(t)
        return [x+side*.00156*sin(u*PI),y,z+width*(u*2-1)*(1-.921*t*t),.843+.142*t,
          color,normal,.027*u,t]
      },false,normal)
      if(lod===0){
        const path=[]
        for(let j=0;j<=7;j++){
          const t=j/7,[x,y,z]=curve(t)
          path.push([x+side*.0023,y-.0074*t*t,z-.001,.000113*(1-.88*t),.91])
        }
        filament(f,path,normal,M.hair,color)
      }
    }
  }
}

// On a high hairline isolated silver fibres are visible against the
// forehead. Keep them on the same rising surface as the remaining hair.
export function greyWisps(f,p,point){
  const random=rng(floor(p.variant*0x7fffffff)^17793)
  const n=105
  for(let i=0;i<n;i++){
    const a=.387+(PI-.774)*(i+random())/n
    const normal=unit([cos(a),.241,sin(a)])
    const drop=random(.0017,.0096)
    const direction=(p.variant>.5?-1:1)*random(.032,.162)
    const width=random(.000076,.000238)
    const color=tint(p.hair,random(.701,1.276))
    const path=[]
    for(let j=0;j<=4;j++){
      const t=j/4
      const s=point(a+direction*t,.032+.274*t)
      const lift=.00046+.00167*sin(PI*t)
      path.push([s[0]+lift*normal[0],s[1]-drop*(1-t)**2,
        s[2]+lift*normal[2],width*(.123+.877*sin(PI*t)**.774),.931])
    }
    filament(f,path,normal,M.hair,color)
  }
}
