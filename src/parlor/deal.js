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
    return {hand,discard:[],exposed:[],suit:count.indexOf(Math.min(...count))}
  })
  const start=floor(r(0,4))
  const count=floor(r(12,28))
  for(let i=0;i<count;i++){
    const {hand,suit,discard,exposed}=seats[(start+i)%4]
    const previous=seats[(start+i+3)%4].discard
    const last=previous[previous.length-1]
    // Sometimes the next seat can claim the previous discard. Show the
    // called tile crossways, keep its two matches out of the hand, and
    // skip the draw. All 108 pieces remain accountable.
    if(exposed.length===0&&last!=null&&floor(last/9)!==suit&&
      hand.filter(t=>t===last).length>=2&&r()<.86){
      exposed.push(previous.pop())
      for(let k=0;k<2;k++)exposed.push(hand.splice(hand.indexOf(last),1)[0])
    }else hand.push(stock.pop())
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
const bevel=.00142
// A face inset into the ivory, four thumb-rounded corners and the boundary
// where coloured resin was pressed onto the back. The mould is shared by
// the standing hand and the upturned discards. The heel is also visible
// from across the table, where a square profile reads as one long plank.
function tile(f,back,pose,atlas,id,shade){
  const p=(x,y,t)=>pose===0?[x,y+side,t-thickness*.5]:
    pose===1?[x,thickness-t,y]:[x,t,-y]
  const face=(t,k)=>{
    const a=half-k,b=side-k
    return [p(-a,-b,t),p(a,-b,t),p(a,b,t),p(-a,b,t)]
  }
  const round=t=>{
    const a=half,b=side,k=bevel
    return [p(-a+k,-b,t),p(a-k,-b,t),p(a,-b+k,t),p(a,b-k,t),
      p(a-k,b,t),p(-a+k,b,t),p(-a,b-k,t),p(-a,-b+k,t)]
  }
  const bevels=(a,b,c,v)=>{
    for(let j=0;j<4;j++){
      const i=(j+1)%4
      if(j||pose!==0)f.face(a[j],a[i],b[2*j+1],b[j*2],M.plain,c,[v,v,v*.91,v*.91])
      const x=b[j*2+1],y=b[2*i]
      f.face(a[i],x,y,y,M.plain,c,j===1||j===3?v*.83:v*.98)
    }
  }
  const strip=(a,b,c,k)=>{
    for(let j=pose===0?1:0;j<8;j++){
      const i=(j+1)%8
      f.face(a[j],a[i],b[i],b[j],M.plain,c,j%2?k*.82:[k,k,k*.91,k*.91])
    }
  }
  const heel=round(thickness-.0013),reverse=face(thickness,bevel)
  if(pose<0){
    // Omit the concealed white face and bevel of stacked pairs.
    const sides=round(.0154)
    strip(round(0),sides,white,shade*.96)
    strip(sides,heel,back,shade*.82)
  }else{
    const front=face(0,bevel),lip=round(bevel),joint=round(.0154)
    if(atlas){
      const [u,v,w,h]=atlas
      const x=u+w*(id%9+.018)/9,y=v+h*(2-floor(id/9)+.014)/3
      f.face(...front,M.sign,0xffffff,shade,[x,y,w*.964/9,h*.972/3])
    }else f.face(...front,M.plain,white,shade)
    bevels(front,lip,0xfff6df,shade)
    strip(lip,joint,white,shade)
    strip(joint,heel,back,shade)
  }
  bevels(reverse,heel,tint(back,1.24),shade)
  if(pose!==1)f.face(reverse[1],reverse[0],reverse[3],reverse[2],M.plain,back,
    pose===0?[.69,.67,shade,.92]:[shade*.98,shade,shade*1.052,shade*1.091])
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

// Keep the slot elevation in one place. A machine wall stands on the
// top of its raised plate, not on the cloth beneath the slot.
export const plateHeight=.00061,plateOffset=.036

export function arrangement(f,seed,automatic,ready){
  const r=rng(seed+19),board=deal(seed)
  const stock=ready?Array.from({length:108},(_,i)=>i%27):board.stock
  const offset=ready?0:(4-board.start)%4
  const pieces=[],dice=[]
  let used=0
  const place=(p,pose,id,shade,role)=>pieces.push({p,pose,id,shade,role})
  for(let i=0;i<4;i++){
    const j=(i+offset)%4
    const g=f.child(0,0,0,PI*j/2)
    const {hand,discard,exposed}=board.seats[j]
    const wallCount=Math.min(stock.length-used,i%2?26:28)
    const columns=Math.ceil(wallCount/2),wallZ=automatic?-.253:-.246
    if(wallCount){
      // The remaining stacks recede from one end instead of jumping to
      // the centre of the rail on each draw.
      const shift=(columns-1)*pitch*.5-(i%2?13-columns:14-columns)*pitch*.5
      const base=automatic?plateHeight:0
      for(let k=0;k<wallCount;k++){
        const p=g.child((automatic?plateOffset:0)+floor(k/2)*pitch-shift,base+thickness*(k%2),wallZ+r(-.0003,.0003))
        place(p,-1,stock[used++],r(.922,1.056),'wall')
      }
    }
    if(ready)continue
    const row=g.child(r(-.009,.009),0,(automatic?-.348:-.328)+r(-.008,.008),r(-.033,.033))
    // Small gaps mark suit boundaries. Limit the spread so the last
    // piece stays clear of the saucer standing in the corner.
    let gaps=0
    for(let k=0;k<hand.length;k++){
      if(k&&floor(hand[k]/9)!==floor(hand[k-1]/9))gaps+=.0024
      const x=(k-6)*pitch+gaps-.0027
      const p=row.child(x,0,r(-.0014,.0014),r(-.016,.016))
      place(p,0,hand[k],r(.926,1.046),'hand')
    }
    for(let k=0;k<exposed.length;k++){
      const p=row.child([.141,.179,.211][k],0,.002,k?0:PI/2)
      place(p,1,exposed[k],r(.941,1.025),'meld')
    }
    const loose=automatic?.051:.074
    for(let k=0;k<discard.length;k++){
      const x=(k%4-1.5)*.0364+r(-.0007,.0007)
      const z=(automatic?-.116:-.104)-floor(k/4)*.049+r(-.0011,.0011)
      const p=g.child(x,0,z,r(-loose,loose))
      place(p,1,discard[k],r(.93,1.074),'discard')
    }
  }
  if(!automatic)for(let i of [-1,1]){
    dice.push([f.child(i*.018,0,r(-.031,.037),r(-1.1,1.1)),floor(r(1,7))])
  }
  return {pieces,dice}
}

export function tiles(f,signs,seed,automatic,ready){
  const atlas=cardUV(signs,deckKey)
  const back=automatic?0x346a92:0x1b684d
  const {pieces,dice}=arrangement(f,seed,automatic,ready)
  for(const {p,pose,id,shade} of pieces){
    if(p.y<=f.y+.001){
      const depth=pose===0?.024:side*2+.0015
      p.floor(0,.00022,.0002,2*half+.00055,depth,M.cloth,automatic?0x1e4f46:0x244f3e,.71)
    }
    tile(p,back,pose,atlas,id,shade)
  }
  for(const [p,n] of dice)die(p,n)
}
