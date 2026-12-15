import { M, TAU, min, cos, rng } from '../math.js'
import { vessel, reducedProfile, ridges } from './vessel.js'

const P=M.plain,G=M.glass,T=M.metal
const tin=0xb99659,red=0xc42413
const jars={
  // 1 kg 鹃城牌 tub: thin clear PET that widens a little toward the mouth,
  // a stacking bead under the label and an opaque red snap lid over the
  // full mouth. The paste shows through the plastic above and below the paper.
  broad:{
    size:[104,110],glass:0x7b2210,
    bands:[[.17,.695,'broad','broadBack']],
    rows:[[0,.86,.42],[.01,.915,.7],[.028,.944,1.08],[.05,.94,.86],[.066,.952,1.12],
      [.17,.958],[.695,.985],[.712,.99,1.08],[.726,.993,.94,G,0x8c3216],[.738,.999,1.16,G,0xb0603a],
      [.747,.996,.8,G,0x5e1e0f],[.752,1.03,.58,P,0x7a1510],[.762,1.044,1.02,P,red],
      [.785,1.047,1.14,P,red],[.93,1.047,.97,P,red],[.948,1.041,1.17,P,0xd0301f],
      [.975,1.017,1.2,P,red],[.99,.962,1.08,P,red],[1,.9,1.03,P,red]]
  },
  // 280 g 风味豆豉: a squat straight-sided jar, a short rounded shoulder
  // and a wide lug-cap finish. The label wraps the whole body. Black beans
  // and chilli settle at the heel, with clearer red oil above them.
  chilli:{
    size:[76,106],glass:0x3a110a,lug:true,
    bands:[[.135,.655,'chilli','chilliBack']],
    rows:[[0,.79,.45],[.008,.9,.72],[.022,.965,1.06,G,0x4a160c],[.045,.995,.95],[.07,1,1.05],
      [.135,1],[.655,1],[.684,.99,1.06],[.713,.957,1.1,G,0x6b2110],[.738,.9,.98,G,0x8a3415],
      [.757,.85,.9,G,0xa8582a],[.767,.842,1.04,G,0x9a5a34],[.781,.858,1.17,G,0xc39466],
      [.793,.845,.82,G,0x8f6140],[.8,.872,.6,P,0x6f130d],[.809,.888,1.04,P,red],
      [.83,.891,1.13,P,red],[.948,.891,.98,P,red],[.966,.887,1.16,P,0xd03020],
      [.986,.866,1.22,P,red],[1,.832,1.12,P,red],[.996,.76,.86,P,0xae1b0a]]
  },
  pickles:{
    size:[78,132],glass:0x68451b,material:M.stoneware,
    bands:[[.142,.636,'pickles','oilInfo']],
    rows:[[0,.764,.51],[.038,.982,.93],[.076,.998,1.16],[.142,.953],[.636,.954],
      [.665,.991,1],[.713,1,1.11],[.779,.931],[.826,.752],[.846,.714,1.14,G,0xa89f60],
      [.867,.776,1.03,G,0x946f45],[.89,.73,.78,G,0xa68047],[.898,.835,.98,P,0x1c563b],
      [.91,.816,1.16,P,0x4e7840],[.976,.815,.91,P,0x296242],[1,.772,1.12,P,0x367154]]
  }
}

for(const m of Object.values(jars))m.rear=reducedProfile(m)

// Seeds, skin and a few pale fragments of broad bean show through the
// transparent heel of a sauce jar. Their faces are seated on the same
// polygonal bands as the bottle, including the radius change at the shoulder.
function seasoning(q,point,id,n){
  const rand=rng(Math.round(1237*q.x+5691*q.y+4671*q.z))
  const paste=id==='broad',green=id==='pickles'
  const colors=paste?[0xdc7924,0xaf3316,0x400d06,0x9d2f0b,0x58130b,0xb33e13]:
    green?[0xb87c2a,0x4f5622,0x896026,0x767322]:[0xbd5513,0x2b1009,0x370d04,0x84240f]
  // Only the clear glass above and below the paper shows the contents.
  const [start,end]=jars[id].bands[0]
  const step=TAU/n
  for(let k=0;k<(paste?36:18);k++){
    const i=Math.floor(rand(-n/3,n/3))
    const a=(i+rand(.24,.76))*step
    const w=rand(.053,.222)*step
    const top=k%4===0
    const y=top?rand(end+.008,end+.05):rand(.04,start-.012),h=rand(.004,.012)
    const x=rand(-.7,.7)*w
    const spot=(t,k)=>point(t,k,.00014)
    q.face(spot(a+x,y-h),spot(a+w,y-h*.26),spot(a-x,y+h),spot(a-w,y+h*.24),
      green?M.stoneware:G,colors[Math.floor(rand(0,colors.length))],[.71,.89,1.1,.93])
  }
}

// Existing bays are dimensions of the available space. Track the actual
// bearing point of a previous jar so that a shorter retail size can stack
// without opening a gap or hiding the lower cap in the next jar.
const last=new WeakMap()
export function sauceJar(f,x,y,z,id,angle,radius,height){
  const model=jars[id],diameter=model.size[0],length=model.size[1]
  const fit=min(.001,height/length,2*radius/diameter)
  const r=fit*diameter*.5,h=fit*length
  const prev=last.get(f)
  const base=prev&&prev.x===x&&prev.z===z&&Math.abs(prev.slot-y)<.002?prev.top:y
  last.set(f,{x,z,slot:y+height,top:base+h*model.rows.at(-1)[0]})
  const q=f.child(x,base,z,angle)
  const n=f.w.lod>=2?id==='chilli'?20:16:12
  const point=vessel(q,{...model,r,h,n,rows:n>12?model.rows:model.rear})
  if(n>12){
    seasoning(q,point,id,n)
    // Pressed lugs and the fine knurl on the red twist cap.
    if(model.lug)ridges(q,point,.812,.945,0xc42413,28)
  }
}

// Pressed tinplate, different double seams and closures. No additional
// sign tiles are required for bottom stamps, lids or folded tabs.
const cans={
  powder:{
    size:[114,157],glass:0x287775,material:P,
    bands:[[.056,.869,'powder','back']],
    rows:[[0,.92,.48],[.009,1,1.16,G,tin],[.024,.994,.87,T,tin],[.034,.955,.68,T,0x806b48],
      [.056,.953],[.869,.954],[.885,.972,1.04,G,tin],[.901,.947,.79,T,0x936c32],
      [.907,.991,1.1,G,tin],[.921,1,.83,P,0x925f1f],[.977,.993,1.04,P,0xb8812d],
      [.997,.973,1.15,P,0xcd9c48],[1,.924,1.17,P,0xd4a94e],[.989,.869,.92,P,0xae7b33]]
  },
  tea:{
    size:[128,172],glass:0x866328,material:T,
    bands:[[.081,.855,'tea','back']],
    rows:[[0,.889,.53],[.017,.991,1.21,G,tin],[.033,.941,.76,T,0x543a21],[.081,.938],
      [.855,.94],[.863,.986,.86,T,0x4c6e39],[.902,.987,1.04,T,0x505f31],[.908,.989,1.17,G,tin],
      [.913,.982,.91,T,0x6a5222],[.977,.976,.94,T,0x354424],[.99,.98,1.15,G,tin],[1,.947,1.12,G,tin],
      [.985,.802,.86,T,0x826530],[.987,.668,1.06,P,0xb1873c]]
  },
  jasmine:{
    size:[96,176],glass:0x49592a,material:P,
    bands:[[.048,.816,'jasmine','back']],
    rows:[[0,.924,.37],[.007,.995,1.21,G,tin],[.024,.993,.96,T,0x896535],[.048,.955],
      [.816,.955],[.825,.987,1.1,G,tin],[.844,.99,.68,T,0x86562b],[.853,.973,1.11,G,tin],
      [.953,.978,1,P,0x44683c],[.963,.982,1.06,G,tin],[.97,.977,.94,T,tin],
      [1,.811,1.23,G,tin],[.996,.721,.79,T,tin]]
  },
  malt:{
    size:[90,118],glass:0xd0811d,
    bands:[[.153,.647,'malt','back']],
    rows:[[0,.761,.47],[.014,.905,.77,G,0xc6b387],[.05,.984,.94],[.113,1,1.11],[.153,.978],
      [.647,.978],[.685,.995,1.14],[.73,.978],[.812,.795,1.06],[.841,.75,1.12,G,0xd4b796],
      [.865,.779,.82,G,tin],[.884,.784,1.13,G,0xd5c490],[.888,.835,.92,T,0x947031],
      [.953,.832,.93,T,tin],[.974,.846,1.21,G,tin],[1,.778,1.06,T,tin],[.993,.681,.91,T,0x9c7333]]
  }
}
export function foodCan(q,id,radius,height){
  const model=cans[id],fit=min(.001,height/model.size[1],2*radius/model.size[0])
  const r=model.size[0]*fit*.5,h=model.size[1]*fit
  const point=vessel(q,{...model,r,h,n:12})
  if(id==='malt'){
    for(let i=0;i<13;i++){
      const a=i*TAU/13,b=a+.33
      const p=t=>point(t,.68+.012*cos(9*t),.00012)
      q.face(p(a),p(b),point(b-.054,.757,.00014),point(a+.033,.779,.00015),
        G,i%2?0xd46c0e:0xf69814,[.79,.92,1.14,.87])
    }
  }
}
