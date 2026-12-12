import { M, TAU, PI, cos, sin, rng, tint, floor, clamp, abs } from '../../math.js'
import { ink } from './ink.js'
import { bench, cooker } from './fixtures.js'
import { shutter } from './house.js'

const zinc=0xb8b5a5, dark=0x4a4135, ivory=0xded2ac, straw=0xdcb677
function dish(f,color,r){
  f.bar([0,0,0],[0,.042,0],.038,M.plain,ivory,10,.071)
  f.bar([0,.042,0],[0,.047,0],.071,M.glass,0x425867,10,.072)
  f.bar([0,.047,0],[0,.025,0],.072,M.plain,ivory,10,.052,1)
  const p=(i,t)=>{
    const a=i*TAU/12
    const d=.054*(1-t)+.021*t
    return [d*cos(a)-.006*t,.026+t*(.019+.003*sin(3*a+color)),d*sin(a)+.007*t]
  }
  for(let i=0;i<12;i++){
    const c=tint(color,.94+.094*sin(i*3.163+color))
    f.face(p(i,0),p(i+1,0),p(i+1,1),p(i,1),M.cloth,c,[.78,.73,1,.95])
    const top=[-.009,.048,.009]
    f.face(p(i,1),p(i+1,1),top,top,M.cloth,c,.94)
  }
  for(let k=0;k<17;k++){
    const a=r(0,TAU),d=r(0,.032),x=d*cos(a)-.006,z=d*sin(a)+.007
    const h=.0488-Math.max(0,d-.016)*.59
    const t=r(.0006,.0028)
    const c=k%5? tint(color,r(.37,1.27)):0xe2bf7e
    f.face([x-t,h,z],[x+.58*t,h+.001,z-t],[x+t,h,z+t],[x-.65*t,h-.0004,z+t],M.plain,c)
  }
  if(color===0x9b3118){
    const g=f.child(.018,.039,.003,-.33)
    g.face([0,0,0],[.116,.033,-.006],[.124,.035,.006],[-.009,.001,.008],M.metal,0x8a806e)
    g.face([.116,.033,-.006],[.148,.039,-.012],[.15,.041,.008],[.124,.035,.006],M.glass,0xbab398)
  }
}
function tin(f,r,count){
  f.bar([0,0,0],[0,.171,0],.064,M.metal,0x8d8b78,10,.068)
  for(const y of [.009,.137,.16])f.bar([0,y,0],[0,y+.009,0],.069,M.metal,zinc,10,.069)
  f.bar([0,.171,0],[0,.164,0],.068,M.metal,dark,10,.064,1)
  for(let i=0;i<count;i++){
    const a=i*2.399,d=.011+.044*Math.sqrt(i/count),s=r(1.24,1.67)
    const x=d*cos(a),z=d*sin(a)
    f.bar([x,.16,z],[x*s,r(.332,.419),z*s],r(.0022,.0032),M.wood,tint(straw,r(.81,1.19)),4)
  }
}
function tray(f){
  // Pressed aluminium without the rust coating of the stove. Each bevel
  // catches a separate sliver of light, even on a nearly edge-on view.
  const corners=[[-.122,-.182],[.122,-.182],[.142,-.162],[.142,.162],
    [.122,.182],[-.122,.182],[-.142,.162],[-.142,-.162]]
  const p=(i,s,h)=>{
    const [x,z]=corners[i%8]
    return [x*s,h,z*s]
  }
  const center=[0,.008,0]
  for(let i=0;i<8;i++){
    f.face(p(i,1,0),p(i+1,1,0),p(i+1,1.066,.041),p(i,1.066,.041),
      M.plain,0xa9ab9e,[.56,.56,1,.97])
    f.face(p(i,1.066,.041),p(i+1,1.066,.041),p(i+1,1.079,.046),p(i,1.079,.046),
      M.glass,0xc9c5af)
    f.face(p(i,1.079,.046),p(i+1,1.079,.046),p(i+1,1.036,.044),p(i,1.036,.044),
      M.plain,0xd6d6c2)
    f.face(p(i,1,.008),p(i+1,1,.008),p(i+1,1.036,.044),p(i,1.036,.044),
      M.plain,0x9a9e93,[.76,.64,1,.98])
    f.face(p(i,1,.008),p(i+1,1,.008),center,center,M.plain,0x999b8c,[.81,.86,.98,.98])
  }
}
function texture(f,a,b,c,d,uv,shade,u=0,v=0,w=1,h=1){
  const [x,y,dx,dy]=uv
  f.face(a,b,c,d,M.sign,0xffffff,shade,[x+dx*u,y+dy*v,w*dx,h*dy])
}
function curd(f,r,uv){
  const w=r(.013,.018),h=r(.009,.013),l=r(.018,.029)
  const lean=r(-.0038,.0032),tilt=r(-.0012,.001)
  const p=(x,y,z)=>[w*x+lean*y,h*y-.002*z+tilt*x,z*l]
  const tone=r(.78,1)
  if(uv)texture(f,p(-1,1,-1),p(1,1,-1),p(1,1,1),p(-1,1,1),uv,tone)
  else f.face(p(-1,1,-1),p(1,1,-1),p(1,1,1),p(-1,1,1),M.plain,0xeeb968)
  for(const s of [-1,1]){
    const c=tint(0xd89d4b,tone)
    f.face(p(s,-1,-1),p(s,-1,1),p(s,1,1),p(s,1,-1),M.cloth,tint(c,.85),[.61,.63,.99,.96])
    f.face(p(-1,-1,s),p(1,-1,s),p(1,1,s),p(-1,1,s),M.cloth,c,[.61,.63,.96,.93])
    f.face(p(s,-.45,-1.01),p(s,.85,-1.01),p(.89*s,.85,-1.01),p(.84*s,-.57,-1.01),M.plain,tint(c,.72))
  }
  f.face(p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1),M.plain,0x914622)
}
function ribbon(f,r,uv,green,summer,base){
  const w=r(.014,.021),l=r(.049,.068),shift=r(0,TAU)
  const amplitude=r(.012,.019),fold=r(1.34,2.13),fat=r(.001,.004)
  const p=(i,j)=>{
    const t=i/9,b=j*.47+shift
    return [j*w*(.88+.18*cos(b+t*11))+.004*sin(t*17+shift),
      Math.max(.0088+.0002*cos(b+t*13)-base,amplitude*sin(t*TAU*fold+.27*j)+.0045*cos(t*16+b)-.009*(t-.5)-.003*j*j),
      (t-.5)*l+.0064*sin(t*12.41+b)]
  }
  const bright=r(.78,.97)
  for(let i=0;i<9;i++){
    for(const k of [-1,0]){
      const a=p(i,k),b=p(i,k+1),c=p(i+1,k+1),d=p(i+1,k)
      const shade=bright+.073*sin(i*1.213+shift)
      if(uv&&(!green||summer))texture(f,a,b,c,d,uv,shade,(k+1)*.5,i/9,.5,1/9)
      else f.face(a,b,c,d,M.cloth,green?summer?0x7b972e:0x3b5228:0xc65a38,[.67,shade,shade+.09,.83])
    }
    // The visible torn side follows the same creases as the folded surface.
    const lower=q=>[q[0]-.0016,Math.max(.008-base,q[1]-fat),q[2]]
    const a=p(i,1),b=p(i+1,1)
    f.face(a,b,lower(b),lower(a),M.cloth,green?0x3c5925:fat>.003?0xde9871:0x88291d,.91)
  }
}
function kebab(f,r,top,j,uv,summer,dz,yaw){
  const height=j===1?.0245:.027
  // Compute the support on the rolled lip in tray space before applying
  // each stick's own yaw. Its back portion is supported by the food itself.
  const slope=(.0487-height)/(.082+(.192+dz)/cos(yaw))
  const lift=top?(j===1?.022:.026):0
  const p=z=>[0,height+lift+slope*(.082-z),z]
  const back=.126+r(-.005,.012),end=p(r(-.302,-.236))
  f.bar(p(back),end,r(.002,.0029),M.wood,tint(straw,r(.79,1.18)),4)
  const food=j===1&&r()<.56?[-.023,.035,.087]:[.011,.082]
  for(const z of food){
    const g=f.child(...p(z),r(-.21,.23))
    if(j===1)curd(g,r,uv)
    else ribbon(g,r,uv,j===2,summer,p(z)[1])
  }
}

function skewered(g,j,phase,summer,signs,r){
  const uv=ink(g,['beef','curd','greens'][j],signs||{})
  const prep=phase<33,late=phase>=42
  const n=prep?phase===31?3:6:late?floor(r(3,6)):floor(r(6,8))
  const vacant=new Set()
  while(vacant.size<7-n)vacant.add(floor(r(0,7)))
  const bunch=r(-.033,.033),offset=r(-.036,.014)
  const lanes=[]
  const lay=(x,z,aim,top)=>{
    const angle=Math.atan2(x-aim,.337)
    kebab(g.child(x-.061*sin(angle),0,z,angle),r,top,j,uv,summer,z,angle)
  }
  for(let k=0;k<7;k++)if(!vacant.has(k)){
    const x=(k-3)*.0368+r(-.004,.004),z=offset+r(-.028,.024)
    const aim=x*r(.37,.77)+bunch+r(-.025,.025)
    lanes[k]={x,z,aim}
    lay(x,z,aim,false)
  }
  if(prep||late)return
  // Pairs of loaded skewers cradle the next layer. A sold-out space
  // remains clear instead of leaving a stick balanced over empty air.
  const choices=[]
  for(let k=0;k<6;k++)if(lanes[k]&&lanes[k+1])choices.push(k)
  const n2=Math.min(choices.length,floor(r(2,5)))
  for(let k=0;k<n2;k++){
    const slot=choices.splice(floor(r(0,choices.length)),1)[0]
    const a=lanes[slot],b=lanes[slot+1]
    const z=j===1?a.z+r(-.002,.002):(a.z+b.z)*.5+r(-.012,.009)
    lay((a.x+b.x)*.5,z,(a.aim+b.aim)*.5+r(-.023,.024),true)
  }
}
function display(f,c,phase,r,signs){
  const prep=phase<33,late=phase>=42,summer=c.month>=4&&c.month<9
  const ticket=ink(f,'ticket',signs||{})
  if(ticket&&!prep){
    f.face([-.45,-.247,-.357],[-.226,-.253,-.357],[-.224,-.091,-.321],[-.448,-.085,-.321],M.sign,0xffffff,.97,ticket)
    f.box(-.347,-.099,-.32,.048,.015,.054,M.wood,0x5c4229)
  }
  for(let j=0;j<3;j++){
    const g=f.child(-.509+.337*j,0,-.042,[-.041,.025,-.026][j])
    tray(g)
    if(prep&&j===0&&phase===31)continue
    skewered(g,j,phase,summer,signs,r)
  }
  tin(f.child(-.581,0,.246),r,prep?33:late?11:23)
  for(const [j,col] of [0x9b3118,0x816443,0xcabea4].entries())
    dish(f.child(.488+.07*cos(j*PI),0,-.194+j*.195),col,r)
}
function rest(f,clearing,r){
  const g=f.child(-.285,0,-.015,-.073)
  for(let i=0;i<3;i++)tray(g.child(0,.017*i,0,-.047*i))
  if(clearing){
    tin(f.child(.306,0,.092),r,14)
    return
  }
  // Several shallow folds, drawn over the stacked pans, hang below the front edge.
  const p=(i,k)=>{
    const x=-.586+i*.058,wrap=clamp((.314-abs(x+.285))/.114)
    const heights=[.009,.091,.096,.093,.026,.011,-.157]
    const lift=k>=5?heights[k]:.008+wrap*(heights[k]-.008)
    return [x,lift+.006*sin(i*1.87+k*.3)-.02*(k===6?cos(i*1.1):0),
      [.311,.216,.016,-.247,-.285,-.344,-.366][k]+.005*cos(i*1.54)]
  }
  for(let i=0;i<11;i++)for(let k=0;k<6;k++){
    f.face(p(i,k+1),p(i+1,k+1),p(i+1,k),p(i,k),M.cloth,
      [1,2,9].includes(i)?0x59645c:0x7d826f,[.81,.94,.94,.87])
  }
}
function lid(f){
  f.bar([0,.875,0],[0,.889,0],.238,M.plain,0xa8a695,20,.236)
  f.bar([0,.889,0],[0,.897,0],.236,M.glass,0xb7b5a1,20,.212)
  f.bar([0,.897,0],[0,.92,0],.212,M.plain,0xafafa2,20,.149)
  f.bar([0,.92,0],[0,.93,0],.149,M.plain,0xbebdaa,20,.072,1)
  f.bar([0,.93,0],[0,.951,0],.019,M.plain,dark,8,.024)
  f.bar([0,.951,0],[0,.964,0],.036,M.plain,0x3b352d,10,.031,true)
}
function boiling(f,r,phase,steam){
  const y=.827,rad=.22
  const p=i=>[sin(TAU*i/20)*rad,y,cos(TAU*i/20)*rad]
  for(let i=0;i<20;i++){
    const a=p(i),b=p(i+1),c=[0,y,0]
    f.face(a,b,c,c,M.broth,0x9a310b,1,[.5+a[0]/(2*rad),.5+a[2]/(2*rad),
      .5+b[0]/(2*rad),.5+b[2]/(2*rad),.5,.5,.5,.5])
  }
  steam.push({kind:'steam',pos:f.at(0,.847,-.022),radius:.112,weight:phase>=42?.37:.605,heat:'pot',offset:3.484})
  f.w.detail(2,()=>{
    for(let k=0;k<26;k++){
      const a=r(0,TAU),d=r(.036,.197),x=cos(a)*d,z=sin(a)*d
      const g=f.child(x,y+.002,z,r(-PI,PI))
      const l=r(.003,.018)
      if(k%3===1){
        const side=(i,t)=>{
          const u=i/4
          return [(u-.5)*l*2.2,.0015+.005*sin(PI*u)*(1-t*t),.004*sin(u*PI)+t*(.001+.004*sin(u*PI))]
        }
        for(let i=0;i<4;i++)for(const j of [-1,0]){
          g.face(side(i,j),side(i+1,j),side(i+1,j+1),side(i,j+1),M.plain,
            j?0x8b1f0c:0xba310d,[.73,.91,1,.88])
        }
      }else{
        const w=.34*l
        g.face([-w,0,-.003],[w,-.001,-.003],[w*.71,.003,.002],[-w*.66,.004,.002],
          M.plain,k%4?0x5d230f:0xf6a62e,[.71,.91,.86,1])
      }
    }
    const n=phase>=42?6:floor(r(10,19))
    for(let k=0;k<n;k++){
      const a=(k%3===0?-1.08:1.06)+r(-.36,.41)
      const g=f.child(0,.876,0,a)
      const d=r(.198,.261),lean=r(.272,.569),x=r(-.018,.018)
      const p=v=>[x*v,.85*v,.225+lean*v]
      g.bar(p(-.165),p(d),.0024,M.wood,tint(straw,r(.78,1.14)),4)
    }
  })
}
function washed(f,r){
  // Wilted offcuts near the edge of the rinse basin. The spine crosses the
  // waterline at both ends, and the two halves curl in opposite directions.
  for(let k=0;k<4;k++){
    const a=r(0,TAU),d=r(.059,.128)
    const g=f.child(d*cos(a),0,d*sin(a),a+.23)
    const p=(i,j)=>{
      const t=i/5,wide=sin(PI*t)
      return [(t-.5)*.081,.002+.005*wide+.002*sin(i*1.34+j)-.003*j*j,.004*sin(i)+(.002+.014*wide)*j]
    }
    for(let i=0;i<5;i++)for(const j of [-1,0]){
      g.face(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),M.cloth,j?0x5f782c:0x81913b,[.73,.84,.87,.93])
    }
  }
}
export function stock(f,w,seed,c,signs,steam){
  const phase=floor(c.hour*2)
  const open=phase>=33&&phase<45
  const prep=phase>=31&&phase<33
  const clearing=phase===45
  const r=rng(Math.imul(seed^0x5194ab,93451)+c.index*1576+phase*1037)
  shutter(f,w,open,prep||clearing)
  f.w.detail(1,()=>{
    const g=cooker(f)
    if(open)boiling(g,r,phase,steam)
    else lid(g)
  })
  f.w.detail(2,()=>{
    if(open||prep)display(bench(f),c,phase,r,signs)
    else rest(bench(f),clearing,r)
    if(open||prep||clearing)washed(f.child(1.149,.065,-.469),r)
  })
}
