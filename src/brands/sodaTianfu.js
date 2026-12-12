import { M, PI, TAU, sin, cos, unit, mix, rng, tint } from '../math.js'
import { ink } from './print.js'
import { crownMark, enamel, wrapper } from './sodaTianfuPrint.js'

// Short-waisted 200 mL returnable, and the taller green glass display
// bottle. Each meridian gives relative height, radius and edge shading.
// The bearing surface and crown dimensions are in metres.
const returnable=[
  [0,.782,.39],[.009,.856,.82],[.021,.89,1.06],[.034,.908,.68],
  [.041,.902,1.14],[.079,.871,.91],[.138,.864,.84],[.18,.888,.94],
  [.247,.953,1.03],[.259,.978,1.1],[.277,.981,.79],[.294,.969,.97],
  [.462,.969,1.04],[.474,.994,.91],[.49,1,1.12],[.516,.994,.92],
  [.54,.964,1.03],[.579,.891,1.01],[.696,.699,.89],[.777,.545,.97],
  [.828,.459,1.05],[.847,.429,.91],[.875,.408,1]
]
const display=[
  [0,.771,.38],[.006,.87,.89],[.016,.943,1.06],[.028,.983,.74],
  [.038,.994,1.04],[.061,.993,.87],[.073,.977,1.06],[.56,.977,.96],
  [.568,.993,1.07],[.578,1,1.12],[.607,.989,.84],[.627,.957,.91],
  [.646,.89,.98],[.664,.787,1.11],[.681,.669,.94],[.706,.523,1],
  [.721,.48,.92],[.742,.455,.93],[.858,.389,1]
]

const glass=M.bottle??M.glass
const bottleHeight=long=>long?.247:.189
function bottleFrame(f,long,lite,open,fill){
  const h=bottleHeight(long),r=long?.0345:.031
  const n=lite?12:28,step=TAU/n,mid=cos(PI/n)
  const profile=(long?display:returnable).slice()
  const top=h-(open?0:.0026)
  const add=(fall,radius,light)=>profile.push([(top-fall)/h,radius/r,light])
  add(.018,.0122,1.06)
  add(.016,.0138,.71)
  add(.012,.0136,1.18)
  add(.01,.0123,.77)
  add(.0079,.0122,1)
  add(.0065,.014,.84)
  add(.0023,.014,1.11)
  add(0,.0126,1.04)
  function radius(y){
    let i=1
    while(i<profile.length-1&&profile[i][0]<y)i++
    const [a,b]=profile[i-1],[c,d]=profile[i]
    return mix(b,d,(y-a)/(c-a))
  }
  const facets=(a,y)=>radius(y)*mid/cos(a-(Math.floor(a/step)+.5)*step)
  const cuts=lite?profile.filter((_,i)=>i%2===0||i===(long?7:11)||i===profile.length-1):profile.slice()
  const levels=lite?[fill]:[fill-.003,fill,fill+.003]
  for(const y of levels){
    const j=cuts.findIndex(p=>p[0]>y)
    if(j>0&&cuts[j][0]-y>.0005&&y-cuts[j-1][0]>.0005)
      cuts.splice(j,0,[y,radius(y),y===fill?1.21:.87])
  }
  function point(a,y,d,light=1,slope=0,k=0,u=a/TAU,v=y){
    const x=sin(a),z=-cos(a)
    return {p:f.at(r*x*d,h*y,r*z*d),normal:f.dir(unit([x-k*z,slope,z+k*x])),light,u,v}
  }
  function quad(p,mat,col){
    f.w.emit(...p.map(j=>j.p),mat,col,p.map(j=>j.light),p.flatMap(j=>[j.u,j.v]),p.map(j=>j.normal))
  }
  function band(a,b,mat,col){
    for(let i=1;i<a.length;i++)quad([a[i-1],a[i],b[i],b[i-1]],mat,col)
  }
  function ring(fn,m=n){
    return Array.from({length:m+1},(_,i)=>fn(TAU*i/m,i))
  }
  return {f,n,h,r,cuts,point,quad,band,ring,facets,long,lite,fill}
}

function disk(s,y,r,paint,n,angle=0){
  const {f,quad} = s
  const [material,col,[x,z,w,h]]=paint
  const point=(a,side)=>{
    const u=side*sin(a),v=-cos(a)
    return {p:f.at(u*r,y,v*r),normal:[0,1,0],light:1,
      u:x+w*(.5+.49*(u*cos(angle)-v*sin(angle))),v:z+h*(.5+.49*(v*cos(angle)+u*sin(angle)))}
  }
  for(let i=0;i<n/2;i++){
    const a=i*TAU/n,b=(i+1)*TAU/n
    quad([point(a,-1),point(a,1),point(b,1),point(b,-1)],material,col)
  }
}

function glasswork(s,open,rand){
  const {r,h,n,point,cuts,ring,band,long,lite,fill}=s
  const dark=tint(long?0x181e13:0x351911,rand(.91,1.11))
  const roll=rand(-.17,.17)
  const rim=long?0x267143:0x9eb7a5,air=long?0x37764c:0x928b77
  let previous
  for(let k=0;k<cuts.length;k++){
    const [y,d,light]=cuts[k]
    const a=cuts[Math.max(0,k-1)],b=cuts[Math.min(cuts.length-1,k+1)]
    const slope=(a[1]-b[1])*r/((b[0]-a[0])*h)
    const row=ring(t=>{
      const a=t+roll+cos(y*23)*.028
      const transmitted=.63+.58*cos(a*3+.4)**4+.25*cos(a*8-.14)**8
      const glint=1+.21*cos(5*a)**14
      const luminance=y<=fill?glint:transmitted*(.95+.25*sin(y*34))
      return point(t,y,d,light*luminance,slope,.015*sin(8*a))
    })
    const above=y>.906?rim:y<.565?0x896246:y<.665?0x67644d:y<.782?0x838170:air
    const color=y<.045?tint(rim,.53):y<=fill+.001?dark:long?air:above
    if(previous)band(previous,row,glass,color)
    previous=row
  }
  if(!open)return
  const inner=ring(a=>point(a,1-.0011/h,.0095/r,1.14,2.6))
  const base=ring(a=>point(a,1-.017/h,.0092/r,.51,.3))
  for(const p of base)p.normal=p.normal.map(x=>-x)
  band(previous,inner,glass,tint(rim,1.21))
  band(inner,base,glass,tint(air,.64))
  disk(s,h-.017,.0092,[M.plain,0x171613,[0,0,1,1]],n)
  if(!lite){
    const head=j=>ring(a=>{
      const y=fill+sin(a*7)*.00072+(j?.0018+.0006*cos(a*4):0)
      return point(a,y,s.facets(a,y)+.0027,j?1.09:.87,.2)
    })
    band(head(0),head(1),M.plain,0xb2905e)
  }
}

function crown(s,rand){
  const {r,h,f,point,ring,band,long,lite}=s
  const count=lite?16:42
  const folds=lite?[[.0068,.0149,0,.79],[.0017,.0139,0,.91],[0,.0124,0,1]]:
    [[.0061,.0131,.0001,.53],[.007,.0142,.0012,.76],[.0063,.0145,.0009,.97],
      [.0024,.0139,.0002,.83],[.001,.0136,.00008,1.18],[0,.0124,0,1]]
  let prev
  for(const [depth,rad,fold,light] of folds){
    const row=ring((a,i)=>point(a,1-(depth-(i%2)*fold*.28)/h,(rad+(i%2)*fold)/r,
      light*(i%2?1:.81),depth<.0013?.94:.08,i%2?.14:-.14),count)
    if(prev)band(prev,row,M.metal,long?0x668e73:0xc3944b)
    prev=row
  }
  disk(s,h,.0124,ink(f,crownMark),count,rand(-1.34,1.34))
}

// Glued paper wraps slightly out of square. Both panels meet on the
// forming seams. A small lifted lip follows the join behind the side panel.
function label(s,rand){
  const {n,point,band,f}=s
  const [m,c,[x,z,w,h]]=ink(f,wrapper)
  const tilt=rand(-.004,.004)
  const start=.098+rand(-.003,.004),end=.535+rand(-.004,.004)
  for(const side of [0,PI]){
    let prev
    for(const v of [0,.009,.997,1]){
      const row=[]
      for(let i=0;i<=n/2;i++){
        const u=i*2/n,a=side+PI*(u-.5)
        const y=mix(start,end,v)+tilt*sin(a)+.00051*cos(a*5)
        const lift=(i===0?.0022:0)+(v===0||v===1?.00065:0)
        row.push(point(a,y,.983+lift,v===0?.71:v===1?1.14:1,0,0,x+u*w,z+v*h))
      }
      if(prev)band(prev,row,m,c)
      prev=row
    }
  }
}
function transfer(s,rand){
  const {n,point,facets,quad}=s
  const tintA=rand(.941,1),seam=rand(-.55,.52)
  for(const col of enamel(n)){
    const chipped=Math.abs(col[0][0]-seam)<.009
    const corners=col.map(([a,y])=>point(a,y,facets(a,y)+.0048,1))
    quad(corners,M.plain,tint(chipped?0x999486:0xfff9e7,tintA))
  }
}

function wear(s,rand){
  const {point,quad,facets,long,r,h,fill}=s
  const tone=long?0x9caa77:0xc1c6ae
  // Narrow reflected strips in the thickest parts of the curved shoulder.
  // The bevel tapers off short of the mould line and the paper stock.
  for(const side of [-1,1]){
    let prev
    const stops=long?[.587,.594,.614,.637,.644,.661,.676,.697,.714,.729]:
      [.48,.522,.533,.568,.579,.621,.662,.708,.769,.815,.88,.894]
    for(const [i,v] of stops.entries()){
      const taper=Math.sin(PI*i/(stops.length-1))
      const shift=side*(.694+.16*cos(v*16+.4))+.023*sin(v*28)
      const row=[-.017,.008,.022].map((w,k)=>{
        const a=shift+w*taper
        return point(a,v,facets(a,v)+.006,k===1?1.1:.62,.14,k===1?.2:-.11)
      })
      if(prev){
        const pale=side>0?0x83704a:0x879095
        s.band(prev,row,glass,v<fill?tint(pale,side>0?.49:.68):tint(pale,1.21))
      }
      prev=row
    }
  }
  const stripe=(a,y,d,w,shade)=>{
    const edge=(u,v)=>{
      const t=a+u*d,k=y+v*w
      return point(t,k,facets(t,k)+.003,shade,v*.67)
    }
    quad([edge(0,.12),edge(1,0),edge(.98,.53),edge(.17,.71)],M.plain,tone)
  }
  for(let j=0;j<30;j++){
    const a=rand(-PI,PI),v=j%2?.037:long?.58:.482
    stripe(a,v+rand(-.004,.004),rand(.038,.184),rand(.0007,.0034),rand(.38,.91))
  }
  for(let i=0;i<28;i++){
    const t=rand(-1.72,1.72),y=i%5?rand(long?.551:.46,.767):rand(.071,long?.091:.334)
    const size=rand(.008,.029),height=size*rand(1.05,1.73)*r/h
    const slope=(facets(t,y-.002)-facets(t,y+.002))*r/(.004*h)
    const at=(x,z,lift,shade)=>{
      const a=t+x*size,v=y+z*height
      return point(a,v,facets(a,v)+lift+.003,shade,slope+z*.91,x*.88)
    }
    const edge=[at(-1,.06,0,.64),at(-.29,1,0,.72),at(.56,.88,0,.93),
      at(.99,-.18,0,.64),at(.23,-1,0,1.17),at(-.58,-.78,0,.99)]
    const tip=at(0,-.11,size*.44,1.21)
    for(let j=0;j<6;j+=2)
      quad([tip,edge[j],edge[j+1],edge[(j+2)%6]],glass,j===2?(y<fill?0x2d2211:0x425440):tone)
    const lift=size*.39+.003
    quad([at(-.63,.36,lift,1.03),at(-.32,.76,lift,1.13),at(.09,.58,lift,1),
      at(-.37,.16,lift,.96)],M.plain,0xfff8e4)
  }
}

export function looseCrown(f,seed,long=false){
  const g=f.child(0,.007-bottleHeight(long),0)
  crown(bottleFrame(g,long,false,true,.8),rng(seed+997))
  const at=(i,r)=>[r*sin(i*PI/8),.00027,-r*cos(i*PI/8)]
  for(let i=0;i<16;i++)
    f.face(at(i,.012),at(i+1,.012),at(i+1,.016),at(i,.016),M.plain,0x6c4324,[.31,.32,.87,.74])
}

export default function tianfu(f,{seed=618,long=false,open=false,lite=false,stage='start'}={}){
  const rand=rng(seed^11419)
  const full=long?.739:.815
  const fill=open?({rush:long?.681:.759,eating:.578,last:.237}[stage]||full-.015)+rand(-.009,.009):full
  const s=bottleFrame(f,long,lite,open,fill)
  glasswork(s,open,rand)
  if(!open)crown(s,rand)
  if(long)label(s,rand)
  else transfer(s,rand)
  if(lite)return
  wear(s,rand)
  const foot=(i,d)=>[s.r*d*sin(i*PI/8),.00055,-s.r*d*cos(i*PI/8)]
  for(let i=0;i<16;i++)
    f.face(foot(i,.72),foot(i+1,.72),foot(i+1,1.06),foot(i,1.06),M.plain,0x654027,[.31,.32,.88,.73])
}
