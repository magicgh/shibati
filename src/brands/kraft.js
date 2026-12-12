import { M, sin, cos, rng, TAU, tint } from '../math.js'
import { skin } from './print.js'
import { packets } from './kraftInk.js'

// A cut into the packet exposes three short twists under the clear foil.
// The dark liner closes the cavity on the reverse. The strands are twisted
// independently instead of drawing the pieces as round beads.
function twists(q,w,h,d,lean,r) {
  function local(x,y,z) {
    return [w*(x-.5+.041*y*lean),h*y,d*(z+y*lean*.11)]
  }
  q.face(local(.066,.295,.039),local(.464,.295,.039),local(.464,.555,.039),local(.066,.555,.039),M.cloth,0x593015)
  for(let j=0;j<3;j++){
    const color=[0xa04b15,0xbc641c,0xa7601a][j]
    const y=.34+j*.067,angle=r(.1,.44)
    const phase=r(0,TAU)
    for(const side of [-1,1]){
      let last
      for(let k=0;k<=12;k++){
        const t=k/12,a=t*TAU*2.17+phase,x=.081+.359*t
        const cy=y+.029*(t-.5)+.014*sin(a)*side
        const cz=-.155+.052*cos(a)*side+.015*cos(14*t)
        const ring=[]
        for(let m=0;m<5;m++){
          const turn=angle+TAU*m/5
          ring.push(local(x,cy+.024*cos(turn),cz+.061*sin(turn)))
        }
        if(last)for(let m=0;m<5;m++){
          const b=(m+1)%5
          const shade=(m>1?.97:.72)*r(.8,1.09)
          const wheat=tint(color,1+.23*sin(a)*side)
          q.face(last[b],ring[b],ring[m],last[m],M.plain,wheat,[shade*.88,shade,shade*1.22,shade])
        }
        last=ring
      }
    }
  }
}

export default function kraft(q,id,w,h,d,lean,turned=false){
  const twist=id==='cracker'
  const [front,back]=packets[id]
  const r=rng((q.x*276811|0)^(q.z*13799|0)^71)
  const hanging=d<.067
  const hero=twist&&!turned&&(!hanging||lean<0)
  const us=hero?[0,.052,.113,.178,.259,.345,.412,.598,.83,.955,1]:[0,.081,.34,.691,.915,1]
  const vs=hero?[0,.042,.14,.32,.371,.43,.48,.511,.625,.884,.944,.975,1]:[0,.041,.175,.513,.823,.933,.97,1]
  const print=[turned?back:front,turned?front:back]
  const k=r(.84,1.12),bias=r(-.034,.041)
  const edge=twist?0xaa8252:0xd2a06a
  function vertex(u,t,side){
    const s=side?1:-1
    const middle=Math.sin(t*Math.PI)
    const fold=u<.08||u>.92
    let profile
    if(t===0)profile=hanging?.014:.249
    else if(t<.12)profile=hanging?.189:.327
    else if(t<.64)profile=.431+.024*cos((u+t)*18*k)
    else if(t<.9)profile=.299
    else if(t<.97)profile=.032
    else profile=.006
    const crimp=(u===0||u===1)?.16:fold?.77:1
    const x=(u-.5)*(1-.075*middle)+lean*t*.041+bias*middle
    const ridge=.012*sin(29*u+4*t)*middle
    const y=t+.004*middle*sin(13*u+11*t)+.006*t*(u-.5)*lean
    const z=lean*t*.11+s*(profile*crimp+ridge)
    const wear=(fold?.889:1)*(t<.041?.735:t>.94?.948:1)
    const shine=(1+cos(13*u+5*t+lean)*.043+sin(37*u+9*t)*.058)
    return {at:[x*w,y*h,z*d],tone:wear*shine}
  }
  const sides=[0,1].map(s=>vs.map(v=>us.map(u=>vertex(u,v,s))))
  const n=us.length-1
  for(let j=1;j<vs.length;j++){
    const v=vs[j-1],dv=vs[j]-v
    for(let side=0;side<2;side++){
      const prev=sides[side][j-1],row=sides[side][j]
      for(let i=1;i<=n;i++){
        const u=us[i-1],du=us[i]-u
        if(hero&&!side&&i>=3&&i<=6&&j>=4&&j<=7){
          if(!(j===4&&(i===3||i===6))&&!(j===7&&i===6))continue
        }
        const l=side?i:i-1,b=side?i-1:i
        const quad=[prev[l],prev[b],row[b],row[l]]
        skin(q,print[side],quad.map(x=>x.at),quad.map(x=>x.tone),side?1-us[i]:u,v,du,dv)
      }
    }
    for(const i of [0,n]){
      const [a,b]=i?[0,1]:[1,0]
      q.face(sides[a][j-1][i].at,sides[b][j-1][i].at,sides[b][j][i].at,sides[a][j][i].at,M.cloth,edge,.78)
    }
  }
  for(const j of [0,vs.length-1]){
    const [a,b]=j?[0,1]:[1,0]
    for(let i=1;i<=n;i++)q.face(sides[a][j][i-1].at,sides[a][j][i].at,sides[b][j][i].at,sides[b][j][i-1].at,M.cloth,edge,.93)
  }
  if(hero){
    twists(q,w,h,d,lean,r)
    const p=(u,v)=>vertex(u,v,0).at
    q.face(p(.129,.482),p(.155,.466),p(.338,.369),p(.186,.465),M.glass,0xe9c4a8,.76)
    q.face(p(.298,.493),p(.324,.488),p(.385,.443),p(.333,.488),M.plain,0xffeacf,.68)
  }
}
