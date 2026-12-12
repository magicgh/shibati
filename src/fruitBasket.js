import { M, TAU, cos, sin, tint, floor, min, max, abs, sqrt, clamp, smooth, rng, unit, cross, dot, sub, plus, times } from './math.js'
import { colorMix } from './humanMesh.js'
import { grid } from './fruitSurface.js'

// Keep a small spatial index per crate. Each support covers every cell in
// which a new piece could touch it. The final test still uses the precise
// radius and height of the two pieces, in the original placement order.
export function pockets(width,depth,step){
  const dx=width*.5,dz=depth*.5,inv=1/step
  const nx=Math.ceil(width*inv)+10,nz=Math.ceil(depth*inv)+10
  const cells=new Array(nx*nz),empty=[]
  const col=x=>floor((x+dx)*inv)+5
  const row=z=>floor((z+dz)*inv)+5
  return {
    add(p,r){
      const i0=col(p.x-r),i1=col(p.x+r),j0=row(p.z-r),j1=row(p.z+r)
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
        const k=i+nx*j
        if(!cells[k])cells[k]=[]
        cells[k].push(p)
      }
    },
    near(x,z){return cells[col(x)+nx*row(z)]||empty}
  }
}

// Fruit in a crate is dropped onto the upper envelope of the pieces underneath.
// Work in a vertically compressed frame for pears, flattened mandarins etc.
// Choosing the lowest nearby pocket favours 2- and 3-point support. Each partial
// sale removes the last few items without reshuffling the remainder.
export function pile(width,depth,radius,shape,amount,seed,round=false){
  const rand=rng(seed),w=width*.5,d=depth*.5
  const items=[],supports=pockets(width,depth,radius*1.5)
  const shift=rand(-.19,.19)
  for(let k=0;k<amount;k++){
    const size=radius*rand(.857,1.095)
    const lx=w-size,lz=d-size
    if(lx<0||lz<0)continue
    let least=Infinity,bx,bz,by
    function test(x,z){
      if(x < -lx||x>lx||z < -lz||z>lz)return
      const u=x/w,v=z/d
      if(round&&x*x+z*z>lx*lx)return
      if(!round&&lx-abs(x)<.026&&lz-abs(z)<.026)return
      // Leave the sides a little lower than the middle, with the most picked
      // over edge at the front nearest the customer.
      const edge=((u-shift)**2+.88*(v-.16)**2)*radius*1.34
      let h=size
      if(h+edge>least)return
      const nearby=supports.near(x,z)
      for(let j=nearby.length-1;j>=0;j--){
        const p=nearby[j]
        const disk=(size+p.r)**2-(x-p.x)**2-(z-p.z)**2
        if(disk>0){
          h=max(h,p.h+sqrt(disk))
          if(h+edge>least)return
        }
      }
      if(h+edge<least){
        least=h+edge
        bx=x;bz=z;by=h
      }
    }
    for(let i=0;i<28;i++){
      if(i>19&&items.length){
        const other=items[floor(rand(0,items.length))]
        const a=rand(0,TAU)
        test(other.x+cos(a)*(size+other.r+.0002),other.z+sin(a)*(size+other.r+.0002))
      }else test(rand(-lx,lx),rand(-lz,lz))
    }
    if(!Number.isFinite(least))continue
    // Slide down the neighbourhood until the piece comes to rest.
    for(let s=size*.39;s>size*.011;s*=.48){
      const angle=rand(0,TAU),x=bx,z=bz
      for(let n=0;n<7;n++)test(x+s*cos(angle+n*TAU/7),z+s*sin(angle+n*TAU/7))
    }
    const piece={x:bx,z:bz,h:by,y:by*shape,r:size,seed:floor(rand(0,2147483647)),contacts:[]}
    items.push(piece)
    supports.add(piece,size+radius*1.1)
  }
  return neighbours(items)
}

function neighbours(items){
  // Precompute compact contact cones, so soft occlusion wraps both pieces of
  // fruit instead of drawing a flat, dark disc beneath each one.
  for(const a of items){
    for(const b of items){
      if(a===b)continue
      const x=b.x-a.x,y=b.h-a.h,z=b.z-a.z
      const d2=x*x+y*y+z*z
      if(d2>(a.r+b.r)**2*1.92)continue
      const inv=1/sqrt(d2)
      const cover=clamp((a.r+b.r)*inv*2.97-1.96)
      a.contacts.push({x:x*inv,y:y*inv,z:z*inv,cover})
    }
  }
  return items
}

export function contact(item,x,y,z){
  let amount=0
  for(const p of item.contacts){
    const alignment=x*p.x+y*p.y+z*p.z
    if(alignment>.49){
      const pinch=clamp((alignment-.49)*1.89)
      amount+=pinch*pinch*p.cover
    }
  }
  return max(.17,1-.61*amount)
}

// An inset cloth liner, pulled up against the crate edges and stained under
// the actual footprints. Matching woven grain spans every quad of the grid.
export function lining(f,width,depth,spots,base=.034,shade=0xa58a5f){
  const nx=Math.ceil(width/.036),nz=Math.ceil(depth/.036)
  const w=width-.024,d=depth-.024
  // Splat each footprint into the small area of cloth underneath it.
  const distance=new Float32Array((nx+1)*(nz+1)).fill(3)
  for(const p of spots){
    const extent=p.extent??p.r,reach=extent*1.52
    const x0=max(0,Math.ceil(((p.x-reach)/w+.5)*nx))
    const x1=min(nx,floor(((p.x+reach)/w+.5)*nx))
    const z0=max(0,Math.ceil(((p.z-reach)/d+.5)*nz))
    const z1=min(nz,floor(((p.z+reach)/d+.5)*nz))
    for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
      const a=(i/nx-.5)*w-p.x,b=(j/nz-.5)*d-p.z
      const k=i+j*(nx+1)
      if(p.cs!==undefined){
        const dx=a*p.cs-b*p.sn,dz=a*p.sn+b*p.cs
        distance[k]=min(distance[k],(dx/p.r)**2+(dz/extent)**2)
      }else distance[k]=min(distance[k],(a*a+b*b)/(p.r*p.r))
    }
  }
  grid(f,nx,nz,M.cloth,shade,(u,v,i,j)=>{
    const x=(u-.5)*w,z=(v-.5)*d,nearest=distance[i+j*(nx+1)]
    const edge=1-smooth(0,.056,min(w*.5-abs(x),d*.5-abs(z)))
    const ripple=sin(x*52+sin(z*35))+sin(z*68+x*24)
    const y=base+.0016*ripple+edge*(.009+.0032*ripple)
    const band=abs(v-.46)<.033?colorMix(shade,0x454e47,.39):shade
    const ao=(.072+.801*smooth(.225,2.28,nearest))*(1-edge*.55)
    return [x,y,z,ao,band,null,u*3.5,v*3.1]
  },false,[0,1,0])
}

export function woodenCrate(f,width,depth,tall,seed){
  const r=rng(seed)
  f.box(0,.0125,0,width,.024,depth,M.wood,0x775139,.66,4)
  for(const side of [-1,1]){
    const g=f.child(0,0,0,side>0?Math.PI:0)
    for(const across of [false,true]){
      const l=across?depth:width,z=(across?width:depth)*-.5
      const a=across?g.child(0,0,0,Math.PI*.5):g
      const h=tall*(across?1:.91)
      // Two mismatched boards. The end grain and worn top edge catch the sky.
      const wood=tint(r()<.35?0x986238:0xb98855,r(.83,1.06))
      const seam=r(.39,.57)*h
      a.box(0,seam*.5,z,l+.012,seam,.016,M.wood,tint(wood,.84),.94,4)
      a.box(0,(h+seam)*.5+.002,z,l+.012,h-seam-.002,.016,M.wood,wood,1,4)
      a.box(0,h+.001,z-.005,l+.008,.0037,.006,M.wood,tint(wood,1.17),.95,4)
      for(const x of [-1,1]){
        const nail=x*(l*.5-.023)
        for(const y of [seam*.56,h*.84]){
          a.bar([nail,y,z-.007],[nail,y,z-.0105],.0043,M.metal,0x563b2a,4,.0036,1)
          a.panel(nail,y-.007,z-.0083,.004,.012,M.wood,0x6b432a,.72)
        }
      }
      for(let j=0;j<5;j++){
        const k=r(-.4,.4)*l,y=r(.011,.91*h)
        const length=r(.018,.095)
        a.face([k,y,z-.00845],[k+length,y+.003,z-.00843],
          [k+.89*length,y+.0037,z-.00844],[k,y+.0015,z-.00845],
          M.wood,r()>.55?0xc19c69:0x60371e,.91)
      }
    }
    for(const x of [-1,1]){
      const post=g.child(x*(width*.5-.022),0,-depth*.5+.021,r(-.051,.048))
      post.box(0,tall*.56,0,.031,tall*1.106,.029,M.wood,0xb18b5a,.95,4)
    }
  }
}

// A folded blade, with the petiole at (0,0,0), carried by a separate little
// twig. Ficus material supplies fine venation without moving loose fruit.
export function leaf(f,length,width,drop,r,summer=false){
  const lift=r(.09,.31),turn=r(-.17,.15),twist=r(-.47,.39)
  const c=tint(summer?0x538334:0x486d2e,r(.84,1.16))
  grid(f,2,4,M.ficus,c,(u,v,i,j)=>{
    const span=[.04,.88,1,.69,.006][j]*width*(u-.5)
    const y=length*(lift*sin(Math.PI*v)-drop*v)+span*twist-abs(span)*.28
    const col=i===1?colorMix(c,0xc1b868,.17):c
    return [span+length*turn*v*v,y,length*v,.52+.51*v,col]
  })
}

// Tangent point of a fourth sphere on three neighbours. Reject pockets whose
// support triangle does not contain the projected centre of mass.
function rest(a,b,c,r){
  const p=[a.x,a.h,a.z]
  const ab=sub([b.x,b.h,b.z],p),ac=sub([c.x,c.h,c.z],p)
  const d=sqrt(dot(ab,ab))
  const e=unit(ab),i=dot(e,ac)
  const dy=sub(ac,times(e,i)),j=sqrt(dot(dy,dy))
  if(j<.003||d<.003)return
  const g=unit(dy),n=cross(e,g)
  const x=((r+a.r)**2-(r+b.r)**2+d*d)/(2*d)
  const y=((r+a.r)**2-(r+c.r)**2+i*i+j*j-2*i*x)/(2*j)
  const z2=(r+a.r)**2-x*x-y*y
  if(z2<=0)return
  const off=plus(plus(times(e,x),times(g,y)),times(n,n[1]<0?-sqrt(z2):sqrt(z2)))
  const det=ab[0]*ac[2]-ab[2]*ac[0]
  if(abs(det)<1e-5)return
  const v=(off[0]*ac[2]-off[2]*ac[0])/det
  const t=(ab[0]*off[2]-ab[2]*off[0])/det
  if(v<-.018||t<-.018||v+t>1.018)return
  const q=plus(p,off)
  return {x:q[0],h:q[1],z:q[2]}
}

// Watermelons are too heavy to balance on the edge of the pile. Form the
// bottom layer first, then fit every upper melon to a three-point support.
export function melons(width,depth,radius,shape,n,seed){
  const r=rng(seed)
  const items=[]
  const w=width*.5-.006,d=depth*.5-.006
  const cols=max(2,floor(width/(2*radius))),rows=2
  function add(x,z,h,size){
    items.push({x,z,h,r:size,y:h*shape,contacts:[],seed:floor(r(1,2147483646))})
  }
  const spots=[]
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const step=width/cols
    const x=(i+.5-cols*.5)*step+r(-.028,.028)
    const z=(j-.5)*depth*.48+r(-.041,.041)
    spots.push({x,z,weight:r()-.75*j})
  }
  spots.sort((p,q)=>p.weight-q.weight)
  for(const p of spots.slice(0,n)){
    const s=min(r(.871,1.071)*radius,.235*depth,.496*width/cols)
    add(p.x,p.z,s,s)
  }
  for(let t=0;t<20;t++)for(const a of items){
    for(const b of items){
      if(a===b)continue
      const dx=a.x-b.x,dz=a.z-b.z,dist=sqrt(dx*dx+dz*dz)
      if(dist<a.r+b.r){
        const f=(a.r+b.r-dist)/dist*.51
        a.x+=dx*f;a.z+=dz*f
        b.x-=dx*f;b.z-=dz*f
      }
    }
    a.x=clamp(a.x,-w+a.r,w-a.r)
    a.z=clamp(a.z,-d+a.r,d-a.r)
  }
  const low=items.length
  for(let k=low;k<n;k++){
    const size=r(.873,1.003)*radius
    let choice=null,least=Infinity
    for(let i=0;i<low;i++)for(let j=i+1;j<low;j++)for(let t=j+1;t<low;t++){
      const p=rest(items[i],items[j],items[t],size)
      if(!p||abs(p.x)+size>w||abs(p.z)+size>d)continue
      if(items.some(a=>(a.x-p.x)**2+(a.z-p.z)**2+(a.h-p.h)**2<(size+a.r-.001)**2))continue
      const cost=p.h+.11*abs(p.x)+r(-.029,.029)
      if(cost<least){choice=p;least=cost}
    }
    if(choice)add(choice.x,choice.z,choice.h,size)
  }
  return neighbours(items)
}
