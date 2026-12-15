import { clamp, floor, mix, smooth } from '../math.js'

const rhythmAt=h=>smooth(5,7.5,h)*(1-smooth(8.5,10,h))
  +.93*smooth(10.5,12,h)*(1-smooth(12.5,14,h))
  +.59*smooth(16.5,18,h)*(1-smooth(18.5,20,h))

// Both halves are filled at five and drawn down half-hour by half-hour.
// The blanching water boils off and leaves with every basket of noodles,
// about 8 mm an hour in a quiet spell and 25 at the rush, and is topped up
// from the tap at the lower seam. Ladling empties the stock faster; it is
// refilled from the stockpot on the back burner.
function levels(h){
  let water=.934,stock=.906
  for(let s=5.5;s<h;s+=.5){
    const r=rhythmAt(s)
    water-=.004+.0085*r
    if(water<.903)water=.934
    stock-=.0012+.011*r
    if(stock<.876)stock=.906
  }
  return {water,stock:(stock-.861)/.046}
}

// One batch per inventory interval. Fresh aromatics are topped up before
// lunch and again before the evening trade, unlike the long-cooked stock.
export function servicePlan(c,open){
  const slot=floor(c.hour*2), h=slot*.5
  const day=c.index, seed=day*151+slot*31
  const halfDay=h>=10.5, supper=h>=16.5
  const cycle=supper?(h-16.5)/4:halfDay?(h-10.5)/6:(h-5.5)/5
  const breakfast=h>=6&&h<10, lunch=h>=11&&h<13.5, evening=h>=17&&h<19.5
  const prep=h<6, finish=h>=19.5
  const rush=breakfast||lunch
  const cleaned=h>=20||h<6
  const rhythm=rhythmAt(h),pot=levels(h)
  const level=clamp((supper?.73:halfDay?.83:.93)-.61*cycle,.16,.94)
  const main=c.cold?'beef':seed%3?'peas':'plain'
  const front=prep?'':breakfast?'egg':lunch?main:finish?'used':
    evening?main:h>=13.5&&h<14.5?'used':seed%2?'plain':'used'
  const back=prep||finish?'':breakfast?(seed%3?'peas':'plain'):lunch?
    (main==='peas'?'beef':'peas'):evening?(seed%2?'egg':'used'):
    h>=13.5&&h<16?(seed%2?'used':''):''
  return {
    seed,day,h,slot,open,level,rhythm,prep,breakfast,lunch,rush,evening,finish,
    front:open?front:'',back:open?back:'',
    // The remaining bundles and prepared bowls are counted separately.
    trays:!open||h>=20?0:prep?3:finish?1:rush?(level>.51?6:5):evening?4:2,
    bundles:!open||finish?0:level>.68?4:level>.47?3:level>.29?2:1,
    greens:!open?0:floor(mix(3,15,level)),
    clean:!open?5:cleaned?3:!rush?2:0,
    cook:!open?0:prep?.54:finish?.37:.62+.31*rhythm,
    water:pot.water,
    stock:!open?0:pot.stock
  }
}

export function potHeat(pot,plan,steam){
  if(!plan.open)return
  const common={kind:'steam',interior:'noodles',heat:'pot'}
  steam.push({...common,pos:pot.at(-.108,.969,-.05),radius:.146,weight:plan.cook,offset:0})
  steam.push({...common,pos:pot.at(.14,.966,.071),radius:.107,weight:plan.cook*.69,offset:3})
}

export function bowlHeat(p,plan,steam,second){
  const hot=plan.rush?.37:plan.evening?.30:.24
  steam.push({kind:'steam',interior:'noodles',heat:'bowl',pos:p.at(0,.099,0),
    radius:second?.063:.067,weight:hot*(second?.88:1),offset:0})
}
