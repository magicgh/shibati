import { M, TAU, sin, cos, tint, rng, unit, sub, cross } from '../math.js'
import { addCard, cardUV } from '../inkAtlas.js'

const key='cq5/noodles/egg'

// The porous crisp edge is different from the glossy yolk. This small
// original colour plate wraps the sculpted rings once, with no flat decal.
addCard(key,168,152,(ctx,W,H)=>{
  ctx.save()
  ctx.translate(W*.5,H*.5)
  ctx.scale(W/180,H/180)
  const rand=rng(213457)
  const dab=(x,y,w,h,c,a=0)=>{
    ctx.fillStyle=c
    ctx.beginPath()
    ctx.ellipse(x,y,w,h,a,0,TAU)
    ctx.fill()
  }
  const body=ctx.createRadialGradient(-4,5,17,0,0,90)
  for(const [u,c] of [[0,'#ffe492'],[.18,'#fff4cd'],[.51,'#ffeebc'],[.76,'#fac269'],[.9,'#b7671e'],[1,'#883c0e']])
    body.addColorStop(u,c)
  ctx.fillStyle=body
  ctx.fillRect(-90,-90,180,180)
  // Irregular blisters where thin albumen contacted hot oil.
  for(let i=0;i<544;i++){
    const a=rand(0,TAU),r=rand(26,87)
    const x=r*cos(a),y=r*sin(a)
    const w=rand(.25,1.85)+rand()**4*5.3,h=w*rand(.37,1.3)
    const dark=r>48+rand(0,35)
    if(i<180)dab(x+.58,y+.65,w*1.27,h*1.41,'#9f560f4f',a)
    dab(x,y,w,h,dark?'#c867195b':i%3?'#fffbe086':'#ffe29e8f',a)
    if(w>1.2){
      dab(x,y+.44,w*.71,h*.52,dark?'#8b390f65':'#e4912c48',a)
      dab(x-.63,y-.94,w*.65,h*.28,'#fff8ceac',a)
    }
  }
  for(let i=0;i<285;i++){
    const a=rand(0,TAU),r=rand(55,85)
    dab(r*cos(a),r*sin(a),rand(.48,2.55),rand(.17,1.5),i%3?'#6726085c':'#ffebac8e',a*.94)
  }
  const yolk=ctx.createRadialGradient(-6,6,1,0,0,30)
  yolk.addColorStop(0,'#ffd953')
  yolk.addColorStop(.63,'#ffb11e')
  yolk.addColorStop(.934,'#e9850a')
  yolk.addColorStop(1,'#ec8b1e19')
  dab(0,0,31,31,yolk)
  for(let i=0;i<93;i++){
    const a=rand(0,TAU),r=rand(1,31)
    dab(r*cos(a),r*sin(a),rand(.45,2.73),rand(.37,1.83),i%3?'#fff4a136':'#d9761c48',a)
  }
  dab(-12,-14,6,1.8,'#fff5bb70',-.59)
  dab(-17,-9,1.45,1,'#fff7dbbd')
  dab(-8,-16,2.62,.73,'#fff7dbc0',-.5)
  ctx.restore()
})

// A wok-fried egg with offset yolk, a broad blistered skirt and a thin
// lacy edge that dips into the red oil. The rim actively shadows the noodles.
export function friedEgg(f,seed,signs){
  const q=f.child(.013,.089,.003,-.36+sin(seed*.18)*.28)
  const rand=rng(51070+seed*347),tile=cardUV(signs,key)
  const count=41,rows=[]
  for(let i=0;i<count;i++){
    const a=i*TAU/count,c=cos(a),s=sin(a)
    const ripple=.97+.104*sin(a*3+seed)+.071*cos(a*7)+rand(-.108,.092)
    const rise=rand(0,.006),r=rand(.001,.0055),h=.002*sin(a*4+.2*seed)
    const angle=a+rand(-.042,.042)
    const at=(u,v,t)=>{
      const p=[.065*c*u-.008*(1-u),v,.052*s*u-.005*(1-u)]
      const uv=tile?[tile[0]+tile[2]*(.5+t*cos(angle)),tile[1]+tile[3]*(.5+t*sin(angle))]:null
      return {p,uv}
    }
    rows.push([
      at(ripple*.92,-.0188,.493),
      at(ripple,-.005+rise+h,.469),
      at(ripple*.911,-.001+rise+h,.436),
      at(ripple*.784,.001+r+h,.382),
      at(.488+ripple*.075,.0021+rise-h,.309),
      at(.375,.004+r+.52*h,.213),
      at(.311+.013*sin(3*a),.007+.4*h,.161),
      at(.251,.0123+.39*h,.124),
      at(.16,.0159+.3*h,.077),
      at(.066,.0169+.17*h,.032),
      at(0,.0173,0)
    ])
  }
  for(let i=0;i<count;i++){
    const a=rows[i],b=rows[(i+1)%count],d=rows[(i+count-1)%count]
    for(let k=0;k<a.length;k++){
      const along=sub(b[k].p,d[k].p)
      const radial=sub(a[Math.max(0,k-1)].p,a[Math.min(a.length-1,k+1)].p)
      a[k].n=q.dir(k===a.length-1?[0,1,0]:unit(cross(along,radial)))
    }
  }
  for(let i=0;i<count;i++){
    const a=rows[i],b=rows[(i+1)%count]
    for(let k=0;k<10;k++){
      const patch=[a[k],b[k],b[k+1],a[k+1]]
      const pigment=k>5?0xfbb829:k<2?0xb76a20:k===2?0xe0ad54:0xffebbd
      const lift=k===0?[.41,.52,.87,.8]:[.984,.925,1.045,1.032]
      q.w.emit(...patch.map(t=>q.at(...t.p)),tile?M.sign:M.plain,tile?0xffffff:tint(pigment,.97+.03*sin(i)),
        lift,tile?patch.flatMap(t=>t.uv):undefined,patch.map(t=>t.n))
    }
  }
}
