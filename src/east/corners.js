import { M, min, max, cos, sin, rng, tint, floor } from '../math.js'
import { wearCard } from '../wallMasks.js'
import { billWall } from '../handbills.js'
import { vine } from '../plants.js'

const key=(x,z)=>Math.round(x*1000)+','+Math.round(z*1000)
function end(s,dir){
  return key(s.x+cos(s.angle)*s.width*.5*dir,s.z-sin(s.angle)*s.width*.5*dir)
}

// A stair fork has two long walls meeting a short third face. The height
// at the stone nose must be measured at both ends of that face. An
// independently sampled return leaves its neighbours' caps poking through.
export function joins(screens){
  const levels=new Map()
  const right=new Map(screens.map(s=>[end(s,1),s]))
  const left=new Map(screens.map(s=>[end(s,-1),s]))
  return {
    put(s,dir,h){levels.set(end(s,dir),s.y+h)},
    pier(s){
      if(s.plinth||s.side||s.mouths||s.width>1.415)return false
      const l=right.get(end(s,-1)),r=left.get(end(s,1))
      return l?.side&&r?.side&&sin(l.angle-s.angle)>.28&&sin(s.angle-r.angle)>.28
    },
    height(s){
      const at=dir=>(levels.get(end(s,dir))??s.y)-s.y
      return max(at(1),at(-1),1.07)
    }
  }
}

function footing(f,w,h,r){
  const tone=r()<.5?0x857964:0x756f60
  const n=Math.ceil(h/.224),mat=M.stone
  f.box(0,h*.5-.109,.077,w+.057,h+.218,.292,M.block,0x5a533d,.66,6)
  for(let i=0;i<n;i++){
    const t=h*(i+1)/n,b=h*i/n
    const cuts=[-w*.5-.037,w*.5+.037]
    if(w>.746||w>.444&&i%2)cuts.splice(1,0,w*r(-.22,.23))
    for(let j=1;j<cuts.length;j++){
      const a=cuts[j-1]+.0036,c=cuts[j]-.0036
      const d=r(-.097,-.079)
      const l=d+r(-.003,.004),u=d+r(-.006,.003)
      const y=t-.005
      const p=[a+r(.001,.008),y-.013,l],q=[c-r(.003,.012),y-.014,u]
      const A=[a+.007,y,l+.014],B=[c-.008,y,u+.012]
      const col=tint(tone,r(.847,1.163))
      f.face([a,b,l+.006],[c,b,u+.004],q,p,mat,col,[.47,.51,.83,.87])
      f.face(p,q,B,A,mat,col,.94)
      f.face(A,B,[c,y,.164],[a,y,.164],mat,col,.86)
      for(const [x,z,tip] of [[a,l,p],[c,u,q]]){
        f.face([x,b,z+.004],[x,b,.14],[x,y,.14],tip,mat,col,.67)
      }
    }
  }
}

// A pair of cast-iron collars and a return elbow fit the short end of
// a shared water service. The elbow enters the wall under the cap.
function riser(g,h,r){
  const d=-.061
  const c=r()<.4?0x3c645b:0x5e4a39
  g.bar([0,.037,d],[0,h-.175,d],.028,M.metal,c,8)
  g.bar([0,h-.175,d],[0,h-.151,.019],.028,M.metal,c,8,.029,true)
  for(const y of [.137,h*.47,h-.226]){
    g.bar([0,y-.024,d],[0,y+.019,d],.037,M.metal,tint(c,.81),8,.037,true)
    g.box(0,y,-.019,.132,.036,.041,M.metal,0x534635,.83,1)
    for(const s of [-1,1])g.bar([.051*s,y,-.038],[.051*s,y,-.048],.008,M.metal,0x937354,5,.008,true)
  }
  const y=.624
  g.bar([0,y,d],[0,y-.04,.03],.02,M.metal,0x5f4b33,7,.026)
  g.bar([0,y,d],[0,y,d-.044],.011,M.metal,0x99724f,6,.008,true)
  g.bar([-.046,y+.011,d-.048],[.046,y-.011,d-.048],.009,M.metal,0x9d4228,6,.009,true)
}

export function stairFork(f,s,high){
  const w=s.width,r=rng(113337^s.seed)
  const h=high+r(.13,.214),toe=r(.369,.651)
  const [mat,colour]=[[M.peel,0xafa487],[M.render,0x968b71],[M.brick,0x77695c],
    [M.peel,0x938571],[M.brick,0x87503a]][floor(r(0,5))]
  const cap=tint(0x81745f,r(.973,1.22))
  f.box(0,-4,.109,w+.003,8.12,.251,M.block,0x635d48,.74,6)
  f.box(0,h*.5,.1,w+.027,h,.266,mat,colour,[.53,.58,.96,.79],4)
  footing(f,w,toe,r)
  f.box(0,h-.017,.079,w+.062,.059,.302,M.brick,tint(cap,.83),.84)
  f.box(0,h+.059,.073,w+.115,.1,.349,M.stone,cap,.97)
  const g=f.child(0,0,-.033)
  const main=r()
  f.w.seeded(s.seed^34172,()=>f.w.detail(1,()=>{
    wearCard(g,.008,toe+.28,-.0021,w*.96,.71,M.wallSkirt,0x6c694e,.73)
    const t=min(w*.78,h*.39)
    wearCard(g,r(-.078,.071)*w,h-.084-t*.5,-.0045,t,t*.99,
      mat===M.brick?M.wallLime:M.wallBrick,mat===M.brick?0xbba991:0x94563e,.83)
    if(main<.398){
      const x=(s.seed&512?1:-1)*(w/2-.109)
      riser(g.child(x,0,0),h,r)
      wearCard(g,x-.023,h*.514,-.003,.167,h*.919,M.wallLeak,0x695b38,.77)
    }else if(main<.754&&h>1.68){
      const slots=f.w.east.pierNotices??=[]
      const subjects=[0,3,4,1,5]
      if(slots.length<subjects.length){
        billWall(g,w*.81,min(2.28,h-.11),s.seed,subjects[slots.length])
        slots.push(s.id)
      }
    }
    if(r()<.64)vine(f,r(-.37,.37)*w,.016,-.092,r(.086,.153),6)
    if(main>.73||r()<.25){
      for(let k=0;k<3;k++)vine(f,r(-.32,.32)*w,h+.104,r(.02,.101),r(.132,.329),7)
    }
  }))
}
