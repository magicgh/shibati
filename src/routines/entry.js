import { clamp, rng } from '../math.js'
import { hours, cleaning } from '../circuits.js'
import { shutter, sunBlind } from './entryFrames.js'
import { roller, courses, shutterBack } from './entryShutter.js'
import { hanging, welcome, tableNote } from './entryBoards.js'
import { carriers, fan, kitchenCurtain, rag } from './entryTools.js'
import { boards, houseDoors } from './closures.js'
import { washing } from './hotpotAfter.js'

// The facade keys follow circuits.hours. The stock is already cached in
// half-hour steps, so the doors move on the same half hour as the lights.
export default function entry(g,kind,width,depth,seed,hour,c={},signs){
  if(!hours[kind]||!(width>0&&depth>0))return
  const [start,end]=hours[kind]
  const h=Math.floor(hour*2)*.5
  const open=h>=start&&h<end
  const serving=open&&h<end-(cleaning[kind]||0)
  // Somebody still inside at closing time keeps the doorway until they leave.
  const exit=!!(c.exits?.[kind]??c.hotpotExit)
  const locked=!open&&!exit
  const a=width*.5-.084
  const day=c.index||0,r=rng(seed^day*7193)
  const rain=(c.rain||0)>.27
  const warm=(c.temp||0)>22
  // The rail and folded metal are close-range detail. The closed doorway
  // must remain opaque for as long as the building itself can be seen.
  if(locked&&(kind==='hotpot'||kind==='supplies'||kind==='noodles'))shutterBack(g,a)
  if(locked&&(kind==='tea'||kind==='parlor'))boards(g,-a+.33,a-.33,.033,2.2625,-.045,0,seed)
  if(locked&&kind==='home')houseDoors(g,seed)
  g.w.detail(2,()=>{
    if(kind==='home'){
      const heat=clamp(((c.temp||0)-17)/16)
      const nap=h>=12.5&&h<15.5
      const east=h<12
      const dusk=h<6.5||h>=19.5
      const left=dusk?1.102:nap?.964:rain?.789:.083+heat*(east?.581:.292)
      const right=dusk?.954:nap?.841:rain?.905:.069+heat*(east?.217:.762)
      sunBlind(g,-a+.184,-.778,left+r(-.02,.016),seed,.008)
      sunBlind(g,.763,a-.281,right+r(-.018,.027),seed+163,-.013)
    }else if(kind==='supplies'){
      if(locked)roller(g,a,seed,courses.locked,signs,false,false)
      else shutter(g,a,!open?3:rain||h===end-.5?1:0,seed,0xc2d0bf)
      carriers(g,a,!open?0:h<10?3:h<17?2:1,seed+day)
      if(!open)hanging(g,a-.251,1.231,signs,'seven',-.067)
    }else if(kind==='noodles'){
      if(locked)roller(g,a,seed,courses.locked,signs,false,false)
      else shutter(g,a,open?0:3,seed,0xc5c9bf)
      welcome(g,a,signs,seed)
      rag(g,a-.245,1.831,open,seed+day)
      if(!open)hanging(g,a-.251,1.578,signs,'close',.036)
    }else if(kind==='hotpot'){
      // The last tables leave at ten. Staff wash the floor behind a half
      // lowered shutter with the tubes still on, then lock up at eleven.
      const washingUp=open&&!serving
      roller(g,a,seed,locked?courses.locked:exit?courses.exit:washingUp?courses.washing:warm?0:1,signs)
      kitchenCurtain(g,a,day,open,rain,seed)
      tableNote(g,a,signs,day,h>=16.5&&h<(day%2?18:18.5))
      if(washingUp)washing(g,a,depth,seed+day)
    }else if(kind==='tea'){
      if(!locked)sunBlind(g,.316,a-.365,!open?.107:rain?.071:.018,seed,.001,true)
      fan(g,a,open&&(warm||h>=11&&h<18),seed)
      hanging(g,a-.265,1.657,signs,open?'tea':'tomorrow',open?.012:-.046,true)
    }
  })
}
