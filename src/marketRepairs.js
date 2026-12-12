import { M, sin, cos, floor, rng } from './math.js'
import { cylinder } from './interiorProps.js'

// The cream cardboard trays and metal phone chassis are in activity.js.
// Fit each chassis with the corresponding glass, bezel and switch cluster.
function handset(f,index){
  const red=index===1,smart=index===2,flip=index===3
  const shell=[0x1c2636,0xa43b26,0x24292a,0x443534,0xe7dfbd][index]
  const key=red?0xdccbaf:index===4?0x354048:0x978f75
  const g=f.child(0,.039,0)
  g.box(0,.0008,0,.056,.0016,.113,M.plain,shell)
  g.box(0,.001,.058,.046,.004,.004,M.metal,key)
  for(const s of [-1,1]){
    g.box(s*.027,.0005,0,.002,.0031,.103,M.metal,key)
    g.box(s*.029,-.003,.029,.0026,.004,.016,M.metal,shell)
  }
  const screenH=smart?.085:flip?.029:red?.039:.034
  const screenW=smart?.046:flip?.025:.041
  const z=smart?.001:flip?.012:.026
  g.floor(0,.0023,z,screenW+.004,screenH+.004,M.plain,0x121617)
  g.floor(0,.0028,z,screenW,screenH,M.glass,index===4?0x838f62:flip?0x6c7a7c:0x2d4043)
  g.floor(.002,.0034,.052,.018,.0025,M.plain,0x171916)
  g.floor(-.014,.0033,.052,.0037,.0037,M.glass,0x212526)
  const shine=x=>[x*screenW,.0032,z-.014*x]
  g.face(shine(-.48),shine(.39),[screenW*.44,.0033,z-.0008],[-screenW*.46,.0033,z+.009],
    M.glass,0x47565b)
  if(smart){
    cylinder(g,0,.0018,-.049,.0048,.0016,0x726353,M.metal,10,.0042)
    for(let j=0;j<4;j++){
      const x=.013-.005*j
      g.bar([x,.0036,-.036],[x-.007,.0037,-.028-.004*j],.00034,M.plain,0xa6aaa3,3)
    }
  }else if(flip){
    g.bar([-.022,.002,.039],[.022,.002,.039],.0045,M.metal,key,7,.0045,true)
    for(let j=0;j<6;j++)g.floor(0,.0024,-.01-j*.005,.027,.0011,M.plain,key)
    cylinder(g,-.011,.003,-.046,.006,.001,0x272929,M.metal,10,.0051)
  }else{
    const pad=g.child(0,.0021,-.002)
    for(let i=0;i<12;i++){
      const x=.015*(i%3-1),z=-.013-.0107*floor(i/3)
      pad.box(x,.001,z,.0121,.002,.008,M.plain,key)
      pad.floor(x,.0025,z,.0022,.0036,M.plain,index===4?0xdfdbbf:0x373e35)
    }
    for(const s of [-1,1]){
      pad.box(s*.018,.001,0,.01,.003,.005,M.plain,s>0?0x9a2a1b:0x26633a)
      pad.floor(s*.017,.003,.003,.006,.0013,M.plain,key)
    }
    cylinder(pad,0,.0001,.0003,.008,.0024,key,M.metal,11,.008)
    cylinder(pad,0,.0024,.0003,.005,.0012,shell,M.plain,11,.0046)
  }
}

// A bin for loose screws and a half-disassembled phone. Thin iron and
// copper traces sit on a worn rubber mat at the left end of the bench.
function workbench(g){
  const r=rng(26456)
  g.box(0,.001,.002,.131,.003,.281,M.cloth,0x324942)
  cylinder(g,-.005,.004,.084,.047,.017,0xb3afa0,M.metal,14,.051)
  cylinder(g,-.005,.02,.084,.047,.001,0x625d4f,M.metal,14,.048)
  for(let i=0;i<27;i++){
    const t=i*2.399,d=.0073*Math.sqrt(i),x=d*cos(t),z=d*sin(t)
    g.bar([x,.023,.084+z],[x+.007,.024,.085+z],.0013,M.metal,i%3?0x87877c:0xc9a963,4)
    cylinder(g,x,.022,.084+z,.0027,.002,0xb2a57c,M.metal,6)
  }
  const q=g.child(-.013,.008,-.046,-.132)
  q.box(0,0,0,.058,.008,.112,M.plain,0x332d28)
  q.floor(0,.0046,0,.052,.103,M.plain,0x256449)
  for(let i=0;i<14;i++){
    q.floor(r(-.02,.019),.005,i*.0061-.04,.015,.00086,M.metal,0xb4a55f)
    q.box(i%2?.02:-.02,.0057,.0062*i-.04,.003,.002,.004,M.metal,0xd6be80)
  }
  q.box(-.006,.008,.021,.027,.006,.036,M.metal,0x898978)
  q.box(.005,.007,-.009,.019,.005,.017,M.plain,0x131e1e)
  q.box(.002,.009,-.042,.027,.009,.008,M.metal,0xc1b091)
  g.bar([.04,.011,-.107],[.025,.009,.026],.0024,M.metal,0x99958e,5)
  g.bar([.04,.011,-.107],[.033,.01,-.044],.007,M.plain,0xca772e,7,.006,true)
}

export function phoneDetails(f,climate){
  const n=climate.period==='morning'?3:5
  f.w.detail(2,()=>{
    for(let i=0;i<n;i++){
      const g=f.child(-.263+.119*(i%3-1),.003,floor(i/3)*.174-.083,.13*sin(i*2.3))
      handset(g,i)
    }
    workbench(f.child(-.526,.003,.019,-.044))
    const g=f.child(.496,0,-.193,.159)
    cylinder(g,0,0,0,.04,.098,0xafac96,M.metal,17,.044)
    cylinder(g,0,.098,0,.041,.001,0x3e3934,M.metal,17,.041)
    const r=rng(71153)
    for(let i=0;i<8;i++){
      const a=i*2.399,d=.012*Math.sqrt(i)
      const x=d*cos(a),z=d*sin(a),h=r(.147,.224)
      const top=[x*1.71,h,z*1.61],mid=[x*1.18,h-.047,z*1.23]
      g.bar([x,.098,z],mid,.003,M.metal,0xb3ad9e,6)
      g.bar(mid,top,.009,M.plain,i%2?0x943c25:0x48596a,6,.011,1)
    }
  })
}
