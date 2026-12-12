import { M, PI, TAU, cos, sin, tint, rng, clamp, floor, max, sqrt } from './math.js'
import { grid } from './fruitSurface.js'
import { bowl, contact } from './noodlePottery.js'
import { cylinder, turned } from './interiorProps.js'
import { ticket } from './marketInk.js'

const tubs=[[.224,.153,.188,.207],[.646,.151,.184,.186]]
const dishes=[[-.606,-.225,.122],[-.225,-.183,.137],[.159,-.235,.113],[.583,-.209,.135]]

// An inverted ceramic cup seats in the water channel. The broad shoulder
// has a darker foot ring, combed horizontal lines and uneven oxide glaze.
function crock(g,R,H,col,seed){
  const r=rng(seed),n=48
  const profile=[
    [0,.616,.42],[.036,.642,.55],[.081,.677,.58],[.198,.817,.76],
    [.331,.938,.91],[.473,1,1],[.601,.957,1.08],[.679,.817,1.03],
    [.736,.565,.878],[.757,.496,.829],[.788,.483,.66],
    [.797,.662,.85],[.826,.697,.93],[.869,.701,1.12],[.875,.668,1.18],
    [.866,.634,.97],[.823,.613,.87],[.819,.441,.73],[.891,.412,.74]
  ]
  const p=(a,y,k,extra=0)=>{
    const u=(k*(1+.007*cos(4*a+seed)+.004*cos(8*a+11*y))*R)+extra
    return [u*cos(a),H*(y+.0027*sin(a*5)*y),u*sin(a)]
  }
  grid(g,n,profile.length-1,M.stoneware,col,(u,v,i,j)=>{
    const [y,k,b]=profile[j],a=u*TAU
    const glaze=.84+.11*cos(3*a+seed)+.095*cos(6*a+y)+.13*max(0,cos(8*a+1.05))**8
    return [...p(a,y,k),b*glaze,tint(j===0?0xa16745:col,r(.956,1.054)),null,u,y]
  },true)
  cylinder(g,0,H*.82,0,R*.63,H*.031,0x513924,M.stoneware,n,R*.638)
  const ring=(y,k,h,c)=>cylinder(g,0,H*y,0,R*k,h,c,M.stoneware,n,R*k,false)
  for(const [y,k] of [[.471,1.01],[.647,.886],[.661,.858],[.763,.508]])ring(y,k,.0059,tint(col,1.37))
  turned(g,0,0,0,[[.846,.481,.68],[.884,.458,.89],[.947,.353,1.06],
    [.97,.283,.99],[.969,.153,.74],[.983,.136,.85],[.991,.17,1.11],[1,.154,.87],[1,.001,1]]
    .map(([y,k,b])=>[y*H,k*R,b]),tint(col,1.152),M.stoneware,n)
  g.w.detail(2,()=>{
    for(let j=0;j<99;j++){
      const a=r(-PI,0),v=floor(r(2,8)),w=r(.003,.042)
      const [h,k]=profile[v],[y,s]=profile[v+1]
      const q=(i,t)=>p(a+w*i,h+(y-h)*t,k+(s-k)*t,.0012)
      g.face(q(.5,r(.06,.473)),q(1,.82),q(.768,.96),q(0,.84),M.stoneware,
        j%7===0?0x926139:tint(col,r(.785,1.601)))
    }
    for(let j=0;j<24;j++){
      const a=r(-3,0),th=r(.009,.078)
      g.face(p(a,.853,.706),p(a+th,.866,.705),p(a+.042,.872,.668),p(a,.869,.615),
        M.plain,tint(0xc69b6c,r(.51,.846)))
    }
  })
  const neck=R*.512
  for(const y of [.759,.768,.772])ring(y,.515,.0042,0xa97f47)
  if(R>.2){
    const a0=4.062
    const tag=(u,v)=>{
      const t=a0+.173*u+.062*v
      const k=R*(.572+.428*v+.071*sin(PI*v))
      return [k*cos(t),H*(.765-.159*v),k*sin(t)]
    }
    for(let i=0;i<5;i++){
      const a=i/5,b=(i+1)/5
      g.face(tag(-1,a),tag(1,a),tag(1,b),tag(-1,b),M.cloth,
        i%2?0x8d3220:0x963e23,[.864,.95,.91,.834])
    }
    const knot=tag(0,.035)
    g.bar(knot,[-.089,H*.75,-.098],.019,M.cloth,0x8f3624,6,.01,1)
  }
  g.wire([-.029,H*.769,-neck],[-.048,H*.724,-R*.617],.008,.0031,0x9b6d35,4)
  g.wire([-.029,H*.769,-neck],[-.001,H*.693,-R*.811],.019,.0033,0x886536,6)
}

function cooper(f,R,H,phase){
  const n=23,r=rng(phase)
  const p=(i,h,k=0)=>{
    const a=TAU*i/n,q=R*(.854+.146*h)+k
    return [q*cos(a),H*h,q*sin(a)]
  }
  for(let i=0;i<n;i++){
    const c=tint(phase%2?0xb48249:0x89623d,r(.813,1.11))
    f.face(p(i,0),p(i+1,0),p(i+1,1),p(i,1),M.wood,c,[.496,.613,1,.944])
    f.face(p(i,.11,.001),p(i+.056,.11,.001),p(i+.056,1,.001),p(i,1,.001),M.wood,0x5b412f)
    f.face(p(i,1),p(i+1,1),p(i+1,1,-.013),p(i,1,-.013),M.wood,tint(c,1.149))
    f.face(p(i,1,-.013),p(i+1,1,-.013),p(i+1,.534,-.013),p(i,.534,-.013),M.wood,tint(c,.81))
    for(const y of [.122,.803]){
      f.face(p(i,y,.003),p(i+1,y,.003),p(i+1,y+.069,.003),p(i,y+.069,.003),
        M.metal,0x423931,[.69,.83,1.023,.976])
      if(i%5===1)f.bar(p(i,y+.03,.002),p(i,y+.03,.007),.005,M.metal,0x695a49,5,.005,1)
    }
  }
  cylinder(f,0,H*.539,0,R*.876,.002,0x6c442c,M.wood,n)
}

export function pickleFrame(f,s){
  const top=f.child(0,s.height,0)
  crock(top.child(-.621,0,.123,-.09),.23,.598,0x73381b,26831)
  crock(top.child(-.183,0,.153,.082),.182,.467,0x482717,21651)
  for(let i=0;i<tubs.length;i++){
    const [x,z,r,h]=tubs[i]
    cooper(top.child(x,0,z),r,h,1471+i)
  }
  const post=top.child(.45,0,.331,.062)
  post.box(0,.335,0,.027,.676,.021,M.wood,0x79543b)
  post.box(0,.513,-.018,.209,.043,.022,M.wood,0x674a2d)
  ticket(post.child(0,.523,-.026),'pickle',.219,.354,-.027,.017,46873)
  for(const y of [.593,.649])post.box(.001,y,-.013,.032,.01,.016,M.wood,0x8d6a41)
  f.w.detail(2,()=>{
    const drips=rng(811)
    for(let i=0;i<164;i++){
      const x=drips(-.793,.82),z=drips(-.319,.277),l=drips(.002,.016),d=drips(.001,.058)
      top.face([x-l,.0009,z],[x,.0009,z-.003],[x+l,.0009,z],[x,.0009,z+d],
        M.wood,i%8===0?0x783414:i%6?0x5b381a:0x9c6c42,[.784,.817,.91,.876])
    }
    // Stacked bamboo serving chopsticks hang off the rear beam.
    const q=top.child(-.385,-.304,.335,.013)
    q.box(0,0,0,.176,.146,.085,M.wood,0x805331)
    for(const side of [-1,1])q.box(side*.059,.13,.023,.017,.221,.011,M.metal,0x5b4839)
    for(let i=0;i<10;i++)q.bar([.006*i-.033,0,0],[.009*i-.061,.255,.024],.005,M.wood,0x9d6b3c,6,.005,1)
  })
}

const mixes={
  radish:[0xb3653e,0xf4c394,0xf2a981,0xffdaac,0xd58263,0xd98458],
  pepper:[0x79230c,0xb62c0d,0xd83517,0x9c150b,0xd94a1a,0xb22811],
  beans:[0x565329,0x768034,0x889339,0x888134,0x725329,0x5e7028],
  mustard:[0x68260e,0xbe6728,0xd58738,0x802b0c,0xa93711,0xcc7b47]
}

function brine(g,z,r,h,kind,seed,full){
  const rand=rng(seed),colors=mixes[kind],bean=kind==='beans',pepper=kind==='pepper'
  const m=full?26:18,rows=full?9:7
  const height=(x,y)=>{
    const s=clamp(1-(x*x+y*y)/(r*r))
    const piles=.71+.233*cos(x*33+seed)*sin(y*41+seed)+.091*sin(x*72-y*19)
    return z+h*s**.711*piles+.0021*sin(x*109+seed)*cos(132*y)
  }
  // Salt water is visible in the shallow ring around the day's mound.
  cylinder(g,0,z-.003,0,r+.002,.004,colors[0],M.glass,m)
  grid(g,m,rows,M.skin,colors[0],(u,v)=>{
    const d=r*max(.001,v),a=TAU*u,x=d*cos(a),y=d*sin(a)
    return [x,height(x,y),y,rand(.568,.807),colors[floor(rand(0,colors.length))]]
  },true)
  g.w.detail(1,()=>{
    const n=full?184:73
    for(let j=0;j<n;j++){
      const a=2.3985*j,d=r*.821*sqrt(j/n)
      const x=d*cos(a),y=d*sin(a),theta=rand(0,TAU),c=cos(theta),s=sin(theta)
      const color=bean&&j%13===2?0xb92e11:colors[1+floor(rand(0,colors.length-1))]
      const stripe=rand()<.52
      const w=bean?.0065:pepper?.011:kind==='mustard'?rand(.004,.009):rand(.008,.014)
      const length=rand(.014,full?.033:.024),bend=rand(-.012,.014),lift=rand(.003,.009)
      const p=(i,k,l)=>{
        const u=length*i,v=bend*(1-i*i)+w*k*(pepper?.946-.46*i:1)
        const X=x+c*u-s*v,Y=y+s*u+c*v
        return [X,height(X,Y)+w*l*(1.147-.866*i*i)+lift*max(0,1-i*i),Y]
      }
      if(bean||pepper){
        const body=pepper&&j%5===2?0x7b8628:color
        for(let i=-2;i<2;i++){
          const a=i*.5,b=a+.5
          for(const k of [-1,1])g.face(p(a,k,.01),p(b,k,.02),p(b,0,.903),p(a,0,.94),
            M.skin,body,k>0?[.64,.72,1,.87]:[.8,.89,1.31,1.23])
        }
        if(pepper)g.bar(p(-.953,0,.109),p(-1.21,.2,.01),.0021,M.plain,0x656325,4)
      }else{
        const peel=kind==='radish'&&stripe?0xc23522:tint(color,.774)
        for(const side of [-1,0]){
          g.face(p(side,-1,.354),p(side+1,-1,.284),p(side+1,1,.495),p(side,1,.507),M.skin,color,[.84,1.17,.963,1])
          g.face(p(side,-1,-.186),p(side+1,-1,-.273),p(side+1,-1,.284),p(side,-1,.354),M.skin,peel)
          g.face(p(side,1,.507),p(side+1,1,.495),p(side+1,1,-.317),p(side,1,-.135),M.skin,tint(color,.655))
        }
      }
      if(j%3!==2){
        const q=p(.083,.089,bean||pepper?.981:.547)
        const k=j%4?.0023:.005
        g.face([q[0]-k,q[1],q[2]],[q[0],q[1]+.0006,q[2]-.0017],
          [q[0]+k,q[1],q[2]],[q[0],q[1]+.001,q[2]+.002],M.plain,
          j%4?0xf8db88:j%8===0?0x547535:0xbe230f)
      }
    }
  })
}

function pincers(g){
  const steel=0xabb2a5
  for(const t of [-1,1]){
    const a=[t*.028,0,0],b=[t*.007,.19,.148]
    g.bar(a,b,.0064,M.glass,steel,6,.0084)
    g.bar([a[0],.011,.004],[a[0],-.016,-.013],.013,M.metal,0x898879,6,.012,1)
    g.bar([t*.012,.136,.101],b,.01,M.wood,0x7d4d26,6,.01)
  }
  g.bar([-.008,.19,.148],[.008,.19,.148],.009,M.metal,steel,5)
}

export function pickleStock(f,c,remaining,open){
  const early=c.hour<10.5,hot=c.month>=4&&c.month<=8
  const selection=hot?['radish','beans','pepper','mustard']:['mustard','radish','beans','pepper']
  for(let j=0;j<tubs.length;j++){
    const [x,z,r,h]=tubs[j],g=f.child(x,0,z)
    if(!open){
      cylinder(g,0,h,0,r,.019,0xa67543,M.wood,24,r-.009)
      for(const x of [-.064,.074])g.box(x,h+.027,0,.029,.024,r*1.57,M.wood,0x825638)
      continue
    }
    const kind=selection[j]
    const surface=h-.033+remaining*.021
    brine(g,surface,r-.019,.012+.025*remaining,kind,1571+j+349*c.index,true)
    pincers(g.child(.068,surface+.012,-.043,j?.805:-.145))
  }
  if(!open)return
  for(let j=0;j<dishes.length;j++){
    const [x,z,r]=dishes[j],g=f.child(x,0,z,(j-2)*.17)
    contact(g,0,.001,0,r*.66,0x63482f)
    const kind=selection[(j+2)%4]
    const enamel=j===0||j===3
    const y=bowl(g,0,.001,0,r,enamel?'cream':'blue',.202,1+j*2.48)
    brine(g,y-.012,r*.907,(early?.019:.01)+.011*remaining,kind,821+j+c.index*79,false)
    if(j===1||j===3)for(const s of [-1,1]){
      g.bar([.038+s*.006,y-.012,.024],[.094+s*.013,y+.18,.138],.0036,M.wood,0x8a582c,5,.005,1)
    }
  }
}
