import { eastDistrict, eastOpening } from './east/index.js'
import { upperDistrict, upperCap, upperPlot } from './upper/index.js'
import { remnants } from './remnants.js'
import { footing, lowerMarket } from './footOfHill.js'
import { measureAdditions } from './live/placement.js'
import { additions } from './additions.js'
import { distant } from './horizon.js'
import { lots, building } from './lots.js'
import brick from './blocks/brick.js'
import timber from './blocks/timber.js'
import terrace from './blocks/terrace.js'
import { alleyPlate } from './streetEnamel.js'
import { doorstep, stoopLife } from './stoop.js'
import { animalHomes } from './animals.js'
import { dressWindows } from "./laundry.js"
import { market } from "./market.js"
import { breakfastSite } from './routines/breakfast.js'
import { trades, walls, weather } from "./facade.js"
import { streets } from "./ground.js"
import { home } from "./house.js"
import { PI, floor, M, max, mix, sin, tint } from "./math.js"
import { connectPoles, crossingService, poleSites, stairService, telecom } from './poleNetwork.js'
import { fig, bough, vine, creeper, pot } from "./plants.js"
import { table, stool, tub, railing, utility, pierMeter, pole } from "./props.js"
import { World } from "./world.js"
import { guardCrossings } from "./crossings.js"

function district(seed=2012, view, vacancies=[], compact=false){
  const w=streets(new World(seed,compact)),r=w.random,L=w.landings,f=w.root
  w.shelters=[]
  w.mapBlocks=[]
  w.vacancies=new Set(vacancies)
  w.cleared=new Map()
  const end=L.length-1
  w.interiors=[]
  w.timeProps=[]
  function border(a,t){return t<0?a.x1:a.x2}
  function stream(flats,runs,main,lane){
    for(let j=0;j<flats.length;j++){
      const a=flats[j],i=a.i
      for(const side of [-1,1]){
        if(a.links[side]||upperPlot(a,side,main)||eastOpening(lane,a,side))continue
        lots(a,f,side,main,lane)
      }
    }
    for(const a of runs){
      const i=a.i
      for(const side of [-1,1]){
        const length=a.z2-a.z1,x=border(a,side),z=(a.z1+a.z2)/2
        const face=f.child(x+side*.042,a.y,z,side*PI/2)
        const g=face
        let terrace=main?(side===1?[0,2,4,5,9,12,16,17].includes(i):[1,3,6,7,10,13,15].includes(i)):r()<.31
        const high=terrace?r(.18,.71):r(.128,.34)
        const h=high+a.drop+.47
        g.box(0,high-h/2,2.2,length-.012,h,4.4,M.block,w.pick([0x756e5d,0x646559,0x837e69,0x70736a]),.85,5)
        g.floor(0,high+.008,2.2,length,4.48,M.stone,0x817c6a)
        if(terrace){
          g.box(0,high+.092,.13,length,.22,.47,M.concrete,0x796d5a,.93,5)
          if(r()<.72||i===0)railing(g,0,high+.2,.09,length-.056,.79)
          const plant=g.child(length*r(-.24,.24),high,1.03)
          if(main||r()<.52){
            // An east-district house now stands on the west terrace of the
            // sixth 善果巷 flight. Its sapling keeps the same draws but too
            // little room to grow, so no trunk rises through that roof.
            const height=main?(i===0?7.1:r(5,8)):r(4,6)
            fig(plant,lane?.name==='善果巷'&&side<0&&i===6?0:height,i===0?1.13:.88)
          }
          else {
            const fork=[.25,high+.61,.88]
            g.bar([.02,high-.14,.97],fork,.067,M.bark,0x685744,6,.034)
            bough(g,fork,2.17,23)
          }
          for(let k=0;k<4;k++)vine(g,r(-length*.48,length*.48),high,.34,r(.31,.97),8)
          if(r()<.64||i===0)w.detail(1,()=>creeper(g,r(-.88,.88),high+.27,-.123,a.drop*.65))
          if(main&&![0,5,9,13,17].includes(i))
            home(g.child(0,high,2.12),length-.03,2.13,2,w.pick([1,3,5,7,11]),{drop:.45})
        }else{
          const kind=main&&i===0?10:w.pick([1,3,3,5,6,7,8,9,10,11])
          const lv=kind===3||kind===11?2:w.pick([2,2,2,3,3,4])
          const depth=.853+.078*sin(i*43.311+side*.74)
          const house=g.child(0,high,depth),known=w.doorways?.length??0
          doorstep(g,a,side,high,depth)
          if(home(house,length-.03,4.245-depth,lv,kind,{gable:true,shop:main&&side===-1&&i===0?1:-1,drop:.09,canopy:4}))
            weather(house,length-.03,lv,kind,{shop:main&&side===-1&&i===0?1:-1})
          stoopLife(g,a,side,high,depth,(w.doorways??[]).slice(known),house.holes)
          if(main&&i===0){
            utility(g,1.637,-.49,-.073,.32)
          }else if(r()<.39)utility(g,side*.27,-.26,-.084,.39)
        }
        if(r()<.4){
          const left=side===1?a.drop:0,right=a.drop-left
          g.bar([-length*.5,-left+.12,-.13],[length*.5,-right+.12,-.13],.036,M.metal,0x7a6a48,6)
        }
      }
    }
  }
  stream(L,w.runs,true)
  w.loops.forEach(l=>stream(l.flats,l.stairs,false,l))
  const crossings=[]
  for(const lane of w.loops){
    let lo=lane.flats[0],hi=lane.flats[lane.flats.length-1]
    for(const a of [lo,hi]){
      const b=L[a.i],left=lane.x<0
      const c=a.crossing
      const xmin=left?a.x2:b.x2,xmax=left?b.x1:a.x1
      const bridgeWidth=xmax-xmin
      let center=(xmin+xmax)*.5
      const n=max(1,floor(bridgeWidth/4))
      const piers=Array.from({length:n+1},(_,j)=>mix(xmin+1.012,xmax-1.012,j/n))
      for(let dir of [-1,1]){
        let entrance=f.child(center,a.y,(dir===-1?c.z1:c.z2)+dir*.06,dir===-1?PI:0)
        const extend=dir===-1?a===lo:a===hi
        const wing=(c.z1-a.z1)>.35
        const k=bridgeWidth-7.52
        const behind=w.runs[dir===-1?a.i-1:a.i]
        const inset=dir===-1?c.z1-a.z1:a.z2-c.z2
        // A wing ends flush with the first houses beside the next flight, so
        // their doors, doorsteps and terraces open onto the steps again.
        const depth=wing?inset-.06:behind?Math.min(2.72,behind.z2-behind.z1-.24):2.72
        // The backdrop closes only the gap between the 4.4 m frontages that
        // line both flights, behind their doorsteps, terraces and doors.
        const flight=lane.stairs.find(s=>s.i===(dir<0?a.i-1:a.i))
        const near=behind&&(left?behind.x1-4.4:behind.x2+4.4),far=flight&&(left?flight.x2+4.4:flight.x1-4.4)
        const offset=Math.max(xmin,(left?far:near)??-Infinity)
        const wallEnd=Math.min(xmax,(left?near:far)??Infinity)
        // These two former boundaries now have a public lane behind them.
        // Keep the existing building returns visible from the new route.
        const exposedBack=a===lo&&(lane.name==='善果巷'||lane.name==='清真寺巷')
        if(!exposedBack&&!wing&&wallEnd>offset)entrance.panel(dir*((offset+wallEnd)*.5-center),1.83,depth,wallEnd-offset,9,M.peel,0x908271,.7)
        const front=wing?bridgeWidth:k>1.43?max(k+.6,2.61):0
        const capWidth=extend?a.x2-a.x1+2.32:0
        crossings.push({a,lane,xmin,xmax,dir,behind,front,capWidth,piers})
        if(wing){
          const n=Math.max(1,Math.round(bridgeWidth/7.2))
          for(let j=0;j<n;j++){
            const seed=4712+a.i*17639+dir*95781+j*6521
            const box=entrance.child(((j+.5)/n-.5)*bridgeWidth,0,0)
            const form=[brick,timber,terrace,timber][seed&3]
            building(box,form,bridgeWidth/n-.012,depth,seed)
          }
        }else if(front)home(entrance,front,depth-.035,2,w.pick([2,3,5,7]),{shop:k>3.61?w.pick([-1,4,11,15,10]):-1})
        if(extend){
          const upper=upperCap(f,a,lane,dir,capWidth)
          const cap=upper??f.child((a.x1+a.x2)*.5,a.y,dir===-1?a.z1-.078:a.z2+.078,dir===-1?PI:0)
          // The lane walls hide 1.16 m of this facade on either side, so its
          // door and frame are kept within the lane's own width.
          home(cap,capWidth,3.18,w.pick([2,3]),w.pick([2,3,5,9,4]),{drop:3,shop:dir===1?[-1,5,-1,17,-1,8,-1][w.loops.indexOf(lane)]:-1,span:upper?undefined:a.x2-a.x1})
        }
      }
      if(a===lo)alleyPlate(f,lane.name,c,a.y,left)
      if(c.z1>a.z1+.35)continue
      for(const [j,x] of piers.entries()){
        let pos=f.child(x,a.y,a.z1-.12,PI)
        pos.box(0,1.37,.28,1.97,2.85,.48,M.brick,0x816b57,.85,5)
        if(j===1)pierMeter(pos,.11,1.35,-.07)
        if(r()<.56)w.detail(1,()=>{
          const z=a.z1+.35
          f.bar([x,a.y-.045,z],[x,a.y+.005,z],.177,M.stone,0x574536,14,.177,true)
          pot(f,x,a.y+.005,z,.225,true)
        })
      }
      crossingService(f,a,piers)
    }
  }
  guardCrossings(w,crossings)
  const bottom=L[end]
  upperDistrict(w)
  for(const sign of [-1,1]){
    const root=f.child(sign<0?bottom.x1:bottom.x2,bottom.y,bottom.z2)
    fig(footing(root,sign),7.1,.56)
  }
  // Every crossarm returns the actual binding points of its six insulators.
  const sites=poleSites(L)
  let prev=null
  for(let i=0;i<=end;i++){
    if(sites[i]){
      const {x,y,z,angle,side,rise}=sites[i]
      const next=pole(f.child(x,y,z,angle),r(6.32,7.76)+rise,i,side)
      if(prev){connectPoles(f,prev,next);telecom(f,prev,next)}
      prev=next
    }
    const m=w.runs[i]
    if(!m)break
    const wires=[]
    for(let n=0;n<Math.ceil(r(1,4));n++)wires.push({drop:r(.36,.88),radius:r(.009,.021)})
    stairService(w,m,wires)
  }
  market(w)
  w.seeded(60211,()=>breakfastSite(w))
  remnants(w)
  dressWindows(w,true)
  animalHomes(w)
  w.seeded(781521,()=>lowerMarket(w))
  eastDistrict(w)
  distant(w)
  if(view)measureAdditions(w,view,additions)
  return w.finish()
}

export { district, distant }
