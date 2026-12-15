import { housework } from './housework.js'
import { M, rng, tint } from '../math.js'
import { registerArt } from '../provisionArt.js'
import { softDrink, parcel, carton, tin } from '../provisionStock.js'
import { isOpen } from '../circuits.js'
import { dryingLaundry } from '../laundry.js'

function shutter(g){
  const c=0x54736e
  g.box(0,1.529,-.017,2.216,1.183,.047,M.shutter,c,.91,1)
  g.box(0,.951,-.041,2.216,.049,.064,M.metal,tint(c,.78))
  g.box(.076,1.047,-.065,.098,.113,.027,M.metal,0x82502b)
  g.bar([.045,1.049,-.081],[.098,1.049,-.081],.013,M.metal,0x564335,6)
  g.box(.078,1.014,-.103,.056,.064,.031,M.metal,0x77563e)
  for(let i=0;i<19;i++)g.panel(0,.978+i*.061,-.043,2.21,.008,M.metal,i%4?0x404834:0x73513e,.79)
}

function wares(f,c){
  const r=rng(81571+c.index*543),summer=c.temp>19
  // The same slots hold cold drinks in summer and hot drink tins in winter.
  const n=summer?8:5
  const sold=Math.max(0,Math.floor((c.hour-11)*.23))
  for(let i=0;i<n;i++){
    if(i===5-sold||i===7-sold)continue
    const x=-1.041+i*(summer?.094:.152)
    // 唯怡豆奶 and 天府可乐 lead; one cold 山城啤酒 in summer, malt tins in winter.
    const id=summer?['weiyi','cola','orange','weiyi','cola','clear','weiyi','beer'][i]:['weiyi','powder','weiyi','cola','powder'][i]
    if(id==='powder')tin(f,x,1.2,.117,id,.061,.181,r(-.26,.15))
    else softDrink(f,x,1.2,.128,id,r(-.32,.33),.25,.035,.86)
  }
  for(let i=0;i<5;i++){
    const x=.413+.148*i
    const packet=c.month===8?'moon':(summer?['tea','cake','tea','gift','haw']:['cake','haw','gift','haw','tea'])[i]
    carton(f,x,.973,.109,.131,r(.098,.158),.081,packet,r(-.098,.1))
  }
  for(let i=0;i<4;i++){
    const x=-.905+.146*i
    parcel(f,x,.973,.143,.134,r(.131,.177),.091,['sugar','salt','doubanBag','suds'][i],.072*i)
  }
  // A strip of sachets hangs by the sealed edge. Wire and clips stay
  // inside the recess so the night shutter clears the full display.
  const x=-.059
  f.bar([x,1.409,.024],[x,2.063,.024],.006,M.metal,0x685a43,4)
  for(let j=0;j<3;j++){
    const y=1.403+j*.184
    if(j===0&&c.hour>17)continue
    const id=['plum','dougan','fava'][(j+c.index)%3]
    parcel(f,x,y,.024,.14,.18,.043,id,r(-.08,.14))
    f.box(x,y+.176,.018,.016,.029,.029,M.metal,0x988469)
  }
}
export function eastRoutine(net,shelf,c,signs,steam=[]){
  housework(net,shelf,c,steam)
  if(net.homeLines?.length)dryingLaundry({laundryRacks:net.homeLines},shelf,c)
  // Use the existing small opening beside No. 24's stairwell. Brief
  // household cooking periods are a simulation, not shop opening hours.
  if(net.kitchenVent){
    const r=rng(4099+(c.index??0)*7171)
    for(const meal of [6.5,11.5,18]){
      const start=meal+r(-.48,.47),elapsed=c.hour-start
      const duration=r(.57,1.02)
      if(elapsed>=0&&elapsed<duration){
        const weight=(c.temp>24?.34:.51)*(.73+.27*elapsed/duration)
        steam.push({pos:net.kitchenVent,radius:.086,weight,heat:'kettle'})
      }
    }
  }
  if(net.racks?.length)dryingLaundry({laundryRacks:net.racks},shelf,c)
  if(!net.kiosk)return
  const {pos,angle}=net.kiosk
  const f=shelf.root.child(...pos,angle)
  if(!isOpen('supplies',c.hour))return shutter(f)
  registerArt(f,signs||{labels:[]})
  f.w.detail(2,()=>wares(f,c))
}
