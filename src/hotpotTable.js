import { M, PI, TAU, abs, cos, sin, min, max, rng, smooth, tint } from './math.js'
import { aluminium, anchor, cylinder, pipe, seat, turned } from './interiorProps.js'
import { cupRing, wornEdge } from './interiorWear.js'

const stove=0x322a20
const deck=.764
const halfWidth=.605, halfLength=.572

// Stove well below the table and the blackened, crimped lip of the iron pot.
// The stock, divider, dishes, lid and utensils are in the half-hour service.
function well(f){
  turned(f,0,0,0,[
    [-.362,.158,.33],[-.319,.207,.46],[-.273,.221,.44],[-.252,.218,.54],
    [-.144,.221,.72],[-.121,.25,.67],[-.091,.28,.78],[-.055,.297,.83],
    [.018,.297,.74],[.029,.29,.89],[.043,.283,.87],[.076,.294,1],
    [.089,.296,.99],[.092,.29,1.15],[.079,.282,.8],[-.07,.229,.42],
  ],stove,M.plain,32)
  f.w.detail(2,()=>{
    aluminium(f,[[-.008,.321,.28],[.003,.324,.51],[.009,.321,.94],[.011,.309,.77],[.019,.3,.62],[.02,.293,.38]],0x957152,40)
    aluminium(f,[[.083,.295,.54],[.087,.298,.66],[.092,.296,.9],[.094,.29,.83],[.091,.285,.58]],0x87634a,40)
    for(const sign of [-1,1]){
      const p=f.child(0,0,0,.108+(sign<0?PI:0))
      let prev=[-.055,.051,.286]
      for(let i=1;i<=9;i++){
        const a=PI*i/9
        const point=[-.055*cos(a),.051+.067*sin(a),.286+.044*sin(a)]
        p.bar(prev,point,.0095,M.plain,0x493930,6)
        prev=point
      }
      for(const s of [-1,1]){
        p.bar([s*.055,.051,.269],[s*.055,.051,.296],.014,M.glass,0x987053,7,.011,1)
      }
    }
  })
  f.w.detail(3,()=>{
    // Burn ring and little cast openings are visible between apron and shelf.
    cylinder(f,0,-.363,0,.159,.01,stove,M.plain,20,.169,true)
    for(let i=0;i<22;i++){
      const p=f.child(0,-.22,0,i*TAU/22)
      p.panel(0,0,-.221,.017,.066,M.plain,0x181713)
    }
  })
}

function chippedRim(f,u,z,w,tone){
  const q=f.child(u,0,z)
  q.box(0,-.03,0,w,.056,.037,M.wood,tone,1,6)
  const a=w/2
  q.face([-a,-.002,.018],[a,-.002,.018],[a,-.002,-.014],[-a,-.002,-.014],M.wood,tint(tone,1.24))
  q.face([-a,-.006,-.02],[a,-.006,-.02],[a,-.002,-.014],[-a,-.002,-.014],M.wood,tint(tone,1.29))
  q.w.detail(3,()=>{
    wornEdge(q,0,-.006,-.021,w,tone)
    for(const t of [-1,1]){
      const x=t*(a-.086)
      q.bar([x,-.025,-.016],[x,-.025,-.021],.005,M.glass,0x6f695f,6,.005,1)
    }
  })
}

function worktop(f,tone,id){
  const rand=rng(4703+id)
  const xmin=-halfWidth+.017,zmin=-halfLength+.017
  // All strips stop at the round stovetop. UVs run along the planks.
  const radius=.314,pieces=24,stain=id?0x5c3826:0x4d2d20
  for(let i=0;i<pieces;i++){
    const x=xmin*(1-2*i/pieces),x1=xmin*(1-2*(i+1)/pieces)
    const end=u=>Math.sqrt(max(0,radius*radius-u*u))
    const plank=tint(tone,1+.023*sin(1.132*i))
    const falloff=(u,v)=>{
      const dim=smooth(.303,.423,Math.hypot(u,v))
      const grease=smooth(.37,.482,max(abs(u),abs(v)))
      return (.46+.53*dim)*(.92+.088*grease)
    }
    for(let j of [-1,1]){
      const start=end(x),finish=end(x1)
      for(let k=0;k<3;k++){
        const s=t=>j*(start*(1-t)-zmin*t),h=t=>j*(finish*(1-t)-zmin*t)
        const a=s(k/3),b=s((k+1)/3),c=h((k+1)/3),d=h(k/3)
        f.face([x,0,a],[x,0,b],[x1,0,c],[x1,0,d],M.wood,plank,
          [falloff(x,a),falloff(x,b),falloff(x1,c),falloff(x1,d)],[a/1.1,x/1.1,(b-a)/1.1,(x1-x)/1.1])
      }
    }
  }
  for(let k=-3;k<=3;k++){
    const x=-xmin*k/4,cut=Math.sqrt(max(0,radius*radius-x*x))
    for(const j of [-1,1]){
      const z=j*(-zmin+cut)*.5
      f.floor(x,.00082,z,.0023,-zmin-cut,M.plain,stain,.52)
      if(rand()<.57)f.floor(x-.003,.00082,z,.0017,-zmin-cut,M.wood,tint(tone,1.08))
    }
  }
  for(let i=0;i<4;i++){
    const q=f.child(0,0,0,i*PI/2)
    chippedRim(q,0,-(i%2?halfWidth:halfLength)+.018,(i%2?halfLength-.035:halfWidth)*2,tone)
    f.w.detail(3,()=>{
      cupRing(q,rand(-.307,.31),.0016,-.41,rand(.032,.066),stain)
      for(let k=0;k<9;k++){
        const x=rand(-.401,.411),z=rand(-.53,-.33)
        const r=rand(.002,.009)
        q.face([x-r,.00099,z],[x,.00099,z-r],[x+r,.00099,z],[x,.00099,z+r*1.25],M.glass,stain,.66)
      }
      // Knife scratches and worn pale nicks on the seating edge.
      for(let k=0;k<10;k++){
        const x=rand(-.467,.36),z=rand(-.535,-.367),h=rand(.023,.097),v=rand(-.018,.024)
        q.face([x,.001,z],[x+h,.001,z+v],[x+.71*h,.001,z+v*.85+.0015],
          [x+.16*h,.001,z+v*.16+.0015],M.wood,tint(tone,rand(1.05,1.58)))
      }
    })
  }
}

function supports(f,c){
  const shade=tint(c,.63),base=tint(c,.49)
  const x=halfWidth-.07,z=halfLength-.07
  for(const i of [-1,1]){
    f.box(0,deck-.106,i*z,2*x,.117,.055,M.wood,shade)
    f.box(x*i,deck-.106,0,.055,.117,2*z,M.wood,shade)
    f.box(x*i,.203,0,.041,.051,2*z,M.wood,base)
    for(const j of [-1,1]){
      const q=f.child(i*x,0,j*z)
      q.box(0,.36,0,.074,.691,.074,M.wood,shade,1,6)
      q.box(0,.062,0,.078,.089,.078,M.metal,0x473930,1,6)
      q.box(0,.677,0,.088,.062,.088,M.wood,base,1,6)
    }
  }
  f.w.detail(2,()=>{
    f.box(0,.249,0,.923,.036,.519,M.wood,shade)
    for(const i of [-1,1]){
      f.box(0,.211,i*.214,x*2,.051,.048,M.wood,base)
      f.box(i*.302,.567,0,.044,.242,.497,M.wood,base)
    }
    const p=f.child(0,.568,-.249)
    p.box(0,0,0,.558,.21,.044,M.metal,0x55332a)
    p.box(0,-.007,-.023,.281,.1,.022,M.glass,0x86674b)
    p.bar([0,-.007,-.036],[0,-.007,-.07],.038,M.plain,0x272421,10,.03,true)
    p.panel(.006,.007,-.071,.006,.02,M.plain,0xcab896)
    pipe(f,[[.197,.528,-.022],[.353,.384,.019],[.385,.281,.142],[.478,.224,.441],[.483,.062,.471]],
      .012,0x905125,M.plain)
  })
}

// Stools sit behind the same footprint as their seats. The loose bench is a
// common local form with splayed legs, foot rails and worn hand-planed edges.
function bench(f,x,z,angle){
  const q=f.child(x,.012,z,angle),c=0x965e35
  q.barrier(0,0,.856,.292)
  const h=.403
  q.box(0,h,0,.85,.05,.241,M.wood,0xb27847)
  for(const side of [-1,1]){
    q.box(0,h-.051,side*.085,.697,.061,.027,M.wood,0x67402b)
    q.box(side*.289,h-.049,0,.061,.069,.234,M.wood,0x785036)
    for(const j of [-1,1]){
      const top=[side*.284,h-.06,j*.068],toe=[side*.342,0,j*.118]
      q.bar(toe,top,.033,M.wood,c,4,.041)
      q.bar(toe,[toe[0]-.004*side,.031,toe[2]-.003*j],.033,M.wood,0x472e22,4,.033)
    }
    q.bar([side*.328,.109,-.109],[side*.328,.109,.109],.024,M.wood,c,4)
    q.floor(side*.293,h+.026,.009,.029,.163,M.wood,0x8e5730)
  }
  q.box(0,.131,0,.658,.045,.042,M.wood,0x6b492e)
  wornEdge(q,0,h+.021,-.122,.849,c)
}

function setting(f,x,z,id){
  const q=f.child(x,0,z)
  const tone=id?0x83522e:0x623629
  q.barrier(0,0,2*halfWidth,2*halfLength)
  supports(q,tone)
  const p=q.child(0,deck,0)
  worktop(p,tone,id)
  well(p)
  anchor(p,'hotpot','hotpotTable',0,0,0,{table:id})
  if(id){
    bench(q,-.057,.731,-.051)
    bench(q,.067,-.747,.034)
    seat(q,-.769,.193,.068,true,.315)
  }else{
    seat(q,-.203,-.745,-.014,true,.306)
    seat(q,.185,-.741,.092,false,.307)
    bench(q,.086,.732,.044)
    seat(q,.78,-.082,-.039,false,.316)
  }
}

export function diningArea(f){
  setting(f,-1.556,1.585,0)
  setting(f,1.569,1.621,1)
}
