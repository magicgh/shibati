import {M,floor,max,min,mix,rng,sin} from './math.js'

// A laid stone has a chipped shoulder above the bedding. The widths are
// limited to the real joint aperture. The sloped sides stay buried where
// the neighbouring flags meet and catch light where their edges recede.
export function joints(f,ring,step,seed,l,r,u,v,y,col){
  const ran=rng(seed^0x2a1413c)
  const coat=ran()<.18?0x787652:ran()<.5?0x877865:0x716f61
  const last=ring.length-1
  for(const i of [0,last]){
    const q=ring[i]
    const x=i?r:l,sign=i?1:-1
    const corners=[q.rear,q.scoop,q.level]
    let previous,low
    const scuff=ran(.007,.021)
    for(const p of corners){
      const toe=[x+sign*ran(0,.0011),p[1]-ran(.009,.014),p[2]]
      if(previous){
        const a=q.shade*ran(.74,.97)
        const b=q.shade*ran(.48,.82)
        if(i)f.face(previous,low,toe,p,M.stone,col,[a,b,b*.88,a])
        else f.face(low,previous,p,toe,M.stone,col,[b,a,a,b*.9])
      }
      previous=p
      low=toe
    }
    // A small amount of earth remains wedged up against one end of the
    // joint. The rear and side beds are both interrupted by open drains.
    if(i||ran()<.11)continue
    const height=y-scuff-.007
    const a=u+.003,b=min(v-.005,q.level[2])
    const mid=mix(a,b,ran(.29,.71)),wl=ran(.016,.026)
    const foot=Math.min(height-.002,q.scoop[1]-ran(.006,.017))
    const x0=x-wl-.008,x1=x+wl
    const A=height-ran(.001,.016),B=min(height,q.level[1]-.011)
    f.face([x0,A,a],[x1,A,a],[x1,foot,mid],[x0,foot,mid],M.concrete,coat,[.8,1,.93,.74])
    if(ran()<.77)f.face([x0,foot,mid],[x1,foot,mid],[x1,B,b],[x0,B,b],M.concrete,coat,[.74,.93,.53,.68])
  }
  if(step)return
  for(let i=0;i<last;i++){
    const a=ring[i],b=ring[i+1]
    const A=a.rear,B=b.rear
    const left=[A[0],A[1]-.012,u],right=[B[0],B[1]-.012,u]
    f.face(left,right,B,A,M.stone,col,[.47*a.shade,.54*b.shade,.96*b.shade,.96*a.shade])
  }
  // Gravel in transverse joints. A coarse matrix is visible through the
  // gaps below the broken face, with individual angular clasts in places.
  const width=r-l,n=max(2,floor(width/.29))
  const dx=width/n,phase=ran(-3,3)
  let outer,inner
  for(let k=0;k<=n;k++){
    const x=k===n?r:k===0?l:l+(k+ran(-.21,.21))*dx
    const h=y-.0195-.0063*sin(x*13+phase)-ran(0,.012)
    const b=[x,h-.003,u-ran(.034,.064)],a=[x,h,u+.016]
    if(k&&ran()<.902){
      const tone=ran(.77,1.02)
      f.face(outer,b,a,inner,M.concrete,coat,[tone*.84,.73*tone,tone,.99])
      if(ran()<.32){
        const c=mix(outer[0],x,ran(.17,.85))
        const z=ran(-.013,0)+u
        const w=min((x-outer[0])*.19,ran(.009,.031))
        const e=ran(.004,.01)
        const top=max(min(h,inner[1])+.004,min(y-.007,mix(h,inner[1],.5)+ran(.003,.012)))
        const shade=ran()<.64?0x8c8576:0xb19774
        const p=[c-w,top-.011,z-e],q=[c+w*.56,top-.009,z-e*.8]
        const s=[c+w*.91,top-.008,z+e],t=[c-w*.56,top-.005,z+e*.65]
        const m=[c,top,z]
        f.face(m,p,q,s,M.stone,shade,[1.03,.62,.78,.69])
        f.face(m,s,t,p,M.stone,shade,[1.03,.69,.87,.62])
      }
    }
    outer=b
    inner=a
  }
}
