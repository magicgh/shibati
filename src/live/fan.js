import { M, TAU, cos, sin, tint } from '../math.js'
import { motion, surface, turn } from './parts.js'

export function fan(f,color,speed){
  const silver=0x8f8b76
  turn(f,[[.002,.172],[.007,.193],[.027,.196],[.036,.189],[.047,.167],[.058,.064],
    [.084,.048],[.158,.041],[.19,.033],[.193,.009]],M.metal,(u,v)=>v<.26?0x524c44:color,40)
  f.bar([0,.14,0],[0,1.094,0],.029,M.metal,silver,20,.021,true)
  f.bar([0,.161,0],[0,.613,0],.045,M.metal,color,24,.036)
  for(const y of [.6,.633,.802,1.002])f.bar([0,y,0],[0,y+.012,0],.039,M.metal,0x574c3f,20)
  const q=f.child(0,1.114,0)
  q.bar([0,0,-.079],[0,0,.16],.076,M.metal,color,26,.069,true)
  for(let i=0;i<30;i++){
    const a=i*TAU/30,c=cos(a),s=sin(a)
    q.bar([.062*c,.062*s,.157],[.056*c,.056*s,.173],.003,M.metal,0x4a4c3c,5)
    const wire=(r,z)=>[c*r,s*r,z]
    for(const k of [-1,1]){
      const points=[wire(.048,-.091+.062*k),wire(.16,-.09+.057*k),wire(.221,-.09+.038*k),wire(.242,-.09+.014*k)]
      for(let j=0;j<3;j++)q.bar(points[j],points[j+1],.00144,M.metal,tint(silver,.85+.11*c),4)
    }
  }
  for(const [r,z] of [[.241,-.09],[.242,-.106],[.242,-.074],[.17,-.143],[.067,-.151],[.1,-.031]]){
    const pt=i=>[r*cos(i*TAU/48),r*sin(i*TAU/48),z]
    for(let i=0;i<48;i++)q.bar(pt(i),pt(i+1),r>.23?.0033:.0018,M.metal,silver,5)
  }
  q.bar([0,0,-.143],[0,0,-.163],.052,M.metal,color,30,.047,true)
  q.bar([0,0,-.164],[0,0,-.171],.032,M.metal,0xb3a164,24,.027,true)
  motion(q,[0,0,-.092],g=>{
    for(let j=0;j<3;j++){
      surface(g,13,8,(u,v)=>{
        const r=.026+.19*u-.023*(2*v-1)**2*u
        const a=(j+.061*u)*TAU+(.29+.24*sin(u*2.91))*(2*v-1)
        return [r*cos(a),r*sin(a),(v-.5)*(.055-.015*u)+.006*sin(u*3),.84+.22*v]
      },M.metal,0x869a91)
    }
    g.bar([0,0,-.034],[0,0,.031],.042,M.metal,0x52655a,26,.029,true)
  },({t})=>({roll:speed*(t*17.6+.3*sin(.6*t))}))
  f.box(0,.579,-.047,.079,.216,.061,M.plain,0xb0ad92)
  for(let j=0;j<4;j++)f.box(0,.531+.031*j,-.081,.046,.021,.017,M.plain,j===3?0x9e3419:0x636454)
  f.wire([0,.081,.036],[.031,.009,.179],.012,.0046,0x463f37,9)
  f.barrier(0,0,.38,.38)
}
