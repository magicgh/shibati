import { anchor } from '../interiorProps.js'
import { wallCalendar } from '../provisionCalendar.js'
import { quartzClock } from '../timepieces.js'
import { isOpen } from '../circuits.js'
import { furnishTables, tables, cover } from './tables.js'
import { tiles } from './deal.js'
import { front, doorNotice } from './front.js'
import { electric, lights } from './electric.js'
import { teaShelf, boil } from './teaShelf.js'
import { windowFrame, windowDay } from './window.js'
import { bench, benchDay } from './waiting.js'
import { drinks, plate } from './refresh.js'
export { blades } from './electric.js'

export function parlor(f,a,d){
  anchor(f,'parlor','parlorService',0,0,0,{a,d})
  quartzClock(f.child(-.35,2.235,d-.044),.201,0x552c21,'parlor')
  wallCalendar(f,'parlor',1.984,1.796,d-.012,.352)
  electric(f,a,d)
  furnishTables(f,a,d)
  front(f,a)
  teaShelf(f,a,d)
  windowFrame(f,a,d)
  bench(f,a,d)
}

export function service(f,a,d,c,signs,steam){
  const open=isOpen('parlor',c.hour)
  const hour=Math.floor(c.hour*2)
  lights(f,a,d,c,open)
  f.w.detail(2,()=>{
    windowDay(f,a,d,c,open)
    benchDay(f,a,d,c,open,signs)
    boil(f,a,d,c,open,steam)
    plate(f.child(a-1.054,.858,d-.369),c,open,signs)
  })
  f.w.detail(2,()=>doorNotice(f,a,signs,open))
  for(const t of tables(f,a,d)){
    const seed=776203+c.index*73+hour*17419+(t.automatic?38221:0)
    const ready=t.automatic?c.hour<10||c.hour===13:c.hour<8.5||c.hour===12
    f.w.detail(2,()=>{
      if(!open||!t.automatic&&c.hour>=21.5)cover(t)
      else{
        tiles(t.f.child(0,t.height,0),signs,seed,t.automatic,ready)
        drinks(t,c,ready,signs,steam)
      }
    })
  }
}
