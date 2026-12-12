import { M, clamp, sin, cos, rng, tint } from './math.js'
import { grid } from './humanMesh.js'
import { cartInk } from './doufunaoPrint.js'
import { vat, top, serveVat } from './doufunaoVat.js'
import { dressing, spoonCup, bowlStack, paperCup } from './doufunaoCounter.js'
import { bowl, contact } from './noodlePottery.js'
import { serving, chickenBowl } from './doufunaoFood.js'

function tray(f,seed){
  // Spun blue edge over a shallow pressed enamel tray. Worn areas belong
  // to this tray permanently, but the spilled dressing changes per shift.
  const g=f.child(.093,0,-.289),edge=0x31434b,white=0xd5cbad
  const rings=[[0,.011],[.004,.0134],[.008,.015],[.015,.018],
    [.0167,.0186],[.0174,.017],[.0163,.0156],[.008,.011]]
  const place=(k,row)=>{
    const [y,r]=rings[row],corner=Math.floor(k/5)
    const a=(corner+k%5/4)*Math.PI*.5
    const x=(corner===0||corner===3?.296:-.296)+r*cos(a)
    const z=(corner<2?.079:-.079)+r*sin(a)
    return [x,y,z]
  }
  for(let i=0;i<20;i++){
    const next=(i+1)%20
    for(let j=1;j<rings.length;j++){
      const rim=j>3&&j<7
      g.face(place(i,j-1),place(next,j-1),place(next,j),place(i,j),
        j===5?M.glass:M.plain,rim?edge:white,j===7?[.74,.71,.81,.86]:[.87,.94,1.09,1])
    }
    g.face([0,.008,0],place(i,7),place(next,7),place(next,7),M.plain,white,[1,.89,.876,.876])
  }
  g.w.detail(3,()=>{
    const rand=rng(seed),chip=rng(4907)
    for(let j=0;j<54;j++){
      const x=rand(-.29,.29),z=rand(-.08,.08)
      if(j%3){
        const d=rand(.001,.004),y=.00823+.00011*sin(j)
        g.face([x-d,y,z],[x,y,z-d],[x+d,y,z],[x+d*.712,y,z+d*.75],
          M.plain,tint(j%5?0x914011:0x455920,rand(.79,1.29)))
      }else{
        const x=chip(-.271,.25),s=j%2?-1:1,d=chip(.0037,.029)
        const p=(k,v)=>[x+d*k,.015+v*.00212,s*(.01827+.00057*v+.079)]
        g.face(p(0,.43),p(.632,.22),p(1,.89),p(.31,.76),M.plain,j%4?0x877054:0xb59568)
      }
    }
    for(const x of [-.208,.161]){
      for(let k=0;k<20;k++){
        if(k%5===0||rand()<.17)continue
        const a=k*.312,b=a+rand(.28,.312)
        const at=(t,r)=>[x+cos(t)*r,.00819,.004+sin(t)*r]
        g.face(at(a,.052),at(b,.0521),at(b,.049),at(a,rand(.047,.051)),M.plain,k%3?0xb7a782:0xae9e79)
      }
    }
  })
}

function handTowel(f){
  const g=f.child(-.412,0,-.298,-.054)
  g.box(0,.006,0,.233,.012,.132,M.cloth,0x9c8a6d)
  const p=(i,j)=>{
    const t=i*.51,v=j*.43
    const y=.022+.0018*cos(2*t+v)+.009*Math.abs(sin(3*v+t*.77))
    return [(i-6)*.019+.004*cos(v),y,(j-4)*.016+.006*sin(t+v)]
  }
  for(let j=0;j<8;j++)for(let i=0;i<12;i++){
    const col=i===1||i===4?0x4f615e:j===6?0x9b654f:0xc9b995
    const wet=(i,j)=>1-.23*Math.exp(-.237*((i-9.7)**2+(j-6.1)**2))
      -.31*Math.exp(-.34*((i-2)**2+(j-1.2)**2))+.042*sin(i*3.7+2*j)
    g.face(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),M.cloth,col,
      [wet(i,j),wet(i+1,j),wet(i+1,j+1),wet(i,j+1)])
    if(i!==0&&i!==11&&j!==0&&j!==7)continue
    function hem(a,b){
      g.face([a[0],.006,a[2]],[b[0],.006,b[2]],b,a,M.cloth,col,[.47,.44,.98,.96])
    }
    if(!i)hem(p(i,j),p(i,j+1))
    if(i===11)hem(p(i+1,j),p(i+1,j+1))
    if(!j)hem(p(i,j),p(i+1,j))
    if(j===7)hem(p(i,j+1),p(i+1,j+1))
  }
}

function servingSpoon(f){
  const g=f.child(0,-.00335,0,.96)
  const curve=[[.021,.055,.002],[.028,.05,.014],[.046,.048,.017],
    [.059,.061,.012],[.068,.069,.006],[.076,.073,.005],[.128,.106,.0058],
    [.141,.115,.008],[.147,.118,.005],[.149,.119,.001]]
  grid(g,6,curve.length-1,M.plain,0xe5e4d4,(u,v,i,j)=>{
    const [z,y,w]=curve[j],x=(u*2-1)*w
    return [x,y+(u*2-1)**2*w*.62,z,.861+.116*cos(u*3+v)]
  },false,[0,1,0])
  for(const s of [-1,1])for(let i=1;i<curve.length;i++){
    const p=([z,y,w])=>[s*w,y+w*.62,z]
    g.bar(p(curve[i-1]),p(curve[i]),.00086,M.plain,0xece7cd,4)
  }
}

function spill(f,remaining,seed){
  const rand=rng(seed+77)
  const ring=(t,r)=>[.174+r*cos(t),.00033,.159+r*sin(t)]
  for(let j=0;j<27;j++){
    if(j%6===1)continue
    const t=j*.226,d=.041+.0013*sin(2*t)
    f.face(ring(t,d),ring(t+.227,d),ring(t+.227,d-.0032),ring(t,d-.002),
      j%4?M.metal:M.glass,j%4?0x716451:0x7e6b54)
  }
  for(let i=0;i<17+32*(1-remaining);i++){
    const t=rand(-3,3),d=rand(.083,.156)
    const x=.067+d*cos(t),z=.011+d*sin(t),r=rand(.00065,.0034)
    const at=(a,b)=>[x+r*a,.00041,z+r*b]
    f.face(at(-1,-.4),at(.64,-.91),at(1,.71),at(-.84,.653),M.plain,
      i%3?0x8c3911:0xad6431)
  }
}

function openCounter(f,c,ink,remaining,seed,steam){
  const rand=rng(seed),busy=c.hour>=7&&c.hour<9.5
  const greens=(c.temp??20)<=22||c.index%4===0
  const meat=remaining>.32&&c.index%5===1
  spill(f,remaining,seed)
  dressing(f,ink,remaining,seed,greens)
  spoonCup(f)
  bowlStack(f,4+Math.floor(remaining*12),ink)
  handTowel(f)
  tray(f,seed)
  const served=(x,seasoned,offset)=>{
    const g=f.child(x+rand(-.011,.011),.008,-.289+rand(-.006,.006),rand(-.38,.38))
    paperCup(g,ink,seasoned?28:24)
    serving(g.child(0,.057,0),.067,ink,seed+offset*17,seasoned,greens,meat)
    if(seasoned)servingSpoon(g)
    steam.push({pos:g.at(0,.069,0),radius:.057,weight:.27,heat:'bowl',offset})
  }
  served(.068,true,0)
  if(busy)served(.276,false,8)
  if(remaining>.32){
    const spare=f.child(-.12,.008,-.291,.061)
    if(meat){
      contact(spare,0,.00072,0,.034,0x988e77)
      bowl(spare,0,0,0,.069,'blue',.2,.137,18)
      chickenBowl(spare,seed,ink)
    }else paperCup(spare,ink)
  }
}

function packed(f){
  // A tied cloth hangs over three rinsed containers. Sample the envelope
  // over each rim and let the sides fall under their own weight.
  const g=f.child(.312,0,.003)
  const hemp=0x8a7951
  const bowls=[[-.121,.103,.128,.161],[.148,.148,.084,.203],[.063,-.137,.124,.116]]
  g.box(0,.023,0,.542,.046,.603,M.wood,0x5c4633)
  const width=20,depth=18
  function pt(i,j){
    const u=i/width,v=j/depth
    const x=.582*(u-.5)+.006*sin(15*v+u),z=.648*(v-.5)+.004*cos(34*u+.29*v)
    let y=.073
    for(const [a,b,r,h] of bowls){
      const k=Math.hypot(x-a,z-b)/r
      y=Math.max(y,h-.058*Math.max(0,k-.81)**1.28)
    }
    return [x,y+.005*sin(28*u+9*v)+.004*cos(32*v+6*u),z]
  }
  const edge=([x,y,z])=>[x*1.071+.009*sin(73*z),
    .019+.006*sin(61*x+32*z)+.004*cos(45*x-48*z),z*1.106+.009*cos(62*x)]
  for(let i=0;i<width;i++)for(let j=0;j<depth;j++){
    const col=[0x3f5f6c,0xa9b5ae,0x879998,0xc2c3a8,0x895b44,0xabb2a7,0x527480,0x47717d][i%8]
    const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1)
    g.face(a,b,c,d,M.cloth,col)
    const side=(a,b)=>g.face(edge(a),edge(b),b,a,M.cloth,col,[.61,.58,.944,1])
    if(!i)side(a,d)
    if(!j)side(a,b)
    if(i===width-1)side(b,c)
    if(j===depth-1)side(c,d)
  }
  for(const i of [5,15]){
    const a=pt(i,0),b=pt(i,depth)
    for(let j=0;j<depth;j++)g.bar(pt(i,j),pt(i,j+1),.0031,M.cloth,hemp,4)
    g.bar(edge(a),a,.0033,M.cloth,hemp,4)
    g.bar(edge(b),b,.0033,M.cloth,hemp,4)
  }
}

export function doufunaoStock(f,c,open,signs,steam=[]){
  const index=c.index??0,half=Math.floor(c.hour*2)
  const seed=37609+index*101+half
  const remaining=clamp(1-(half-12)*.107+.034*sin(index*.53),.082,1)
  f.w.detail(1,()=>{
    const ink=open?cartInk(f,signs):null
    serveVat(vat(f),open,remaining,seed,steam,ink)
    const surface=f.child(0,top,0)
    if(open)f.w.detail(2,()=>openCounter(surface,c,ink,remaining,seed,steam))
    else packed(surface)
  })
}
