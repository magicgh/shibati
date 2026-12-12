import { abs, cos, M, max, mix, PI, rng, sin, smooth, sqrt, TAU, tint } from './math.js'
import { bell, both, front, grid, oval, profile, section, spot, thread, tone, tuft } from './animalMesh.js'

// Eye-height sections. The short feline stop and long canine nasal bridge
// are sculpted on one continuous surface with the forehead and cheeks.
const feline=[
  [-53,22,.3,.5,.71],[-51,22,15,24,.8],[-45,14,31,34,.87],[-38,7,41,43,.9],
  [-30,1,54,48,.99],[-18,-2,61,53,1],[-7,-4,63,56,1],[3,-6,61,57,1],
  [14,-7,58,57,1],[25,-8,53,52,1],[34,-10,48,47,.98],[43,-14,39,39,.97],
  [49,-17,26,29,.94],[52,-17,14,16,.95],[53,-17,.2,.2,.92]
]
const canine=[
  [-81,29,.3,.5,.71],[-77,28,30,41,.82],[-70,25,38,55,.88],[-59,19,49,62,.92],
  [-45,10,59,71,.93],[-31,4,71,77,.96],[-14,0,78,81,1],[0,-2,79,79,1],
  [14,-4,80,80,1],[28,-6,78,73,1],[45,-12,71,67,1],[58,-16,65,63,1],
  [69,-19,50,50,.96],[76,-20,28,32,.93],[78,-22,.2,.2,.9]
]

function portrait(cat) {
  const rows=cat?feline:canine
  const col=cat?0xe69e4f:0xd99d5b,eye=cat?22.2:37.3
  function rowAt(y){
    if(y<=rows[0][0])return rows[0]
    if(y>=rows.at(-1)[0])return rows.at(-1)
    let i=1
    while(rows[i][0]<y)i++
    const a=rows[i-1],b=rows[i]
    return a.map((k,j)=>mix(k,b[j],(y-a[0])/(b[0]-a[0])))
  }
  function skin(x,y,k,row,paint) {
    const d=abs(x),dx=d-eye
    if(k<=0){
      const band=sin(.39*x+.072*y+1.52*sin(y*.124))
      const color=cat?tone(col,0x955226,.64*smooth(.41,.84,band)):tone(col,0x935629,.29)
      return [row[1]+k*row[3],row[4],color]
    }
    const f=cat?.94:1.41
    const hollows=spot(dx,y-.19*dx,14.6*f,9.2*f)
    const brow=spot(dx+.37,y-10.7*f,16*f,6*f)
    const cheek=spot(dx-11*f,y+12*f,18*f,13*f)
    const chin=spot(x,y+(cat?43:68),19*f,10*f)
    const root=spot(x,y-7,9*f,17*f)
    const groove=spot(x,y+(cat?30:41),2*f,10*f)
    let bridge,whisker,lip=0
    if(cat){
      bridge=spot(x,y+17,10.7,19)
      whisker=spot(d-13.54,y+25.5,13.5,11.8)
    }else{
      // The dog’s muzzle is wider below the nasal bridge and tapers gently
      // on the bridge between the eyes.
      const rise=smooth(4,-27,y),fold=smooth(36,53,abs(y+2))
      const width=20.5+15*rise
      bridge=bell((x/width)**2,1.35)*smooth(17,-19,y)*(1-.56*fold)
      whisker=spot(d-21,y+39,16.7,17.1)
      lip=spot(d-29,y+51,11,13)
    }
    const relief=(
      (cat?13.7:54.3)*bridge+(cat?20.1:11.1)*whisker-(cat?6.52:7.83)*hollows+
      5.1*brow+5.9*cheek+6.3*root-1.26*groove+5.5*lip+11.4*chin
    )
    const z=row[1]+row[3]*k**.81+relief*k**.75
    if(!paint)return [z]
    const edge=spot(dx,y-.12*dx,12.4*f,6.8*f)
    const snout=smooth(-4,-16*f,y)*(1-smooth(13*f,32*f,d))
    const underEye=spot(dx+3,y+7*f,14*f,6*f)
    const hair=.086*sin(y*.78+x*.129)+.055*cos(d*1.31-y*.43)
    let pigment
    if(cat){
      // An M marking between the brows, mascara line, cream whisker pads.
      const forehead=smooth(8,21,y)
      const central=bell(d-3-.18*(y-11),2.19)
      const side=bell(d-16-.32*(y-12)-2.5*sin(y*.2),3.14)
      const outer=bell(d-32-.43*(y-12),3.42)
      const mask=smooth(30,47,d)*(bell(y+8-.46*(d-36),3.4)+bell(y+22-.28*(d-39),3.1))
      const bridgeWhite=bell(x,5+smooth(3,-24,y)*9)*smooth(10,0,y)
      const stripe=(central+.94*side+.87*outer)*forehead+mask
      pigment=tone(col,0x98491c,.79*stripe+.53*edge+hair)
      pigment=tone(pigment,0xffe1b0,.87*underEye+.49*brow)
      pigment=tone(pigment,0xffefdd,.66*whisker+.98*snout+.95*chin+.54*bridgeWhite)
    }else{
      const patch=spot(dx,y+1,24,16),browSpot=spot(dx+4,y-18,17,8)
      const mask=smooth(-7,-29,y)*smooth(43,19,d)+.28*patch
      const white=spot(d-33,y+60,25,18)+.94*chin+.54*cheek
      pigment=tone(col,0x9e5e2f,.19+hair+.7*patch)
      pigment=tone(pigment,0x674b36,.81*mask)
      pigment=tone(pigment,0xffda9c,.77*browSpot+.39*underEye)
      pigment=tone(pigment,0xe9c68f,.83*white)
    }
    const muzzle=spot(d-(cat?13:24),y+(cat?30:41),cat?19:29,cat?10:16)
    const dip=spot(d-(cat?14:24),y+(cat?35:52),cat?12:24,cat?3:6)
    const occlusion=row[4]*(1-.33*hollows-.21*groove-.17*edge-.15*cheek+.12*brow+.11*muzzle-.21*dip-.094*chin)
    return [z,occlusion,pigment]
  }
  const depth=(x,y)=> {
    const row=rowAt(y)
    return skin(x,y,sqrt(max(.0001,1-(x/row[2])**2)),row,false)[0]
  }
  const at=(x,y,offset=.4)=>[x,y,depth(x,y)+offset]
  return {eye,col,at,depth,skin,rows,rowAt}
}

function skull(f,h,cat,lod){
  const slices=[40,22,13][lod],cols=[64,34,16][lod]
  grid(f,cols,slices,M.hair,h.col,(u,v)=>{
    const row=section(h.rows,v),q=TAU*u,a=q-.43*sin(q)
    const x=-sin(a)*row[2],y=row[0]
    const [z,shade,color]=h.skin(x,y,cos(a),row,true)
    return [x,y,z,shade,color,null,u*2,v]
  },true)
}

function eyes(f,h,cat,lod,closed,night) {
  const half=cat?9.76:12.4
  for(const s of both){
    const eyeX=h.eye*s
    const lid=(u,v,extra=.78)=>{
      const a=2*u-1,b=sin(PI*u)**.77
      const x=eyeX+s*a*half,y0=a*(cat?1.4:1.9)
      const lower=y0-b*(cat?3.96:4.21),upper=y0+b*(cat?5.26:4.64)
      const seam=y0-1.24*b
      const y=mix(mix(lower,upper,v),seam,closed)
      const bulge=b*(.64+(.51+3.16*sin(PI*v))*(1-closed))
      return h.at(x,y,bulge+extra)
    }
    const n=[26,12,7][lod],m=[13,6,4][lod]
    grid(f,n,m,M.plain,0x142019,(u,v)=>{
      const p=lid(u,v),x=(u-.5)*half*2,y=(v-.5)*(cat?10.3:10.9)*(1-.31*abs(x)/half)
      const t=sqrt(x*x+y*y)/(cat?8.59:9.33)
      const radius=cat?mix(2.47,6.02,night):5.92
      const iris=sqrt(x*x/(radius*radius)+y*y/(cat?41:29))
      const striation=.13*cos(17*Math.atan2(y,x))+.08*sin(x*4.4+y*3.71)
      let color=cat?tone(0x888648,0xcab06c,1-t+striation):tone(0xd68d4b,0x774424,t+striation)
      color=tone(color,0x231c13,smooth(.82,1.14,t))
      color=tone(color,0x10100d,smooth(1.08,.94,iris))
      color=tone(color,0x211a17,smooth(.431,.52,abs(v-.5))+.33*smooth(.68,.96,v))
      const shade=1.08-.32*smooth(.42,.98,v)
      color=tone(color,0x15100e,closed)
      return [...p,shade,color,front,u,v]
    },false,front)
    for(const side of both){
      // Eyelids close from both sides. The canthi remain pinned to the skull.
      grid(f,n,3,M.hair,h.col,(u,v)=>{
        const a=lid(u,side>0?1:0,1.14)
        const x=a[0],y=a[1]+v*side*sin(PI*u)**.44*(cat?4.6:6.4)
        const p=h.at(x,y,1.28*(1-v))
        const color=tone(0x33251d,side===1?h.col:cat?0xf7d19e:0xbf8d58,smooth(.11,.68,v))
        return [...p,.78+.22*v,color]
      },false,front)
      const path=Array.from({length:n+1},(_,i)=>lid(i/n,side>0?1:0,1.35))
      thread(f,path,.26,side>0?.72:.37,0x241d15)
    }
    if(lod<2){
      const p=lid(.5+.088*s,.646,1.44)
      const shine=mix(.97,.04,closed)
      oval(f,p,[shine,shine*.83,shine*.46],0xdedfcf,6,M.night)
      if(!lod){
        const b=lid(.5+.186*s,.589,1.43)
        oval(f,b,[shine*.35,shine*.4,shine*.31],0xc3b684,5,M.night)
      }
    }
  }
}

function nose(f,h,cat,lod){
  const y=cat?-19.4:-26.6,r=cat?7.73:20.3,z=h.depth(0,y)+(cat?6.83:7.73)
  const base=cat?0xc97e71:0x383735
  const rows=[[-.68,.3,.18],[-.52,1,.58],[-.18,1.39,.89],[.15,1.34,1],[.43,1.08,.84],[.56,.86,.47],[.61,.14,.12]]
  profile(f,rows.map(([a,d,w])=>[y+r*a,z-r*.41,r*(cat?w:.19+.84*w),r*d*.56,.92+a*.35]),
    [21,13,9][lod],[11,8,6][lod],(x,Y)=>tone(base,cat?0x7c4140:0x100f0e,
      .38*bell(x,r*.06)+.43*smooth(y,y-r*.41,Y)),null,cat?M.skin:M.plain)
  const color=cat?0x582224:0x090807
  for(const s of both){
    const a=s*r*.514
    oval(f,[a,y-r*.07,z+r*.25],[r*.218,r*.153,r*.079],color,lod?7:12,M.plain,.83)
    const ridge=[]
    for(let i=0;i<=9;i++){
      const k=i/9,theta=-.32+.91*PI*k
      ridge.push([a+s*r*.277*cos(theta),y+r*(.177*sin(theta)-.052),z+r*(.249-.104*cos(theta))])
    }
    thread(f,ridge,r*.061,r*.012,cat?0xe49a91:0x625d53)
    if(!cat)continue
    const path=[]
    for(let i=0;i<=14;i++){
      const u=i/14,x=s*u*18.6
      const depth=-31.2-2.48*sin(PI*u)-.96*u
      path.push(h.at(x,depth,1.15))
    }
    thread(f,path,cat?.35:1.39,.12,cat?0x643a25:0x241910)
  }
  const line=[]
  for(let k=0;k<10;k++)line.push(h.at(0,mix(y-r*.58,cat?-31.2:-52,k/9),1.13))
  thread(f,line,.54,cat?.41:1.11,color)
  if(lod===0){
    const r0=rng(39743)
    for(let i=0;i<23;i++){
      const dx=r0(-.63,.63),dy=r0(.16,.37),w=r*r0(.012,.028)
      const z0=z+r*(.357-.21*dx*dx-.29*(dy-.09))
      oval(f,[dx*r,y+r*dy,z0],[w,w*.85,w*.46],cat?0xe58b74:0x766f66,4,M.plain)
    }
  }
}

function whiskerPads(f,h,cat,lod){
  if(lod===2)return
  const r=rng(cat?643:293)
  for(const s of both){
    const count=cat?9:6
    for(let k=0;k<count;k++){
      let x=s*r(cat?10:17,cat?22:36),y=r(cat?-32:-49,cat?-21:-32)
      const p=h.at(x,y,1.17),length=r(cat?40:17,cat?69:35)
      const rise=r(cat?-27:-21,cat?10:4)
      if(!lod){
        const size=cat?.71:1.14
        oval(f,p,[size,size*.61,size*.71],cat?0x805337:0x452910,5,M.plain)
      }
      const path=[]
      for(let i=0;i<=6;i++){
        const u=i/6
        path.push([p[0]+s*u*length,p[1]+rise*u+5*u*(1-u),p[2]+18*u-24*u*u])
      }
      thread(f,path,cat?.262:.231,.055,cat?0xbdac85:0x785636)
    }
    if(!lod){
      for(let i=0;i<(cat?6:2);i++){
        const x=s*r(cat?18:35,cat?32:55),p=h.at(x,r(13,23),.68)
        const q=r(18,37)
        thread(f,[p,[x+s*5,p[1]+13,p[2]+6],[x+s*q*.55,p[1]+q,p[2]+2]],.19,.024,cat?0xefdcc4:0x734322)
      }
      for(let i=0;i<60;i++){
        const y=r(-39,8),rx=cat?58:76
        const x=s*r(.68,.99)*rx,p=h.at(x,y,.42)
        if(abs(x)>(cat?53:72)&&y<-25)continue
        const color=tint(cat?0xf2be83:0xc88e59,r(.8,1.09))
        tuft(f,p,[x+s*r(1,8),y-r(1,6),p[2]-r(2,12)],r(.21,.73),color,[s*.79,0,.63])
      }
    }
  }
}

// Concave pinnae with a rolled helix, pigmented interior and fine pale guard
// hairs. One dog's ear bends forward near its tip.
function ear(f,cat,lod,s){
  const r=rng(6189+83*s),flop=!cat&&s<0
  const outer=cat?0xcc8745:0xc18749,inner=cat?0xcf897c:0xa37958
  const n=[14,9,5][lod],m=[16,9,6][lod]
  function point(u,v,back=false) {
    const width=(cat?29.1:35.7)*sqrt(max(.00006,1-v**1.82))*(1-.417*v)
    const edge=smooth(.77,1,abs(u))
    const fold=flop?smooth(.5,.996,v):0
    const x=s*((cat?36:51)+v*(cat?21:48)+width*u+fold*5)
    const y=(cat?9:14)+v*(cat?71:108)-(1-v)*13*u-fold*15
    const cavity=sin(PI*v)**.64*(1-u*u)
    const z=7+10*sin(v*PI)-19*v-12*u*(1-v)**.59+fold*33+(back?-27*cavity-5*edge*(1-v):2.6*(1-v)+edge*5*(1-v)-6*cavity)
    return [x,y,z]
  }
  for(const back of [true,false]){
    grid(f,n,m,M.hair,outer,(t,v)=>{
      const u=2*t-1,p=point(u,v,back)
      const innerAmount=smooth(.03,.26,v)*smooth(.938,.709,v)*smooth(.89,.62,abs(u))
      const shade=back?.93:.96-.43*innerAmount*(1-v)**.75
      const color=back?tone(outer,cat?0x7c411d:0x65391e,smooth(.47,.98,v)):
        tone(tone(outer,inner,innerAmount),0xe6af79,.31*smooth(.67,.98,abs(u)))
      return [...p,shade,color]
    },false,[0,0,back?-1:1])
  }
  for(const edge of both){
    grid(f,2,m,M.hair,outer,(u,v)=>{
      const a=point(edge,v),b=point(edge,v,true)
      return [a[0]+s*edge*1.86*sin(u*PI)*(1-v),a[1],mix(a[2],b[2],u),.96]
    })
  }
  if(lod>0)return
  for(let k=0;k<63;k++){
    const side=r()<.46?-1:1,u=side*r(.49,.93),v=r(.022,.81),a=point(u,v)
    a[2]+=1.6
    const b=[a[0]-s*side*r(2,11),a[1]+r(3,16),a[2]+r(.5,4)]
    tuft(f,a,b,r(.27,.92),tint(cat?0xe6b985:0xb99565,r(.75,1.17)))
  }
}

// A paired set of lip loops is embedded in the dog's face. The cheek line
// rises into the corners of the mouth. Only the lower jaw opens in the heat.
function dogFace(f,h,lod,open){
  const cols=[66,36,18][lod],n=[22,12,7][lod]
  const heights=[-81,-78,-73,-68,-63,-59,-57.6,-56.7,-56.31,-55.7,-55.2,-54.3,-53.8,-53.3,-52,-49]
  for(let j=0;j<=n;j++)heights.push(mix(-45,78,j/n))
  grid(f,cols,heights.length-1,M.hair,h.col,(u,v,i,j)=>{
    const base=heights[j],angle=TAU*u-.46*sin(u*TAU),q=-sin(angle),k=cos(angle)
    const side=abs(q)
    const frontal=smooth(.46,.885,k)
    const rise=11.4*bell(base+55,22)*smooth(.28,.846,side)*smooth(.19,.53,k)
    const y0=base+rise,row=h.rowAt(y0),x=q*row[2]
    const [z,shade,pigment]=h.skin(x,y0,k,row,true)
    const lower=smooth(-53.6,-56.62,base)
    const aperture=bell(base+55,1.12)*frontal
    const drop=lower*open*frontal
    const az=z-8.4*drop-(3+12*open)*aperture
    const y=y0-drop*(21.1-6.4*side)
    const lining=smooth(2.22,1.16,abs(base+55.2))*frontal
    const color=tone(pigment,0x341d18,lining)
    return [x,y,az,shade*(1-.42*lining-.22*aperture),color,null,u*1.5,(base+81)/154]
  },true)
  // The tongue rests behind the gums at low temperatures and curves down
  // from the open lip in summer. Its central groove follows the whole arc.
  const w=[20,10,6][lod]
  grid(f,w,18,M.skin,0xaa5955,(u,v)=>{
    const span=(u-.5)*2
    const x=span*(17.7+2.1*v)*sqrt(max(.006,1-v**5))
    const y=-57-open*(6+42*v**1.52)+open*(1.61*span**2+1.66*smooth(.78,1,v)+3.28*span**2*smooth(.61,1,v))
    const z=87+open*(13.2+36.4*sin(v*2.2)-1.4*bell(span,.19)-2.1*span**2)
    const c=tone(0x743134,0xd8877b,v+.14*abs(span))
    return [x,y,z,.57+v*.4,c]
  },false,front)

}

export function buildAnimalHead(part,cat,lod,night){
  const h=portrait(cat)
  part('head',f=>{
    if(cat)skull(f,h,cat,lod)
    nose(f,h,cat,lod)
    whiskerPads(f,h,cat,lod)
  })
  for(const side of both)part(side<0?'left':'right',f=>ear(f,cat,lod,side))
  part('eyes',(f,closed)=>eyes(f,h,cat,lod,closed,night),true)
  if(!cat)part('jaw',(f,open)=>dogFace(f,h,lod,open),true)
}
