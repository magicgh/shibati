import {M,PI,TAU,cos,sin,mix,rng,tint,max} from '../math.js'
import {ware,spot} from './hotpotWare.js'
import {paint} from './hotpotInk.js'

// Creases and unevenly torn corners are part of the carbon slip. The side
// with the punched hole lifts slightly where it came off the order pad.
export function ticket(f,table,seed,signs){
  const pen=paint(signs,'note',table?0xead1a7:0xf3e2bb)
  const r=rng(seed)
  const p=[[0,0],[.078,.061],[.26,.131],[.88,.91],[1,1]]
  const skew=r(-.0025,.0011)
  const sheet=(i,j)=>{
    const u=p[i][0],v=p[j][1],lift=(1-u)**3*v**6
    const corner=i===4&&j===0
    return [(u-.5)*.092+(corner?-.005:0),.00177+.011*lift+
      (j===2?.0012:0)+(i===2?.0012:0)+(corner?.0031:0),
      (v-.5)*.128+skew*u+(corner?.0021:0)]
  }
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    const a=sheet(i,j),b=sheet(i+1,j),c=sheet(i+1,j+1),d=sheet(i,j+1)
    const u=p[i][0],du=p[i+1][0]-u,v=p[j][1],dv=p[j+1][1]-v
    pen(f,a,b,c,d,[.94,i===2?.84:.99,j===2?.87:.97,.96],.5*table+.006+.488*u,v,.488*du,dv)
    if(i===0||j===3){
      const [l,t]=i===0?[a,d]:[d,c]
      const cast=p=>[p[0]-.001,.00023,p[2]+.0019]
      f.face(cast(l),cast(t),t,l,M.plain,0x573421,.58)
    }
  }
}

// A discarded napkin twists from its centre. Differently crushed folds
// meet the plank. A pale outer curl carries a narrow greasy finger mark.
function paper(f,seed){
  const r=rng(seed)
  const n=11,phase=r(0,TAU)
  const src=Array.from({length:n},(_,i)=>{
    const a=i*TAU/n,spike=i%2===0
    const reach=r(.017,.041),height=spike?r(.017,.041):r(.0002,.005)
    return [
      [.007*cos(a-.76),r(.009,.016),.008*sin(a-.76)],
      [.016*cos(a+.37),r(.019,.036),.012*sin(a+.37)],
      [reach*cos(a),height,.81*reach*sin(a)]
    ]
  })
  for(let i=0;i<n;i++){
    const a=src[i],b=src[(i+1)%n],c=i===2||i===3?0xc19869:0xede2cd
    f.face([0,.018,0],a[0],b[0],b[0],M.cloth,0xb8ad98,.75)
    for(let j=0;j<2;j++)f.face(a[j],b[j],b[j+1],a[j+1],M.cloth,c,
      [.69,.83,1.02+.13*cos(phase+i),.89])
    const tucked=p=>[p[0]*.77,.00017,p[2]*.82]
    f.face(a[2],b[2],tucked(b[2]),tucked(a[2]),M.cloth,tint(c,.83),[1.13,1.01,.41,.52])
  }
}

// A damp cotton wiping rag. The coloured weft and its turned hem follow
// the folds, including the edge where the layers are pressed against wood.
export function rag(f,seed,clean=false){
  const phase=rng(seed)(0,TAU)
  const n=14,ys=[0,.04,.09,.123,.18,.382,.688,.826,.851,.953,1]
  const cloth=(i,j)=>{
    const x=i/n,z=ys[j]
    const a=Math.max(0,sin(PI*x))
    const r=.7+.31*sin(x*8+phase)+.33*cos(x*17+4*z-phase)
    const lift=.0065+a*(.011+.008*cos(16*x+7*z)+.006*sin(11*z+phase))*r
    return [(x-.5)*.176+.012*sin(z*5+phase+x),max(.003,lift),
      (z-.5)*.12+.013*cos(x*4+2*z+.09*phase)+.003*sin(i*1.82)]
  }
  const color=clean?0xe3d7b9:0xb1a487
  const down=p=>[p[0]+.001,0,p[2]-.0007]
  const hem=(a,b)=>f.face(a,b,down(b),down(a),M.cloth,tint(color,.73),[1.16,.89,.54,.44])
  for(let i=0;i<n;i++)for(let j=0;j<ys.length-1;j++){
    const a=cloth(i,j),b=cloth(i+1,j),c=cloth(i+1,j+1),d=cloth(i,j+1)
    const stain=.92+.13*cos(phase+.37*i-j*.32)
    const col=j===2||j===7?0x416160:j===0?0x976545:tint(color,stain)
    f.face(a,b,c,d,M.cloth,col,[.93,1.07,1,.94])
    if(i===0)hem(d,a)
    if(i===n-1)hem(b,c)
    if(j===0){
      hem(a,b)
      if(i%2===1){
        const tip=[a[0]-.007,.0002,a[2]-.008]
        f.face(a,[a[0]+.001,a[1],a[2]],tip,tip,M.cloth,col)
      }
    }
    if(j===ys.length-2)hem(c,d)
  }
}

export function splashes(f,seed,many=false){
  const r=rng(seed)
  const marks=[[-.297,-.365],[.368,-.296],[.229,.377],[-.116,.398],[.42,.264],[-.318,.416]]
  for(const [cx,cz] of marks){
    if(!many&&r()<.7)continue
    for(let i=0;i<(many?5:2);i++){
      const w=r(.0012,.0047)
      spot(f,cx+r(-.023,.025),.00044,cz+r(-.016,.013),w,w*r(.7,1.5),
        i%3===0?0x6b2915:0x8f3412,r()<.46,r(-.3,.36))
    }
  }
}

function streak(f,r,x,z,length,width,y){
  let a,b
  for(let i=0;i<=8;i++){
    const t=i*.125
    const edge=width*(.24+.76*sin(PI*t))
    const v=x+length*(t-.5)
    const u=z+.0057*cos(t*5.07)
    const c=[v,y,u-edge*r(.79,1.08)],d=[v,y,u+edge*r(.56,1.19)]
    if(i)f.face(a,b,d,c,M.plain,r()<.7?0x994221:0x9e4826,[.93,.86,1,1.23])
    a=c;b=d
  }
}

export function lastDish(f,seed){
  const r=rng(seed+91)
  const top=ware(f,seed,{square:true,h:.026,x:.092,z:.104})+.00039
  for(let i=0;i<4;i++)streak(f,r,r(-.012,.014),r(-.036,.039),r(.03,.066),r(.001,.006),top+.0001*i)
  for(let i=0;i<17;i++){
    const x=r(-.041,.044),z=r(-.048,.048)
    spot(f,x,top,z,r(.001,.006),r(.002,.006),i<9?0xbb682e:0xa63115,i%4===0)
    if(i%3===1)f.bar([x,top+.0016,z],[x+.005,top+.0022,z-.003],.0021,
      M.plain,i%2?0x797231:0x8a2610,4,.0016,1)
  }
}

export function clear(f,p,signs){
  const {table,batch,step}=p
  const r=rng(batch+1073)
  const active=step==='paid'||step==='last'
  if(active){
    lastDish(f.child(.447,0,-.406,.07),batch+311)
    splashes(f,batch,true)
    paper(f.child(.052,0,.444,.127),batch+5)
    if(step==='paid'){
      paper(f.child(-.414,0,.381,-.65),batch+19)
      ticket(f.child(-.459,0,-.162,-1.405+r(-.111,.187)),table,batch,signs)
    }
  }
  if(step==='wipe'){
    rag(f.child(.46,0,-.18,r(-.34,.12)),batch)
    const wipe=f.child(-.019,0,-.451,r(-.18,.066))
    for(let j=0;j<3;j++)streak(wipe,r,0,.006*j,r(.11,.21),r(.0004,.0011),.00029+j*.00008)
  }
  if(step==='morning'&&!table)rag(f.child(.453,0,-.116,-.254),batch,true)
}

// After the last table the floor is washed from the kitchen out to the
// sill. A string mop stands in its bucket and the swept tiles stay dark
// in broad overlapping arcs until the shutter comes down.
export function washing(g,a,depth,seed){
  const r=rng(seed^3371)
  const x=a-.71,z=.83
  g.bar([x,.012,z],[x,.318,z],.142,M.plain,0xa23324,14,.168,true)
  g.bar([x,.318,z],[x,.334,z],.171,M.plain,0xb84530,14,.171,1)
  g.bar([x,.27,z],[x,.272,z],.158,M.broth,0x6d6656,14,.158,1)
  g.wire([x-.16,.31,z],[x+.16,.31,z],.14,.004,0x7a776c,7)
  const top=[x+.4,1.36,z+.33]
  g.bar([x+.02,.2,z+.01],top,.012,M.wood,0xb58f5c,6)
  for(let i=0;i<14;i++){
    const t=TAU*i/14,u=x+.02+.045*cos(t),v=z+.01+.045*sin(t)
    g.bar([u,.21,v],[u+.07*cos(t+r(-.3,.3)),.33+r(-.03,.04),v+.07*sin(t)],.011,M.cloth,i%3?0xc9c3ae:0x9d9883,4)
  }
  g.w.detail(2,()=>{
    for(let i=0;i<11;i++){
      const cx=r(-a+.5,a-.9),cz=r(.25,Math.min(depth-.9,2.4)),R=r(.28,.52),t0=r(0,TAU)
      for(let j=0;j<5;j++){
        const t=t0+j*.24,q=g.child(cx+R*cos(t),.0112+i*.00007,cz+R*sin(t)*.62,-t)
        q.floor(0,0,0,.15,.13+R*.24,M.plain,tint(0x4a443d,r(.85,1.12)),[.62,.66,.7,.68])
      }
    }
  })
}
