import { abs, clamp, cos, floor, sin, smooth } from './math.js'

// Numbers are stable across independent building and animation workers.
// Six bits per light let the trace and raster passes use the same switches.
// The hotpot takes its last table at nine and serves until ten. Staff then
// scrub down behind a half-lowered shutter and lock up at eleven. Workshops
// and the barber keep the 0800-1930 board painted on the barber's door.
export const hours={
  fruit:[6,19.5], greens:[5.5,17.5], bread:[5.5,18.5], snacks:[7,21.5], phone:[9,19.5],
  noodles:[5.5,20.5], tea:[6,22], hotpot:[10.5,23], supplies:[7,21], repair:[8,19.5],
  doufunao:[6,10.5], cool:[10,21.5], home:[6,23.5], parlor:[8,22], breakfast:[6,9.5],
  youcha:[6.5,10.5]
}
// Hours after which a shop stops serving but its lights stay on for cleaning.
export const cleaning={hotpot:1}
// Rooms whose shutter, boards or doors close across the threshold overnight.
export const latched=['hotpot','supplies','noodles','tea','parlor','home']
// Only fourteen switched supplies fit below the household channels. The
// breakfast tables borrow the bulb wire of the bean-curd stall.
const wired=Object.keys(hours).slice(0,14)
export const circuits=Object.fromEntries(wired.map((item,i)=>[item,i+4]))
circuits.breakfast=circuits.youcha=circuits.doufunao
// The landing-12 stand ladles 油茶 and 稀饭 for breakfast only. After the
// morning rush the pot is lidded and the top covered until the next day.
export const stallKind=a=>a.landing===12?'youcha':a.trade
export function isOpen(kind,hour){
  const [begin,end]=hours[kind]
  return hour>=begin&&hour<end
}
// The same test as coolTrading in coolCart.js: out of season, or on a cold or
// wet day, the dessert cart stays under its sheet and its clip lamp stays
// off. It is repeated here so the light worker does not load the cart.
const coolDay=c=>(!(c?.month>=0)||c.month>=4&&c.month<=8)&&c.temp>=17&&c.rain<.51
export function serving(kind,hour){
  return isOpen(kind,hour)&&hour<hours[kind][1]-(cleaning[kind]||0)
}

const hash=(a,b)=>((Math.imul(a,2654435761)^Math.imul(b,2246822519))>>>0)/4294967296
export const windowCircuit=(x,y,z)=>32+floor(32*hash(Math.round(x*3)+Math.round(y*2)*261,Math.round(z*3)))

// Keep windows in one flat on a shared switch. Wake and bedtime shift a
// little from day to day. Late workers stay up across the midnight boundary.
export function supply(c,daylight){
  const out=new Float32Array(64)
  const t=c.hour,cloud=clamp(.52*c.rain+.32*c.cloud+.16*c.mist)
  const night=1-smooth(.24,.96,daylight-.13*cloud)
  out[0]=1
  out[1]=night
  out[2]=.12+.88*night
  out[3]=.055
  for(const kind of wired){
    const id=circuits[kind],[open,close]=hours[kind]
    const dawn=smooth(open-.28,open-.22,t),dusk=1-smooth(close+.09,close+.12,t)
    const working=dawn*dusk
    const low=kind==='home'?.18:kind==='tea'?.46:id<9||kind==='cool'||kind==='doufunao'?.035:.81
    const lit=low+(1-low)*clamp(night+.4*cloud)
    out[id]=kind==='cool'&&!coolDay(c)?0:working*lit
  }
  for(let j=18;j<32;j++){
    const begin=6.32+hash(j,261)*2.6
    const end=18.9+hash(j,612)*3.7
    const awake=t>=begin&&t<end
    out[j]=awake?.19+.22*cloud+.59*night:0
  }
  for(let j=32;j<64;j++){
    const late=t<4
    const day=late?(c.index+364)%365:c.index
    const bedtime=20.25+hash(j,176)*4.4+hash(j,day+101)*.6
    const wake=5.24+hash(j,237)*2.83+.45*hash(j,day+102)
    const away=hash(day+9,j)<.17
    const occupied=(t<10||t>=16||j%3===0)&&!away
    const on=(late?t+24:t)<bedtime&&(late||t>=wake)
    out[j]=(occupied&&on||j===38)?(.81+.19*hash(j,331))*(.07+.16*cloud+.77*night):0
  }
  return out
}

// Storefront trades follow the tenants.js order. Open-fronted trades are
// named by form; lots.js numbers its building forms in this order.
export const tradeCircuit=['noodles','repair','repair','tea','supplies','repair','supplies','supplies','repair',
  'noodles','supplies','bread','repair','repair','repair','repair','noodles','repair','hotpot']
const formCircuit={cooked:'snacks',haircut:'repair',hardware:'repair',ice:'snacks',tailor:'repair',
  water:'tea',stalls:'supplies',repair:'repair',shine:'repair'}
const builtForms=['arch','brick','clinic','stalls','terrace','timber','cooked','haircut','hardware','ice','tailor','water']
function frontage(w,x,y,z){
  for(const b of w.mapBlocks??[]){
    if(!b.door||b.room)continue
    const form=typeof b.form==='number'?builtForms[b.form]:b.form
    const kind=b.trade>=0?tradeCircuit[b.trade]:formCircuit[form]
    if(!kind)continue
    const [X,Y,Z,a]=b.door,s=sin(a),c=cos(a),dx=x-X,dz=z-Z
    const across=dx*c-dz*s,depth=dx*s+dz*c
    const width=abs((b.x2-b.x1)*c)+abs((b.z2-b.z1)*s),deep=abs((b.x2-b.x1)*s)+abs((b.z2-b.z1)*c)
    if(abs(across)<width*.5+.2&&depth>-.45&&depth<deep&&y>Y-.2&&y<Y+3.4)return kind
  }
}

// On the street, a shop's projecting sign and the counter under its awning
// both go dark with that shop. A few entrance bulbs burn all night. Tubes
// and bulbs behind the shop line switch with their own trade; the bulbs
// out under the awnings keep lighting the steps.
export function wireDistrict(w){
  for(const l of w.lamps){
    const [x,y,z]=l.p
    l.rated=l.strength
    l.channel=0
    if(l.circuit){
      l.channel=circuits[l.circuit]??2
      continue
    }
    for(const room of w.interiors){
      const [a,b,d]=room.pos,dx=x-a,dz=z-d,s=sin(room.angle),c=cos(room.angle)
      const across=dx*c-dz*s,depth=dx*s+dz*c
      if(abs(across)>room.width*.5+.13||depth< -1.25||depth>room.depth+.2||y<b||y>b+3.17)continue
      l.channel=circuits[room.kind]??2
      break
    }
    if(l.channel)continue
    for(const booth of w.stalls??[]){
      const [a,b,d]=booth.pos
      if(abs(x-a)+abs(z-d)<.28&&abs(y-b)<1.36)l.channel=circuits[stallKind(booth)]??2
    }
    if(w.coolCart&&Math.hypot(x-w.coolCart.pos[0],z-w.coolCart.pos[2])<.49)l.channel=circuits.cool
    if(l.channel)continue
    const shop=frontage(w,x,y,z)
    if(shop){
      l.channel=circuits[shop]
      continue
    }
    const value=hash(Math.round(x*13),Math.round(z*11))
    l.channel=l.r>3.26||value<.28?1:18+floor(value*14)
  }
}
export function runLights(w,levels){
  for(const l of w.lamps)l.strength=l.rated*levels[l.channel]
}
