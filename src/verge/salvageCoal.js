import {M,TAU,sin,cos,tint} from '../math.js'
import {body,foot,roundTop} from './salvageShapes.js'

// The stove is cold. Broken clinker rather than a fire or an interaction
// marks the place where somebody emptied the flue.
export function clinker(f,site,r,x,z,count){
  const ash=[0x76503b,0x544438,0x796353,0x35302a,0x956851,0x9c8672]
  for(let i=0;i<count;i++){
    const a=r(0,TAU),d=i===0?0:r(.021,.069)
    const u=x+cos(a)*d,v=z+sin(a)*d*.64
    const col=tint(ash[Math.floor(r(0,ash.length))],r(.86,1.13))
    const size=i===0?r(.013,.021):r(.0026,.012)
    const ring=[]
    for(let k=0;k<4;k++){
      const t=k*TAU/4+r(.01,.6)+a
      const dx=cos(t)*size*r(.78,1.37),dz=sin(t)*size*r(.56,1.02)
      ring.push([site.project(u+dx,v+dz,.00029),site.project(u+dx*.65,v+dz*.58,size*r(.25,.87)+.001)])
    }
    for(let k=0;k<4;k++){
      const [p,t]=ring[k],[q,h]=ring[(k+1)%4]
      f.face(p,q,h,t,M.stone,col,[.4,.47,.83,.92])
    }
    f.face(...ring.map(p=>p[1]),M.stone,col,[1,.86,1.04,.98])
  }
}
function cake(q,r,rad,h,shade=1,inside=false){
  const n=12,tone=tint(0xa98061,r(.75,1.13)*shade)
  body(q,n,inside?[[0,rad,.2],[h,rad,.53]]:[
    [0,rad*.927,.45],[.008,rad,.75],[h-.006,rad,.94],[h,rad*.925,1.17]
  ],tone,M.stone,inside?0:.00082)
  roundTop(q,n,h,rad*(inside?1:.925),M.stone,tone,shade,6,r(0,TAU),inside?0:.00082)
  if(!inside)q.w.detail(3,()=>{
    for(let j=0;j<10;j++){
      const t=Math.floor(r(0,12))*TAU/12,a=r(.012,h-.012)
      const p=[sin(t),-cos(t)],d=rad+.001,s=r(.001,.004)
      const loc=(k,b)=>[d*p[0]-k*p[1],a+b,d*p[1]+k*p[0]]
      q.face(loc(-s,0),loc(0,-s*.5),loc(s,s),loc(0,s*1.4),M.peel,
        j%2?0x514238:0xf2b389,.92)
    }
  })
}
export function stove(f,site,r){
  const angle=r(-.04,.057),q=foot(f,site,-.106,.004,.127,angle,16)
  const grey=0x504636,lip=0x312b25,oxide=0x804222
  body(q,16,[
    [0,.127,.47],[.01,.136,.81],[.026,.136,.92],[.03,.131,.76],
    [.256,.131,.97,M.metal,grey,9,2],[.263,.134,1.18],[.279,.134,.8],
    [.284,.138,1,M.metal,lip],[.299,.138,.71,M.metal,lip],
    [.304,.13,.83,M.metal,lip],[.303,.111,1.06,M.metal,0x44332a],
    [.294,.107,.91,M.stone,0x805a42],[.276,.106,.48,M.stone,0x422a1e]
  ],grey,M.metal,.00072)
  roundTop(q,16,.276,.107,M.plain,0x1b1512,.53)
  for(let j=0;j<3;j++){
    const a=j*TAU/3+r(-.012,.015)
    const t=q.child(.057*sin(a),.276,-.057*cos(a))
    cake(t,r,.047,r(.011,.019),r(.49,.72),true)
    const tab=q.child(0,0,0,-(a+TAU/6))
    tab.box(0,.308,-.115,.024,.014,.04,M.metal,lip,.93,4)
    tab.box(0,.316,-.115,.016,.004,.031,M.metal,0x5b4b3b,.9,4)
  }
  // Bent ash door, partly open, with two unequal rivets.
  q.box(0,.073,-.13,.089,.061,.009,M.metal,0x3d2b21)
  q.panel(0,.073,-.1349,.077,.048,M.plain,0x130e0d,.55)
  const door=q.child(-.04,.074,-.135,.184)
  door.box(.035,0,0,.075,.053,.004,M.metal,oxide,.9,1)
  door.box(.054,0,-.005,.01,.011,.009,M.metal,0x9e7450,.91)
  door.bar([-.002,-.021,0],[-.002,.022,0],.004,M.metal,0x3b3227,4)
  for(const s of [-1,1]){
    q.box(s*.134,.217,.002,.012,.028,.018,M.metal,oxide,.8)
    const p0=[s*.14,.216,.003],p1=[s*.135,.146,-.065],p2=[s*.097,.113,-.117]
    const p3=[s*.042,.103,-.143]
    for(const [a,b] of [[p0,p1],[p1,p2],[p2,p3]])q.bar(a,b,.0029,M.metal,lip,4)
  }
  q.bar([-.046,.103,-.143],[.046,.103,-.143],.009,M.wood,0x977151,7,.0087,1)
  q.w.detail(3,()=>{
    const mark=q.child(0,.205,0,-.91)
    mark.panel(0,0,-.1314,.046,.021,M.metal,0x90785d,.92)
    for(let j=0;j<4;j++)mark.panel(-.005,.006-j*.0037,-.1318,.021+r(0,.016),.001,M.plain,lip)
  })
  const extra=foot(f,site,.118,.044,.054,.29,12)
  cake(extra,r,.057,.073,.98)
  clinker(f,site,r,.155,-.078,7)
}

function ashLid(q,r){
  body(q,12,[[0,.073,.67],[.007,.079,.91],[.012,.068,1.18],
    [.019,.064,1],[.026,.048,1.09],[.028,.02,.91]],0x584839)
  roundTop(q,12,.028,.021,M.metal,0x49362c)
  const points=[[-.021,.026,0],[-.019,.045,-.002],[.014,.049,.002],[.02,.027,0]]
  for(let i=0;i<3;i++)q.bar(points[i],points[i+1],.0031,M.metal,0x392d1e,5)
  q.w.detail(3,()=>{
    for(let i=0;i<21;i++){
      const a=r(0,TAU),d=r(.026,.041),x=cos(a)*d,z=sin(a)*d
      const pt=(x,z)=>[x,.02856-.0714*(Math.hypot(x,z)-.02),z]
      const s=r(.001,.004)
      q.face(pt(x,z),pt(x+.003,z),pt(x+s,z+s),pt(x-.002,z+.003),M.peel,
        i%2?0x79533b:0x302620,.72)
    }
  })
}
export function coalPile(f,site,r){
  const k=site.household??0
  if(k%3!==2)ashLid(foot(f,site,.246,.047,.073,r(-.42,.21),12),r)
  const heights=[[2,1,1],[1,2,3],[1,1,0],[3,3,2],[1,0,1],[2,1,3],[3,1,0]][k%7]
  for(const [i,[x,z]] of [[-.187,.057],[-.047,.062],[-.126,-.059]].entries()){
    const h=heights[i]
    if(!h)continue
    const q=foot(f,site,x,z,.053,r(0,TAU),12)
    for(let j=0;j<h;j++)cake(q.child(j*.004,j*.073,-j*.002,r(-.16,.16)),r,.057,.073,r(.79,1.14))
  }
  clinker(f,site,r,.229,-.089,7)
  // The old spring tongs lie flat in front of the tin lid.
  for(const s of [-1,1]){
    const points=[[-.007,-.111],[.017,-.111+s*.012],[.066,-.107+s*.022],
      [.13,-.103+s*.031],[.147,-.103+s*.013]]
    for(let j=0;j<4;j++){
      const pt=k=>site.project(...points[k],.0048)
      f.bar(pt(j),pt(j+1),j===3?.0047:.0034,M.metal,0x3b2c23,4)
    }
  }
}
