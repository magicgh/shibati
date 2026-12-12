import { M, PI, sin, cos, tint, rng } from '../math.js'
import { pipe } from '../interiorProps.js'
import { rubbed, contact } from './patina.js'

// The top rails bow a little further than the shoulder blades. Draw both
// sides of each board, as the back is the first thing seen from the lane.
function bentBoard(f,width,y,h,z,c,sag,tilt,thickness,seed){
  const point=(i,j,s)=>{
    const t=i/4-1
    return [t*width*.5,y+(j-.5)*h-.018*t*t,z+sag*t*t+tilt*(.5-j)+s*thickness]
  }
  for(let i=0;i<8;i++){
    const k=.83+.19*cos(i*.58-1.41)
    for(let s of [0,1]){
      f.face(point(i,0,s),point(i+1,0,s),point(i+1,1,s),point(i,1,s),M.wood,c,k,[i/12,0,1/12,h])
      f.face(point(i,s,1),point(i+1,s,1),point(i+1,s,0),point(i,s,0),M.wood,c,s?1.18:.7)
    }
  }
  for(let i of [0,8])f.face(point(i,0,0),point(i,0,1),point(i,1,1),point(i,1,0),M.wood,c,.81)
  // Interpolate on the same eight bent sections as the plywood, including
  // its two screw positions. A flat decal floats off the back of the bow.
  const surface=(x,j,offset)=>{
    const t=x/width*8+4,i=Math.floor(t)
    const a=point(i,j,0),b=point(i+1,j,0)
    return [x,a[1]+(t-i)*(b[1]-a[1]),a[2]+(t-i)*(b[2]-a[2])-offset]
  }
  f.w.detail(3,()=>{
    const r=rng(seed)
    for(let i=0;i<6;i++){
      const x=r(-.127,.127),v=i<3?r(.934,.967):r(.153,.9)
      const pos=(u,w)=>surface(x+u,v+w/h,.00027+.00003*i)
      rubbed(f,pos,r(.021,.084),i<3?.0031:r(.0006,.0015),seed+i,i%3?tint(c,1.43):tint(c,.72))
    }
  })
  return surface
}

function timber(f,c,seed){
  for(let t of [-1,1]){
    const x=t*.157
    f.box(x,.214,.145,.037,.407,.039,M.wood,c,.91,6)
    f.bar([x,.012,-.171],[x,.416,-.15],.028,M.wood,c,4,.028,true)
    f.bar([x,.408,-.15],[x,.841,-.213],.027,M.wood,c,4,.024,true)
    f.box(x,.202,0,.018,.033,.295,M.wood,tint(c,.78),1,1)
    f.box(0,.121,.153*t,.278,.029,.026,M.wood,tint(c,.83))
    f.box(x,.374,0,.028,.071,.329,M.wood,c)
    f.box(0,.374,.154*t,.303,.066,.027,M.wood,c)
    for(let z of [-.168,.146])f.box(x,.0305,z,.044,.043,.044,M.wood,tint(c,.49),1,6)
  }
  // Mortised rails frame thinner replacement seat boards.
  const r=rng(seed+177)
  for(let i=-2;i<=2;i++){
    const col=tint(c,1.032+r(-.088,.106)),z=.067*i
    const facing=i===1&&seed===552?0xa87748:col
    f.box(0,.417,z,.305,.026,.065,M.wood,facing,1,2)
    const shade=u=>.912+.277*Math.exp(-(u*u*1.41+i*i*.23))+.049*cos(u*5.4+i+seed)
    for(let j=0;j<6;j++){
      const u=j/3-1,a=shade(u),b=shade(u+1/3)
      f.floor((u+1/6)*.1525,.43,z,.305/6,.065,M.wood,facing,[a,b,b,a],
        [u*.08+.23,i*.146+.38,.08/3,.05])
    }
    f.w.detail(3,()=>{
      const x=r(-.093,.093),v=z+r(-.017,.017)
      rubbed(f,(u,w)=>[x+u,.43025,v+w+u*.022],r(.032,.107),r(.00095,.0021),seed+28*i,
        i<0?tint(col,.75):tint(col,1.33))
    })
  }
  for(let t of [-1,1])f.box(.172*t,.417,0,.04,.03,.349,M.wood,tint(c,1.1))
  const onBack=bentBoard(f,.365,.789,.103,-.246,tint(c,1.17),.025,.016,.024,seed)
  f.box(0,.537,-.17,.307,.041,.025,M.wood,c)
  for(let i=-1;i<=1;i++){
    const x=i*.069
    f.face([x-.019,.555,-.177],[x+.019,.555,-.177],[x+.023,.747,-.21],[x-.023,.747,-.21],M.wood,c)
    f.face([x-.019,.555,-.166],[x+.019,.555,-.166],[x+.023,.747,-.199],[x-.023,.747,-.199],M.wood,c)
    for(let s of [-1,1]){
      f.face([x+.019*s,.555,-.177],[x+.019*s,.555,-.166],[x+.023*s,.747,-.199],[x+.023*s,.747,-.21],M.wood,c,.68)
    }
  }
  f.w.detail(3,()=>{
    for(let t of [-1,1])for(let z of [-.135,.133]){
      f.bar([t*.129,.43,z],[t*.129,.431,z],.0034,M.metal,0x544231,6,.0036,1)
      contact(f,t*.157,z<0?-.168:.146,.024,seed+t+Math.round(z*1e3))
    }
    for(let x of [-.153,.153]){
      f.bar(onBack(x,.49,-.012),onBack(x,.49,.002),.0061,M.metal,0x8e6b43,8,.0069,1)
      f.bar(onBack(x-.004,.49,.0024),onBack(x+.004,.49,.0024),.00082,M.plain,0x423328,3)
    }
    const scar=(x,y)=>[x-.013,.424+y,-.1668]
    rubbed(f,scar,.197,.0028,seed,tint(c,1.55))
  })
}

function pipeChair(f,c,colour,seed){
  // Bent tubular steel, vinyl piping and rubber end ferrules.
  for(let t of [-1,1]){
    const x=t*.158
    const rod=[[x,.018,-.192],[x,.297,-.119],[x,.348,-.094],[x,.366,-.053],
      [x,.367,.074],[x,.342,.117],[x,.29,.139],[x,.016,.18]]
    pipe(f,rod,.0129,c,M.metal,7)
    pipe(f,[[x,.361,.116],[x,.41,-.123],[x,.439,-.146],[x,.808,-.215]],.0121,c,M.metal,7)
    for(let z of [-.192,.18]){
      // The ferrule has a flat sole even though the tube is raked.
      f.bar([x,.009,z],[x,.022,z],.0153,M.plain,0x272621,7,.015)
      f.bar([x,.021,z],[x,.045,z*.966],.0149,M.plain,0x38312a,7,.015)
      f.w.detail(3,()=>contact(f,x,z,.017,seed+t+Math.round(z*1e3)))
    }
    f.bar([x,.158,-.154],[x,.158,.157],.0088,M.metal,c,6)
    f.bar([-.161,.367,.1*t],[.161,.367,.1*t],.011,M.metal,c,6)
  }
  const edge=[[-.178,-.16],[-.154,-.18],[.154,-.18],[.178,-.16],[.181,.15],[.157,.181],[-.157,.181],[-.181,.15]]
  for(let j=0;j<8;j++){
    const p=(i,y,s)=>[edge[i%8][0]*s,y,edge[i%8][1]*s]
    const band=(a,b,t,u,k)=>f.face(p(j,a,t),p(j+1,a,t),p(j+1,b,u),p(j,b,u),M.cloth,colour,k)
    band(.375,.397,1,1,.76)
    band(.397,.399,1,1.011,1.19)
    band(.399,.401,1.011,1,1.34)
    band(.401,.42,1,.98,.97)
    band(.42,.431,.98,.91,1.13)
    band(.431,.428,.91,.0001,.98)
  }
  const onBack=bentBoard(f,.376,.742,.151,-.243,tint(0x785034,.72+.12*(seed%5)),.022,.03,.019,seed)
  f.w.detail(2,()=>{
    for(let x of [-.156,.156])for(let v of [.301,.679]){
      f.bar(onBack(x,v,-.028),onBack(x,v,.002),.0064,M.metal,0xb29a76,7,.0062,true)
      f.bar(onBack(x-.0036,v-.013,.0023),onBack(x+.0036,v+.013,.0023),.00082,M.plain,0x453727,3)
    }
    const planes=edge.map(([x,z],i)=>{
      const [a,b]=edge[(i+1)%edge.length],inv=1/(x*b-z*a)
      return [(b-z)*inv,(x-a)*inv]
    })
    const seat=(x,z,h=.0003)=>{
      let t=0
      for(const [a,b] of planes)t=Math.max(t,x*a+z*b)
      return [x,.428+.003*t/.91+h,z]
    }
    if(seed===477){
      // A yellowed strip of fabric tape follows a split on just one seat.
      const v=(i,s)=>seat(.085+.0041*i+.023*s,-.012+.0189*i-.005*s)
      for(let j=0;j<8;j++)f.face(v(j,0),v(j,1),v(j+1,1),v(j+1,0),M.cloth,0xb38f68,.79+.11*cos(3*j))
    }else if(seed===439||seed===1008){
      const r=rng(seed)
      const x=r(-.069,.065),z=r(.068,.126)
      rubbed(f,(u,v)=>seat(x+u,z+v+u*.077),.116,.0039,seed,0x38241b,M.cloth)
      for(let i=-3;i<=3;i++){
        const dx=i*.014,dz=dx*.077
        f.bar(seat(x+dx-.002,z+dz-.006),seat(x+dx+.003,z+dz+.006),.0009,
          M.cloth,seed%3?0xb49373:0x59321f,3)
      }
    }
  })
}

// Spare moulded stool. Its grip opens through the seat. The hollow legs
// flare outwards and are closed at the floor, inside the obstacle footprint.
function stool(f){
  const faded=0xb64a36,red=0xad3624,inner=0x66271b
  f.barrier(0,0,.353,.353)
  const ring=(x,z,t,y)=>[[-x+t,-z],[x-t,-z],[x,-z+t],[x,z-t],
    [x-t,z],[-x+t,z],[-x,z-t],[-x,-z+t]].map(([a,b])=>[a,y,b])
  const bands=[
    [ring(.165,.165,.025,.381),red,.69],
    [ring(.165,.165,.025,.421),red,.91],
    [ring(.164,.164,.025,.425),faded,.95],
    [ring(.157,.157,.023,.431),red,1.14],
    [ring(.148,.148,.024,.432),faded,1.02],
    [ring(.115,.115,.028,.431),red,1.04],
    [ring(.05,.021,.009,.429),faded,.95],
    [ring(.045,.016,.007,.430),red,1.14],
    [ring(.042,.013,.007,.428),red,.79],
    [ring(.042,.013,.007,.413),inner,.66]
  ]
  for(let j=1;j<bands.length;j++){
    const [a,,u]=bands[j-1],[b,col,v]=bands[j]
    for(let i=0;i<8;i++){
      const k=(i+1)%8,t=1+.044*sin(i*7.3+j*.413)
      f.face(a[i],a[k],b[k],b[i],M.plain,col,[u,t*u,t*v,v])
    }
  }
  for(let i=0;i<4;i++){
    const p=f.child(0,0,0,i*PI/2)
    for(let s of [-1,1]){
      const foot=[s*.176,.009,-.176],nose=[s*.119,.009,-.176]
      const a=[s*.144,.402,-.161],b=[s*.068,.402,-.161]
      p.face(foot,nose,b,a,M.plain,red,[.49,.51,.82,.92])
      p.face(nose,[s*.118,.009,-.154],[s*.067,.402,-.139],b,M.plain,inner)
      p.face([0,.393,-.161],[s*.093,.389,-.161],[s*.071,.339,-.163],[0,.369,-.162],M.plain,red,.82)
      if(s===1)p.face(a,[.161,.402,-.144],foot,foot,M.plain,faded)
    }
    p.w.detail(3,()=>{
      contact(p,-.147,-.168,.016,i+631)
      const scuff=(u,v)=>[u-.022*i,.412+v,-.1654]
      rubbed(p,scuff,.087,.0022,35712+i,0xc4684b,M.plain)
      const nick=(u,v)=>[u+.011*i,.43192,-.119+v]
      rubbed(p,nick,.059,.0012,461+i,0xcd6c4d,M.plain)
    })
  }
}

// Seat backs face away from the table. The centre aisle is clear behind
// both inner chairs even with the small, uneven rotations below.
export function seating(f,automatic){
  const positions=automatic?[
    [.026,.714,-.129],[-.049,.677,.071],[.013,.671,.134],[-.036,.692,-.072]
  ]:[
    [.091,.724,.217],[-.043,.626,-.069],[.024,.661,-.124],[.012,.616,.067]
  ]
  return positions.map(([x,z,a],i)=>{
    const p=f.child(0,0,0,i*PI/2).child(x,0,-z,a)
    const seed=automatic?477+i*177:326+i*113
    if(!automatic&&i===3){
      stool(p)
    }else if(automatic&&i===1||!automatic&&i!==1){
      p.barrier(0,-.031,.387,.441)
      timber(p,[0x714521,0x785232,0x5e412c][i],seed)
    }else{
      p.barrier(0,-.031,.37,.438)
      pipeChair(p,automatic?0x575345:0x405249,[0x834236,0x805638,0x714731,0x4d6156][i],seed)
    }
    return p
  })
}
