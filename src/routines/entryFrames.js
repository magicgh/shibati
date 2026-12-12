import { M, rng, tint, sin, cos, clamp } from '../math.js'

// Top rail and a few visible courses of the roller door. Door stacks already
// occupy the jambs in roomShell. Keep the bottom runner well above the walk.
export function shutter(g,a,n,seed,metal){
  const r=rng(seed^73129)
  const top=2.2625,half=a-.346
  const h=.043,bottom=top-h*n
  const age=seed*.206
  const q=g.child(0,0,-.064)
  for(const t of [-1,1]){
    const x=t*(half+.006)
    q.box(x,top-.089,0,.021,.18,.048,M.metal,0x4f4940,.91)
    q.panel(x,top-.094,-.0246,.007,.155,M.metal,0x282423)
    q.panel(x,top-.066,-.025,.009,.018,M.metal,0x84603e)
  }
  for(let j=0;j<n;j++){
    const y=top-j*h
    const lip=[[0,-.005],[.006,-.01],[.029,-.011],[.034,-.002],[.04,.001],[h,-.005]]
    for(let i=0;i<lip.length-1;i++){
      const [u,z]=lip[i],[v,w]=lip[i+1]
      q.face([-half,y-v,w],[half,y-v,w],[half,y-u,z],[-half,y-u,z],
        M.metal,tint(metal,[1.16,.987,.942,.474,.715][i]),[.85,.94,1.09,.923])
    }
    q.w.detail(2,()=>{
      // Newer zinc splices over rusted sections. A cut end and two small
      // rivets show the physical repair even in the shade of the canopy.
      if(j===0||j===n-1){
        const x=j===0?-half*.64:half*.585
        const w=r(.189,.297)
        q.face([x-w,y-.028,-.0119],[x+w,y-.028,-.0119],[x+w-.008,y-.007,-.0111],[x-w+.002,y-.007,-.0111],
          M.plain,0xd4cfb7,[.79,.896,.99,.966])
        for(const d of [-1,1])q.panel(x+d*(w-.02),y-.018,-.0121,.006,.006,M.metal,0x5b5342)
      }
      for(const x of [-half+.19,half-.24]){
        for(let k=0;k<5;k++){
          const b=x+r(-.071,.027),v=y-r(.009,.017),d=r(.004,.01),w=r(.014,.06)
          q.face([b,v-d,-.0114],[b+w*.68,v-d*1.08,-.0114],[b+w,v-.003,-.0114],[b+.006,v,-.0114],
            M.metal,k%3?0x928977:0x845739,[.71,.91,.89,.761])
        }
      }
    })
    q.w.detail(3,()=>{
      for(let k=0;k<12;k++){
        const x=r(-half+.09,half-.09),w=r(.015,.101),d=r(.0007,.0041),b=y-r(.012,.027)
        const c=k%3?0x623a24:0xb6ab92
        q.face([x-w*.4,b,-.0113],[x+w*.3,b-d,-.0113],
          [x+w*.45,b-d*.7,-.0114],[x-w*.27,b+.002,-.0114],M.metal,c,.78)
      }
    })
  }
  const y=bottom-.015
  q.box(0,y,.001,2*half,.031,.021,M.metal,tint(metal,.7))
  q.box(0,y-.011,-.003,2*half,.008,.032,M.metal,0x493c2d)
  q.panel(0,y+.009,-.0103,2*half-.028,.004,M.metal,0xa09985)
  for(const t of [-1,1]){
    const x=t*(half-.218)
    q.box(x,y-.002,-.014,.105,.025,.012,M.metal,0x674b35)
    for(const d of [-.033,.033])q.panel(x+d,y,-.0206,.009,.009,M.metal,0x39302c)
  }
  q.w.detail(2,()=>{
    const x=-.077+.114*sin(age)
    q.box(x,y,-.014,.152,.022,.011,M.metal,0x8c8071)
    for(const s of [-1,1])q.bar([x+s*.051,y,-.018],[x+s*.051,y-.011,-.049],.005,M.metal,0x51483d,5)
    q.bar([x-.056,y-.011,-.048],[x+.056,y-.011,-.048],.006,M.metal,0x51483d,6,.006,1)
    q.panel(x-.013,y+.001,-.0202,.036,.004,M.metal,0x382b21)
  })
}

// Hanging reed sunscreens. A ragged row of fine sticks, back-lit gaps and
// binder threads at the woven edges replace what would read as one slab.
export function sunBlind(g,left,right,drop,seed,tilt,tea=false){
  const r=rng(seed^4619)
  const span=right-left,q=g.child((left+right)*.5,tea?2.25:2.118,tea?-.029:-.101)
  const X=span*.5
  const s=clamp(drop,tea?.017:.063,1.147)
  const count=Math.max(3,Math.round(s/.014))
  const pos=(u,v,lift=0)=>{
    const x=(u-.5)*span
    return [x,-s*v-tilt*v*u-.008*v*sin(u*3.14159),
      -.009*sin(v*4.53)-.0021*v*cos(7.43*u)+lift]
  }
  q.box(0,0,0,span+.021,.03,.028,M.wood,0x745132)
  for(const t of [-1,1]){
    const u=t*(X-.068)
    q.box(u,-.001,.016,.026,.041,.042,M.metal,0x594330,.91)
    q.panel(u,.001,-.0057,.008,.008,M.glass,0x9c8871)
  }
  const shades=[0xb89762,0xa78251,0x987342,0x856545,0xa98e62,0xae9164]
  for(let i=0;i<count;i++){
    const v=i/count,d=(1-r(.037,.118))/count
    const y=r(-.002,.002)
    const left=r(-.007,.001)/span,right=1+r(-.002,.009)/span
    const c=shades[Math.floor(r(0,6))]
    const k=.84+.059*cos(i*.78)
    for(let j=0;j<2;j++){
      const a=j?.516:left,b=j?right:.516
      const p=pos(a,v+d,y),t=pos(b,v+d,y),m=pos(a,v,y+.0019),n=pos(b,v,y+.0019)
      q.face(t,n,m,p,M.wood,c,[k-.056,k+.097,k+.17,k-.093],
        [i*.0797,.59-b*span,.0099,(b-a)*span*.76])
    }
  }
  const p=pos(0,1),v=pos(1,1)
  const radius=tea?.028:.022+.011*(1-s/1.23)
  const end=[v[0]+.008,v[1],v[2]-.006]
  const begin=[p[0]-.008,p[1],p[2]-.006]
  q.bar(begin,end,radius,M.wood,0x946c3f,12,radius*.97,true)
  q.w.detail(2,()=>{
    for(const u of [.024,.227,.66,.965]){
      for(let k=0;k<5;k++){
        const a=pos(u,k/5,-.004),b=pos(u,(k+1)/5,-.004)
        q.face([b[0]-.0024,b[1],b[2]],[b[0]+.0024,b[1],b[2]],
          [a[0]+.0024,a[1],a[2]],[a[0]-.0024,a[1],a[2]],M.cloth,0x543c2c)
      }
    }
    for(const u of [.147,.87]){
      const x=(u-.5)*span,v=pos(u,1)
      const edge=[x,v[1],v[2]-radius-.008]
      q.bar([x,.008,-.014],edge,.0031,M.cloth,0x65523c,4)
      q.bar([x-.005,v[1],v[2]-.006],[x+.005,v[1],v[2]-.006],radius+.002,M.cloth,0x5b4832,8)
    }
    if(tea)return
    const a=[X-.081,.003,-.012],k=[X-.073,-.407,-.028],b=[X-.069,-.745,-.034]
    q.bar(a,k,.002,M.cloth,0xac935d,4)
    q.bar(k,b,.002,M.cloth,0x77623d,4)
    q.bar(b,[b[0]-.003,b[1]-.037,b[2]],.009,M.wood,0x87623e,7,.012,1)
  })
}
