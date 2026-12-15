// Dinnerware and food are placed relative to the checked oilcloth, in metres.
import { M, PI, TAU, cos, sin, rng, tint, unit } from '../math.js'
import { addCard, cardUV } from '../inkAtlas.js'

const ivory=0xdfd7bb,blue=0x244775
const meatKey='home-wok-slice'

// A single small strip of hand-drawn lean, rendered fat and caramelised
// skin. The pan juices and cut fibres run lengthwise across each slice.
addCard(meatKey,160,96,(ctx,w,h)=>{
  const r=rng(31246)
  const grad=ctx.createLinearGradient(0,0,0,h)
  for(const [at,col] of [[0,'#632713'],[.067,'#a44019'],[.13,'#e49746'],[.23,'#f3bc76'],
    [.33,'#c97238'],[.48,'#a53919'],[.66,'#bd5930'],[.93,'#8e351c'],[1,'#652617']])grad.addColorStop(at,col)
  ctx.fillStyle=grad
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<45;i++){
    const x=r(-44,138),y=r(5,99)
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.bezierCurveTo(x+21,y+r(-8,8),x+50,y-8,x+72,y-3)
    ctx.lineWidth=r(.5,2.5)
    ctx.strokeStyle=i%3?'rgba(249,184,104,.39)':'rgba(91,21,8,.53)'
    ctx.stroke()
  }
  for(let i=0;i<265;i++){
    const x=r(0,w),y=r(0,h),radius=r(.37,2.18)
    ctx.fillStyle=i%7===0?'#f8bc6b':i%3?'#74220d':'#c14c1a'
    ctx.beginPath()
    ctx.ellipse(x,y,radius*1.42,radius*.91,r(-1,1),0,TAU)
    ctx.fill()
    if(i%9)continue
    ctx.fillStyle='#ffd697'
    ctx.fillRect(x-.3,y-radius,1.9,.8)
  }
})

// One continuous wall from the foot to the rolled lip and back to the floor
// of the vessel. Inner and outer surfaces have opposite slopes.
function porcelain(f,profile,n){
  let last
  for(let k=0;k<profile.length;k++){
    const [y,r,col,shade=1]=profile[k]
    const lo=profile[Math.max(0,k-1)],hi=profile[Math.min(k+1,profile.length-1)]
    const rise=hi[0]-lo[0],run=hi[1]-lo[1]
    const ring=Array.from({length:n},(_,i)=>{
      const a=TAU*i/n,u=cos(a),v=sin(a)
      return {p:f.at(u*r,y,v*r),normal:f.dir(unit([rise*u,-run,rise*v])),
        shade:shade*(.984+.032*cos(3*a+.083*k)+.047*cos(5*a+.63))}
    })
    if(last)for(let i=0;i<n;i++){
      const j=(i+1)%n,q=[last[i],last[j],ring[j],ring[i]]
      f.w.emit(...q.map(t=>t.p),M.plain,col,q.map(t=>t.shade),undefined,q.map(t=>t.normal))
    }
    last=ring
  }
}
function disk(f,h,r,c,m=M.plain,n=16){
  const center=[0,h,0],edge=i=>[cos(TAU*i/n)*r,h,sin(TAU*i/n)*r]
  for(let i=0;i<n;i+=2)f.face(center,edge(i),edge(i+1),edge(i+2),m,c,[1,.92,.92,.92])
}

// The pressed foot ring of an enamelled basin is chipped to the black steel
// where it bears on the table. The base inside it is recessed and enamelled.
function basin(f,rim=blue,n=16){
  porcelain(f,[[.006,0,ivory,.45],[.006,.026,ivory,.47],[.0015,.03,ivory,.5],[0,.033,0x3a3632,.5],
    [0,.037,0x3a3632,.52],[.012,.041,ivory,.69],[.026,.06,ivory,.81],
    [.049,.080,ivory],[.079,.097,ivory],[.085,.102,rim],[.088,.098,rim],[.085,.096,rim],
    [.059,.084,ivory],[.036,.064,ivory,.89],[.017,.04,ivory,.77]],n)
  disk(f,.017,.04,0xccc3aa,M.plain,n)
  // A missing sliver of enamel exposes the dark steel of the lip.
  for(const i of [2,7]){
    const p=(a,r,h)=>[r*cos(TAU*a/n),h,r*sin(TAU*a/n)]
    f.face(p(i,.1005,.087),p(i+.12,.1001,.087),p(i+.092,.1025,.084),p(i,.102,.085),M.metal,0x513a2c)
  }
}

function sidePlate(f,s){
  const rim=s>.8?0x984334:0x396859
  porcelain(f,[[.004*s,0,ivory,.47],[.004*s,.052*s,ivory,.5],[0,.056*s,0xc3b79a,.52],
    [0,.061*s,0xc3b79a,.57],[.009*s,.072*s,ivory,.81],[.028*s,.128*s,ivory],
    [.035*s,.127*s,rim],[.035*s,.12*s,rim],[.028*s,.111*s,ivory],[.015*s,.085*s,ivory,.82]],16)
  disk(f,.015*s,.085*s,0xd2c6ad)
  return .015*s
}

// Flattened grains, scallion and chili flecks follow the height of the food.
function flecks(f,r,count,extent,height,colors,length,width,phase=TAU){
  for(let i=0;i<count;i++){
    const a=r(0,phase),radius=extent*Math.sqrt(r()),x=radius*cos(a),z=radius*sin(a)
    const rot=r(0,TAU),u=cos(rot),v=sin(rot),l=length*r(.57,1.22),w=width*r(.65,1.26)
    const pt=(dx,dz,lift=0)=>{
      const b=x+l*dx*u+w*dz*v,c=z-l*dx*v+w*dz*u
      return [b,height(Math.hypot(b,c))+.00021+lift,c]
    }
    const c=colors[Math.floor(r()*colors.length)]
    f.face(pt(-.92,-.27),pt(.69,-1),pt(1,.38),pt(-.71,.93),M.plain,c,[.81,1.03,1,.84])
  }
}

// Ceramic spoon. The scoop rests under the congee, the neck touches the lip.
function spoon(f){
  const p=f.child(0,0,0,-.527)
  // Seat the underside along the bowl floor (y=.017, radius .040), so
  // even the last serving at .039 m still covers the spoon's heel.
  const sections=[[-.049,.032,.006],[-.033,.017,.023],[-.005,.017,.024],[.029,.039,.012],
    [.062,.066,.008],[.099,.0885,.008],[.133,.102,.011],[.145,.104,.005]]
  const edge=([x,y,w],k)=>[x,y+w*.36*Math.abs(k),w*k]
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i]
    for(const t of [-1,1])p.face(edge(a,0),edge(b,0),edge(b,t),edge(a,t),M.plain,0xf4ebcf,[.81,.91,1,1])
    if(i>3)for(const t of [-1,1]){
      const q=edge(a,t),s=edge(b,t)
      p.face(q,s,[s[0],s[1]-.003,s[2]],[q[0],q[1]-.003,q[2]],M.plain,0x918368)
    }
  }
  p.face([.124,.104,-.008],[.131,.105,-.008],[.134,.106,-.004],[.128,.105,-.003],M.plain,blue)
}

function congee(f,r,h,hot){
  const y=h<7.5?.065:h<8.5?.054:.039
  const rad=y>=.059?.084+(y-.059)*.012/.026:.064+(y-.036)*.02/.023
  disk(f,y,rad,hot?0xddd9b9:0xe1cc9f,M.glass)
  spoon(f)
  f.w.detail(3,()=>{
    flecks(f,r,68,rad-.006,()=>y,[0xf5edce,0xf7e5c3,0xc9ba94,0xe7d7ac],.004,.0018)
    flecks(f,r,13,rad-.009,()=>y+.00027,hot?[0x757a3a,0x747242]:[0xd68b34,0xe1a44d],.005,.0033)
  })
  return y
}

function chopsticks(f,tilt){
  const q=f.child(0,0,0,tilt)
  for(const s of [-1,1]){
    q.bar([-.134,.0911,s*.012],[.108,.09035,s*.008],.0039,M.wood,s<0?0x803f1e:0x975530,6,.003,true)
    q.bar([-.128,.0911,s*.012],[-.121,.0911,s*.0118],.0041,M.plain,0x5d301c,6)
  }
}

function rice(f,r,full){
  const y=full?.063:.02,rad=full?.0858:.0438
  const crown=full?.026:.009
  const at=d=>y+crown*(1-Math.min(1,d/rad))
  const point=(i,k)=>[rad*k*cos(i*TAU/16),at(rad*k),rad*k*sin(i*TAU/16)]
  for(let i=0;i<16;i++){
    const color=full?tint(0xe9dab5,r(.94,1.03)):0x87502d
    f.face(point(i,0),point(i,1),point(i+1,1),point(i+1,1),M.plain,color,[.99,.87,.84,.99])
  }
  f.w.detail(3,()=>{
    flecks(f,r,full?87:31,rad-.005,at,[0xe3d6ad,0xf7edcb,0xefe3c4,0xd4c6a5],.0039,.0017,full?TAU:3.72)
    flecks(f,r,full?7:15,rad-.005,d=>at(d)+.0003,[0x5b6432,0xa13a1a,0xc87a31],.003,.002)
  })
  return y+crown
}

// Slivered mustard stem in red oil. Each curled strip shares its end
// points with the saucer and rises towards the middle of the little heap.
function pickledStem(f,r){
  const h=sidePlate(f,.655)+.00035
  disk(f,h,.052,0x993816,M.glass)
  for(let i=0;i<19;i++){
    const p=f.child(0,h,0,r(0,TAU)),len=r(.023,.044),x=r(-.023,.023)
    const c=tint(i%3?0xc69342:0x877632,r(.82,1.17))
    const w=r(.0022,.004),rise=r(.005,.019)
    const edge=(k,t)=>[x+t*w+.005*sin(PI*k/3+i),.0003+rise*sin(k*PI/3)+w*(t+1)/2,len*(k/1.5-1)]
    for(let k=0;k<3;k++){
      p.face(edge(k,-1),edge(k+1,-1),edge(k+1,1),edge(k,1),M.plain,c,[.78,.86,1.08,.97])
      const a=edge(k,1),b=edge(k+1,1)
      p.face(a,b,[b[0],b[1]-w,b[2]],[a[0],a[1]-w,a[2]],M.plain,tint(c,.71))
    }
  }
  flecks(f,r,13,.049,()=>h,[0xcf4320,0xe1bf7b,0x9f3812],.0027,.0017)
}

function greens(f,r,summer){
  // Thick stalks split at the rib. The smaller leaves darken where the
  // wilted folds touch, while the cut faces of the stalks remain pale.
  const h=sidePlate(f,.672)+.0004
  disk(f,h,.055,0x99824a,M.glass)
  for(let i=0;i<12;i++){
    const a=i*2.399,rad=.031*Math.sqrt(i/12)
    const p=f.child(cos(a)*rad,h,sin(a)*rad,r(0,TAU))
    const w=r(.005,.012),length=r(.017,.028),rise=r(.012,.026)
    const vein=[[0,0,-length],[.003,.72*rise,-length*.3],[.002,rise,.41*length],[-.002,.003,length]]
    const leaf=tint(summer?0x55752e:0x47622d,r(.82,1.26))
    const rim=(j,s)=>{
      const [x,y,z]=vein[j]
      return [x+w*s*(j===0?.42:j===3?.68:1.07),y*(s<0?.87:.76)+.002,z+.002*s]
    }
    for(let j=0;j<3;j++)for(const t of [-1,1]){
      const col=j===0?0xb6ba62:t>0?leaf:tint(leaf,1.3)
      p.face(vein[j],vein[j+1],rim(j+1,t),rim(j,t),M.plain,col,[.91,1.08,.86,.71])
    }
  }
  flecks(f,r,11,.053,()=>h,[0xf0d59a,0x9e2e14],.004,.0022)
}

// Doubled-over slices of twice-cooked pork with a buckled pale edge,
// rendered chili oil, garlic shoots and a few pieces of dry pepper.
function stirFry(f,r,leftovers,summer,print){
  const h=sidePlate(f,1)+.0004
  disk(f,h,.081,0x9b411e,M.glass)
  const slices=leftovers?3:11
  for(let i=0;i<slices;i++){
    const a=(i+.1)*2.4,rad=leftovers?.048:.046*Math.sqrt(i/slices)
    const p=f.child(rad*cos(a),h+.0003,rad*sin(a),r(0,TAU))
    const length=r(.022,.034),width=r(.011,.02),curl=r(.004,.014)
    const lift=leftovers?.003:.019-.012*i/slices
    const color=tint(0xaf4f2a,r(.68,1.16))
    const n=5
    const pt=(j,k)=>{
      const t=j/n,u=Math.abs(t-.5)*2
      return [(t-.5)*2*length+.004*sin(4*k+i+t*3),
        .0002+lift*(1-u*u)+curl*(k+.22)*(.23+.77*u)+.0017*(1+cos(i+7*t)),
        (.27+.73*sin(t*PI))*width*(2*k-1)+.003*sin(i+t*6)]
    }
    const crop=.044*(i%4),du=(1-2*crop)/n,light=.86+.19*cos(2.52*i)
    for(let j=0;j<n;j++){
      for(const [k,l] of [[0,.68],[.68,1]]){
        const band=print&&[print[0]+print[2]*(crop+du*j),print[1]+print[3]*k,print[2]*du,print[3]*(l-k)]
        const shade=k?[1.06,1.11,.98,.89]:[.71,.78,.98,1.04]
        p.face(pt(j,k),pt(j+1,k),pt(j+1,l),pt(j,l),print?M.sign:M.plain,
          print?0xffffff:k?0xdd9255:color,shade.map(b=>b*light),band)
      }
      for(const t of [0,1]){
        const v=pt(j,t),w=pt(j+1,t)
        p.face([v[0],0,v[2]],[w[0],0,w[2]],w,v,M.plain,tint(color,.66),[.51,.53,.95,.97])
      }
    }
  }
  for(let i=0;i<(leftovers?6:22);i++){
    const a=r(0,TAU),rad=r(.026,.059)
    const p=f.child(rad*cos(a),h+.0005,rad*sin(a),PI*.5-a+r(-.86,.86))
    const half=r(.011,.025),w=r(.0025,.006),rise=r(.004,.012)+(leftovers?0:.01)
    const c=i%5===0?0xae3214:i%4===0?0xd1be73:summer?0x72812e:0x426127
    for(let t of [-1,1]){
      p.face([t*half,0,-w],[0,rise,-w*.84],[0,rise+.001,w],[t*half,.0002,w*.66],M.plain,c,[.76,.98,1.09,.87])
      p.face([t*half,0,w*.66],[0,rise+.001,w],[0,rise*.67,w],[t*half,0,w*.22],M.plain,tint(c,.68))
    }
  }
  flecks(f,r,25,.076,()=>h,[0x853413,0xaf3817,0xddaf71],.0028,.0018)
  return h+.022
}

export function homeMeal(table,c,open,steam,signs){
  const h=c.hour,summer=c.month>=4&&c.month<9
  const breakfast=open&&h<9,lunch=open&&h>=11.5&&h<14,dinner=open&&h>=17.5&&h<20.5
  const r=rng(9417+151*c.index+(breakfast?1:lunch?2:3))
  const vessel=table.child(-.352,0,.049,.227)
  const hot=(p,y,radius,weight)=>steam.push({kind:'steam',interior:'home',pos:p.at(0,y,0),
    radius,weight,heat:'bowl',offset:0})
  basin(vessel)
  if(breakfast){
    const y=congee(vessel,r,h,summer)
    pickledStem(table.child(-.345,0,.263,-.168),r)
    if(h<8)hot(vessel,y,.056,.28)
  }else if(lunch||dinner){
    const full=dinner&&h<19.5
    rice(vessel,r,full)
    chopsticks(vessel,full?.448:-.32)
    const dish=table.child(.397,0,.116,.183)
    const y=stirFry(dish,r,!full,summer,cardUV(signs,meatKey))
    if(full)greens(table.child(-.345,0,.263,-.133),r,summer)
    if(dinner&&h<19)hot(dish,y,.063,.32)
  }else{
    const nested=vessel.child(.001,.017,0,-.17)
    basin(nested,0x8d392a,16)
    if(!open||h>=20.5)basin(nested.child(-.001,.017,0,.021),blue,16)
  }
  return !(breakfast||lunch||dinner)
}
