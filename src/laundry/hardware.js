import { M, cos, sin, rng, mix, max, tint } from '../math.js'

// Use the actual two rail types. A needle-thin wire does not fill a gap
// intended for bamboo. Both the hanger crown and the peg's throat follow it.
export function railHeight(rack,x) {
  const q=x*2/rack.width
  return rack.slope*q-rack.sag*max(0,1-q*q)
}

export function rail(f,rack) {
  const {width,balcony,guard,depth,bamboo,radius}=rack,r=width*.5
  const random=rng(30171+rack.index*817)
  const iron=guard?0x485455:balcony?0x5b4f41:0x645c55
  for(const sign of [-1,1]){
    const u=sign*r,y=railHeight(rack,u)
    const mount=f.child(u,y,0)
    if(balcony){
      // The rail top in facade.balcony is 1.00 m above the balcony slab.
      const z=depth-.893,h=-.91-y
      mount.bar([0,h,z],[0,-.015,0],.016,M.metal,iron,6)
      mount.box(0,h,z,.058,.07,.067,M.metal,iron)
      mount.wire([0,0,.006],[0,.34,depth-.01],.033,.0055,0x554737,7)
      mount.box(0,.34,depth-.012,.045,.061,.026,M.metal,0x59473a)
    }else{
      // Strap the rail to the outer upright if a security grille is present.
      const b=guard?depth-.47:depth
      mount.box(0,-.12,b-.017,.047,.289,.039,M.metal,iron)
      mount.bar([0,-.027,b-.018],[0,-.027,-.052],.015,M.metal,iron,6)
      mount.bar([0,-.236,b-.018],[0,-.028,.102],.011,M.metal,0x704f3c,4)
      f.w.detail(2,()=>{
        for(const v of [.003,-.236])mount.bar([0,v,b-.035],[0,v,b-.045],.0085,M.metal,0x83502e,5,.0078,1)
      })
    }
    // A collar and two wraps bind the pole to each socket.
    const cord=guard?0x817d68:0x8c6e45
    mount.box(0,-.022,0,.049,.052,.048,M.metal,0x544537)
    f.w.detail(2,()=>{
      for(const v of [-.012,.007]){
        mount.bar([v,0,0],[v+.007,0,0],radius+.004,M.cloth,cord,7)
      }
      mount.bar([0,-.02,.012],[.007,-random(.078,.16),.018],.003,M.cloth,cord,3,.0014)
    })
  }
  const n=bamboo?6:16
  const start=bamboo?-r-.105:-r,end=bamboo?r+.081:r
  const pole=0xad8e58
  const radiusAt=x=>radius*(1-.065*x/r)
  const at=x=>[x,railHeight(rack,x),0]
  for(let j=0;j<n;j++){
    const a=mix(start,end,j/n),b=mix(start,end,(j+1)/n)
    f.bar(at(a),at(b),radiusAt(a),bamboo?M.wood:M.metal,bamboo?tint(pole,random(.926,1.068)):0x5c5346,
      bamboo?7:4,radiusAt(b),false)
  }
  if(bamboo){
    f.w.detail(1,()=>{
      for(let x=-r+.079;x<r-.033;x+=random(.243,.379)){
        f.bar(at(x),at(x+.013),radiusAt(x)+.0025,M.wood,0x715836,7)
      }
      // Cut end, including the exposed hollow of the culm.
      for(const x of [start,end]){
        const g=f.child(x,railHeight(rack,x),0)
        const t=x<0?-1:1
        g.bar([0,0,0],[.002*t,0,0],radiusAt(x),M.wood,0xd0b774,7,radiusAt(x),1)
        g.bar([.002*t,0,0],[.003*t,0,0],radiusAt(x)*.7,M.wood,0x493728,7,radiusAt(x)*.7,1)
      }
    })
  }
}

// Two flat wood/plastic jaws meet around the cloth. An axle and the bent
// spring are fixed to the line, even when wind lifts the unsupported hem.
export function peg(f,x,y,size,paint){
  f.w.detail(1,()=>{
    const g=f.child(x,y,0,.134*sin(52*x))
    const h=.049+size*.72,tip=-.027-size*.21
    for(const s of [-1,1]){
      const z=(d,q)=>[s>0?d:-d,q[0],s*q[1]]
      const rows=[[tip,size*.56+.003],[.002,size+.008],[.026,.009],[h,.019]]
      const a=.009
      for(let k=1;k<rows.length;k++){
        const before=rows[k-1],after=rows[k]
        g.face(z(-a,before),z(a,before),z(a,after),z(-a,after),M.plain,paint,k===2?.83:1)
        for(const p of [-a,a]){
          const l=[before[0],before[1]-.007],r=[after[0],after[1]-.007]
          g.face(z(p,before),z(p,after),z(p,r),z(p,l),M.plain,paint,.72)
        }
      }
      g.box(0,h-.002,s*.016,.018,.007,.007,M.plain,paint,1,3)
    }
    g.bar([-.012,.026,0],[.012,.026,0],.006,M.metal,0x847e70,5,.006,true)
    for(const s of [-1,1])g.bar([s*.007,.026,-.01],[s*.007,.026,.01],.0018,M.metal,0x9c9381,3)
  })
}

// The crook rests on the top of the pole. Its triangular wire frame ends
// inside the shoulder seams and takes the load at the collar.
export function hanger(g,radius,half){
  const r=radius+.005
  const bend=4.875
  const arm=.14+.045
  let last=[0,-.109,0]
  for(let i=0;i<=9;i++){
    const a=-.72+bend*i/9
    const next=[0,r*sin(a)-.0005,r*cos(a)]
    g.bar(last,next,.0034,M.metal,0x736355,4)
    last=next
  }
  for(const s of [-1,1]){
    g.bar([0,-.109,0],[s*half,-arm,0],.0039,M.metal,0x756554,4)
  }
  g.w.detail(2,()=>{
    g.bar([-half,-arm,0],[half,-arm,0],.0036,M.metal,0x6d614f,4)
    for(const t of [0,.009])g.bar([0,-.1+t,0],[0,-.095+t,0],.0057,M.metal,0x56483b,5)
  })
}
