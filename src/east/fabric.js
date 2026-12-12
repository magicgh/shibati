import { M, max, min, tint, rng, scales } from '../math.js'

// Keep the existing bay coordinates. The reveal and the brickwork are
// built from one opening, so no hidden pane crosses a sill at a corner.
const depth=.183
export function shell(f,w,d,lo,hi,mat,colour){
  const a=w/2,q=scales[mat]
  const shade=y=>.583+.395*(y-lo)/(hi-lo)
  const panel=(l,r,b,t)=>{
    if(t-b<.0002||r-l<.0002)return
    f.panel((l+r)/2,(b+t)/2,0,r-l,t-b,mat,colour,
      [shade(b)*.98,shade(b),shade(t),shade(t)*.977])
  }
  const gradient=[.59,.64,.94,.78]
  f.panel(0,(lo+hi)/2,d,w,hi-lo,mat,colour,gradient)
  for(const x of [-a,a]){
    f.face([x,lo,0],[x,lo,d],[x,hi,d],[x,hi,0],mat,colour,gradient,[0,lo/q,d/q,(hi-lo)/q])
  }
  const cuts=[]
  return {
    opening(x,y,width,h){
      const u=width/2+.054,v=h/2+.06
      const g=f.child(x,y,0)
      cuts.push({l:x-u,r:x+u,b:y-v,t:y+v})
      const stone=mat===M.plank?M.wood:M.concrete
      const c=mat===M.plank?tint(colour,1.16):0x928571
      for(const side of [-1,1]){
        const k=u*side
        g.face([k,-v,0],[k,-v,depth],[k,v,depth],[k,v,0],stone,c,[.91,.57,.44,.69])
        g.floor(0,v*side,depth/2,2*u,depth,stone,c,side===1?.53:[.87,.94,.62,.57])
      }
      // The sash is seated inside the return, leaving the iron grille
      // and its anchors on the exposed side of the wall.
      return g.child(0,0,depth)
    },
    close(){
      const rows=[...new Set([lo,hi,...cuts.flatMap(c=>[c.b,c.t])])].sort((x,y)=>x-y)
      cuts.sort((p,q)=>p.l-q.l)
      for(let j=1;j<rows.length;j++){
        const b=rows[j-1],t=rows[j]
        let u=-a
        for(const c of cuts)if(c.b<t&&c.t>b){
          panel(u,c.l,b,t)
          u=c.r
        }
        panel(u,a,b,t)
      }
    }
  }
}

// Split at the actual risers. A flat shopfront can run along a steep stair
// while its threshold rests on one bearing pad and the lower side has a
// proper vertical return. No props are supported by a guessed average.
export function stoopCuts(net,plot){
  const a=plot.width/2,points=[-a,a]
  if(plot.side){
    const l=net.links[plot.street]
    for(const part of l.sections){
      const n=max(1,part.steps)
      for(let i=0;i<=n;i++){
        const t=part.lo+(part.hi-part.lo)*i/n
        const x=plot.side*(l.length/2-t)-plot.u
        if(x> -a+.0001&&x<a-.0001)points.push(x)
      }
    }
  }
  return [...new Set(points)].sort((a,b)=>a-b)
}

export function stoopStones(f,plot,H,bedding){
  const cuts=stoopCuts(f.w.east,plot),s=plot.setback
  const r=rng(0x9ce731^plot.seed)
  const tones=[0x7e7667,0x847c6a,0x847967,0x786c5c,0x68665b]
  const stone=tones[plot.seed%tones.length]
  for(let j=1;j<cuts.length;j++){
    const a=cuts[j-1],b=cuts[j],x=(a+b)*.5,y=H(x)
    if(b-a<.00009)continue
    const c=tint(stone,bedding[j%bedding.length])
    f.box(x,y-1.362,-s/2,b-a,2.627,s+.041,M.block,0x635e4f,.72,4)
    const n=Math.ceil((b-a)/r(.77,1.33))
    const size=(b-a)/n
    for(let k=0;k<n;k++){
      const u=a+(k+.5)*size
      const gap=min(.003,size*.02)
      f.box(u,y-.048,-s/2-.014,size-2*gap,.096,s+.038,M.stone,tint(c,r(.887,1.125)),[.67,.78,.96,.93],4)
      if(size>.164){
        const l=u-size*.5+gap,m=u+size*.5-gap,v=-s-.034
        f.w.detail(1,()=>{
          const d=(m-l)*r(.07,.334),p=l+(m-l-d)*r(.05,.95)
          f.face([p,y-.013,v],[p+d,y-.021,v],[p+d*.91,y+.0003,v],[p+d*.17,y+.0003,v],
            M.stone,tint(c,.71),[.79,.76,.89,.71])
        })
      }
    }
  }
}

export function doorLanding(f,x,span,H){
  const l=x-span*.5-.116,b=x+span*.5+.116
  const top=max(H(l),H(b),H(x)),bottom=min(H(l),H(b),H(x))
  if(top-bottom>.011){
    const d=.398
    // The bedding is inset a centimetre under the cantilevered lip.
    f.box(x,(top+bottom)*.5-.041,-d*.5,b-l-.023,top-bottom+.009,d-.028,M.block,0x685d4b,.78,4)
    f.box(x,top-.034,-d*.5,b-l,.074,d,M.stone,0x87816d,.94,4)
    return top+.003
  }
  return top
}
