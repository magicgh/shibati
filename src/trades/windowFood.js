// One small baking window at the bend and four other breakfast counters.
// Ordinal is assigned by the address register in tenants.js. The written
// menu and the display goods are kept together here.
import { M, TAU, sin, cos, rng, tint } from '../math.js'
import { lining, shelf, ticket } from './windowWork.js'
import { enamel } from './windowGoods.js'

const bamboo=0xae824c,steel=0x736c59
const slips=[['芝麻','椒盐'],['花卷','白面','馒头'],['麦粑','白糖'],['热油茶','馓子'],['椒盐','麻辣']]

function tagRail(f,w,labels){
  const size=Math.min(.141,w*.167),height=.213
  f.bar([-w*.498,1.861,-.107],[w*.498,1.861,-.107],.009,M.metal,steel,5)
  for(let i=0;i<labels.length;i++){
    const x=w*(i+.5-labels.length*.5)*.226,q=f.child(x,1.648+.016*sin(i*2.39),-.137,.076*sin(x*3.178))
    q.box(0,0,.006,size+.009,height+.013,.008,M.wood,0x86633f,.94,1)
    q.sign(0,0,0,size,height,labels[i],i===1?0xdacba0:0xd6b36b,i===0?0x782320:0x352921,'vertical')
    for(let s of [-1,1]){
      const a=[size*.29*s,.103,.005]
      q.bar(a,[0,1.861-q.y+f.y,.03],.0019,M.cloth,0x806338,3)
      q.panel(a[0],.095,-.001,.006,.008,M.metal,0x61432b)
    }
  }
}

// The cabinet only holds the front half of a large bamboo basket.
// Relative to the groove the exposed depth is 128 mm, enough to see
// its open top beneath the lower menu cards without passing the glass.
function steamer(f,r,h,col,k){
  const rim=(i,y,a)=>[a*cos(i*TAU/20),y,-a*sin(i*TAU/20)]
  const at=(i,j)=>{
    const [a,y]=[[r,0],[r+.002,.011],[r,h-.01],[r+.001,h],[r-.011,h]][j]
    return rim(i,y,a)
  }
  for(let i=0;i<10;i++){
    for(let j=0;j<4;j++)f.face(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),M.wood,tint(col,[.745,1.0,.81,1.32][j]))
    if(k)f.face(at(i,4),at(i+1,4),[0,h-.01,0],[0,h-.01,0],M.plank,0x695039)
  }
  for(const s of [-1,1]){
    const g=f.child(s*r*.44,h*.5,-r*.912,-s*.458)
    g.panel(0,0,-.002,.022,h*.956,M.plank,0xc7a366)
    g.panel(0,0,-.003,.012,.016,M.metal,0x725934)
  }
}

function cake(f,radius,tone,seed,toasted){
  const n=12,r=rng(seed)
  // Each round is resting on its edge in the sloping cooling rack.
  const rim=(i,k)=>{
    const a=TAU*i/n,x=radius*(1+.031*sin(3*a+seed)+.021*cos(5*a))
    const d=k===0?1:k===1?.944:.784
    const y=d*x*cos(a)
    return [d*x*sin(a),y,.223*y-[0,.012,.018][k]]
  }
  for(let i=0;i<n;i++){
    const c=tint(tone,.88+.135*sin(i*1.43+seed))
    f.face(rim(i,0),rim(i+1,0),rim(i+1,1),rim(i,1),M.cloth,tint(c,.789))
    f.face(rim(i,1),rim(i+1,1),rim(i+1,2),rim(i,2),M.cloth,tint(c,1.11))
    f.face(rim(i,2),rim(i+1,2),[0,0,-.022],[0,0,-.022],M.cloth,c)
  }
  f.w.detail(2,()=>{
    for(let i=0;i<(toasted?17:7);i++){
      const t=r(0,TAU),a=r(.009,radius*.702)
      const s=toasted&&i%4?.0016:r(.0021,.0052)
      const x=a*sin(t),y=a*cos(t),z=.223*y-.0229+.004*a/(radius*.784)
      f.face([x-s,y,z],[x,y-s*1.17,z-s*.26],[x+s,y,z],[x,y+s*1.37,z+s*.29],
        M.cloth,toasted&&i%4?0xe7c893:tint(tone,.529))
    }
  })
}

// Enamel bowls fit one inside another at the foot of the oil-tea window.
function teaBowl(f){
  enamel(f,0xe5dbb9,false,1,0xc99554)
  for(let i=0;i<7;i++){
    const t=i*3.7,x=.026*sin(t),z=.026*cos(t)
    f.bar([x-.021,.054+i*.002,z-.018],[x+.018,.056+i*.002,z+.017],.004,M.cloth,i%3?0xd5a252:0xbb7935,4)
    f.floor(z,.055,x,.013,.008,M.cloth,0x59733a)
  }
}

function tea(f,w,side,r){
  shelf(f,w,1.173,0x876344)
  const n=Math.max(2,Math.floor(w/(side<0?.278:.209)))
  for(let i=0;i<n;i++){
    const x=(w-.084)*((i+.5)/n-.5)
    if(i%2===0){
      enamel(f.child(x,.84,-.115),0xded9bc,false,3+i%5)
      if(i%4===0)teaBowl(f.child(x,1.173,-.115))
    }else{
      const g=f.child(x,.84,-.109)
      g.bar([0,0,0],[0,.213,0],.051,M.glass,0x71513c,9,.059,1)
      for(let j=0;j<6;j++)g.bar([.021*cos(j),.21,.022*sin(j)],[.036*cos(j),r(.265,.29),.032*sin(j)],.004,M.wood,bamboo,4)
      const t=f.child(x,1.173,-.118)
      t.bar([0,0,0],[0,.082,0],.057,M.stoneware,0x5c3724,10,.067,1)
      t.bar([0,.082,0],[0,.107,0],.067,M.stoneware,0x78482b,10,.041,1)
      t.bar([0,.108,0],[0,.109,0],.037,M.cloth,0x8a2f16,9,.037,1)
    }
  }
  if(side<0)ticket(f,-w*.188,'garlic',.351,181)
  else tagRail(f,w,slips[3])
}

function bakery(f,w,ordinal,side){
  lining(f,w,ordinal===3?M.tile:ordinal===1?M.plank:M.peel,ordinal===3?0x95a198:0xae916a,ordinal*17)
  const r=rng(98371+ordinal*677+side*144)
  f.w.detail(1,()=>{
    if(ordinal===3)return tea(f,w,side,r)
    const sides=ordinal===4&&side<0
    tagRail(f,w,sides?['锅盔','五香']:slips[ordinal])
    if(ordinal===1){
      shelf(f,w,.899)
      const n=Math.floor((w-.041)/.291)
      for(let i=0;i<n;i++){
        const x=(w-.041)*((i+.5)/n-.5),height=Math.floor(r(1,5))
        for(let j=0;j<height;j++){
          const t=f.child(x,.899+.122*j,-.045)
          steamer(t,.137,.122,tint(bamboo,r(.89,1.17)),j===height-1)
        }
      }
      return
    }
    const size=ordinal===4?.091:ordinal===2?.068:.079
    const rows=ordinal===2?2:3
    const count=Math.max(2,Math.floor((w-.082)/(size*2.35)))
    for(let i=0;i<rows;i++){
      const y=.868+i*(size*2.07+.049)
      shelf(f,w,y,ordinal===0?0x94714c:0x805e43)
      f.box(0,y+.029,-.171,w,.021,.012,M.metal,steel,.93,9)
      for(let j=0;j<count;j++){
        if((j+i+ordinal)%7===5&&i>0)continue
        const x=(w-.079)*((j+.5)/count-.5)+r(-.009,.009)
        const radius=r(.909,1.046)*size
        const g=f.child(x,y+radius,-.111,r(-.107,.117))
        cake(g,radius,tint(ordinal===2?0xd1b17c:sides?0xb47942:0xcd8b45,r(.89,1.069)),i*97+j*144+ordinal,ordinal!==2)
      }
    }
  })
}

export { bakery }
