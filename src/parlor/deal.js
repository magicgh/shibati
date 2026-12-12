import { M, PI, floor, rng, tint } from '../math.js'
import { cardUV } from '../inkAtlas.js'
import { deckKey } from './faces.js'

// Repeatable snapshots of a round, from a single physical pack. A loose
// scatter of random faces could give several players the same four tiles.
export function deal(seed){
  const r=rng(seed)
  const stock=Array.from({length:108},(_,i)=>i%27)
  for(let k=stock.length-1;k>0;k--){
    const i=floor(r(0,k+1)),v=stock[k]
    stock[k]=stock[i];stock[i]=v
  }
  const seats=Array.from({length:4},()=>{
    const hand=stock.splice(0,13),count=[0,0,0]
    for(const n of hand)count[floor(n/9)]++
    return {hand,discard:[],suit:count.indexOf(Math.min(...count))}
  })
  const start=floor(r(0,4))
  const count=floor(r(12,28))
  for(let i=0;i<count;i++){
    const {hand,suit,discard}=seats[(start+i)%4]
    hand.push(stock.pop())
    const value=n=>{
      if(floor(n/9)===suit)return r(0,1)
      let weight=1+r(0,.48)
      for(const j of hand)if(floor(j/9)===floor(n/9)){
        const gap=Math.abs(n-j)
        weight+=gap===0?1:gap===1?.67:gap===2?.38:0
      }
      return weight
    }
    const weights=hand.map(value),k=weights.indexOf(Math.min(...weights))
    discard.push(hand.splice(k,1)[0])
  }
  for(const seat of seats)seat.hand.sort((a,b)=>a-b)
  return {seats,stock,start}
}

const half=.0154,side=.0212,thickness=.022,pitch=.03147
const white=0xeee4cd
const bevel=.00153

// Local tile convention: writing faces -z, top of each glyph at +y.
// A prone tile is the identical mould turned a quarter turn about x.
function tile(f,back,pose,atlas,id,shade){
  const p=(x,y,t)=>pose===0?[x,y+side,t-thickness*.5]:
    pose===1?[x,thickness-t,y]:[x,t,-y]
  if(pose===-1){
    // Walls are viewed edge-on, with the lower face always concealed.
    f.box(0,.0077,0,2*half,.0154,2*side,M.plain,white,[.60,.62,.97,.97],6)
    f.box(0,.0187,0,2*half,.0066,2*side,M.plain,back,shade,6)
    f.floor(0,thickness,0,half*2-.001,side*2-.001,M.plain,tint(back,1.19))
    for(let i of [-1,1]){
      f.face([half*i,.021,-side],[half*i,.021,side],[(half-.0005)*i,.022,side-.0005],[(half-.0005)*i,.022,-side+.0005],M.plain,back,1.1)
      f.face([-half,.021,side*i],[half,.021,side*i],[half-.0005,.022,(side-.0005)*i],[-half+.0005,.022,(side-.0005)*i],M.plain,back,1.1)
    }
    return
  }
  const ring=(t,e)=>{
    const a=half-e,b=side-e
    return [p(-a,-b,t),p(a,-b,t),p(a,b,t),p(-a,b,t)]
  }
  const face=ring(0,bevel),lip=ring(bevel,0),joint=ring(.0154,0)
  const heel=ring(.0209,0),reverse=ring(thickness,.0011)
  if(atlas){
    const [u,v,w,h]=atlas
    const x=u+w*(id%9+.018)/9,y=v+h*(2-floor(id/9)+.014)/3
    f.face(...face,M.sign,0xffffff,shade,[x,y,w*.964/9,h*.972/3])
  }else f.face(...face,M.plain,white,shade)
  const bands=(a,b,c,k)=>{
    for(let j=0;j<4;j++){
      if(pose===0&&j===0)continue
      const i=(j+1)%4
      f.face(a[j],a[i],b[i],b[j],M.plain,c,k)
    }
  }
  bands(face,lip,0xfff4d7,shade)
  bands(lip,joint,white,[shade,shade,.88,.88])
  bands(joint,heel,back,shade)
  bands(heel,reverse,back,1.11*shade)
  if(pose===0)f.face(reverse[1],reverse[0],reverse[3],reverse[2],M.plain,back,[.65,.64,.98,.93])
}

function die(f,n){
  // The four and the one are red; each pair of opposite sides sums to seven.
  const size=.017
  f.box(0,size/2,0,size,size,size,M.plain,0xecdcb7,1,4)
  const pips=(q,k,top=false)=>{
    const paint=k===1||k===4?0xab2419:0x23202a
    const pip=(i,j)=>{
      const x=i*.00437,v=j*.00437
      const p=b=>top?[x,size+b,v]:[x,size/2+v,-size/2-b]
      const rad=k===1?.0035:.00154
      q.bar(p(0),p(.00042),rad,M.plain,paint,7,rad*.86,1)
    }
    if(k%2)pip(0,0)
    if(k>1){pip(-1,-1);pip(1,1)}
    if(k>3){pip(-1,1);pip(1,-1)}
    if(k===6){pip(-1,0);pip(1,0)}
  }
  const a=Math.min(n,7-n)%3+1,b=a%3+1
  pips(f,n,true)
  for(let i=0;i<4;i++)pips(f.child(0,0,0,PI*i/2),[a,b,7-a,7-b][i])
}

export function tiles(f,signs,seed,automatic,ready){
  const atlas=cardUV(signs,deckKey)
  const r=rng(seed+19),back=automatic?0x346a92:0x1b684d
  const board=deal(seed)
  let remaining=ready?108:board.stock.length
  const offset=ready?0:(4-board.start)%4
  for(let i=0;i<4;i++){
    const j=(i+offset)%4
    const g=f.child(0,0,0,PI*j/2)
    const {hand,discard}=board.seats[j]
    const wallCount=Math.min(remaining,i%2?26:28)
    const columns=Math.ceil(wallCount/2),wallZ=automatic?-.253:-.246
    if(wallCount){
      const shift=(columns-1)*pitch*.5
      g.floor(0,.00021,wallZ,columns*pitch+.004,2*side+.004,M.cloth,0x234536,.69)
      for(let k=0;k<wallCount;k++){
        const p=g.child(floor(k/2)*pitch-shift,thickness*(k%2),wallZ+r(-.0003,.0003))
        tile(p,back,-1,null,0,r(.9,1.03))
      }
      remaining-=wallCount
    }
    if(ready)continue
    const row=g.child(r(-.012,.012),0,(automatic?-.348:-.328)+r(-.009,.008),r(-.033,.033))
    row.floor(0,.00021,0,13*pitch+.005,.027,M.cloth,0x234638,.73)
    for(let k=0;k<hand.length;k++){
      const p=row.child((k-6)*pitch,0,r(-.001,.001),r(-.014,.014))
      tile(p,back,0,atlas,hand[k],r(.945,1.035))
    }
    for(let k=0;k<discard.length;k++){
      const x=(k%4-1.5)*.0362+r(-.00072,.00072)
      const z=(automatic?-.116:-.104)-floor(k/4)*.049+r(-.001,.001)
      const p=g.child(x,0,z,r(-.056,.056))
      p.floor(.0002,.00023,.001,.034,.046,M.cloth,0x234237,.73)
      tile(p,back,1,atlas,discard[k],r(.94,1.04))
    }
  }
  if(!automatic)for(let i of [-1,1]){
    const p=f.child(i*.018,0,r(-.031,.037),r(-1.1,1.1))
    die(p,floor(r(1,7)))
  }
}
