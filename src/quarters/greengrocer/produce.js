import { M, PI, TAU, sin, cos, floor, tint, rng, clamp, max } from '../../math.js'
import { settle } from './settle.js'
import { melons, pile, contact } from '../../fruitBasket.js'
import { colorMix } from '../../humanMesh.js'
import { stations } from './stall.js'
import { artworkUV } from './ink.js'
import { butcher } from './stock.js'
import { greens, heap, scallions } from './vegetables.js'

function fruit(f,month,seed,fill){
  const pumpkin=month>=7&&month<10
  const tomato=month>=3&&month<7
  const shape=pumpkin?.757:tomato?.906:.853
  // Heavy gourds sit side by side in the shallow hamper. Generate the full
  // bottom layer before removing sold pieces, so neighbours stay in place.
  const all=pumpkin?melons(.457,.457,.109,shape,4,seed).slice(0,Math.ceil(fill*4)):
    pile(.522,.522,.052,shape,Math.ceil(fill*18),seed,true)
  const settled=[]
  for(const item of all){
    const r=rng(item.seed)
    const yaw=r(-PI,PI)
    const base=pumpkin?colorMix(0x687139,0xcb8331,r(.06,.92)):tomato?colorMix(0xaa3924,0xe07a44,r()):colorMix(0x869043,0xd68e34,r(.19,1))
    const rad=item.r,n=pumpkin?21:7,rows=pumpkin?6:4
    const g=settle(f,settled,item.x,item.z,yaw,n,rows,(u,v,i,j)=>{
      const t=TAU*u,a=PI*(v-.5),dx=cos(t),dz=sin(t),dy=sin(a)
      const rib=pumpkin?.069*cos(t*7):.024*cos(t*3)
      const k=rad*max(.009,cos(a))*(1+rib)
      const color=pumpkin?tint(base,1+rib*2):colorMix(base,0xe1be66,r(.016,.13))
      const shade=contact(item,dx*cos(a),dy,dz*cos(a))
      return [dx*k,rad*shape*dy*(j===rows?.879:1),dz*k,shade*(.84+.145*dy),color]
    })
    const y=shape*rad*.842
    if(pumpkin)g.bar([0,y,0],[.004,y+.049,.008],rad*.118,M.wood,0x735b3d,4,rad*.079,1)
    else for(let j=0;j<3;j++){
      const a=j*TAU/3
      const tip=(a,k)=>[cos(a)*k,y+.002,sin(a)*k]
      g.face(tip(a,.004),tip(a+.481,.016),tip(a+1.71,.004),[0,y+.007,0],M.ficus,0x51652e)
    }
  }
}

export function trade(f,seed,c,signs){
  const stock=seed^Math.imul(c.index+387,231913)
  const hour=floor(c.hour*2)/2
  const fill=clamp(1.032-(hour-7)*.068,.203,1)
  const uv=artworkUV(f,signs,true)
  const [left,centre,low,back,meat]=stations.map(p=>f.child(...p))
  const warm=c.month>=3&&c.month<9
  f.w.detail(1,()=>{
    if(hour<17)butcher(f,meat,stock,clamp((17-hour)*.113,.19,1),uv)
    // Sockets are fixed to the market rail, the bulb is lit at the stall only.
    f.bar([.911,2.356,-.367],[.911,2.155,-.367],.005,M.plain,0x3f3325,4)
    f.bar([.911,2.155,-.367],[.911,2.113,-.367],.02,M.metal,0x62533f,6)
    f.bar([.911,2.113,-.367],[.911,2.057,-.367],.02,M.light,0xf6d69c,7,.034,1)
    if(uv){
      centre.panel(.182,-.047,-.344,.26,.084,M.sign,0xffffff,.98,uv('tag'))
      centre.panel(.169,-.025,-.346,.012,.011,M.metal,0x57483c)
    }
  })
  f.w.detail(2,()=>{
    greens(centre,stock,fill,false)
    heap(low.child(0,.028,0),'radish',Math.ceil(8*fill),stock+18,true)
    fruit(left.child(0,.064,0),c.month,stock+74,fill)
    greens(back.child(-.397,0,.023),stock+58,fill,true)
    const kind=warm?(c.index%2?'eggplant':'cucumber'):'carrot'
    heap(back.child(.382,.002,.067),kind,Math.ceil(8*fill),stock+313)
    if(hour<15.5)scallions(back.child(.269,0,-.309,.071),stock)
  })
}
