import { M, TAU, sin, cos, rng, tint, smooth } from '../../math.js'
import { artworkUV } from './ink.js'
import { board } from './stock.js'

const wood=0x936642,bone=0xd0c4a8,iron=0x55493e,steel=0x9c9b89
const bar=(f,a,b,r,c=iron,m=M.metal,n=4)=>f.bar(a,b,r,m,c,n)
export const stations=[
  [-1.749,.31,-.426,.011],
  [-.969,.362,-.439,-.054],
  [-.148,.245,-.396,.069],
  [-1.275,.698,.736,.025],
  [1.463,.823,-.229,0]
]

function stand(f,w,d,h,uv,metal=false){
  const c=metal?0x626c63:0x72513a,m=metal?M.metal:M.wood
  const leg=metal?.038:.063
  f.box(0,-.032,0,w,.064,d,M.wood,0x825a3e,[.68,.76,.99,.86],2)
  f.floor(0,0,0,w,d,M.sign,0xffffff,metal?.849:.991,uv('boards'))
  f.panel(0,-.032,-d*.5-.002,w,.063,M.sign,0xffffff,.786,uv('boards',.02,.036,.97,.123))
  for(const s of [-1,1]){
    const x=s*(w/2-.093)
    f.box(x,-.108,0,leg,.09,d-.092,m,c,.81,7)
    f.box(0,-.108,s*(d/2-.09),w-.159,.089,leg,m,c,.8,7)
    for(const k of [-1,1]){
      const z=k*(d/2-.086)
      f.box(x,(-h-.058)*.5,z,leg,h-.054,leg,m,c,[.47,.54,.81,.75],6)
      f.w.detail(2,()=>{
        f.box(x,.025-h,z,leg+.014,.059,leg+.015,M.metal,iron,.82,7)
        f.panel(x,-.095,z-leg*.55,.015,.013,M.metal,steel)
      })
    }
    f.w.detail(1,()=>{
      const l=[x,-h+.092,-d*.5+.096],u=[x,-.137,d*.5-.094]
      bar(f,l,u,.024,c,m)
    })
  }
  f.w.detail(1,()=>{
    f.box(0,-h+.138,d*.5-.089,w-.19,.048,.038,m,c,.88,7)
  })
}

function hamper(f,r,uv,radius,h){
  const n=18,p=(i,y,k)=>{
    const a=TAU*i/n
    return [cos(a)*k*radius,y+.005*sin(3*a)*y/h,sin(a)*k*radius]
  }
  for(let i=0;i<n;i++){
    const a=p(i,.001,.77),b=p(i+1,.001,.77),c=p(i+1,h,1),d=p(i,h,1)
    const side=(k,t)=>p(k,h+t,.98)
    f.face(a,b,c,d,M.sign,0xffffff,[.41,.46,.91,.84],uv('cane',(i%6)/6,0,1/6,1))
    f.face(a,b,[0,.0025,0],[0,.0025,0],M.wood,wood,.52)
    f.face(d,c,side(i+1,.01),side(i,.01),M.wood,0xc19a67)
    f.w.detail(1,()=>{
      f.face(side(i,.01),side(i+1,.01),p(i+1,h-.024,.937),p(i,h-.024,.937),M.wood,tint(wood,r(.9,1.22)))
      for(const y of [.28,.82]){
        const point=(k,t)=>p(k,h*(y+t),.784+(y+t)*.23)
        f.face(point(i,0),point(i+1,0),point(i+1,.056),point(i,.056),M.wood,0x987044,.86)
      }
      bar(f,p(i,.005,.79),p(i,h+.004,.988),.005,0xb7905b,M.wood,3)
    })
  }
}

function slats(f,w,d,h,c){
  f.box(0,-h*.5,0,w-.037,h,d-.038,M.plank,tint(c,.59),[.52,.44,.79,.71],4)
  for(const s of [-1,1]){
    f.box(s*(w*.5-.017),-h*.5,0,.034,h,d,M.wood,tint(c,.95),.76,6)
    for(let j=0;j<3;j++)f.box(0,-h*(j+.5)/3,s*(d*.5-.009),w-.029,h*.24,.018,M.wood,
      tint(c,.96-j*.09),.99,0)
    f.w.detail(1,()=>{
      for(const k of [-1,1]){
        const x=s*(w*.5-.058),z=k*(d*.5+.002)
        f.box(x,-h*.5,z,.065,h,.016,M.wood,c,.97,6)
        for(let i=0;i<3;i++)f.panel(x,-h*(i+.37)/3,z-.01,.009,.012,M.metal,iron)
      }
    })
  }
}
function tub(f,radius,h){
  f.bar([0,-h,0],[0,-.012,0],radius*.754,M.metal,0x61726b,16,radius-.003)
  f.bar([0,-.012,0],[0,.001,0],radius,M.metal,0x8e9988,16,radius-.004)
  f.bar([0,.002,0],[0,-h+.028,0],radius-.004,M.metal,0x8a9384,16,radius*.761,1,.78)
}
function weighing(f,uv){
  const dial=f.child(-.141,1.855,-.364,-.154)
  // The dial itself is a circular mapping into one quadrant of the sheet.
  bar(dial,[0,.145,0],[0,.507,0],.006,steel)
  dial.bar([0,0,.047],[0,0,-.043],.156,M.metal,0x52685c,18,.157,true)
  const [x,y,w,h]=uv('dial')
  const face=(i,rad)=>[rad*sin(i*TAU/20),rad*cos(i*TAU/20),-.046]
  const tex=(i,k=.5)=>[x+w*(.5+k*sin(i*TAU/20)),y+h*(.5+k*cos(i*TAU/20))]
  for(let i=0;i<20;i+=2){
    dial.face(face(i,.151),face(i+1,.151),face(i+2,.151),face(i,0),M.sign,0xffffff,1,
      [...tex(i),...tex(i+1),...tex(i+2),...tex(i,0)])
  }
  bar(dial,[0,-.144,0],[0,-.233,0],.009,steel)
  for(let i=0;i<3;i++){
    const a=TAU*i/3+.324
    bar(dial,[0,-.227,0],[.216*cos(a),-.586,.216*sin(a)],.0033,steel,M.plain,3)
  }
  dial.bar([0,-.644,0],[0,-.583,0],.103,M.metal,0x8f978b,14,.222)
  dial.bar([0,-.583,0],[0,-.638,0],.222,M.metal,0xb9b9a5,14,.103,1)
  dial.w.detail(2,()=>{
    dial.bar([0,-.594,0],[0,-.58,0],.22,M.metal,bone,16,.224)
    dial.bar([0,-.648,0],[0,-.639,0],.104,M.metal,0x66665e,12,.104,true)
    dial.box(0,.156,0,.058,.043,.04,M.metal,0x7c8873)
  })
}

export function stall(f,seed){
  const r=rng(seed^0x746303)
  const uv=artworkUV(f)
  const [left,centre,low,back,meat]=stations.map(p=>f.child(...p))
  left.barrier(0,0,.675,.669)
  stand(left,.538,.514,.31,uv)
  hamper(left,r,uv,.338,.179)
  left.w.detail(1,()=>{
    left.bar([0,0,0],[0,.064,0],.249,M.cloth,0xb09a72,12,.27,1,.69)
  })

  centre.barrier(0,0,.785,.681)
  slats(centre,.785,.662,.362,0xb08b5b)
  for(const s of [-1,1])centre.box(s*.382,.033,0,.02,.072,.658,M.wood,wood,.86,1)

  low.barrier(0,0,.702,.702)
  slats(low,.67,.638,.245,0x776149)
  f.w.detail(1,()=>tub(low.child(0,.133,0),.351,.133))

  f.w.detail(1,()=>stand(back,1.597,.781,.634,uv,true))
  f.w.detail(1,()=>hamper(back.child(-.397,0,.023),r,uv,.349,.132))

  back.w.detail(2,()=>{
    // Two cartons off the pavement on the dry side of the shutter.
    for(let i=0;i<2;i++){
      const g=back.child(i?.316:-.321,-.634,i?-.063:-.026,i?-.034:.105)
      const w=i?.482:.539,h=i?.247:.317
      g.box(0,h*.5,0,w,h,.373,M.cloth,i?0x91673e:0xb88d55,[.52,.47,.83,.76],6)
      g.floor(0,.021,0,w-.003,.37,M.cloth,0x71492c,.48)
      g.panel(0,.131,-.189,.347,.061,M.sign,0xffffff,.76,uv('crate'))
      for(const s of [-1,1]){
        const x=w*.49*s
        g.face([x,h,-.186],[x,h,.183],[x*.54,h+.077,.181],[x*.62,h+.071,-.19],M.cloth,0xa88652)
        g.panel(s*.196,.043,-.19,.039,.085,M.cloth,0xcfad75,.86)
        const z=s*.186
        g.face([-w/2,h,z],[w/2,h,z],[w/2,h+.068,z*.46],[-w/2,h+.084,z*.43],M.cloth,0xb68d59)
      }
      if(i)g.box(0,.16,0,w*.884,.248,.299,M.plank,0x806644,.7,5)
    }
  })
  meat.barrier(0,-.074,1.315,.621)
  stand(meat,1.315,.77,.823,uv)
  meat.w.detail(1,()=>board(meat,uv))
  meat.w.detail(2,()=>{
    for(let j=0;j<7;j++){
      const x=r(-.61,.593)
      meat.panel(x,-.031,-.389,r(.008,.029),r(.002,.021),M.wood,0xb19675)
    }
  })
  f.box(1.476,2.011,-.364,1.278,.034,.034,M.metal,0x735443,.93)
  for(const x of [.874,2.071])bar(f,[x,2.356,-.364],[x,2.003,-.364],.011)
  f.box(1.867,2.186,-.369,.301,.266,.033,M.wood,0x68513e,.92)
  f.panel(1.867,2.186,-.389,.288,.251,M.sign,0xffffff,.91,uv('sign'))
  for(const x of [1.779,1.966])bar(f,[x,2.316,-.372],[x,2.364,-.368],.004)
  f.w.detail(1,()=>weighing(f,uv))
  f.w.detail(1,()=>{
    f.box(-1.343,1.638,1.264,1.335,.051,.331,M.wood,wood,.84,1)
    for(const x of [-1.882,-.819])bar(f,[x,1.32,1.409],[x,1.612,1.122],.017)
    for(let j=0;j<4;j++){
      const x=-1.82+j*.311
      const band=1.807+j*.012
      f.bar([x,band,1.253],[x,band+.018,1.253],.122,M.cloth,[0x756043,0xb19862,0x897355,0x765847][j],8,.132)
      f.bar([x,1.892,1.253],[x,1.927,1.253],.039,M.wood,0x725536,6,.029,1)
      f.bar([x,1.662,1.253],[x,1.873,1.253],.103,M.cloth,[0x806644,0x8e7558,0x5b4c38,0x686145][j],8,.128,1)
      f.bar([x,1.869,1.253],[x,1.896,1.253],.133,M.wood,tint(wood,r(.91,1.25)),8,.128,1)
    }
  })
}

export function shut(f,width){
  const span=width-.504
  f.panel(0,1.184,.211,span,2.24,M.shutter,0x697266,[.59,.54,.85,.78],[.227,.031,1.46,2.36])
  f.box(0,.101,.196,span,.072,.045,M.metal,0x595849,.81,5)
  f.w.detail(1,()=>{
    f.box(.21,.224,.181,.132,.27,.034,M.metal,iron)
    f.box(.226,.248,.153,.056,.094,.044,M.metal,0x928263)
    // The felt rests on the chopping block and droops over the exposed edge.
    const g=f.child(...stations[4])
    const xs=[-.652,-.532,-.418,-.304,-.142,-.063,.041,.108,.208,.338,.453,.531,.595,.651]
    const zs=[-.423,-.406,-.326,-.222,-.137,.034,.185,.277,.371]
    const row=(i,k)=>{
      const x=xs[i],z=zs[k]
      const height=.152*smooth(.394,.26,Math.max(Math.abs(x-.351),Math.abs(z-.027)))
      const y=k===0?-.186-.038*sin(1.43*i)-.016*cos(.57*i):.0037+height+.0015*cos(3*i+k)
      return [x,y,z+(k<2?.01:.005)*cos(i*1.51)]
    }
    for(let i=0;i<xs.length-1;i++)for(let k=0;k<zs.length-1;k++){
      const z=k===0?-.591:zs[k]
      g.face(row(i,k),row(i+1,k),row(i+1,k+1),row(i,k+1),M.cloth,0x607370,
        k===0?[.74,.79,.93,.96]:.949,[xs[i],z,xs[i+1]-xs[i],zs[k+1]-z])
    }
  })
}
