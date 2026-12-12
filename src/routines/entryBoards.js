import { M, rng, sin, cos } from '../math.js'
import { front } from './entryInk.js'

const iron=0x63472e
function pin(q,x,y,z,size=.004){
  q.bar([x,y,z+.003],[x,y,z-.002],size,M.metal,iron,7,size*.81,1)
  q.panel(x-.0003,y+.0005,z-.0023,size,.0009,M.metal,0xbb976a)
}

// A salvaged plank on two cross pieces. A chip has broken out of one side
// and the lower end has swollen after years of rain. The position follows
// an upright board in the 2009 photographs, just ahead of the folded jamb.
export function welcome(g,a,signs,seed){
  const q=g.child(-a+.263,.882,-.1035)
  const r=rng(seed+319)
  for(const y of [.117,1.03])q.box(0,y,.021,.167,.041,.016,M.wood,0x55311d)
  const levels=[0,.057,.111,.251,.402,.415,.426,.69,.862,.963,1]
  const profile=levels.map((v,k)=>{
    const chip=k===5?.007:k===6?.002:0
    const bend=.0037*sin(11*v)+.0023*cos(7*v-.66)
    const x=.0059*v-.006*sin(v*4.31)
    const width=.099+r(-.0017,.001)
    return [
      [x-width+chip,1.069*v+.002,bend],
      [x+width,1.069*v-.0009,bend+r(-.001,.001)]
    ]
  })
  const back=p=>[p[0],p[1],.0135]
  for(let j=0;j<profile.length-1;j++){
    const [p,b]=profile[j],[s,t]=profile[j+1]
    const v=levels[j],dv=levels[j+1]-v
    front(q,signs,'welcome',[p,b,t,s],[.77,.925,.947,.805],0,v,1,dv)
    q.face(back(p),p,s,back(s),M.wood,0x8e5e39)
    q.face(b,back(b),back(t),t,M.wood,0x69462b)
    q.face(back(b),back(p),back(s),back(t),M.wood,0x4b3729)
    if(j===0)q.face(back(p),back(b),b,p,M.wood,0x8b623d)
    if(j===profile.length-2)q.face(s,t,back(t),back(s),M.wood,0x614128)
  }
  for(const j of [2,9]){
    const [p,b]=profile[j]
    for(const side of [-1,1]){
      const u=side*.324+.5
      pin(q,p[0]+(b[0]-p[0])*u,p[1]+(b[1]-p[1])*u,p[2]+(b[2]-p[2])*u)
    }
  }
  q.w.detail(3,()=>{
    for(let j=0;j<17;j++){
      const k=(r(0,9)|0),u=r(.09,.91)
      const s=r()<.5?0:1
      const [p,b]=[profile[k][s],profile[k+1][s]]
      const x=p[0]+(b[0]-p[0])*u,y=p[1]+(b[1]-p[1])*u,z=p[2]+(b[2]-p[2])*u
      const d=(s?-1:1)*r(.0007,.0039)
      const t=r(.002,.011)
      q.face([x,y,z-.00047],[x+d,y-.001,z-.00054],[x+d*.6,y+t*.65,z-.00067],[x,y+t,z-.00064],
        M.wood,j%2?0xab7c53:0x6f3c23)
    }
  })
}

// Cleat-mounted reversible tea board, or a short corrugated card held on
// twine at the steel shutter. The nail and both cord ends enter the timber.
export function hanging(g,x,y,signs,name,slant,tea=false){
  const width=tea?.194:name==='close'?.183:.179
  const height=tea?.218:name==='close'?.135:.151
  const depth=tea?.0074:.004
  const plane=tea?-.1235:-.0745
  const q=g.child(x,y,plane-.001-depth)
  const A=width/2,B=height/2
  function p(u,v,z=0){
    const dx=u*A,dy=v*B
    return [dx*cos(slant)-dy*sin(slant),dy*cos(slant)+dx*sin(slant),z]
  }
  const corners=[p(-1,-1),p(1,-1),p(1,1),p(-1,1)]
  const back=t=>[t[0],t[1],depth]
  front(q,signs,name,corners,[.85,.97,.985,.93])
  for(let j=0;j<4;j++){
    const a=corners[j],b=corners[(j+1)%4]
    q.face(a,back(a),back(b),b,tea?M.wood:M.cloth,tea?0x65442b:0xa98756)
  }
  q.face(...corners.slice().reverse().map(back),M.wood,0x785037)
  const nail=[.001,B+(tea?.126:.105),-.0021]
  pin(q,nail[0],nail[1],nail[2]+depth,.004)
  q.bar(nail,[nail[0],nail[1],depth+.007],.00215,M.metal,iron,5)
  q.bar(nail,[nail[0],nail[1],-.0067],.004,M.metal,0x62442c,6,.005,1)
  for(const t of [-1,1]){
    const end=p(t*.719,.867,-.001)
    const middle=[end[0]*.538,(end[1]+nail[1])*.5-.004,-.0059]
    q.bar(nail,middle,.00176,M.cloth,0x664527,4)
    q.bar(middle,end,.0018,M.cloth,0x7e6342,4)
    pin(q,...end,.0033)
  }
  if(tea){
    for(const y of [-1,1]){
      const p0=p(-.998,y,-.00051),p1=p(.998,y,-.00051)
      q.bar(p0,p1,.0033,M.wood,0x9c653a,4)
    }
  }else{
    for(let i=0;i<12;i++){
      const [x,y,z]=p(-.886+i*.153,-1,-.0004)
      q.panel(x,y,z,.003,.0019,M.cloth,i%2?0xb4834b:0x674c35)
    }
  }
}

export function tableNote(g,a,signs,day,between){
  const q=g.child(-a+.245,1.567,-.0752)
  // A sprung iron clip stays in place after the caller's party arrives.
  q.box(0,.103,-.005,.041,.036,.014,M.metal,0x634f3b)
  q.bar([-.024,.098,-.015],[.024,.098,-.015],.006,M.metal,0x725838,8,.006,1)
  q.box(.002,.081,-.014,.034,.024,.004,M.metal,0xa38a63)
  pin(q,0,.107,-.012)
  if(!between)return
  const r=rng(717+day)
  const skew=r(-.062,.041)
  const p=(u,v)=>{
    const y=(v-.5)*.181,x=(u-.5)*.166
    return [x-y*skew,y+x*skew,-.0012-(1-v)**3*(.005+.006*u)]
  }
  const name=day%2?'wang':'zhang'
  for(const [s,t] of [[0,.178],[.178,.79],[.79,1]]){
    front(q,signs,name,[p(0,s),p(1,s),p(1,t),p(0,t)],s?.963:.874,0,s,1,t-s)
  }
  for(let d of [-1,1]){
    q.bar([d*.014,.081,-.014],[d*.014,.072,-.001],.0022,M.metal,0x957a58,4)
  }
}
