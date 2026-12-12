import { M, PI, TAU, cos, cross, max, min, mix, rng, sin, smooth, sub, tint, unit } from './math.js'

const cotton=[0xede4cb,0x88a1a6,0x9d5241,0x748170,0x49627a,0xccc3aa]
const denim=[0x404d5a,0x595749,0x384549,0x415773]
const points=n=>Array.from({length:n+1},(_,i)=>i/n)

// Each patch has a continuous normal field. The pinned edge always has v=1,
// including both leaves of linen folded over the same line.
function cloth(f,columns,rows,shape,color,wrap=false){
  const us=Array.isArray(columns)?columns:points(columns),cols=us.length-1
  const grid=rows.map(t=>us.map(u=>f.at(...shape(u,t))))
  const normal=grid.map((row,j)=>row.map((_,i)=>{
    const up=grid[max(j-1,0)][i],down=grid[min(j+1,rows.length-1)][i]
    const l=row[i-1]||row[wrap?cols-1:0],r=row[i+1]||row[wrap?1:cols]
    return unit(cross(sub(up,down),sub(r,l)))
  }))
  for(let j=1;j<grid.length;j++){
    const a=grid[j],b=grid[j-1],n=normal[j],m=normal[j-1]
    const t=rows[j],v=rows[j-1]
    for(let i=0;i<cols;i++){
      const c=typeof color==='number'?color:color((us[i]+us[i+1])*.5,(t+v)/2)
      f.w.emit(a[i],a[i+1],b[i+1],b[i],M.laundry,c,1,
        [us[i],1-t,us[i+1]-us[i],t-v],[n[i],n[i+1],m[i+1],m[i]])
    }
  }
}

function peg(f,x,y,color){
  f.w.detail(1,()=>{
    const g=f.child(x,y,0,.16*sin(39*x))
    for(const s of [-1,1])g.box(0,.008,s*.021,.017,.083,.015,M.wood,color)
    g.box(0,.022,0,.023,.014,.046,M.metal,0x554a3d)
  })
}

function linen(f,line,width,h,base,stripe,phase){
  const rows=[0,.022,.05,.21,.47,.69,.826,.84,.866,.896,.918,.928,.98,1]
  const colors=(u,t)=>{
    if(t>.978)return tint(base,.88)
    if((t>.826&&t<.842)||(t>.866&&t<.9))return stripe
    if(t>.918&&t<.928)return tint(stripe,1.22+.19*cos(u*162))
    return base
  }
  for(const side of [-1,1]){
    const len=h*(side===-1?1:.81)
    const cols=width>1?28:14
    const levels=side<0?rows:[0,.022,.05,.23,.55,.83,.96,1]
    cloth(f,side<0?cols:cols/2,levels,(u,t)=>{
      const roll=min(1,t/.05)*PI/2
      const slack=max(0,(t-.05)/.95)
      const q=(u-.5)*width,crease=u*TAU*(width>1?3.85:2.1)+phase
      const wave=sin(crease+.72*t)+.21*sin(crease*1.65-1.3*t)
      const x=q*(1-.045*slack)+.024*slack*sin(phase+6*u)
      const y=line(q)+.026*cos(roll)-len*slack+slack*(.009*wave+.041*(u-.5)*sin(phase))
      const z=side*(.026*sin(roll)+slack*.027)+.027*wave*smooth(0,.43,t)+.038*sin(4*t)*slack
      return [x,y,z]
    },side<0?colors:tint(base,.9))
  }
  for(const s of [-1,1])peg(f,s*width*.41,line(s*width*.41),0x9b7953)
}

// Flattened tubes retain volume when viewed from the side of a flight.
function tube(f,n,rows,shape,color){
  cloth(f,n,rows,(u,t)=>shape(-cos(TAU*u),-sin(TAU*u),t),color,true)
}
function trousers(f,line,width,color,phase){
  // The waistband is a single continuous piece. The legs separate below it.
  tube(f,24,[0,.032,.049,.13,.195,.244],(q,d,t)=>{
    const split=smooth(.12,.244,t)
    const x=q*width*mix(.475+.018*sin(t*14),.468,split)
    const y=line(x)-t*(.953+.019*q)+.012*q*q*(1-split)
    const leg=2*Math.abs(q)-1
    const z=mix(d*(.036+.016*sin(PI*t*3)),Math.sign(d)*.035*Math.sqrt(max(0,1-leg*leg)),split)
    return [x,y,z]
  },(u,t)=>t<.032?tint(color,.73):t<.049?tint(color,1.16):color)
  for(const s of [-1,1]){
    tube(f,12,[.198,.263,.39,.56,.69,.84,.968,.985,1],(q,d,t)=>{
      const split=smooth(.24,1,t)
      const x=(s+q*(1-.29*split))*.234*width+s*.018*split+.015*sin(5*t)*split
      const y=line(x)-t*(.957+.019*s)+.009*d*t
      const z=.034*d+.012*sin(5*q+phase+1.6*t)*smooth(.24,.48,t)+.027*t*sin(phase+4*t)
      return [x,y,z]
    },(u,t)=>t>.985?tint(color,.78):t>.968?tint(color,1.13):color)
    peg(f,s*width*.41,line(s*width*.41),s<0?0x985847:0xaf8d57)
  }
}

function shirt(f,line,color,style,phase){
  const g=f.child(0,line(0),0)
  // Bent wire hook and the two sloping shoulders of the hanger.
  let last=[0,-.13,0]
  for(let i=0;i<=8;i++){
    const a=-.46+i*.52,p=[0,.034*sin(a),.034*cos(a)]
    g.bar(last,p,.0037,M.metal,0x665c4c,4)
    last=p
  }
  for(const s of [-1,1])g.bar([0,-.122,0],[s*.196,-.202,0],.0045,M.metal,0x675e55,4)
  const body=g.child(0,-.137,0)
  const buttoned=style===1,trim=tint(color,.78)
  const columns=buttoned?[...points(20),.243,.257].sort((a,b)=>a-b):20
  const length=(buttoned?.724:.645)+.026*sin(phase)
  const shape=(q,d,t)=>{
    const collar=1-smooth(0,.45,Math.abs(q))
    const drop=.052*q*q+collar*(d<0?.071:.018)
    const x=q*(.207+.04*smooth(0,.25,t)-.014*t)+.014*t*sin(4*t+phase)
    const y=-mix(drop,length,t)+.007*t*sin(5*q+phase)
    const z=d*(.021+.033*sin(PI*t))+.017*sin(q*5+1.4*t)*t+.017*sin(5*t)
    return [x,y,z]
  }
  tube(body,columns,[0,.038,.09,.23,.34,.38,.42,.58,.78,.96,1],shape,(u,t)=>{
    if(t<.038||t>.96)return trim
    if(buttoned&&Math.abs(u-.25)<.007)return tint(color,.87)
    return style===0&&t>.34&&t<.38?0xddd5bc:color
  })
  if(buttoned){
    for(const t of [.126,.294,.462,.63,.798]){
      const [x,y,z]=shape(0,-1,t)
      body.panel(x,y,z-.004,.011,.011,M.laundry,0xcac5b2,1,[.24,1-t-.008,.02,.016])
    }
    for(const s of [-1,1]){
      body.face([s*.062,-.127,-.043],[s*.112,-.024,-.034],[s*.06,-.002,-.026],
        [0,-.071,-.034],M.laundry,tint(color,1.09),1,[.21,.848,.09,.152])
    }
  }
  for(const s of [-1,1]){
    // Sleeve vertices share the torso's wind weights at the shoulder.
    const rows=buttoned?[.15,.24,.4,.58,.71,.795,.85]:[.15,.23,.34,.414,.457]
    tube(body,10,rows,(q,d,v)=>{
      const t=(v-.15)/(rows.at(-1)-.15)
      const a=(q+1)/2
      const x=s*mix(.126+.033*a,buttoned?.382-.11*a:.369-.079*a,buttoned?Math.sqrt(t):t)
      const y=-mix(.04+.146*a,buttoned?.535+.032*a+.01*s:.162+.137*a,t)-.021*sin(PI*t)
      const z=.006*d+smooth(0,.31,t)*(.029*d+.009*sin(4*q+phase)*t+(buttoned?.021*sin(6*t+s):0))
      return [x,y,z]
    },(u,t)=>t>rows.at(-2)?trim:color)
  }
}

function socks(f,line,color){
  for(const s of [-1,1]){
    const x=.091*s
    tube(f,8,[0,.083,.124,.18,.48,.61,.72,.81,.9,.96,1],(q,d,t)=>{
      const heel=smooth(.54,.84,t)
      const width=.043+.039*heel-.066*smooth(.87,1,t)
      return [x+.05*heel+q*width,line(x)-.284*t-.013*q*heel,
        (.014-.0138*smooth(.9,1,t))*d+.012*sin(6*t+s)]
    },(u,t)=>t>.083&&t<.124?0x566778:color)
    peg(f,x,line(x),0x9b553d)
  }
}

function supports(f,a,width,bamboo){
  const r=width*.5,depth=-a.z
  for(const s of [-1,1]){
    const x=s*(bamboo?r-.035:r)
    if(a.balcony){
      f.bar([x,-.93,depth-.89],[x,.019,0],.017,M.metal,0x615043,5)
      f.wire([x,0,0],[x,.34,depth],.044,.006,0x483931)
    }else{
      f.box(x,-.103,depth-.03,.043,.268,.063,M.metal,0x584532)
      f.bar([x,-.025,depth],[x,-.025,-.048],.017,M.metal,0x604f3d,6)
      f.bar([x,-.216,depth],[x,-.025,.22],.011,M.metal,0x74583d,4)
    }
  }
  if(!bamboo){
    f.wire([-r,0,0],[r,0,0],.071,.005,0x594b38,16)
    return x=>-.071*(1-(x/r)**2)
  }
  f.bar([-r-.09,0,0],[r+.07,0,0],.022,M.wood,0xa4824b,7,.018,true)
  for(let x=-r+.055;x<r;x+=.324){
    f.bar([x,0,0],[x+.011,0,0],.023,M.wood,0x735b35,7)
  }
  return ()=>0
}

function dress(a,index){
  const f=a.f.child(a.x,a.y,a.z)
  const random=rng(217+index*187)
  const width=min(3.45,a.width)
  const line=supports(f,a,width,!a.balcony||index%3===0)
  const styles=[['shirt','pants','socks'],['sheet','towel'],['pants','shirt','towel'],
    ['shirt','towel'],['sheet','socks'],['sheet','shirt','pants'],['pants','shirt']]
  const pieces=styles[index%styles.length].slice()
  const size={shirt:.75,pants:.437,socks:.33,towel:.41,sheet:min(width-.25,1.42)}
  const used=()=>pieces.reduce((n,k)=>n+size[k]+.119,-.119)
  while(used()>width-.16&&pieces.length>1)pieces.pop()
  const gap=min(.21,(width-used()-.14)/max(1,pieces.length-1))
  let cursor=-(used()+gap*(pieces.length-1))/2
  for(const [i,kind] of pieces.entries()){
    const bundle=a.bundle?.[i]
    const w=size[kind],center=cursor+w/2
    const phase=random(0,TAU),shade=bundle?.color||cotton[(index*5+i+3)%cotton.length]
    const origin=f.child(center,0,0)
    const anchor=x=>line(center+x)
    if(kind==='shirt')shirt(origin,anchor,shade,(index*5+i)%3,phase)
    if(kind==='pants')trousers(origin,anchor,w,denim[index%denim.length],phase)
    if(kind==='socks')socks(origin,anchor,0xcac4ad)
    if(kind==='sheet'||kind==='towel'){
      const sheet=kind==='sheet'
      const height=(sheet?.98:.62)+(bundle?.length??random(.54,1.14))*.17
      const accent=index%2?0x80504a:0x5b7681
      linen(origin,anchor,w,height,sheet?0xddd8c5:shade,accent,phase+(bundle?.share||0))
    }
    cursor+=w+.119+gap
  }
  return {pos:f.at(0,0,0),angle:f.a,pieces}
}

export function dressWindows(w){
  const anchors=w.laundryAnchors??[]
  if(!anchors.length)return []
  const balconies=anchors.filter(a=>a.balcony)
  const candidates=[]
  for(const a of anchors){
    if(a.balcony&&!a.bundle)continue
    if(!a.balcony&&balconies.some(b=>b.f===a.f&&Math.abs(b.y-a.y)<1))continue
    const [x,y,z]=a.f.at(a.x,a.y,a.z)
    const patch=w.patches.find(p=>x>p.x1&&x<p.x2&&z>p.z1&&z<p.z2)
    if(!patch)continue
    const height=y-patch.y+patch.dy*(z-patch.z1)/(patch.z2-patch.z1)
    if(height>7.3||height<4.45||Math.abs(a.f.s)<.9)continue
    candidates.push({a,x,z,height,stairs:patch.steps>0})
  }
  const selected=[]
  const choose=(flat,side)=>{
    const center=(flat.x1+flat.x2)/2
    let best=null,score=Infinity
    for(const c of candidates){
      const {a,x,z,height}=c
      if(Math.abs(x-center)>4.5||Math.abs(z-flat.z)>8||(x-center)*a.f.s<0)continue
      if(selected.some(p=>Math.hypot(x-p.x,z-p.z)<10))continue
      const s=Math.abs(z-flat.z)+Math.abs(height-5.1)-2*a.f.s*side-(a.balcony?4:0)+(c.stairs?5:0)
      if(s<score){score=s;best=c}
    }
    if(best)selected.push(best)
  }
  for(const [i,j] of [1,3,6,8,10,12,13,16,18].entries())choose(w.landings[j],i%2?1:-1)
  // A single rack on the first residential landing beyond each crossing.
  for(const lane of w.loops)choose(lane.flats[1],Math.sign(lane.x))
  delete w.laundryAnchors
  return selected.map(({a},i)=>dress(a,i))
}
