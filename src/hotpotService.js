import { PI, M, rng, floor, sin, cos } from './math.js'
import { bindPrint } from './brands/print.js'
import weiyi, { size as weiyiSize } from './brands/weiyi.js'
import { stockpot, lid } from './hotpotStock.js'
import { platter, garlic, chopsticks } from './hotpotFood.js'
import { beer, beerGlass, tissues, toothpicks } from './hotpotDrinks.js'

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

// Seasonal table service is rebuilt on the same half-hour clock as the market.
// The first stove works through the day. The second is served at peak hours.
// This entire batch is disposable, leaving the furniture and its footprint fixed.
export function hotpotService(f, table, climate, open, steam, signs) {
  bindPrint(f,signs||{labels:[]})
  const {hour,index,month}=climate
  const seed=78951+index*271+table*73341
  const active=open&&(!table||(hour>=11.5&&hour<14)||(hour>=17.5&&hour<21.5))
  if(active) {
    stockpot(f,seed)
    const phase=floor(hour*2)
    const late=hour>=21.5
    const r=rng(seed+phase*137)
    const warm=month>=4&&month<9
    const side=warm?'lotus':'mushrooms'
    const meal=table?'tripe':'meat',corner=table?'meat':'tripe'
    const q=(x,z,angle=0)=>f.child(x,.0018,z,angle+r(-.058,.058))
    platter(q(-.424,-.412),meal,seed+47)
    platter(q(.446,-.403),corner,seed+29)
    if(!late){
      platter(q(-.459,-.155),side,seed+3273)
      platter(q(-.449,.12,-.76),'greens',seed-464)
      platter(q(-.419,.402),table?'tofu':'duck',seed+107)
      platter(q(.451,-.147),table?'duck':'tofu',seed+642)
    }
    garlic(q(-.194,-.459),seed+122)
    garlic(q(.187,.452),seed+351)
    chopsticks(q(-.045,-.416,.026))
    chopsticks(q(-.292,-.433,.031))
    chopsticks(q(.299,.424,PI))
    if(!late)chopsticks(q(.451,.154,PI/2))
    tissues(q(-.183,.481))
    toothpicks(q(-.063,.462))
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
    const fill=.81+r(-.18,.1)
    for(const sign of [-1,1]){
      steam.push({kind:'steam',interior:'hotpot',pos:f.at(.072*sign,.105,.046*sign),
        radius:.074,weight:(late?.12:.223)*fill})
    }
  }else{
    lid(f)
    if(open){
      tissues(f.child(-.443,.002,-.428,.053))
      toothpicks(f.child(-.426,.002,-.338))
      for(const sign of [-1,1])chopsticks(f.child(.421,.002,sign*.427,PI/2))
    }
  }
}
