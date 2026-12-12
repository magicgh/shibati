import { PI, rng, floor } from './math.js'
import { stockpot, lid } from './hotpotStock.js'
import { platter, garlic, chopsticks } from './hotpotFood.js'
import { beer, beerGlass, tissues, toothpicks } from './hotpotDrinks.js'

// Seasonal table service is rebuilt on the same half-hour clock as the market.
// The first stove works through the day. The second is served at peak hours.
// This entire batch is disposable, leaving the furniture and its footprint fixed.
export function hotpotService(f, table, climate, open, steam, signs) {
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
    beer(q(.469,.416),true,r(-.71,.83),signs)
    beerGlass(q(.387,.457),r(.029,.091))
    beerGlass(q(.271,-.476),r(.029,.09))
    if(warm||hour>16.5)beer(q(.505,.31),!late,-.69,signs)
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
