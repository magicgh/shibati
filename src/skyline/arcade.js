import { M, PI, cos, floor, max, rng, sin, tint } from '../math.js'
import { bulb, tube, wash, windowLight } from './illumination.js'
import { panes } from './panes.js'
import { condenser, cover } from './section.js'

// Along the crest an older commercial block stands against a red tiled
// office slab. These are anonymous profiles based on the building types
// in the 2009 photographs, not surveyed individual lots.
const cream=0xd1ccb9,red=0xa16655,white=0xc6c6bd
const grey=0x848377,amber=0xc88e57,dark=0x535954

function elevations(g,w,d,detail){
  for(let i=0;i<4;i++){
    const b=i%2?w:d,l=i%2?d:w
    const p=g.child(0,0,0,PI*i*.5).child(0,0,-.5*b)
    detail(p,l,i)
  }
}

// Cylindrical roof lights above a stepped podium. The bottom of each strip
// seats on a concrete upstand. Individual steel ribs cross the glazing.
function skylight(g,w,d){
  const point=(i,z,k=1)=>[cos(i*PI/10)*w*k*.5,sin(i*PI/10)*w*k*.38,z]
  const mid=d*.5,blue=0x397480
  g.box(0,-.145,0,w+.47,.411,d+.23,M.tile,cream)
  for(let i=0;i<10;i++){
    const a=point(i,-mid),b=point(i+1,-mid)
    g.face(a,b,point(i+1,mid),point(i,mid),M.glass,tint(blue,.81+.2*sin((i+.5)*PI/10)))
    for(let j=0;j<=4;j++){
      const z=d*(j*.25-.5)
      g.face(point(i,z-.071,1.017),point(i+1,z-.071,1.017),
        point(i+1,z+.071,1.017),point(i,z+.071,1.017),M.metal,grey)
    }
    for(const z of [-mid,mid]){
      const c=[0,0,z]
      g.face(point(i,z),point(i+1,z),c,c,M.glass,blue,.89)
      g.bar(c,point(i+1,z),.049,M.metal,dark,3)
    }
    if(i%2)g.bar(point(i,-mid,1.012),point(i,mid,1.012),.056,M.metal,grey,4)
  }
  tube(g,0,.13,-mid-.132,w+.23,.412,0x5ec1c2)
}

function mall(g,w,d,h,r){
  g.box(0,h*.5-4.6,0,w-1.05,h+9.2,d-1.05,M.stone,0x857b69,.82,4)
  elevations(g,w,d,(p,l,i)=>{
    const n=max(3,Math.round(l/3.41)),span=l/n
    p.panel(0,h*.5,.193,l,h,M.skyline,0x627672,.84,[.26,0,.38*n,.2*Math.round(h/3.75)])
    for(let j=0;j<=n;j++){
      const x=l*(j/n-.5)+(j===0?.281:j===n?-.281:0)
      p.box(x,h*.5,.142,.569,h,.789,M.concrete,cream,.889,7)
    }
    for(const y of [h*.324,h*.682,h-.29]){
      p.box(0,y,-.081,l+.324,.616,.714,M.tile,white,.936,1)
    }
    const shade=tint(0x64736c,r(.821,.979))
    p.panel(0,h*.32,-.45,l-.383,.342,M.metal,shade)
    for(let j=0;j<n;j++){
      const x=span*(j+.5-n*.5)
      if(r()<.439)windowLight(p,x,h*.494,.127,span*.756,h*.209,0xcfbb8f)
    }
    if(i>1){
      tube(p,0,h-.29,-.59,l*.989,.317,amber)
      for(const s of [-1,1])wash(p,s*(l-.529)*.5,h-.953,-.34,.676,1.243,amber)
    }
  })
  g.box(0,h+.096,0,w+.516,.286,d+.53,M.concrete,0x938f84,.93,4)
}

// Horizontal spandrels stand proud of the casements. On the older red
// building the frame lines and condenser racks interrupt the floor bands.
function slab(g,w,d,rows,ceramic,r){
  const col=ceramic?red:white,pitch=ceramic?3.324:3.614
  const h=pitch*rows,band=ceramic?1.038:1.457
  const core=ceramic?.46:.66
  g.box(0,h*.5,0,w-1.16,h,d-1.16,M.tile,dark,.88,4)
  elevations(g,w,d,(p,l,i)=>{
    const end=i%2!==0,stair=end&&!ceramic
    const span=stair?l*.29:l-(ceramic?1.32:2.09)
    const a=stair?l*.18:0
    const n=Math.round(span/(ceramic?3.189:3.867))
    const q=p.child(a,0,0)
    if(stair){
      p.panel(0,h*.5,0,l,h,M.tile,col,[.72,.78,.966,.927])
      p.panel(a,h*.5,-.18,span,h,M.skyline,0x667777,.92,[0,0,.2*n,.2*rows])
      for(const s of [-.27,-.21])p.panel(s*l,h*.5,-.091,.743,h,M.skyline,0x6e8183,.896,[.1,.03,.2,.2*rows])
    }else{
      for(const s of [-1,1]){
        p.box((l-core)*.5*s,h*.5,.041,core,h,.852,M.tile,col,.97,7)
      }
      p.panel(0,h*.5,.432,l,h,M.glass,0x424d4b,.735)
    }
    const depth=stair?-.384:-.079
    for(let j=0;j<rows;j++){
      const y=j*pitch
      if(!stair)panes(q,y+band,.199,pitch-band,span+.174,n,ceramic?0:2,r,.08)
      const c=tint(col,r(.932,1.037))
      q.panel(0,y+band*.5,depth,stair?span+.21:l,band,M.tile,c,[.778,.869,.968,.975])
      if(!stair){
        q.floor(0,y,.139,l,.498,M.concrete,dark,.61)
        q.floor(0,y+band,.139,l,.498,M.concrete,grey,.861)
      }
      if(ceramic&&j&&r()<.59){
        const u=(floor(r(0,n))+.5-.5*n)*span/n
        condenser(q,u,y+band*.59,depth-.027,r)
      }
      if(ceramic&&(j===4||j===rows-4)){
        p.box(0,y-.08,-.227,l+.29,.398,.514,M.stone,dark,.908,1)
      }
    }
    if(!stair)for(let j=0;j<=n;j++){
      const x=span*(j/n-.5)
      p.box(x,h*.5,.046,j%3===1?.479:.23,h,.698,M.tile,ceramic?0x976451:col,.947,7)
      if(j%3===1&&ceramic)p.panel(x+.163,h*.5,-.342,.091,h,M.metal,dark)
    }
    p.box(0,h-.471,-.259,l+.994,.954,.59,M.tile,col,.989,1)
    if(ceramic){
      p.panel(0,h-.928,-.582,l+.427,.291,M.metal,dark)
      if(i%2===0)tube(p,0,h-.643,-.612,l,.37,0xe58b68)
    }else{
      for(const s of [-1,1]){
        wash(p,s*(l*.5-.68),h-1.52,-.623,1.523,2.84,0x85bac4)
      }
    }
  })
  g.box(0,h+.068,0,w+.492,.191,d+.49,M.concrete,grey,.943,4)
  const q=g.child(-w*.159,h+.162,d*.072)
  q.box(0,1.702,0,w*.45,3.436,d*.476,M.tile,col,.906,4)
  q.box(0,3.372,0,w*.47,.273,d*.51,M.stone,grey)
  q.panel(0,1.6,d*.238+.082,w*.32,1.997,M.shutter,dark,.83)
  if(!ceramic){
    cover(q,0,0,3.658,w*.482,d*.513,1.786,0x61716b,true)
    q.bar([0,5.283,0],[0,13.618,0],.127,M.metal,grey,5,.064)
    for(const s of [-1,1])q.bar([w*s*.161,4.669,0],[0,10.62,0],.046,M.metal,dark,3)
    bulb(q,0,13.64,.163,1.08,0xe14c2e)
  }else{
    // Lift room and a row of roof-level cooling towers with ring guards.
    for(let j=0;j<3;j++){
      const p=g.child(w*.269,h+.141,(j-1)*3.719)
      p.box(0,.352,0,3.532,.728,3.219,M.concrete,grey,.878,4)
      p.bar([0,.68,0],[0,2.471,0],1.341,M.metal,0x98a69b,10,1.235)
      p.bar([0,2.471,0],[0,2.995,0],1.234,M.metal,0x768079,10,.831,2)
    }
  }
}

// Low strip facing the head of the stair. The return turns to ochre tile,
// leaving a taller blue glazed lift core and a stepped upper terrace.
function returnWing(g,r){
  const deck=11.54
  mall(g,20.34,15.387,deck,r)
  const q=g.child(-.363,deck+.218,-.488)
  const w=18.643,d=13.804,n=12,pitch=3.345,h=n*pitch
  q.box(0,h*.5,0,w-.35,h,d-.37,M.tile,0x8e8b7c,.891,4)
  elevations(q,w,d,(p,l,i)=>{
    const end=i%2
    const colour=end?0xb2a589:0x928679
    for(let j=0;j<n;j++){
      const y=pitch*j
      panes(p,y+.747,.052,pitch-.788,l-.59,end?4:6,2,r,.141)
      p.box(0,y+.324,-.08,l+.16,.806,.419,M.tile,colour,.97,1)
    }
    for(const s of [-1,1])p.box(s*(l-.644)*.5,h*.5,-.056,.643,h,.414,M.tile,colour,.912,7)
    p.box(0,h-.242,-.074,l+.58,.471,.487,M.tile,white,.956,1)
  })
  const p=q.child(.837,0,d*.5-.872,PI)
  p.box(0,(h+5.198)*.5,0,4.213,h+5.198,3.513,M.tile,0x899b96,.913,4)
  p.panel(0,h*.5+1.154,-1.81,3.692,h+2.307,M.skyline,0x476f73,.84,[.03,.129,.395,2.762])
  for(let i=0;i<14;i++)p.panel(0,i*3.113,-1.87,3.928,.237,M.metal,0x556765)
  for(const s of [-1,1])p.panel(1.619*s,h*.5+1.48,-1.969,.178,h+2.962,M.metal,white)
  p.box(0,h+4.917,0,4.463,.592,3.662,M.metal,0x7e8a7b)
  p.box(0,h+1.867,4.624,9.12,3.767,7.263,M.tile,0xb7b6a1,.97,4)
  p.box(0,h+3.692,4.624,9.487,.368,7.492,M.stone,grey)
  tube(p,0,h+4.571,-1.864,3.846,.373,0x62c2c5)
}

export function arcade(f,lots,level){
  function site(x,z,w,d,yaw,draw){
    if(!lots.free(x,z,w,d,yaw))return
    const p=f.child(x,level(x,z)+3.152,z,yaw)
    draw(p)
  }
  const r=rng(578143)
  site(-113,-39,27.4,39,.27+PI/2,g=>{
    mall(g,25.62,37.17,16.118,r)
    slab(g.child(-.714,16.348,-6.379),20.95,21.832,16,true,r)
    skylight(g.child(5.68,16.405,12.225,PI),8.87,11.598)
  })
  site(-142,-61,24,28,.037+PI/2,g=>{
    mall(g,22.307,26.851,11.861,r)
    slab(g.child(0,12.082,-.316),18.873,23.782,20,false,r)
  })
  site(-23,-78,22,17,.13,g=>returnWing(g,r))
}
