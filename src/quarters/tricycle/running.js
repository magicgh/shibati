import { fabric } from './weave.js'
import { M, TAU, cos, sin, tint, mix, PI, unit } from '../../math.js'

export const axle=-.653, track=.466, drive=.244, steer=.887
const iron=0x413d35, grease=0x352f28, steel=0x928878, rust=0x724a36
const sides=[-1,1]

// Each profile is spun around the through axle. Flatten just the tread at
// the contact patch. Keep the metal beads perfectly circular.
export function wheel(f,random,front){
  const radius=front?.335:.31, y=radius-.003, N=32, spokes=36
  const pt=(a,r,x)=>[x,Math.max(0,y+r*cos(a)),r*sin(a)]
  const width=front?.9:1,tile=fabric(f)
  const belt=[
    [-.013,radius-.062],[-.016,radius-.048,0x83796a],
    [-.023,radius-.019,0x352f2d],[-.010,radius,0x393632],
    [.010,radius,0x453f37],[.023,radius-.019,0x393632],
    [.016,radius-.048,0x352f2d],[.013,radius-.062,0x978c7f],
    [-.013,radius-.062,0x5b554a]
  ]
  const points=belt.map(([x,r])=>Array.from({length:N},(_,i)=>f.at(...pt(TAU*(i+.5)/N,r,x*width))))
  // The raised bead is a hard material break. Average the wall normals
  // across the rubber shoulder so that the round tyre catches long highlights.
  const normals=belt.map((_,j)=>{
    if(j===0||j>6)return null
    const a=belt[j>1&&j<7?j-1:j],b=belt[j>=1&&j<6?j+1:j]
    const dr=b[1]-a[1],dx=(b[0]-a[0])*width
    return Array.from({length:N},(_,i)=>{
      const angle=TAU*(i+.5)/N
      return f.dir(unit([-dr,dx*cos(angle),dx*sin(angle)]))
    })
  })
  for(let j=1;j<belt.length;j++){
    const [x,r,c]=belt[j],[u,t]=belt[j-1],metal=j===1||j>=7
    const A=points[j-1],B=points[j],U=normals[j-1],V=normals[j]
    for(let i=0;i<N;i++){
      // Keep one entire radial section and the tread at every distance.
      const keep=(j>=3&&j<=5)||(i===0&&j>5)
      f.w.detail(keep?0:1,()=>{
        const k=(i+1)%N
        const col=tint(c,random(.95,1.04))
        const tread=j>=3&&j<=5
        const uv=tread?tile('rubber',(i%8)/8,(j-3)/3,.125,1/3):
          [2*i/N,j*.07+width*.077,2/N,Math.hypot(x-u,r-t)*2.4]
        f.w.emit(A[i],A[k],B[k],B[i],metal?M.metal:tread?M.sign:M.detail,col,1,uv,
          metal?undefined:[U[i],U[k],V[k],V[i]])
      })
    }
  }
  f.bar([-.044,y,0],[.044,y,0],.02,M.metal,iron,6)
  f.w.detail(1,()=>{
    for(const s of sides){
      f.bar([s*.029,y,0],[s*.037,y,0],.034,M.metal,0x665949,10,.034,true)
      f.bar([s*.037,y,0],[s*.049,y,0],.016,M.metal,steel,6,.015,1)
      f.bar([s*.049,y,0],[s*.058,y,0],.009,M.metal,rust,6,.008,1)
    }
  })
  // Alternate leading/trailing spokes and sides. Both ends enter solid metal.
  const phase=random(.13,.24)
  for(let i=0;i<spokes;i++){
    const a=TAU*i/spokes+phase,sgn=i%2?1:-1,b=a+(i%4<2?1:-1)*TAU*5/spokes
    const p=pt(b,i===0?.017:.029,.033*sgn),q=pt(a,radius-.058,.004*sgn)
    const col=random()<.14?0x68513e:tint(steel,random(.79,1.1))
    f.w.detail(i===0?0:i%4<2?1:2,()=>f.bar(p,q,.00148,M.metal,col,3))
    if(i%4===1)f.w.detail(3,()=>f.bar(pt(a,radius-.073,sgn*.004),q,.0029,M.metal,iron,4))
  }
  const v=phase+.5*TAU/spokes
  f.w.detail(1,()=>f.bar(pt(v,radius-.06,0),pt(v,radius-.09,0),.004,M.plain,grease,5,.003,1))
  // Rolled lip on the original front mudguard, home-made shorter rear ones.
  const edge=radius+.021, start=front?-1.89:-1.16,end=front?.84:1.09
  f.w.detail(1,()=>{
    for(let i=0;i<18;i++){
      const a=mix(start,end,i/18),b=mix(start,end,(i+1)/18)
      const shade=tint(front?0x475755:0x4b4e46,random(.956,1.038))
      const at=(angle,r,x)=>f.at(...pt(angle,r,x))
      const normal=(angle,s=0)=>f.dir(unit([s,cos(angle),sin(angle)]))
      const n=normal(a),m=normal(b),du=(b-a)*edge
      f.w.emit(at(a,edge,-.029),at(b,edge,-.029),at(b,edge,.029),at(a,edge,.029),M.metal,
        shade,1,[i*du,.214,du,.058],[n,m,m,n])
      for(const s of sides)f.w.detail(2,()=>{
        f.w.emit(at(a,edge,s*.029),at(b,edge,s*.029),at(b,edge-.015,s*.036),at(a,edge-.015,s*.036),M.metal,
          tint(shade,random(.91,1)),1,[i*du,s<0?.214:.272,du,s*.017],
          [normal(a,s*.82),normal(b,s*.82),normal(b,s*2.1),normal(a,s*2.1)])
      })
    }
    for(const s of sides){
      for(const a of front?[-1.59]:[-.98,.94])f.bar([s*.044,y,0],pt(a,edge,s*.029),.0038,M.metal,iron,4)
    }
  })
}

function chainwheel(f,y,z,r,teeth){
  const p=(a,d,x=.065)=>[x,y+d*cos(a),z+d*sin(a)]
  const material=M.metal
  for(let i=0;i<teeth;i++){
    const a=i*TAU/teeth,b=(i+1)*TAU/teeth
    f.face(p(a,r-.013),p(b,r-.013),p(b,r),p(a,r),material,iron)
    f.w.detail(2,()=>{
      f.face(p(a,r-.013,.059),p(b,r-.013,.059),p(b,r,.059),p(a,r,.059),material,grease)
      f.face(p(a,r),p(b,r),p(b,r,.059),p(a,r,.059),material,steel)
      f.face(p(a,r-.013),p(b,r-.013),p(b,r-.013,.059),p(a,r-.013,.059),material,0x524738)
      for(const x of [.059,.065])f.face(p(a,r-.001,x),p(a+.093,r-.001,x),p(a+.061,r+.005,x),p(a+.021,r+.005,x),material,0x857661)
    })
  }
  for(let i=0;i<5;i++){
    const a=i*TAU/5
    f.bar(p(a,.006,.062),p(a+.17,r-.003,.062),.009,material,0x665b4e,5,.006)
  }
}
export function transmission(f){
  f.bar([-.081,.292,drive],[.081,.292,drive],.019,M.metal,iron,8)
  // Cranks share a spindle and sit 180 degrees apart.
  for(const s of sides){
    const x=.083*s,y=.292-.142*s,z=drive+.09*s
    f.bar([x,.292,drive],[x,y,z],.014,M.metal,0x746d61,6,.011,1)
    f.bar([x,y,z],[s*.195,y,z],.008,M.metal,steel,6,.007,1)
    for(const v of [-.029,.029])f.box(.147*s,y,z+v,.092,.022,.026,M.detail,0x2b2a26)
    for(const u of [.102,.191])f.box(u*s,y,z,.007,.015,.078,M.metal,0x887866)
    f.w.detail(2,()=>{
      for(const v of [-.044,.044])f.box(s*.147,y,z+v,.063,.012,.004,M.plain,0xaf6d24)
      for(const v of [-.029,.029])for(let i=0;i<6;i++){
        if(s<0&&v>0&&i===4)continue
        const t=s*(.11+i*.014),a=z+v-.011,b=a+.022
        for(const q of sides)f.face([t+q*.004,y+.0105,a],[t+q*.004,y+.0105,b],
          [t,y+.013,b],[t,y+.013,a],M.detail,q>0?0x463e35:0x312d27)
      }
      f.bar([s*.194,y,z],[s*.197,y,z],.0065,M.metal,0x78583a,6,.0059,1)
      f.bar([x,.292,drive],[s*.102,.292,drive],.011,M.metal,steel,6,.011,1)
    })
  }
  f.w.detail(1,()=>{
    chainwheel(f,.292,drive,.087,44)
    chainwheel(f,.307,axle,.048,24)
    chain(f)
  })
}

// The side plates straddle both sprockets. The upper stretch is nearly
// straight, the slack lower run hangs by 12 mm at the centre.
function chain(f){
  const tile=fabric(f)
  function strip(a,b,u=0,du=1){
    for(const s of sides){
      f.face(a(s,-1),b(s,-1),b(s,1),a(s,1),M.sign,0xffffff,1,tile('chain',u,0,du,1))
      f.face(a(-1,s),b(-1,s),b(1,s),a(1,s),M.metal,s===1?0x4a4237:grease)
    }
  }
  for(const s of sides){
    const sag=s<0?.048:.004
    const reach=t=>(x,v)=>[.062+x*.0048,
      mix(.307+.048*s,.292+.087*s,t)-sag*t*(1-t)+.0047*v,mix(axle,drive,t)]
    for(let i=0;i<7;i++)strip(reach(i/7),reach((i+1)/7))
    const z=s<0?axle:drive,y=s<0?.307:.292,r=s<0?.048:.087,count=s<0?12:22
    const arc=i=>(x,v)=>[.062+.0048*x,y+(r+.0047*v)*cos(i*PI/count),z+s*(r+.0047*v)*sin(i*PI/count)]
    for(let i=0;i<count;i++)strip(arc(i),arc(i+1),(i%10)/10,.1)
  }
}
