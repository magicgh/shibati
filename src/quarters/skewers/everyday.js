import { ink } from './ink.js'
import { M, PI, TAU, sin, cos, rng, tint, mix } from '../../math.js'

const iron=0x4a392b,zinc=0x918971
const rod=(f,a,b,w=.007,c=iron)=>f.bar(a,b,w,M.metal,c,4)

// Tapered creel at the foot of the wash pipe. Alternating courses pass
// inside and outside the standing ribs. A double rim binds their ends.
function creel(f,r){
  f.barrier(0,0,.289,.289)
  const n=22
  const q=(i,k,add=0)=>{
    const a=i*TAU/n,y=k*.0265
    const radius=.092+.046*sin(k*.091)+.0027*cos(3*a)+add
    return [radius*cos(a)+.011*y,y,radius*sin(a)-.006*y]
  }
  f.bar([0,.004,0],[0,.313,0],.09,M.wood,0x604528,n,.127,1,.65)
  for(let i=0;i<n;i++){
    const c=tint(0xab8455,r(.69,1.12))
    for(let k=0;k<12;k++){
      const a=q(i,k,.0038),b=q(i+.14,k,.0038),h=q(i+.14,k+1,.0038),j0=q(i,k+1,.0038)
      f.face(a,b,h,j0,M.wood,c)
      const p=(j,t)=>q(j,k+t,(k+j)%2?-.0021:.0068)
      f.face(p(i,.025),p(i+1,.025),p(i+1,.923),p(i,.923),M.wood,
        tint(0x9f7743,r(.71,1.13)),[.76,.61,.94,.97])
    }
    for(const k of [11.87,12.37]){
      const x=q(i,k),v=q(i+1,k)
      const low=p=>[p[0],p[1]-.013,p[2]]
      f.face(low(x),low(v),v,x,M.wood,c)
    }
  }
  const loop=k=>[-.138*cos(k*PI/14),.305+.244*sin(k*PI/14),.011*sin(k*PI/14)]
  for(let i=0;i<14;i++)f.bar(loop(i),loop(i+1),.006,M.wood,0x875c34,4)
  // A crumpled, faded sack pokes over the rim on one side.
  for(let j=0;j<14;j++){
    const p=(i,t)=>{
      const a=i*TAU/14,d=.123*(1-.985*t)
      return [d*cos(a),.31+.096*t+.031*sin(4*a+1.8)*sin(t*PI),d*sin(a)+t*.041]
    }
    for(let k=0;k<3;k++){
      f.face(p(j,k/3),p(j+1,k/3),p(j+1,(k+1)/3),p(j,(k+1)/3),M.cloth,
        tint(0x905c60,r(.82,1.18)),[.67,.79,1,.85])
    }
  }
}

// A pressed ladle and a perforated skimmer share two recycled nails.
function utensil(f,drain){
  rod(f,[0,0,.05],[0,0,-.026],.008)
  const ring=i=>[.016*cos(i*TAU/8),-.013+.022*sin(i*TAU/8),-.017]
  for(let k=0;k<8;k++)rod(f,ring(k),ring(k+1),.003,zinc)
  const y=drain?-.392:-.344
  rod(f,[0,-.032,-.017],[0,y,-.066],.008,zinc)
  f.bar([0,-.061,-.021],[0,-.218,-.035],.011,M.wood,0x7e5234,6,.014)
  const bowl=f.child(0,y,-.061,drain?-.13:.21)
  const s=drain?.087:.067
  const n=13
  const p=(i,u)=>[u*s*cos(i*TAU/n),u*s*sin(i*TAU/n),(.01-.069*(1-u*u))*(drain?.42:.73)]
  for(let i=0;i<n;i++){
    const a=p(i,1),b=p(i+1,1),c=p(i+1,.658),d=p(i,.658)
    bowl.face(a,b,c,d,M.metal,0xb8b09e,[1.08,1,.86,.84])
    bowl.face(d,c,p(0,0),p(0,0),M.metal,0x9f9885,[.82,.89,.67,.72])
    if(drain){
      // Contrast the punched holes with the rubbed rim.
      const [x0,y0,z0]=p(i,.658)
      bowl.panel(x0,y0,z0-.0017,.0067,.0067,M.plain,iron)
    }
  }
}
function towel(f){
  rod(f,[-.096,.021,.092],[-.096,.021,-.009])
  rod(f,[.096,.021,.092],[.096,.021,-.009])
  rod(f,[-.1,.021,0],[.1,.021,0])
  const p=(i,t)=>{
    const x=i/8-.5
    return [x*.165+.025*t,.026-.374*t+.019*t*cos(i*1.06),-.006+.012*sin(i*2.17+t*1.51)-.024*t]
  }
  for(let i=0;i<8;i++)for(let j=0;j<5;j++){
    const b=t=>p(i,t),a=t=>p(i+1,t)
    const u=[0,.196,.733,.773,.929,1]
    f.face(b(u[j+1]),a(u[j+1]),a(u[j]),b(u[j]),M.cloth,j===2||j===4?0x365967:0xbab193,[.64,.82,.94,.81])
  }
}
function shelf(f,r){
  // A low closed cupboard and a scrubbed shelf behind the metal blind.
  f.box(.195,.482,.591,2.42,.744,.515,M.plank,0x504030,[.48,.51,.81,.78],4)
  f.box(.195,.872,.586,2.478,.047,.554,M.tile,0xb8ab8d,.84)
  for(let j=0;j<4;j++){
    const x=-.712+j*.605
    f.panel(x,.499,.329,.557,.613,M.wood,0x5f4932,.91)
    f.panel(x,.505,.325,.495,.549,M.plank,0x4a382a,.81)
    f.box(x+(j%2?-.204:.204),.664,.303,.018,.068,.041,M.metal,zinc)
  }
  f.box(-.226,.917,.591,.704,.049,.36,M.wood,0x946c42)
  // Upside-down bowls and two mismatched sauce jars.
  for(let j=0;j<2;j++){
    const g=f.child(.37+j*.221,.896,.529+j*.066)
    for(let k=0;k<(j?2:3);k++){
      const t=k*.0195
      g.bar([0,t,0],[0,.076+t,0],.098,M.plain,j?0x817462:0xc8c0a3,10,.049,1)
      g.bar([0,t,0],[0,t+.007,0],.099,M.plain,0x394c55,10,.098)
      g.bar([0,t,0],[0,t+.003,0],.099,M.plain,0x8a886f,10,.083)
      if(k===(j?1:2))g.bar([0,t+.076,0],[0,t+.082,0],.046,M.plain,0xc1b592,10,.044,1)
    }
  }
  const [u,v,du,dv]=ink(f,'jars')
  for(const [x,height,id] of [[-.68,.164,0],[-.43,.187,1],[.89,.118,2],[1.054,.172,-1]]){
    const g=f.child(x,1.5415,r(.681,.76))
    g.bar([0,0,0],[0,height,0],.054,M.plain,x<0?0x61381c:0x76745b,8,.065,1)
    g.bar([0,height,0],[0,height+.022,0],.061,M.plain,x<0?0x7b3421:0x574333,8,.061,1)
    if(id>=0){
      const p=(k,y)=>{
        const a=k*PI/4,rad=.055+.011*y/height
        return [sin(a)*rad,y,-cos(a)*rad]
      }
      const b=height*.52-.023,t=b+.046
      for(const k of [-1,0]){
        const dx=id<2?47:34
        g.face(p(k,b),p(k+1,b),p(k+1,t),p(k,t),M.sign,0xffffff,.89,
          [u+du*(id*50+(1+k)*.5*dx)/136,v,du*.5*dx/136,dv])
      }
    }
  }
}
function soak(f,r){
  // Rising damp, and a local loss of limewash below the tap. Adjacent
  // strips share jagged boundaries and the stain follows the same material.
  const n=26
  const levels=[]
  for(let i=0;i<=n;i++){
    const x=1.654+i*.022
    const a=.556+.501*Math.exp(-((x-1.804)**2)/.015)+.067*sin(i*.517)+r(-.067,.079)
    levels.push([x,a])
  }
  const p=(i,t)=>{
    const [x,y]=levels[i]
    return [x,mix(.019,y,t),-.0033]
  }
  for(let i=0;i<n;i++)f.face(p(i,0),p(i+1,0),p(i+1,1),p(i,1),M.peel,0x5b5543,[.48,.55,.93,.85])
  for(let k=0;k<46;k++){
    const y=r(.331,1.283),x=r(1.666,2.103)
    const h=r(.008,.059),w=r(.005,.033),z=(y<.484?-.0062:-.0041)-.000017*k
    f.face([x-w,y,z],[x+.016,y-.003,z],[x+w,y+h,z],[x-w*.61,y+h*.74,z],M.peel,
      k%4?0x554534:0x9e8a69,[.7,.85,.84,.93])
  }
}

export function everyday(f,seed){
  const r=rng(seed^4382)
  // The creel stays out through the day and does not move with the stock.
  f.w.detail(2,()=>{
    creel(f.child(2.111,0,-.41),r)
    soak(f,r)
    shelf(f,r)
    utensil(f.child(1.773,2.074,-.036),false)
    utensil(f.child(2.036,2.133,-.041),true)
    towel(f.child(1.24,.785,.285))
  })
}
