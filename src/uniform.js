import { M, PI, TAU, cos, max, mix, sin, smooth, tint } from './math.js'
import { colorMix, grid } from './humanMesh.js'
import { print, textile } from './wardrobe.js'
import { line, oval } from './model.js'

const apronColor=p=>p.variant>.61?0x6f3023:p.variant>.28?0x2b475b:0x335046
const points=(count,fn)=>Array.from({length:count+1},(_,i)=>fn(i/count).slice(0,3))

// Both sides of the apron are attached at the waist. The two free ends
// follow the upper legs independently as the knees rise on a steep flight.
function tieOffset(a,v){
  const front=max(0,sin(a))
  return .0038+.00121*sin(PI*v*2)+.008*(1-v)**2+.013*front**2*(1-v)
}

function apronSkirt(part,p,lod,section,rows,sample){
  if(p.role!=='clerk')return
  const n=[13,8,4,3][lod],m=[16,9,5,3][lod]
  const cloth=apronColor(p)
  const mass=.579+.421*p.build
  const depth=(p.feminine?.129:.133)*mass+(p.coat?.018:p.jacket?.01:0)
  const hips=.089*(.73+.27*p.build)
  const width=.185*mass+(p.jacket?.012:0)
  const wrap=p.variant>.433?1:-1
  for(let i=0;i<2;i++){
    const s=2*i-1
    part('apron'+i,f=>{
      function point(u,v,bump=0){
        const hanging=smooth(.035,.965,v)
        const edge=u*u
        const t=u+(s===wrap?-.121:-.022)*(1-u)**3
        const front=cos(1.29*t),out=sin(1.29*t)
        const skirt=(.011+.023*p.variant)*hanging
        const fold=.0039*sin(15*u+s+v*2)+.0032*cos(31*u-4*v+s)+.0012*sin(v*22+u*29)
        const x=s*(out*(width+skirt*.53)-hips)
        const rise=v**4*(.05*edge+.012*sin(3.3*u+s)+.0042*cos(16*u+4*v))
        const y=.056-.338*v+rise+.004*sin(2.5*u+s)*v
        const belly=.007+max(0,p.belly||0)*.58
        const z=(depth+.001+belly+skirt+fold)*front+.007+hanging*.025*edge+bump+
          (s===wrap?.007:0)*(1-u)**3
        const fade=sin(12*u+5*v)*cos(18*u-21*v)
        const c=colorMix(cloth,0xd5b291,.037+.064*v*v*(1+fade))
        const arc=PI*.5-s*(1.29*t)
        const seal=.055+.006*sin(2*arc+1.713)
        const anchor=sample(section(rows,seal),arc,tieOffset(arc,.19)-.0026)
        const k=smooth(0,.269,v)
        return [mix(anchor[0]-s*hips,x,k),y+(anchor[1]-.056)*(1-k),
          mix(anchor[2]+.007+bump,z,k),.974+.138*fold*114-.049*edge,c,null,u,textile(print.twill,y,true)]
      }
      grid(f,n,m,M.cloth,cloth,(u,v)=>point(u,v),false,[0,0,1])
      if(lod>=2)return
      const bind=colorMix(cloth,0xc4a37d,.341)
      grid(f,n,1,M.cloth,bind,(u,v)=>{
        const q=point(u,.962+v*.025,.002)
        q[4]=bind
        return q
      })
      if(!lod){
        line(f,points(m,v=>point(.027,v,.002)),.00131,M.cloth,tint(cloth,.743),3)
        line(f,points(n,u=>point(u,.969,.003)),.00062,M.cloth,tint(bind,1.216),3)
      }
      if(s!==wrap)return
      // A patch pocket, with a thumb-worn top edge.
      const pouch=(u,v,d=0)=>point(.119+.533*u,.217+.253*v+.017*sin(PI*u),
        .0046+.0044*sin(PI*u)*sin(PI*v)+d)
      grid(f,lod?4:8,lod?3:7,M.cloth,cloth,(u,v)=>{
        const q=pouch(u,v)
        q[4]=tint(cloth,1.1)
        return q
      })
      line(f,points(7,u=>pouch(u,0,.0022)),.00325,M.cloth,bind,4)
    },'waist'+i,-.281,.012)
  }
}

function waistTie(f,p,lod,section,rows,sample){
  const merchant=p.role==='produce'
  const cloth=merchant?(p.variant>.46?0x513728:0x394235):apronColor(p)
  const n=lod===0?40:lod===1?20:10
  const mid=merchant?.105:.073
  const width=merchant?.034:.058
  const around=(u,v,extra=0)=>{
    const a=u*TAU,y=mid+width*(v-.5)+.006*sin(2*a+1.713)
    const q=sample(section(rows,y),a,(merchant?.006:tieOffset(a,v))+extra)
    q[3]=.907+.09*sin(PI*v)
    q[4]=cloth;q[7]=textile(print.twill,y)
    return q
  }
  grid(f,n,lod?2:6,M.cloth,cloth,(u,v)=>around(u,v),true)
  const trim=tint(cloth,1.32)
  if(lod>=2)return
  for(const h of [.092,.871]){
    grid(f,n,1,M.cloth,trim,(u,v)=>{
      const q=around(u,h+.035*v,.0022)
      q[4]=trim
      return q
    },true)
  }
  if(merchant){
    // A zippered waist purse keeps small change away from the baskets.
    const bag=(u,v,d=0)=>{
      const a=1.322+1.083*(u-.5)
      const y=.117-.101*v-.013*sin(PI*u)
      const q=sample(section(rows,y),a,.014+d+.043*sin(PI*u)**.64*(.47+.53*sin(PI*v)))
      q[3]=.93+.041*cos(9*u)*sin(v*PI)
      q[4]=cloth;q[7]=textile(print.twill,y,true)
      return q
    }
    grid(f,lod?7:15,lod?5:8,M.cloth,cloth,(u,v)=>bag(u,v),false,[0,0,1])
    line(f,points(11,u=>bag(u,.214,.002)),.0031,M.metal,0xa28b63,4)
    line(f,points(11,u=>bag(u,.744,.002)),.00192,M.cloth,trim,4)
    if(!lod){
      line(f,[bag(.193,.214,.005),bag(.197,.283,.016),bag(.217,.431,.011)],.0028,M.metal,0xc5aa81,5)
      for(let i=0;i<25;i++)
        f.bar(bag(.08+.034*i,.181,.004),bag(.08+.034*i,.244,.004),.00089,M.metal,0x786549,3)
    }
  }else{
    const [x,y,z]=around(.728,.5,.007)
    oval(f,x,y,z,.029,.024,.02,M.cloth,tint(cloth,1.09),lod?6:9)
    for(const sign of [-1,1]){
      const fall=(u,v)=>[x+sign*(.041*v+.013*sin(7*v))+(u-.5)*.036,
        y-.163*v+.005*sin(5*u),z-.031*v-.011*sin(4*v+u*3),.93+.04*cos(8*u)]
      grid(f,lod?2:4,8,M.cloth,cloth,fall,false,[0,0,-1])
    }
  }
}

function tape(f,p,lod,front){
  // The ends of the measuring tape fall unevenly either side of the collar.
  const yellow=p.variant>.42?0xd4ab4d:0xd8c8ab
  const steps=lod?8:27
  for(const s of [-1,1]){
    function onShirt(u,v,d=0){
      const y=.453-(s<0?.389:.298)*v
      const x=s*(.096-.031*v+.012*sin(v*5+s))+.019*(u-.5)
      const q=front(x,y,.015+.004*sin(13*v+s)+d)
      return [q[0],q[1]+.014*smooth(.23,0,v),q[2],.927+.067*cos(v*17)]
    }
    grid(f,lod?1:3,steps,M.cloth,yellow,(u,v)=>onShirt(u,v),false,[0,0,1])
    if(lod>=2)continue
    grid(f,2,1,M.metal,0x957845,(u,v)=>onShirt(u,.976+.024*v,.0015))
    const count=s<0?39:30
    for(let j=0;j<count;j++){
      const v=j/count
      f.bar(onShirt(0,v,.0016),onShirt(j%5?.397:.817,v,.0017),.00067,M.plain,0x403927,3)
      if(!lod)f.bar(onShirt(0,v+.5/count,.0018),onShirt(.198,v+.5/count,.0018),.00042,M.plain,0x59442b,3)
    }
  }
  const ends=[-1,1].map(s=>front(s*(.096+.012*sin(s)),.453,.015))
  grid(f,2,lod?8:21,M.cloth,yellow,(u,v)=>{
    const a=PI*v
    return [mix(ends[0][0],ends[1][0],.5-.5*cos(a)),
      mix(ends[0][1],ends[1][1],v)+.014+.058*sin(a)+.019*(u-.5),
      mix(ends[0][2],ends[1][2],v)-.132*sin(a)]
  })
}

function tools(f,p,lod,front){
  // A steel folding rule, carpenter's pencil and two pen clips protrude
  // from the patch pockets. Their lower ends disappear behind the welt.
  if(lod===0){
    for(const sign of [-1,1]){
      const x=sign*.081
      const top=.389
      const c=sign<0?0xca9558:0x989684
      grid(f,3,5,sign<0?M.wood:M.metal,c,(u,v)=>front(x+.015*(u-.5),.343+(top-.343)*v,.0069+.004*v))
      for(let j=0;j<=8;j++){
        const y=.349+.0046*j
        f.bar(front(x-.007,y,.0114),front(x+(j%5?-.0037:.0014),y,.0114),.0005,M.plain,0x363630,3)
      }
      const clip=sign<0?0x8c3025:0x292929
      const h=x+.018
      f.bar(front(h,.344,.0061),front(h,.38,.012),.0045,M.plain,clip,7,.0044,true)
      line(f,[front(h,.377,.013),front(h,.373,.018),front(h,.332,.011)],.00156,M.metal,0xc4b891,5)
    }
  }
  if(lod<=1){
    const rag=(u,v)=>{
      const x=.109+.064*(u-.5)+.011*sin(v*3)
      const y=.166-.145*v+.0054*sin(7*u+v*.75)
      const q=front(x,y,.013+.018*v+.0043*sin(u*15+v*6))
      return [...q,.879+.13*sin(12*u+3*v),0x8c846c,null,u,textile(print.oil,y,true)]
    }
    grid(f,lod?4:10,lod?5:11,M.cloth,0x8c846c,rag,false,[0,0,1])
    line(f,points(9,u=>rag(u,.911)),.0018,M.cloth,0x473529,4)
  }
}

function uniformDetails(f,p,lod,front,section,rows,sample){
  if(p.role==='clerk'||p.role==='produce')waistTie(f,p,lod,section,rows,sample)
  if(p.role==='tailor')tape(f,p,lod,front)
  if(p.role==='repair')tools(f,p,lod,front)
  if(p.role==='post'&&lod<=1){
    const green=0x596343
    const patch=(u,v)=>front(-.118+.076*u,.333+.034*v,.0076)
    grid(f,5,3,M.cloth,green,patch)
    line(f,[patch(.094,.69),patch(.403,.313),patch(.896,.729)],.00198,M.cloth,0xceae55,4)
  }
}
export { apronSkirt, uniformDetails }
