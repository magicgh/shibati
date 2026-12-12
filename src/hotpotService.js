import { PI, M, rng, floor, sin, cos } from './math.js'
import { bindPrint } from './brands/print.js'
import weiyi, { size as weiyiSize } from './brands/weiyi.js'
import tianfu, { looseCrown } from './brands/sodaTianfu.js'
import { course, serve } from './routines/hotpotCourse.js'
import { beer, beerGlass } from './hotpotDrinks.js'

function straw(f){
  // The narrow red stripe is one sector of the tube itself. The top has a
  // folded rim and a hollow bore. Its foot extends below the drink line.
  const angles=[-.39,-.26,.69,1.53,2.31,3.05,3.87,4.64,5.39,2*PI-.39]
  const p=(i,y,r)=>{
    const t=(y+.05)/.091
    return [-.001+.007*t+r*sin(angles[i]),weiyiSize.h+y,.001-.0117*t-r*cos(angles[i])]
  }
  for(let i=0;i<angles.length-1;i++){
    const a=p(i,.041,.0024),b=p(i+1,.041,.0024)
    const l=p(i,.041,.00184),j=p(i+1,.041,.00184)
    f.face(p(i,-.05,.0024),p(i+1,-.05,.0024),b,a,M.plain,i?0xffe9c4:0xc76546,[.8,1,1.13,.94])
    f.face(a,b,j,l,M.plain,0xfff6dc)
    f.face(l,j,p(i+1,.031,.00184),p(i,.031,.00184),M.plain,0x816747,[.94,.91,.33,.33])
  }
}

// Spare drinks stay in the same corner while the cook clears the iron pot.
// Keep the original stream of bottle orientations, brands and pour levels.
export function hotpotService(f, table, climate, open, steam, signs) {
  bindPrint(f,signs||{labels:[]})
  const {hour,index,month}=climate
  const seed=78951+index*271+table*73341
  const schedule=course(table,climate,open,seed)
  serve(f,climate,schedule,signs)
  const active=open&&(!table||(hour>=11.5&&hour<14)||(hour>=17.5&&hour<21.5))
  if(active){
    const phase=floor(hour*2)
    const late=hour>=21.5
    const r=rng(seed+phase*137)
    const warm=month>=4&&month<9
    // Former angles for 2 or 6 plates, two saucers, 3 or 4 pairs of sticks
    // and two holders. Keep that part of the drinks sequence independent.
    for(let i=0;i<(late?9:14);i++)r()
    const q=(x,z,angle=0)=>f.child(x,.0018,z,angle+r(-.058,.058))
    const atCorner=q(.469,.416),turn=r(-.71,.83)
    if(table)beer(atCorner,true,turn,signs,index%3===0?'snow':'cq')
    else f.w.detail(2,()=>{
      // The glass foot touches the planked tabletop. Turn the original
      // corner position towards the aisle, leaving the next glass clear.
      const bottle=atCorner.child(0,-.0018,0,-1.085+.32*turn)
      weiyi(bottle,{open:true,seed})
      straw(bottle)
    })
    beerGlass(q(.387,.457),r(.029,.091))
    beerGlass(q(.271,-.476),r(.029,.09))
    if(warm||hour>16.5)beer(q(.505,.31),!late,-.69,signs,table?'tsingtao':((index+phase)%3?'snow':'cq'))
    if(schedule.heat)f.w.detail(2,()=>{
      // The two sides of the aisle get different returnables. Keep the same
      // bottle through a sitting, with the liquid falling as plates clear.
      const {batch,step}=schedule
      const drift=rng(batch+771)
      const p=f.child(table?.469:.517,0,.048+drift(-.007,.009),
        (table?1.012:-1.159)+drift(-.063,.063))
      tianfu(p,{long:!!table,open:step!=='start',seed:batch,stage:step})
      if(step!=='start'&&step!=='last'){
        const cap=f.child(table?.54:.435,0,.05+drift(-.021,.018),drift(-2.8,2.8))
        looseCrown(cap,batch,!!table)
      }
    })
    const fill=.81+r(-.18,.1)
    if(schedule.heat)for(const sign of [-1,1]){
      steam.push({kind:'steam',interior:'hotpot',pos:f.at(.072*sign,.105,.046*sign),
        heat:'pot',offset:table*13+sign*4,radius:.074,weight:schedule.heat*fill})
    }
  }
}
