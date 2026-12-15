import { clearSite } from './live/sites.js'
import arch from './blocks/arch.js'
import brick from './blocks/brick.js'
import clinic from './blocks/clinic.js'
import stalls from './blocks/stalls.js'
import terrace from './blocks/terrace.js'
import timber from './blocks/timber.js'
import cooked from './trades/cooked.js'
import haircut from './trades/haircut.js'
import hardware from './trades/hardware.js'
import ice from './trades/ice.js'
import tailor from './trades/tailor.js'
import water from './trades/water.js'
import well from './well.js'
import shoeshine from './shoeshine.js'
import repairStand from './repairStand.js'
import { polygon } from './terrain.js'
import { home } from './house.js'
import { weather } from './facade.js'
import { frontLife } from './stoop.js'
import { M, PI, floor, min, max, abs, sin, cos, rng, stride as D } from './math.js'
import { table, stool, tub } from './props.js'
import { wallWeather } from './wallWeather.js'

// Frontages from uphill to downhill, viewed from the stairs. The main
// street had individual narrow holdings as well as shared masonry blocks.
// The sequence of trades is interpretive, not a surviving shop directory.
const left={
  1:['noodles'],2:[4],3:[terrace,tailor],4:[stalls],5:[-1],6:[ice,11],
  8:['home'],10:[13],13:[brick,15],14:[hardware,timber,6],17:[cooked,-1]
}
const right={
  0:[7],1:[2],3:[arch,timber],4:[water,11],5:['hotpot'],7:[haircut],
  9:[-1,'well',brick],10:['supplies'],12:[terrace,'repair',stalls,12],
  13:['parlor','shine',-1],15:[clinic,10],16:['tea'],17:[timber,-1]
}
const interior={parlor:-1,noodles:0,home:-1,hotpot:18,supplies:7,tea:3}
const design={
  3:[7.56,7.64],4:[5.06,3.74],6:[5.75,5.05],9:[4.53,3.03,6.44],
  12:[6.23,3.11,6.32,3.54],13:[5.14,2.54,4.52],14:[5.7,6.8,4.3],15:[7.73,5.57],17:[6.15,4.65]
}

export function register(f,width,depth,levels,trade=-1,form){
  const outline=polygon(f.footprint(0,depth/2,width,depth))
  ;(f.w.mapBlocks??=[]).push({...outline,levels,trade,form,door:[f.x,f.y,f.z,f.a]})
}
export function building(f,form,width,depth,seed){
  const levels=form===clinic||form===terrace?3:form===brick?4:2
  const name=([arch,brick,clinic,stalls,terrace,timber,cooked,haircut,hardware,ice,tailor,water].indexOf(form))
  if(clearSite(f,width,depth))return
  register(f,width,depth,levels,-1,name)
  f.w.seeded(seed,()=>form(f,width,depth,seed))
  // Seal gaps near the rear wall. Recessed counters, boiler flues and
  // mirrors occupy the first metres of the lot. The deepest rear reveal
  // is 18 cm and the low eaves begin just above the party-wall return.
  const back=depth-min(.22,depth*.25)
  f.panel(0,1.15,back,width-.012,7.52,M.block,0x665948,.4)
  // Legacy timber and brick buildings often share a thin, out-of-plumb
  // masonry return. It is exposed at the mouth of every transverse alley.
  for(const s of [-1,1]){
    const x=(.5*width-.015)*s
    // Return the masonry across the jamb. Some brick shells set their
    // piers 12 cm inside the lot line. A narrow reveal also seals the joint
    // where two addresses meet without spanning either shop window.
    f.box((width*.5-.06)*s,1.235,.281,.144,7.35,.162,M.brick,0x71584a,.82,6)
    f.face([x,-2.44,-.072],[x,-2.44,depth],[x,4.91,depth],[x,4.91,-.072],M.brick,0x71584a,.78)
  }
}
function streetUse(g,kind,d,seed){
  const w=g.w
  const b=kind==='well'?0x958770:kind==='repair'?0x867c64:0x726f61
  if(clearSite(g,d,3.94))return
  register(g,d,3.94,1,-1,kind)
  g.box(0,.124,1.81,d+.03,5.28,3.62,M.block,b,.84,5)
  g.panel(0,1.42,-.003,d,2.53,M.peel,b,[.63,.67,.91,.86])
  g.box(0,2.817,1.78,d+.056,.143,3.91,M.concrete,0x72685a)
  g.box(0,3.135,1.91,d,.54,3.82,M.brick,0x754f39)
  g.box(0,3.426,.083,d,.068,.26,M.concrete,0x847866)
  const e=g.child(0,0,-.022)
  if(kind==='well')well(e)
  else if(kind==='repair')repairStand(e)
  else shoeshine(e,seed)
  wallWeather(g,d,2.7,seed,{material:M.peel,base:b})
  ;(w.mapPins??=[]).push({x:g.x,z:g.z,name:kind,kind:kind==='shine'?0:1,side:-1})
}
// The flags of a landing differ by a centimetre or two. Each foot rests on
// the highest rendered stone under it, and the piece is set down on the
// lowest of its feet, so none of them stands clear of the paving.
function flag(w,x,z,y){
  let top=-Infinity
  for(const g of w.cells.values()){
    if(g.lod!==0||!g.n||abs(g.x-x)>6||abs(g.z-z)>6||g.minY>y+.06||g.maxY<y-.12)continue
    const a=g.buffer
    for(let i=0;i<g.n;i+=D*4){
      if(a[i+8]!==M.stone||a[i+4]<.5)continue
      if(x<min(a[i],a[i+D],a[i+2*D],a[i+3*D])||x>max(a[i],a[i+D],a[i+2*D],a[i+3*D]))continue
      if(z<min(a[i+2],a[i+D+2],a[i+2*D+2],a[i+3*D+2])||z>max(a[i+2],a[i+D+2],a[i+2*D+2],a[i+3*D+2]))continue
      for(let j=i+D;j<=i+2*D;j+=D){
        const ax=a[j]-a[i],az=a[j+2]-a[i+2],bx=a[j+D]-a[i],bz=a[j+D+2]-a[i+2]
        const det=ax*bz-az*bx,dx=x-a[i],dz=z-a[i+2]
        if(abs(det)<1e-10)continue
        const s=(dx*bz-dz*bx)/det,t=(dz*ax-dx*az)/det
        if(s<-1e-5||t<-1e-5||s+t>1.00001)continue
        const h=a[i+1]+s*(a[j+1]-a[i+1])+t*(a[j+D+1]-a[i+1])
        if(h<y+.06&&h>y-.12)top=max(top,h)
      }
    }
  }
  return top
}
function rest(f,feet,r,fallback){
  let low=Infinity
  for(const [x,z] of feet){
    let high=-Infinity
    for(let k=0;k<5;k++){
      const [u,,v]=f.at(x+(k&&r*cos(k*PI/2)),0,z+(k&&r*sin(k*PI/2)))
      high=max(high,flag(f.w,u,v,f.y))
    }
    if(high>-Infinity)low=min(low,high-f.y)
  }
  return low<Infinity?low:fallback
}
const corners=(x,z,u,v)=>[[x-u,z-v],[x+u,z-v],[x-u,z+v],[x+u,z+v]]
function outdoor(g,room,trade,d,seed){
  const r=rng(seed^135978)
  g.w.detail(1,()=>{
    if(room==='noodles'){
      const zone=g.child(-1.24,0,-1.12)
      table(zone,0,rest(zone,corners(0,0,.371,.277),.035,-.006)+.006,0,.87,.66);zone.barrier(0,0,.88,.67)
      for(const dx of [-.65,.65]){
        const y=rest(zone,corners(dx,0,.1317,.1317),.03,.012)
        stool(zone,dx,y,0,.31,true)
        zone.barrier(dx,0,.29,.29)
        if(dx<0)g.w.catPerch={pos:zone.at(dx,y+.31*1.21+.021,0),yaw:2.96,seat:true}
      }
    }else if(!room&&r()<.42){
      const x=d*.5-.51
      const m=g.child(x,0,-.54,r(-.25,.25))
      stool(m,0,rest(m,corners(0,0,.1172,.1172),.027,.014),0,.276,r()<.39);g.barrier(x,-.54,.31,.31)
      const rim=Array.from({length:8},(_,k)=>[x-.396+.12*cos(k*PI/4),-.39+.12*sin(k*PI/4)])
      tub(g,x-.396,rest(g,rim,.01,.014),-.39)
    }
  })
}
function ordinary(g,a,d,trade,room,side,main,index,seed){
  const w=g.w,r=rng(seed)
  const focus=main&&(room==='noodles'||a.i===14&&side<0&&index===2)
  const kind=focus?3:main&&a.i===0?5:floor(r(0,12))
  const levels=focus||kind===3||kind===11||a.i===0?2:w.pick([2,2,2,3,3,4])
  const number=main?max(1,206-floor(a.z*.735/2)*2+side-index*2):0
  const options={open:!!room,room,shop:trade,number,canopy:focus?0:a.i===0?2:undefined,
    hanging:focus,gable:true,drop:3}
  // Room decoration is stable under changes to outdoor building order.
  if(room)options.number=4*a.i+side+2
  if(!home(g,d-.023,3.94,levels,kind,options)){
    if(room==='noodles'){
      // A broad stone cap on the back parapet replaces the cat's stool.
      // It belongs to the cleared plot, well outside the lane and entrance.
      const cap=g.child(-d*.345,0,3.94-.265)
      cap.box(0,.36,-.07,.425,.782,.342,M.brick,0x70503c,.87,4)
      cap.box(0,.802,0,.491,.104,.518,M.stone,0x837867)
      cap.barrier(0,0,.491,.518)
      w.catPerch={pos:cap.at(0,.854,0),yaw:1.22,seat:false}
    }
    return
  }
  weather(g,d-.023,levels,kind,options)
  // Household things along the fronts of the main stair. The lanes keep
  // their walls for the refuse put out for collection.
  if(main)frontLife(g,d-.023,options)
  if(main&&a.i>0&&a.i<18)outdoor(g,room,trade,d,seed)
}

// A long street block steps back in a different rhythm on each side of the
// lane. The openings and stocked rooms themselves stay flush to the pavement.
export function lots(a,f,side,main,lane){
  const d=a.z2-a.z1,x=side===1?a.x2:a.x1
  const i=a.i,seed=1004161+i*16487+Math.floor((x+100)*78311)+side*210749
  const r=rng(seed)
  let row=main?(side===1?right:left)[i]:undefined
  if(!row){
    const n=max(1,Math.round(d/r(5.93,8.77)))
    row=Array.from({length:n},()=>d/n>=5.59&&r()<.73?[terrace,brick,timber][floor(r(0,3))]:-1)
  }
  const sizes=main&&design[i]?.length===row.length?design[i]:row.map(()=>r(.89,1.105))
  const norm=sizes.reduce((u,v)=>u+v,0)
  let z=a.z1
  for(const [j,unit] of row.entries()){
    const length=sizes[j]*d/norm
    const b=f.child(x+side*.048,a.y,z+length*.5,side*PI/2)
    z+=length
    const key=unit===arch?171:seed+j*1193611
    const room=Object.hasOwn(interior,unit)?unit:null
    const entry=typeof unit==='number'?unit:room?interior[room]:-1
    f.w.seeded(key,()=>{
      if(typeof unit==='function')building(b,unit,length-.01,min(5.1,3.95+.13*length),key)
      else if(typeof unit==='string'&&!room)streetUse(b,unit,length,key)
      else ordinary(b,a,length,entry,room,side,main,j,key)
    })
  }
}
