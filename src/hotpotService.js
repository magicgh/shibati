import { PI, M, rng, sin, cos } from './math.js'
import { bindPrint } from './brands/print.js'
import weiyi, { size as weiyiSize } from './brands/weiyi.js'
import tianfu, { looseCrown } from './brands/sodaTianfu.js'
import { course, serve } from './routines/hotpotCourse.js'
import { finishDip } from './hotpotCondiments.js'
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

// The till's clearing schedule governs food, drinks and heat together.
// Positions, glass shapes and chosen brands stay fixed over one sitting.
export function hotpotService(f, table, climate, open, steam, signs) {
  bindPrint(f,signs||{labels:[]})
  const {hour,index,month}=climate
  const seed=78951+index*271+table*73341
  const schedule=course(table,climate,open,seed)
  serve(f,climate,schedule,signs)
  const {batch,step,heat}=schedule
  const age=step==='paid'?3:step==='last'?2:step==='eating'?1:0
  if(heat||age===3)f.w.detail(2,()=>{
    finishDip(f.child(-.194,0,-.459),age,batch+122)
    finishDip(f.child(.187,0,.452),age,batch+351)
  })
  if(!heat)return
  const r=rng(batch+134)
  const warm=month>=4&&month<9
  const q=(x,z,angle=0)=>f.child(x,0,z,angle+r(-.058,.058))
  const atCorner=q(.469,.416),turn=r(-.71,.83)
  if(table)beer(atCorner,step!=='start',.563+.42*turn,signs,index%3===0?'snow':'cq')
  else f.w.detail(2,()=>{
    const bottle=atCorner.child(0,0,0,-1.085+.32*turn)
    weiyi(bottle,{open:step!=='start',seed})
    if(step!=='start')straw(bottle)
  })
  const pour=[.083,.063,.037,.023][step==='start'?0:age+1]
  f.w.detail(2,()=>{
    beerGlass(q(.387,.457),pour+r(-.006,.004),age,batch+28,!!table)
    beerGlass(q(.271,-.476),pour+r(-.005,.005),age,batch+176,!table)
  })
  if(warm||hour>16.5)beer(q(.505,.31),step!=='start',table?.84:-.69,signs,
    table?'tsingtao':(batch%3?'snow':'cq'))
  f.w.detail(2,()=>{
    // The tall bottle's paper faces the main aisle. A second table gets
    // the short returnable with white fired enamel directly on the glass.
    const drift=rng(batch+771),long=!table
    const p=f.child(table?.469:.517,0,.048+drift(-.007,.009),
      (table?1.012:-1.159)+drift(-.063,.063))
    tianfu(p,{long,open:step!=='start',seed:batch,stage:step})
    if(step!=='start'&&step!=='last'){
      const cap=f.child(table?.54:.435,0,.05+drift(-.021,.018),drift(-2.8,2.8))
      looseCrown(cap,batch,long)
    }
  })
  const fill=.81+r(-.18,.1)
  for(const sign of [-1,1]){
    steam.push({kind:'steam',interior:'hotpot',pos:f.at(.072*sign,.105,.046*sign),
      heat:'pot',offset:table*13+sign*4,radius:.074,weight:heat*fill})
  }
}
