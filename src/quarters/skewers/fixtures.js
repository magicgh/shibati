import { M, TAU, sin, cos, tint, rng } from '../../math.js'
import { ink } from './ink.js'

const metal=0xa69c84, iron=0x433a30, wood=0x674832
export const bench=f=>f.child(-.637,.782,-.397)
export const cooker=f=>f.child(.529,0,-.401)
export const enamel=f=>f.child(1.736,0,-.351)

function skin(f,id,r0,r1,y0,y1,n){
  const [u,v,w,h]=ink(f,id)
  const p=(a,y,r)=>[r*sin(a),y,r*cos(a)]
  const normal=a=>f.dir([sin(a),0,cos(a)])
  for(let i=0;i<n;i++){
    const a=i/n*TAU,b=(i+1)/n*TAU
    f.w.emit(f.at(...p(a,y0,r0)),f.at(...p(b,y0,r0)),f.at(...p(b,y1,r1)),f.at(...p(a,y1,r1)),
      M.sign,0xffffff,[.78,.78,.97,.97],[u+i/n*w,v,w/n,h],[normal(a),normal(b),normal(b),normal(a)])
  }
}
function stove(f,r){
  f.barrier(0,0,.527,.529)
  f.box(0,.036,0,.518,.073,.528,M.block,0x716557)
  f.bar([0,.071,0],[0,.12,0],.228,M.metal,iron,16,.224)
  skin(f,'jacket',.211,.221,.119,.579,16)
  for(const [y,d] of [[.108,.226],[.389,.222],[.556,.229]]){
    const c=y>.5?0x443326:0x796452
    f.bar([0,y,0],[0,y+.019,0],d,M.metal,c,16,d)
    f.bar([0,y+.019,0],[0,y+.022,0],d,M.metal,c,16,d-.018)
  }
  f.bar([0,.573,0],[0,.594,0],.221,M.metal,0x342c24,16,.225,1)
  f.bar([0,.594,0],[0,.635,0],.179,M.metal,0x29231d,20,.208)
  skin(f,'pot',.208,.233,.635,.862,20)
  f.bar([0,.857,0],[0,.858,0],.232,M.metal,0x766142,20,.239)
  f.bar([0,.858,0],[0,.876,0],.239,M.metal,metal,20,.241)
  f.bar([0,.876,0],[0,.871,0],.241,M.glass,0xccc3ac,20,.226)
  f.bar([0,.871,0],[0,.705,0],.226,M.metal,0x805435,20,.201,1,.64)
  f.w.detail(1,()=>{
    for(const s of [-1,1]){
      const g=f.child(0,0,0,TAU*.25*s)
      g.box(0,.783,-.222,.122,.056,.024,M.metal,0x74604a)
      for(const k of [-1,1])g.bar([k*.046,.782,-.229],[k*.056,.845,-.277],.009,M.metal,iron,5)
      g.bar([-.056,.845,-.277],[.056,.845,-.277],.011,M.metal,0x675139,6,.011,true)
    }
    f.box(0,.219,-.208,.163,.137,.032,M.metal,0x624c38)
    f.panel(0,.22,-.225,.122,.095,M.plain,0x211c17)
    f.box(.022,.201,-.238,.147,.096,.017,M.metal,0x68523c)
    f.box(.068,.203,-.259,.019,.022,.036,M.metal,0x3a2c21)
    f.bar([-.151,.116,-.143],[-.154,.548,-.159],.008,M.metal,iron,4)
  })
  f.w.detail(2,()=>{
    for(let j=0;j<18;j++){
      const x=r(-.19,.19),y=r(.024,.072),b=r(.001,.011)
      f.face([x,y-b,-.265],[x+b,y,-.265],[x+b*.36,y+.004,-.265],[x-.002,y+.003,-.265],M.plain,j%2?0x403529:0x8c693e)
    }
  })
}
function table(f,r){
  f.barrier(0,0,1.443,.674)
  f.box(0,-.033,0,1.443,.066,.674,M.wood,wood,.89,2)
  f.floor(0,0,0,1.443,.674,M.sign,0xffffff,.96,ink(f,'bench'))
  f.box(0,-.112,-.266,1.341,.101,.061,M.wood,wood)
  f.box(0,-.112,.262,1.341,.101,.058,M.wood,wood)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const x=s*.628,z=t*.252
      f.box(x,-.424,z,.075,.716,.071,M.wood,wood,[.52,.64,.94,.81],6)
      f.box(x,-.751,z,.081,.063,.078,M.metal,iron,.78,6)
    }
    f.box(s*.632,-.548,0,.058,.054,.538,M.wood,wood,.83)
    f.box(s*.625,-.113,0,.052,.096,.493,M.wood,wood)
  }
  f.box(0,-.505,-.011,1.339,.038,.376,M.wood,0x795136,.81)
  f.w.detail(1,()=>{
    for(let j=0;j<3;j++){
      const x=[-.33,.159,.332][j]
      const g=f.child(x,-.486,0,j*.11)
      const size=j===0?.175:.075
      g.bar([0,0,0],[0,.106,0],size*.78,M.metal,j===0?0x8f9388:0x715234,10,size)
      g.bar([0,.106,0],[0,.116,0],size,M.metal,0x55483c,10,size,1)
    }
    for(let i=0;i<16;i++){
      const x=r(-.705,.698),y=r(-.057,-.009)
      f.panel(x,y,-.3377,r(.002,.022),r(.003,.008),M.wood,i%2?0xad8359:0x422c1a)
    }
  })
}
function water(f,y,rad,n,col){
  const N=f.dir([0,1,0])
  const p=i=>[sin(TAU*i/n)*rad,y,cos(TAU*i/n)*rad]
  for(let i=0;i<n;i++){
    const a=p(i),b=p(i+1),c=[0,y,0]
    f.w.emit(f.at(...a),f.at(...b),f.at(...c),f.at(...c),M.glass,col,
      [.65,.65,.93,.93],[a[0],a[2],b[0],b[2],0,0,0,0],[N,N,N,N])
  }
  for(let i=0;i<7;i++){
    const x=rad*(-.47+.017*i),z=rad*(.54-.053*i),l=.019+.011*sin(i*1.32)
    f.face([x,y+.001,z],[x+l,y+.001,z-.004],[x+l*.7,y+.001,z-.002],
      [x+.004,y+.001,z+.003],M.plain,tint(col,1.39+.24*cos(i)))
  }
}
function basin(f){
  f.barrier(0,0,.473,.473)
  f.bar([0,0,0],[0,.149,0],.161,M.metal,0x615c4f,14,.23)
  f.bar([0,.146,0],[0,.149,0],.228,M.metal,0x6c695b,14,.236)
  f.bar([0,.149,0],[0,.159,0],.236,M.metal,0xb4ae95,14,.231)
  f.bar([0,.159,0],[0,.154,0],.231,M.glass,0xb5ad93,14,.222)
  f.bar([0,.154,0],[0,.016,0],.222,M.metal,0x989685,14,.155,1)
  water(f,.065,.182,14,0x575952)
}
function washstand(f,r){
  const blue=0x57739d
  f.barrier(0,0,.414,.415)
  f.box(0,.416,0,.364,.047,.351,M.plain,blue)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const p=(i,k)=>[s*(.2-.031*i-.052*k),.397*i,t*(.2-.031*i)]
      f.face(p(0,1),p(0,0),p(1,0),p(1,1),M.plain,blue,[.57,.65,.88,.94])
      const b=(i,k)=>[s*(.2-.031*i),.397*i,t*(.2-.031*i-.051*k)]
      f.face(b(0,0),b(0,1),b(1,1),b(1,0),M.plain,tint(blue,.89))
    }
    f.box(0,.121,s*.195,.397,.032,.021,M.plain,blue)
    f.box(s*.193,.166,0,.022,.035,.388,M.plain,blue)
  }
  skin(f,'pail',.147,.186,.439,.814,16)
  f.bar([0,.808,0],[0,.811,0],.185,M.plain,0xc27164,16,.195)
  f.bar([0,.811,0],[0,.837,0],.195,M.plain,0xd98e74,16,.196)
  f.bar([0,.837,0],[0,.83,0],.196,M.plain,0xf3b79b,16,.177)
  f.bar([0,.83,0],[0,.461,0],.177,M.plain,0xce897b,16,.139,1,.76)
  water(f,.684,.163,16,0x896856)
  // Tap and blue butterfly valve over the pail.
  f.bar([.061,-.008,.282],[.061,1.269,.282],.018,M.metal,0x6b6658,6)
  for(const y of [.238,1.067,1.259]){
    f.bar([.061,y,.353],[.061,y,.275],.024,M.metal,iron,6)
    f.bar([.061,y-.017,.282],[.061,y+.014,.282],.028,M.metal,0x80735e,6)
  }
  f.bar([.061,1.25,.28],[.061,1.25,.054],.021,M.metal,0x938771,7)
  f.bar([.061,1.256,.054],[.061,1.166,.054],.022,M.metal,0x817565,7,.026,1)
  f.bar([.061,1.254,.172],[.061,1.329,.172],.017,M.metal,iron,6)
  f.bar([.006,1.333,.172],[.127,1.333,.172],.013,M.plain,0x315a84,5,.012,true)
  f.w.detail(2,()=>{
    const q=i=>[-.184*cos(i*TAU/24),.79-.113*sin(i*TAU/24),-.177*sin(i*TAU/24)]
    for(let k=0;k<12;k++)f.bar(q(k),q(k+1),.0039,M.metal,iron,4)
    for(const k of [-1,1])f.box(k*.181,.79,0,.026,.052,.033,M.plain,0xaf6150)
  })
}
function spill(f,x,z,a,b,r){
  // Follow interlocking wet lobes on the stone, including the smaller,
  // lighter droplets ejected from the two sides of the basin.
  const n=37,points=[]
  const phase=r(0,TAU)
  for(let j=0;j<n;j++){
    const u=TAU*j/n,d=.853+.074*sin(u*5+phase)+.089*sin(u*9)+r(-.062,.061)
    points.push([x+a*d*cos(u),.0027,z+b*d*sin(u)])
  }
  for(let j=0;j<n;j++){
    const p=points[j],q=points[(j+1)%n],c=[x,.0027,z]
    f.face(p,q,c,c,M.stone,0x716c5e,[.847,.847,.53,.53],
      [p[0],p[2],q[0],q[2],x,z,x,z])
  }
}
function drop(f,x,z,r){
  const a=r(.003,.019),b=a*r(.34,.88)
  const h=r(.0033,.0049)
  const p=i=>[x+a*cos(TAU*i/5),h,z+b*sin(TAU*i/5)]
  const c=tint(0x635c4d,r(.86,1.12))
  f.face(p(0),p(1),p(2),p(3),M.stone,c,.84)
  f.face(p(3),p(4),p(0),p(0),M.stone,c,.84)
}
export function fixtures(f,seed){
  const r=rng(seed^2300482)
  table(bench(f),r)
  f.w.detail(1,()=>{
    stove(cooker(f),r)
    washstand(enamel(f),r)
    basin(f.child(1.149,0,-.469))
  })
  f.w.detail(2,()=>{
    spill(f,1.524,-.388,.618,.384,r)
    spill(f,.566,-.427,.318,.347,r)
    for(let j=0;j<33;j++){
      const x=r(.87,1.943),z=-.782+.046*sin(x*13.5)+r(-.061,.046)
      drop(f,x,z,r)
    }
  })
}
