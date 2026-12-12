import { doorstep } from './stoop.js'
import { animalHomes } from './animals.js'
import { dressWindows } from "./laundry.js"
import { market } from "./market.js"
import { trades, walls } from "./facade.js"
import { streets } from "./ground.js"
import { home } from "./house.js"
import { PI, floor, M, max, mix, sin, ink, tint } from "./math.js"
import { fig, bough, vine, creeper, pot } from "./plants.js"
import { table, stool, tub, railing, utility, pole } from "./props.js"
import { World } from "./world.js"
import { guardCrossings } from "./crossings.js"

function district(seed=2012){
  const w=streets(new World(seed)),r=w.random,L=w.landings,f=w.root
  const end=L.length-1
  w.interiors=[]
  w.timeProps=[]
  const rooms = {1:['noodles',-1,0],5:['hotpot',1,18],8:['home',-1,-1],10:['supplies',1,7],16:['tea',1,3]}
  function border(a,t){return t<0?a.x1:a.x2}
  function stream(flats,runs,main){
    for(let j=0;j<flats.length;j++){
      const a=flats[j],i=a.i
      for(const side of [-1,1]){
        if(a.links[side])continue
        const d=a.z2-a.z1,x=border(a,side)
        let g=f.child(x+side*.048,a.y,a.z,side*PI/2)
        const entry=main&&i===0,shop=main?w.pick([0,1,2,3,4,5,6,7,8,9,10,12,15,-1,-1,-1,-1,-1]):r()<.16?floor(r(0,trades.length)):-1
        const focus=main&&((i===1&&side===-1)||(i===7&&side===1)||(i===14&&side===-1))
        const room=main&&rooms[i]?.[1]===side?rooms[i][0]:null
        const open=!!room
        const kind=focus?3:entry?5:floor(r(0,walls.length))
        let trade=open?rooms[i][2]:entry?7:focus?(i===7?3:14):shop
        if(main&&i===1&&side===1)trade=2
        const levels=focus||entry?2:kind===3||kind===11?2:w.pick([2,2,2,3,3,4])
        home(g,d-.02,3.94,levels,kind,{open,room,shop:trade,number:4*i+side+2,canopy:focus?0:entry?2:undefined,hanging:focus,gable:true,drop:3})
        if(main&&i>0&&i<18){
          w.detail(1,()=>{
            if(room==='noodles'||trade===3){
              const x=side<0?-1.24:1.31
              let zone=g.child(x,0,room==='noodles'?-1.12:-.88,0)
              table(zone,0,0,0,.87,.66);zone.barrier(0,0,.88,.67)
              for(const dx of [-.65,.65]){
                stool(zone,dx,.012,0,.31,true);zone.barrier(dx,0,.29,.29)
              }
            }else if(!open&&r()<.58){
              let x=d*.5-.51
              let m=g.child(x,0,-.54,r(-.28,.28))
              stool(m,0,.014,0,.276,r()<.39);g.barrier(x,-.54,.31,.31)
              tub(g,x-.396,.014,-.39)
            }
          })
        }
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
          if(main||r()<.52)fig(plant,main?(i===0?7.1:r(5,8)):r(4,6),i===0?1.13:.88)
          else bough(g,[.25,high+.61,.88],2.17,23)
          for(let k=0;k<4;k++)vine(g,r(-length*.48,length*.48),high,.34,r(.31,.97),8)
          if(r()<.64||i===0)w.detail(1,()=>creeper(g,r(-.88,.88),high+.27,-.123,a.drop*.65))
          if(main&&![0,5,9,13,17].includes(i))
            home(g.child(0,high,2.12),length-.03,2.13,2,w.pick([1,3,5,7,11]),{drop:.45})
        }else{
          const kind=main&&i===0?10:w.pick([1,3,3,5,6,7,8,9,10,11])
          const lv=kind===3||kind===11?2:w.pick([2,2,2,3,3,4])
          const depth=.853+.078*sin(i*43.311+side*.74)
          const house=g.child(0,high,depth)
          doorstep(g,a,side,high,depth)
          home(house,length-.03,4.245-depth,lv,kind,{gable:true,shop:main&&side===-1&&i===0?1:-1,drop:.09,canopy:4})
          if(main&&i===0){
            g.sign(.77,-.25,-.098,.96,.387,'十八梯',0x245572,0xe8e4cd,'street')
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
  w.loops.forEach(l=>stream(l.flats,l.stairs,false))
  const crossings=[]
  for(const lane of w.loops){
    let lo=lane.flats[0],hi=lane.flats[lane.flats.length-1]
    for(const a of [lo,hi]){
      const b=L[a.i],left=lane.x<0
      const xmin=left?a.x2:b.x2,xmax=left?b.x1:a.x1
      const bridgeWidth=xmax-xmin
      let center=(xmin+xmax)*.5
      const n=max(1,floor(bridgeWidth/4))
      const piers=Array.from({length:n+1},(_,j)=>mix(xmin+1.012,xmax-1.012,j/n))
      for(let dir of [-1,1]){
        let entrance=f.child(center,a.y,(dir===-1?a.z1:a.z2)+dir*.06,dir===-1?PI:0)
        const extend=dir===-1?a===lo:a===hi
        const k=bridgeWidth-7.52
        const behind=w.runs[dir===-1?a.i-1:a.i]
        const depth=behind?Math.min(2.72,behind.z2-behind.z1-.24):2.72
        const wallStart=Math.max(xmin,behind?behind.x2*(left?0:1):-Infinity)
        const wallEnd=left&&behind?Math.min(xmax,behind.x1):xmax
        const offset=left?xmin:wallStart
        entrance.panel(dir*((offset+wallEnd)*.5-center),1.83,depth,wallEnd-offset,9,M.peel,0x908271,.7)
        const front=k>1.43?max(k+.6,2.61):0
        const capWidth=extend?a.x2-a.x1+2.32:0
        crossings.push({a,lane,xmin,xmax,dir,behind,front,capWidth,piers})
        if(front)home(entrance,front,depth-.035,2,w.pick([2,3,5,7]),{shop:k>3.61?w.pick([-1,4,11,15,10]):-1})
        if(extend){
          const cap=f.child((a.x1+a.x2)*.5,a.y,dir===-1?a.z1-.078:a.z2+.078,dir===-1?PI:0)
          home(cap,capWidth,3.18,w.pick([2,3]),w.pick([2,3,5,9,4]),{drop:3,shop:dir===1?[-1,5,-1,17,-1,8,-1][w.loops.indexOf(lane)]:-1})
        }
      }
      const g=f.child(xmin+.33,a.y,a.z1+.19,PI)
      g.sign(0,2.08,-.089,1.09,.35,lane.name,0x245774,0xf0e7cb,'street')
      for(const [j,x] of piers.entries()){
        let pos=f.child(x,a.y,a.z1-.12,PI)
        pos.box(0,1.37,.28,1.97,2.85,.48,M.brick,0x816b57,.85,5)
        if(j===1)utility(pos,.11,1.35,-.07)
        if(r()<.56)w.detail(1,()=>{
          const z=a.z1+.35
          f.bar([x,a.y-.045,z],[x,a.y+.005,z],.177,M.stone,0x574536,14,.177,true)
          pot(f,x,a.y+.005,z,.225,true)
        })
      }
      for(let j=0;j<3;j++)f.wire([xmin,a.y+4.47+j*.16,a.z-.52],[xmax,a.y+4.1+j*.21,a.z+.42],.72+j*.09,.012)
    }
  }
  guardCrossings(w,crossings)
  const top=L[0],bottom=L[end]
  const entry=f.child(.24,0,top.z1-.08,PI)
  home(entry,10.24,4.58,3,8,{number:1,shop:3})
  const deck=f.child(.26,bottom.y,bottom.z2,0)
  deck.box(0,-2.11,0,10.22,4.89,.32,M.block,0x7c806e)
  railing(deck,0,.339,0,9.66,.916)
  for(let x of [-3.81,3.88])fig(deck.child(x,-.26,1.41),7.1,.89)
  // Overhead services follow the grade, with separate spans crossing to each home.
  let prev=null
  for(let i=0;i<=end;i++){
    const a=L[i],side=[1,1,-1,1,-1,1,-1,-1,1,-1][i%10]
    let sign=a.links[side]?-side:side
    if(i===end)sign=1
    const p=[border(a,sign)-sign*.29,a.y,a.z2-.34]
    if(i%2===0){
      let k=r(6.32,7.76)
      pole(f.child(...p,.117),k)
      if(prev){
        for(let n=0;n<6;n++){
          const offset=(n%3-1)*.38
          f.wire([prev.x+offset,prev.h-(n>2?.91:.17),prev.z],[p[0]+offset,p[1]+k-(n>2?.91:.17),p[2]],1.1+.47*sin(n*3.81),n===3?.024:.012,0x262324,14)
        }
      }
      prev={x:p[0],z:p[2],h:p[1]+k}
    }
    const m=w.runs[i]
    if(!m)break
    for(let n=0;n<Math.ceil(r(1,4));n++)
      f.wire([m.x1-.15,m.y+4.4+n*.23,m.z1+.42],[m.x2+.12,m.y+4.1+n*.21,m.z2-.51],r(.36,.88),r(.009,.021),ink,9)
  }
  market(w)
  dressWindows(w)
  animalHomes(w)
  distant(w)
  return w.finish()
}
function distant(w){
  const f=w.root,r=w.random,m=w.landings[18]
  w.lod=-1
  for(let i=-2;i<=18;i++)for(let side of [-1,1]){
    let z=i*10
    for(let k=0;k<2;k++){
      let h=r(9,22),d=r(6,12),x=side*(k===0?26:36)
      const g=f.child(x,-z*.214-5,z,side*PI/2)
      g.box(0,h*.5,d*.5,10.64,h,d,M.skyline,w.pick([0xa49e86,0xaba89c,0x918c78,0x838372,0x899083]),1,5)
      g.box(0,h,d*.5,10.9,.42,d+.19,M.concrete,0x827e6d)
    }
  }
  for(let j=0;j<60;j++){
    let x=r(-116,116),z=r(199,301),h=r(27,106),u=r(8,21),v=r(8,20)
    if(j<19){x=r(-92,92);z=r(-108,-39)}
    if(j>46){x=w.pick([-1,1])*r(44,101);z=r(-10,202)}
    const g=f.child(x,z<0?-18:-62,z,r(-.48,.48))
    const c=w.pick([0x998670,0xa39683,0x9d856e,0x908d80,0x84887f,0xa0917c])
    g.box(0,h/2,0,u,h,v,M.skyline,c,1,4)
    g.box(-u*.13,h+1.05,.04,u*.59,2.18,v*.65,M.concrete,c)
    g.box(u*.28,h*.51,-v*.5,u*.18,h*1.056,1.4,M.concrete,tint(c,1.18))
  }
  f.floor(0,m.y-12,m.z+70,295,180,M.glass,0x838c85)
  w.lod=0
}

export { district, distant }
