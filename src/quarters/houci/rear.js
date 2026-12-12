import {M, PI, rng, tint, sin, cos} from '../../math.js'

const pipe=0x8a7962,rust=0x5d4a3b,wall=0x93846f

// Kitchen waste line joining a vertical rain leader. The last shoe bends
// back to a drain at the foot, keeping the projection inside the party line.
function services(f,d,r){
  const x=d-.44,z=-.063
  f.bar([x,.178,z],[x,5.561,z],.038,M.metal,pipe,7)
  f.bar([x,.188,z],[x,.055,-.084],.04,M.metal,0x6c6855,7)
  f.bar([x,.074,-.084],[x,-.047,-.074],.041,M.metal,0x5e5546,7)
  f.bar([x,5.454,z],[x,5.572,z],.044,M.metal,0x746c61,7,.057)
  // Half-round rain channel with a deep vee where the sheet has been
  // pinched against one of the hangers.
  const p=(u,j)=>[u,5.557+.016*(d-u)+.046-.055*sin(j*PI/4),z+.053*cos(j*PI/4)]
  for(let j=0;j<4;j++){
    f.face(p(.228,j),p(d+.065,j),p(d+.065,j+1),p(.228,j+1),M.metal,0x79685a,.83)
  }
  f.w.detail(2,()=>{
    for(const u of [.361,1.36,2.96,4.159,d-.192]){
      const y=5.59+.016*(d-u)
      f.bar([u,y-.122,.006],[u,y-.026,z],.014,M.metal,rust,4)
    }
    for(const y of [.398,1.556,2.189,2.874,4.227,5.197]){
      f.bar([x,y-.028,z],[x,y+.037,z],.046,M.metal,tint(rust,r(.81,1.18)),8)
      f.box(x,y,-.026,.137,.04,.061,M.metal,rust,.78,1)
      for(const s of [-1,1])f.panel(x+s*.059,y,-.058,.014,.015,M.metal,0x907359)
    }
    const point=t=>[x-2.06*t,1.078+.223*t,z]
    const tap=point(1)
    f.bar(point(0),tap,.026,M.metal,0x817866,6)
    f.bar(tap,[tap[0],tap[1],.006],.031,M.metal,0x645847,6)
    for(const t of [.035,.51,.942]){
      const [x,y]=point(t)
      f.bar(point(t-.017),point(t+.019),.032,M.metal,rust,7)
      f.box(x,y,-.026,.051,.107,.056,M.metal,0x63503d,.83,1)
    }
    for(const s of [-1,1]){
      let last=0
      for(let i=0;i<12;i++){
        const a=.38+i*.194,b=a+.194
        const thick=r(.061,.186)
        const patch=[[x,a,-.0014],[x+s*last,a,-.0014],[x+s*thick,b,-.0014],[x,b,-.0014]]
        if(!last)patch[1][0]+=s*.016
        f.face(...patch,M.peel,0x6f6855,[.61,.71,.74,.61],patch.flatMap(([a,b])=>[a/3.5,b/3.5]))
        last=thick
      }
    }
  })
}

function airSlots(g,w,k){
  for(const u of [-1,1]){
    g.box(u*(w/2+.018),0,-.011,.039,.425,.054,M.concrete,wall,.77,1)
    g.box(0,u*.188,-.024,w+.102,.047,.094,M.concrete,0x877863,.85,1)
  }
  g.panel(0,0,-.002,w,.366,M.plain,0x25221c,.64)
  const pitch=w/k
  for(let j=0;j<k;j++){
    const p=(v,t,z)=>[(j+v)*pitch-w/2,t*.17,z]
    g.face(p(.02,-1,-.002),p(.23,-1,-.042),p(.23,1,-.042),p(.02,1,-.002),M.brick,0x705f4a,.57)
    g.face(p(.23,-1,-.042),p(.74,-1,-.042),p(.74,1,-.042),p(.23,1,-.042),M.brick,0x988976,.84)
    g.face(p(.74,-1,-.042),p(.95,-1,-.002),p(.95,1,-.002),p(.74,1,-.042),M.brick,0x725f4d,.63)
  }
  for(const y of [-.091,.085])g.bar([-w/2,y,-.048],[w/2,y,-.048],.01,M.metal,rust,4)
}

function repair(g,r){
  // A pitted lime patch left behind the laundry tap. The outer boundary
  // steps back at interrupted bed joints and a sliver of mortar shows.
  let a=-.871,b=.912
  for(let j=0;j<15;j++){
    const y=.587+j*.077,h=y+.077
    const left=a+r(-.091,.127),right=b+r(-.107,.048)
    const p=[[a,y,-.002],[b,y,-.002],[right,h,-.002],[left,h,-.002]]
    g.face(...p,M.peel,0x998c73,[.6,.72,.76,.68],p.flatMap(([a,b])=>[a/3.5,b/3.5]))
    if(j%4===0){
      g.face([left,h-.054,-.003],[left+.14,h-.058,-.004],[left+.113,h-.008,-.004],
        [left+.004,h-.013,-.003],M.detail,0x78644f,.79)
    }
    a=left
    b=right
  }
  const tap=g.child(.176,1.148,0)
  tap.box(0,0,-.023,.097,.154,.056,M.metal,rust,.87,1)
  tap.bar([0,0,0],[0,0,-.11],.021,M.metal,0x917b59,7)
  tap.bar([0,0,-.105],[0,-.053,-.105],.022,M.metal,0xb59a71,7,.021,'end')
  tap.bar([0,-.056,-.105],[0,-.055,-.105],.014,M.plain,0x302815,6,.014,'end')
  tap.bar([0,0,-.076],[0,.057,-.076],.011,M.metal,0x7a6246,6)
  tap.bar([-.052,.055,-.075],[.051,.055,-.075],.012,M.metal,0x916d43,5,.011,true)
  const x=.621
  g.bar([x,-.012,-.035],[x,1.148,-.035],.019,M.metal,0x757361,5)
  g.bar([x,1.148,-.035],[.177,1.148,-.035],.018,M.metal,0x6f6a55,5)
  for(const v of [.437,1.133])g.box(x,v,-.019,.072,.023,.048,M.metal,0x554739)
  // Old drip tracks meet the lower repair, leaving the sill intact.
  for(let i=0;i<11;i++){
    const x=r(.041,.381),y=r(.58,.802),w=r(.009,.05),z=-.0032-i*.00013
    g.face([x,y,z],[x+w*.38,y,z],[x+w,1.137,z],[x+.009,1.128,z],M.peel,0x77715d,[.53,.61,.79,.74])
  }
}

// Wall services are interpretive, adapted from the 2008 back-alley view.
// No porch, doorway or passage is added to the sealed return.
export function rear(f,b,d,seed){
  const r=rng(seed^198662)
  const back=f.child(0,0,d,PI)
  const side=f.child(b,0,0,-PI/2)
  f.w.detail(1,()=>{
    services(side,d,r)
    airSlots(back.child(-1.264,2.202,0),.907,8)
    f.w.detail(2,()=>{
      repair(back.child(.343,0,0),r)
      // The five existing openings retain the original red brick reveals.
      for(let i=0;i<5;i++){
        const x=1.235+i*.172
        for(const s of [-1,1]){
          side.box(x+s*.061,2.264,-.022,.015,.278,.051,M.concrete,0x866e4e,.82,1)
          side.box(x,2.264+s*.141,-.017,.147,.022,.045,M.metal,0x806a51,.87,1)
        }
      }
    })
  })
}
