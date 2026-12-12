import { M, PI, sin, cos, tint } from '../math.js'
import { pipe, seat } from '../interiorProps.js'
import { wornEdge } from '../interiorWear.js'

// The top rails bow a little further than the shoulder blades. Draw both
// sides of each board, as the back is the first thing seen from the lane.
function bentBoard(f,width,y,h,z,c,sag,tilt,thickness){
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
}

function timber(f,c){
  for(let t of [-1,1]){
    const x=t*.157
    f.box(x,.214,.145,.037,.407,.039,M.wood,c,.91,6)
    f.bar([x,.012,-.171],[x,.416,-.15],.028,M.wood,c,4,.028,true)
    f.bar([x,.408,-.15],[x,.841,-.213],.027,M.wood,c,4,.024,true)
    f.box(x,.202,0,.018,.033,.295,M.wood,tint(c,.78),1,1)
    f.box(0,.121,.153*t,.278,.029,.026,M.wood,tint(c,.83))
    f.box(x,.374,0,.028,.071,.329,M.wood,c)
    f.box(0,.374,.154*t,.303,.066,.027,M.wood,c)
    for(let z of [-.168,.146])f.box(x,.031,z,.044,.043,.044,M.wood,tint(c,.49),1,6)
  }
  // Mortised rails frame thinner replacement seat boards.
  for(let i=-2;i<=2;i++){
    const col=tint(c,1.15+.084*sin(i*11+1))
    f.box(0,.417,.067*i,.305,.026,.065,M.wood,col)
  }
  for(let t of [-1,1])f.box(.172*t,.417,0,.04,.03,.349,M.wood,tint(c,1.1))
  bentBoard(f,.365,.789,.103,-.246,tint(c,1.17),.025,.016,.024)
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
      f.bar([t*.151,.43,z],[t*.151,.431,z],.0034,M.metal,0x544231,6,.0036,1)
    }
    for(let x of [-.153,.153]){
      f.bar([x,.773,-.218],[x,.773,-.231],.0061,M.metal,0x8e6b43,8,.0069,1)
    }
    wornEdge(f,0,.428,-.168,.27,c)
  })
}

function pipeChair(f,c,colour){
  // Bent tubular steel, vinyl piping and rubber end ferrules.
  for(let t of [-1,1]){
    const x=t*.158
    const rod=[[x,.018,-.192],[x,.297,-.119],[x,.348,-.094],[x,.366,-.053],
      [x,.367,.074],[x,.342,.117],[x,.29,.139],[x,.016,.18]]
    pipe(f,rod,.0129,c,M.metal,7)
    pipe(f,[[x,.361,.116],[x,.41,-.123],[x,.439,-.146],[x,.808,-.215]],.0121,c,M.metal,7)
    for(let z of [-.192,.18]){
      f.bar([x,.009,z],[x,.045,z*.966],.0148,M.plain,0x272621,7,.015)
    }
    f.bar([x,.158,-.154],[x,.158,.157],.0088,M.metal,c,6)
    f.bar([-.161,.367,.1*t],[.161,.367,.1*t],.011,M.metal,c,6)
  }
  const edge=[[-.178,-.16],[-.154,-.18],[.154,-.18],[.178,-.16],[.181,.15],[.157,.181],[-.157,.181],[-.181,.15]]
  for(let j=0;j<8;j++){
    const p=(i,y,s)=>[edge[i%8][0]*s,y,edge[i%8][1]*s]
    const band=(a,b,t,u,k)=>f.face(p(j,a,t),p(j+1,a,t),p(j+1,b,u),p(j,b,u),M.cloth,colour,k)
    band(.375,.397,1,1,.76)
    band(.397,.401,1.01,1.01,1.31)
    band(.401,.42,1,.98,.97)
    band(.42,.431,.98,.91,1.13)
    band(.431,.428,.91,.0001,.98)
  }
  bentBoard(f,.376,.742,.151,-.243,0x905535,.022,.03,.019)
  f.w.detail(2,()=>{
    for(let x of [-.156,.156])for(let y of [.698,.757]){
      const z=-.229-(y-.74)*.18
      f.bar([x,y,z+.026],[x,y,z-.004],.0064,M.metal,0xb29a76,7,.0062,true)
    }
    // Repairs to a split vinyl seam. The tape follows the slight depression.
    f.face([.12,.4324,.139],[.143,.4324,.132],[.109,.431,-.013],[.085,.431,-.01],M.cloth,tint(colour,1.37))
  })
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
    if(!automatic&&i===3){
      seat(p,0,0,0,true,.353)
    }else if(automatic&&i===1||!automatic&&i!==1){
      p.barrier(0,-.031,.387,.441)
      timber(p,[0x714521,0x785232,0x5e412c][i])
    }else{
      p.barrier(0,-.031,.37,.438)
      pipeChair(p,automatic?0x575345:0x405249,i%2?0x805638:0x823a2d)
    }
    return p
  })
}
