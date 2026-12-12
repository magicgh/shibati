import {floor,rng,PI} from '../math.js'
import {stockpot,lid} from '../hotpotStock.js'
import {fresh} from './hotpotMarket.js'
import {dip,sticks} from './hotpotWare.js'
import {tissues,toothpicks} from '../hotpotDrinks.js'
import {cooking,cooling} from './hotpotPot.js'
import {clear,splashes,ticket} from './hotpotAfter.js'

// Positions are relative to the bearing surface of the timber, not the lip
// of the recessed stove. Each row is one table's half-hour service.
const shifts=[
  [
    'start','rush','rush','rush','eating','eating','last','paid',
    'wipe','rest','start','eating','last','start','rush','rush',
    'eating','last','rush','eating','last','start','eating','last','paid','wipe'
  ],[
    'ready','ready','start','rush','rush','eating','last','paid',
    'wipe','rest','rest','rest','rest','ready','start','rush',
    'rush','eating','last','rush','eating','last','paid','wipe','rest','rest'
  ]
]
const heat={start:.133,rush:.223,eating:.194,last:.119}

export function course(table,c,open,seed){
  const slot=floor(c.hour*2)
  const step=open?shifts[table][slot-21]||'rest':slot>=17&&slot<21?'morning':'closed'
  // One late lunch comes in between the afternoon wipe and dinner.
  const order=slot<31?0:slot<34?1:slot<39?2:slot<42||table?3:4
  const batch=seed+order*11939
  const r=rng(batch+15477)
  // The second table sometimes gets the smaller produce delivery. Later
  // seatings draw on a different lot, without changing a seated order.
  const spring=c.month>=2&&c.month<5
  const warm=c.month>=4&&c.month<10
  const side=(table+order+c.index)%3===(spring?1:0)?'sprouts':warm?'lotus':'mushrooms'
  const shift=r()<.5
  const plates=[
    shift?'tripe':'meat',shift?'meat':'tripe',side,'greens',
    table?'tofu':'duck',table?'duck':'tofu'
  ]
  if(step==='start')plates[1]=plates[2]=plates[3]=null
  if(step==='eating'){
    plates[r()<.5?2:table?4:5]=null
    // The small late sitting finishes the last tray from the kitchen.
    if(order===4)plates[1]=plates[2]=plates[5]=null
  }
  if(step==='last')plates.fill(null)
  return {table,step,batch,plates,heat:heat[step]||0}
}

export function serve(f,c,p,signs){
  const {table,batch,step,plates,heat}=p
  if(heat)stockpot(f,batch)
  else if(step==='paid')cooling(f,p,signs)
  else lid(f)
  if(step==='closed')return
  const r=rng(batch+927)
  const q=(x,z,a=0)=>f.child(x,0,z,a+r(-.058,.058))
  f.w.detail(2,()=>{
    clear(f,p,signs)
    if(!heat){
      if(step==='paid'){
        dip(q(-.194,-.459),batch+122,3)
        dip(q(.187,.452),batch+351,3)
        sticks(q(-.441,.027,.072),batch+17,true)
      }else if(step==='ready'||step==='morning'){
        tissues(q(-.443,-.428).child(0,-.0015,0))
        toothpicks(q(-.426,-.338))
        if(step==='ready')for(const side of [-1,1]){
          sticks(q(.421,side*.427,PI/2),batch+side)
          dip(q(-.194,side*.459),batch+127*side,-1)
        }
      }
      return
    }
    const places=[q(-.435,-.413,.11),q(.446,-.403,-.06),q(-.46,-.155),q(-.449,.12,-.76),q(-.419,.402,.088),q(.451,-.147,-.123)]
    const age=step==='last'?2:step==='eating'?1:0
    cooking(f,p)
    if(step==='eating')splashes(f,batch)
    if(step==='start')ticket(f.child(-.458,0,-.162,-1.454),table,batch,signs)
    for(let i=0;i<6;i++)if(plates[i])fresh(places[i],plates[i],batch+311*i,age>0,c.month,signs)
    if(step==='last')fresh(places[3],'greens',batch+933,true,c.month,signs)
    dip(q(-.194,-.459),batch+122,age)
    dip(q(.187,.452),batch+351,age)
    sticks(q(-.034,-.445,-.675),batch+193,age)
    sticks(q(-.287,-.45,.031),batch+18,age,.183)
    sticks(q(.299,.452,PI),batch+145,age,.19)
    if(step!=='last')sticks(q(.461,.154,PI/2),batch+24,age,.192)
    tissues(q(-.183,.481).child(0,-.0015,0))
    toothpicks(q(-.063,.462))
  })
}
