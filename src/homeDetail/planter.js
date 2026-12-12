import { M, TAU, PI, cos, sin, smooth, rng, unit, tint } from '../math.js'

// Work up from the furniture top. The saucer, the damp inner floor, the
// pot foot and the soil share meridians so there is no gap at a shallow
// viewing angle. Only the top of the pot and the growing tips can wander.
export function spiderPlant(f,x,y,z,r,window=false){
  const p=f.child(x,y,z),clay=window?0x985733:0x845138
  const rand=rng(window?2049:1712)
  const foot=r*.814,n=16
  ;(f.w.pots??=[]).push({p:p.at(0,0,0),radius:foot,base:f.y,angle:f.a,local:[x,y,z],inside:true})
  const glaze=window?0x823820:0x387377,glint=window?0xb67147:0xb9c0a1
  const sections=[
    [.814,0,.42],[.964,.011,.88],[1,.022,.83],[.982,.024,1.19],[.926,.024,.89],
    [.889,.011,.56],[.663,.011,.35],[.685,.021,.66],[.846,r*.845+.011,.96],
    [.928,r*.865+.011,.71],[.946,r*.988+.011,1.08],[.926,r*1.013+.011,1.14],
    [.844,r*1.011+.011,.86],[.807,r*.88+.011,.56],
  ]
  const sample=i=>{
    const a=TAU*i/n,u=cos(a),v=sin(a),wear=rand(.953,1.039)
    const chip=i===(window?3:13)
    const wobble=.0011*sin(3*a)+.00093*cos(5*a)
    const ring=sections.map(([k,h],j)=>{
      const q=r*k+(j>7?wobble:0)
      return [u*q,h+(j>=10&&j<=12?wobble*.82-(chip?.0051:0):0),v*q]
    })
    return {ring,wear,chip,u,v,
      bed:[.429*r*u,r*.934+.011+rand(-.003,.001),.429*r*v],
      base:[foot*1.1*u,.00042,foot*1.1*v]}
  }
  const turn=Array.from({length:n},(_,i)=>sample(i))
  const centre=[0,r*.944+.011,0]
  for(let i=0;i<n;i++){
    const a=turn[i],b=turn[(i+1)%n]
    for(let j=1;j<sections.length;j++){
      const lo=sections[j-1][2],hi=sections[j][2]
      const tone=[lo*a.wear,lo*b.wear,hi*b.wear,hi*a.wear]
      const band=j===3||j===4||j===10||j===11
      const color=j===6?0x492816:band?(a.chip&&j===11?0x904e2b:j===3?glint:glaze):clay
      const verts=[a.ring[j-1],b.ring[j-1],b.ring[j],a.ring[j]]
      if(j===8||j===10||j===2){
        const normal=o=>p.dir(unit([o.u,j===8?-.239:-.145,o.v]))
        const an=normal(a),bn=normal(b)
        p.w.emit(...verts.map(q=>p.at(...q)),band?M.plain:M.render,color,tone,
          [i*.037,.1*j,.037,j===8?.103:.016],[an,bn,bn,an])
      }else p.face(...verts,j===6?M.glass:M.plain,color,tone)
    }
    // Mineral deposits on a slightly tapered surface. Interpolate between
    // real corners instead of applying stripes on an unrelated cylinder.
    if(i%3!==1)f.w.detail(3,()=>{
      const point=(t,s)=>{
        const at=o=>o.ring[7].map((v,k)=>v+t*(o.ring[8][k]-v))
        const A=at(a),B=at(b)
        return A.map((v,k)=>(v+(B[k]-v)*s)*(k===1?1:1.0041))
      }
      const s=rand(.13,.67),d=rand(.051,.19),t=rand(.08,.63)
      p.face(point(t,s),point(t+.13,s+d),point(.99,s+d*1.43),point(.99,s-.06),
        M.plain,i%2?tint(clay,.76):0xb07751,.85)
    })
    p.face(a.ring[13],b.ring[13],b.bed,a.bed,M.bark,0x493324,[.61,.61,b.wear,a.wear])
    p.face(a.bed,b.bed,centre,centre,M.bark,0x473022,[a.wear,b.wear,.58,.58])
    p.face(a.ring[0],b.ring[0],b.base,a.base,M.plain,window?0x533829:0x543324,[.33,.33,.72,.72])
  }

  // Blades grow from under the soil. Let outer leaves sweep down after the
  // pot lip. The window sash, the TV and the books clip their *growth*
  // envelopes rather than the visible tips.
  const rnd=rng(window?7324:4121)
  for(let i=0;i<19;i++){
    const a=i*2.399,reach=r*rnd(1.06,1.76),h=r*rnd(1.08,1.53)
    const c=[0x476331,0x72853a,0x43653b,0x728349,0x5b7135][i%5]
    const outer=i<13,bend=rnd(-.65,.65),drop=outer?rnd(1.51,2.4):rnd(.42,.91)
    const spot=rnd(.83,1.14),bleach=outer&&i%4===1
    const point=(j,side)=>{
      const t=j/7,l=reach*(outer?1:.46)*(.072+.928*t**1.47)
      const b=a+bend*t,w=(.0035+.008*sin(PI*t))*(j===7?.038:1)
      const dx=l*cos(b)-w*side*sin(b),dz=l*sin(b)+w*side*cos(b)
      const depth=window&&dz<0?dz*.43:dz
      const curl=outer?1.64+(drop-1.64)*smooth(.86,1.44,Math.hypot(dx,depth)/r):drop
      const lift=h*(2*t-curl*t*t)
      const y=.011+.917*r+lift-Math.abs(side)*w*.48
      return [dx,y,depth]
    }
    for(let j=0;j<7;j++)for(const s of [-1,1]){
      const k=(.68+.31*sin((j+1)*.362))*spot
      const col=bleach&&j===6?0x957542:c
      p.face(point(j,0),point(j,s),point(j+1,s),point(j+1,0),M.plain,col,[k*1.28,k*.81,k,k*1.43])
      if(i%3!==1&&s===1&&j<6)f.w.detail(3,()=>{
        const edge=(i,t)=>{
          const u=point(i,0),v=point(i,s)
          return [u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t+.00037,u[2]+(v[2]-u[2])*t]
        }
        p.face(edge(j,.04),edge(j,.36),edge(j+1,.36),edge(j+1,.04),M.plain,0xbed37f,k)
      })
    }
  }
}
