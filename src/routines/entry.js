import { clamp, rng } from '../math.js'
import { shutter, sunBlind } from './entryFrames.js'
import { hotpotShutter, shutterBack } from './entryShutter.js'
import { hanging, welcome, tableNote } from './entryBoards.js'
import { carriers, fan, kitchenCurtain, rag } from './entryTools.js'

// The facade keys follow activity.hours, without importing activity.js back
// into the inventory pass. The stock is already cached in half-hour steps.
const periods={noodles:[5.5,20.5],tea:[6,22],hotpot:[10.5,23.5],supplies:[7,21],home:[6,23.5]}

export default function entry(g,kind,width,depth,seed,hour,c={},signs){
  if(!periods[kind]||!(width>0&&depth>0))return
  const [start,end]=periods[kind]
  const h=Math.floor(hour*2)*.5
  const open=h>=start&&h<end
  const a=width*.5-.084
  const day=c.index||0,r=rng(seed^day*7193)
  const rain=(c.rain||0)>.27
  const warm=(c.temp||0)>22
  // The rail and folded metal are close-range detail. The closed doorway
  // must remain opaque for as long as the building itself can be seen.
  if(kind==='hotpot'&&!open&&!c.hotpotExit)shutterBack(g,a)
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
      shutter(g,a,!open?3:rain||h===end-.5?1:0,seed,0xc2d0bf)
      carriers(g,a,!open?0:h<10?3:h<17?2:1,seed+day)
      if(!open)hanging(g,a-.251,1.231,signs,'seven',-.067)
    }else if(kind==='noodles'){
      shutter(g,a,open?0:3,seed,0xc5c9bf)
      welcome(g,a,signs,seed)
      rag(g,a-.245,1.831,open,seed+day)
      if(!open)hanging(g,a-.251,1.578,signs,'close',.036)
    }else if(kind==='hotpot'){
      hotpotShutter(g,a,seed,open,c.hotpotExit,warm,signs)
      kitchenCurtain(g,a,day,open,rain,seed)
      tableNote(g,a,signs,day,h>=16.5&&h<(day%2?18:18.5))
    }else if(kind==='tea'){
      sunBlind(g,.316,a-.365,!open?.107:rain?.071:.018,seed,.001,true)
      fan(g,a,open&&(warm||h>=11&&h<18),seed)
      hanging(g,a-.265,1.657,signs,open?'tea':'tomorrow',open?.012:-.046,true)
    }
  })
}
