import { M, sin, tint, rng } from '../../math.js'

function rag(f,b,shade){
  const end=[]
  const n=8
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*b,z=.011*sin(i*2.39)
    end.push([[x,.003,-.044+z],[x,.025,-.004+z*.46],[x*.429,.214,z],[x*.114,.33,.012+z]])
  }
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){
    const a=end[i],d=end[i+1]
    f.face(a[j],d[j],d[j+1],a[j+1],M.cloth,tint(shade,.87+.14*sin(i*2.6+j*.31)),[.78,.91,.95,.93])
  }
}

function stool(g){
  const azure=0x406480
  g.box(0,.357,0,.308,.042,.307,M.plain,azure,.94)
  g.box(0,.38,0,.286,.009,.286,M.plain,0x55778b)
  for(const u of [-1,1]){
    for(const v of [-1,1]){
      const a=[u*.153,.003,v*.148],b=[u*.115,.35,v*.114]
      g.bar(a,b,.026,M.plain,azure,4,.031)
    }
    g.box(0,.12,u*.142,.292,.031,.019,M.plain,azure)
    g.box(u*.142,.118,0,.02,.031,.294,M.plain,azure)
  }
  for(const i of [-1,1])g.floor(.017*i,.385,0,.022,.071,M.plain,0x1a303c,.7)
}

function rolling(g,r){
  const c=0xaf8252
  g.box(0,.015,0,.603,.03,.369,M.wood,c,1,4)
  g.floor(0,.031,0,.587,.358,M.wood,tint(c,1.28),.91,[.42,.2,.51,.36])
  for(let i=0;i<48;i++){
    const x=r(-.207,.185),p=r(-.137,.097),len=r(.005,.079)
    g.face([x,.032,p],[x+len,.032,p+.003],[x+len*.71,.032,p+.008],[x+.018,.032,p+.009],
      M.cloth,tint(0xd7c49b,r(.83,1.02)))
  }
  g.bar([-.197,.056,.112],[.208,.056,-.05],.025,M.wood,0x8f592d,9,.025,true)
  g.bar([-.249,.056,.133],[-.195,.056,.111],.014,M.wood,0x683f23,7,.014,true)
  g.bar([.206,.056,-.049],[.26,.056,-.071],.014,M.wood,0x78502f,7,.014,true)
}

// The rear counter is below the opening and remains behind its shutter.
export function worktop(f,seed){
  const r=rng(seed^0x784f12)
  stool(f.child(-.985,.149,.449,-.19))
  rolling(f.child(-.298,.898,1.032,-.044),r)
  const bowl=f.child(-.715,.898,1.018)
  bowl.bar([0,0,0],[0,.074,0],.073,M.plain,0xcabf98,12,.113)
  bowl.bar([0,.074,0],[0,.08,0],.113,M.metal,0x3b6470,12,.117,1)
  bowl.bar([0,.08,0],[0,.081,0],.107,M.plain,0x806e49,12,.107,1)
  bowl.bar([0,.079,0],[.045,.211,.116],.008,M.wood,0x705032,6,.013,1)
  // The cup of spare wooden chopsticks and the apron use separate hooks.
  const pot=f.child(.175,.898,1.132)
  pot.bar([0,0,0],[0,.109,0],.051,M.plain,0xb4ad86,9,.052,1)
  for(let i=0;i<7;i++){
    const x=r(-.03,.03)
    pot.bar([x,.105,0],[x*1.6,r(.165,.247),r(-.058,.038)],.004,M.wood,tint(0xbb904f,r(.75,1.08)),4,.004)
  }
  f.panel(-1.09,1.22,1.225,.312,2.014,M.plank,0x413423)
  for(const y of [.453,1.275,2.112])f.panel(-1.09,y,1.2228,.338,.054,M.wood,0x6b4c30)
  for(const [x,c] of [[-.688,0x8c251a],[-.44,0xb7b293]]){
    f.bar([x,1.827,1.048],[x,1.778,.96],.007,M.metal,0x544734,5)
    f.bar([x,1.778,.96],[x,1.79,.913],.007,M.metal,0x544734,5)
    rag(f.child(x,1.452,.932),.18,c)
  }
  // Two linen stripes folded over a discoloured drawer front.
  for(const x of [-.478,.069,.627]){
    f.box(x,.751,.804,.491,.15,.027,M.wood,0x674333,.84,1)
    f.box(x,.752,.781,.121,.027,.022,M.metal,0x755b32)
  }
}
