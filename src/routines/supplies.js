// Measurements are relative to the existing worktops. A snapped half hour
// keeps the counter, the scales and the packets on the same inventory pass.
import { M, PI, cos, sin, floor, rng, tint, smooth } from '../math.js'
import abacus from './suppliesAbacus.js'
import { accounts, book, shutBook } from './suppliesLedger.js'
import { weigh } from './suppliesWeigh.js'

export function shift(c,open){
  const h=floor(c.hour*2)/2
  const prep=!open&&h>=6&&h<7
  const audit=!open&&h>=21&&h<22
  return {h,open,prep,audit,asleep:!open&&!prep&&!audit}
}

// A washed cloth bridges the seam in the ice chest or hangs over the front
// of the emptied counter. The top is held against the worktop. Shallow
// ripples become vertical folds where the unsupported part turns the lip.
function cover(f,chest,index){
  const rand=rng(index*163+(chest?684:451))
  const phase=rand(0,6),hem=rand(-.006,.009)
  const width=chest?.95:.667,back=chest?.302:.268
  const front=chest?-.358:-.362
  const drop=chest?.151:.292
  const tint0=chest?0x72867c:0x9e8972
  const knots=[0,.011,.028,.033,.049,.073,.108,.141,.216,.278,.319,.382,.415,.437,.479,.511,.536,.573,.633,.683,.77,.793,.836,.89,.946,.97,.979,.989,1]
  function at(u,k){
    const x=width*(u-.5)
    const turn=.53+.37*sin(39*u+phase)+.12*cos(71*u-1.2)
    const length=(drop+.009*sin(14*u+phase)+.014*cos(5*u+2*phase)+u*hem)*
      (chest?.136+.864*smooth(.044,.101,Math.abs(x+.026)):1)
    const shift=.005*sin(5.1*u+phase)
    const edge=.0012+.0011*turn
    if(k===0)return [x+.005,edge,back+shift]
    if(k===1)return [x+.002,.00125+.00053*sin(15*u+1.7),-.016+shift]
    if(k===2)return [x,.00131+.0005*turn,front+.048+shift]
    if(k===3)return [x,.0014+.0017*turn,front]
    const v=[0,0,0,0,.046,.26,.782,.868,.902,.93,.979,1][k]
    // Tuck the fabric up, exposing the projecting latch and both side
    // pulls. Farther down it follows the cabinet, clear of the aisle.
    const z=front-(chest?.0038:.0009)-(.0007+turn*(chest?.0052:.0023))*Math.min(1,8*v)
    return [x+v*(.007*sin(18*u+phase)+.005),-length*v,z]
  }
  for(let i=0;i<knots.length-1;i++){
    const a=knots[i],b=knots[i+1]
    const fleck=rand(.942,1.013)
    let prev=at(a,0),next=at(b,0)
    for(let k=1;k<12;k++){
      const p=at(a,k),q=at(b,k)
      const piping=i===2||i===knots.length-4||k===8||k===10
      const selvedge=i===0||i===knots.length-2||k===11
      const base=piping?(chest?0xcabfa1:0x523d37):selvedge?tint(tint0,.75):tint0
      const s=(k===4?.94:k===3?1.08:k===9?.9:1)*fleck
      f.face(p,q,next,prev,M.cloth,base,[s,s*.974,s*1.018,s])
      prev=p;next=q
    }
  }
}

export function workday(f,s,a,c,day){
  if(day.asleep)cover(s.counter.child(.238,0,0),false,c.index)
  if(day.asleep||day.audit)cover(s.freezer.child(0,.857,0),true,c.index)
  const bench=f.child(.579,.931,(a.depth??3.8)-.837)
  weigh(bench,day,c)
  const r=rng(c.index*3151+5231)
  const ledger=accounts(day,c)
  if(day.prep||day.audit){
    const shift=day.prep?-.031:.041
    const tilt=r(-.064,.047)
    const writing=s.counter.child(.206+shift,0,.157,PI+tilt)
    if(day.h===6)shutBook(writing)
    else book(writing,day,ledger)
    abacus(s.counter.child(.216+shift,0,-.096,PI+r(-.077,.074)),ledger.total,c.index)
  }else if(day.open){
    // This 160 mm wide slot on the counter remains free of the breakfast
    // crate and the empty bottles. The book rests on the brown paper stack.
    abacus(s.counter.child(.684,0,.098,-PI/2+r(-.03,.028)),ledger.total,c.index)
    book(bench.child(.565,.0563,.028,r(.007,.09)),day,ledger)
  }else{
    shutBook(bench.child(.565,.0563,.028,r(-.085,.126)))
  }
}
