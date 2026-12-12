import { M, PI, TAU, cos, sin, mix, floor } from '../math.js'
import { ink } from './print.js'
import { front, back, neck, neckInk, seal } from './weiyiArt.js'

// Returnable, narrow-neck 245 ml glass bottle, frames centred on the foot.
// The measured photographic ratio is just under four diameters in height.
export const size={w:.054,h:.209,d:.054}

// Stations run from the contact ring through the rolled lip. Heights are
// fractions of total height, widths are fractions of the body diameter.
function stations(lite,empty,open){
  const milk=empty?0x9aab9e:0xfff2d8,clear=0xbbc9c4
  const lip=open?1:.975
  if(lite)return [
    [0,.829,clear,.48],[.054,1,milk,.88],[.572,1,front,1],
    [.671,.539,milk,1.08],[.759,.518,neck,1],[.926,.438,clear,.98],
    [lip,open?.477:.431,0xdddfc8,1.08]
  ]
  return [
    [0,.81,0x334b3a,.33],[.005,.91,0x435b4b,.48],[.018,.975,0xa3bda5,1.08],
    [.037,.997,milk,1.11],[.054,1,milk,1],[.572,1,front,1],
    [.59,.977,milk,1.12],[.611,.885,milk,1.1],[.644,.658,milk,1.055],
    [.659,.57,milk,1.08],[.671,.539,milk,.97],[.759,.518,neck,1],
    [.775,.514,milk,.95],[.779,.513,0xc2b894,.88],[.784,.51,0xfbfadf,1.19],
    [.921,.438,clear,.97],[.932,.472,0xeaefe5,1.24],
    [.941,.472,0x89a194,.81],[.949,.441,0xe7ecdf,1.1],
    [open?.975:.967,.439,clear,.8],[lip,open?.477:.426,0xdae4d1,1.24]
  ]
}

function body(f,profile,n,r,h,phase,open,empty){
  const half=n/2
  let last
  for(let k=0;k<profile.length;k++){
    const [y,radius,stock,light]=profile[k]
    const before=profile[Math.max(k-1,0)],after=profile[Math.min(k+1,profile.length-1)]
    const slope=(after[1]-before[1])*r/((after[0]-before[0])*h)
    const norm=1/Math.hypot(1,slope),sheet=typeof stock==='string'
    const row=[]
    for(let i=0;i<=n;i++){
      const a=TAU*i/n-PI/2,dx=sin(a),dz=-cos(a)
      const highlight=Math.max(0,cos(a*3+phase))**6
      const fresnel=.937+.064*cos(a+.92)+highlight*(sheet?.105:.39)
      const p=f.at(dx*radius*r,y*h,dz*radius*r)
      const normal=f.dir([dx*norm,-slope*norm,dz*norm])
      row.push({p,normal,shade:light*fresnel})
      if(!k||!i)continue
      const quad=[last[i-1],last[i],row[i],row[i-1]]
      const slot=((i-1)%half)/half
      const reverse=i>half
      const [m,c,uv]=stock===neck||(!empty&&y>.759)?
        neckInk(f,reverse?1-slot:slot,(reverse?-1:1)/half,before[0],y,open):
        sheet?ink(f,reverse?back:front,slot,0,1/half,1):
        [M.glass,stock,[.051+.121*(i-1)/n,.187+.313*before[0],.121/n,.313*(y-before[0])]]
      f.w.emit(...quad.map(v=>v.p),m,c,quad.map(v=>v.shade),uv,quad.map(v=>v.normal))
    }
    last=row
  }
}

// Thin reflections ride on the actual (faceted) surface, not on a larger
// cylinder. Shrinking and splitting them along the curved shoulder keeps
// their reflection narrower than on the straight neck of the bottle.
function glints(f,profile,n,r,h,seed){
  const place=(k,q)=>{
    const s=floor(k),i=floor(q),u=q-i
    const [a,A]=profile[s],[b,B]=profile[s+1]
    const radius=(mix(A,B,k-s)+.003)*r
    const t=TAU*i/n-PI/2,v=t+TAU/n
    return [mix(sin(t),sin(v),u)*radius,h*mix(a,b,k-s),-mix(cos(t),cos(v),u)*radius]
  }
  function flare(x,points,color,glow){
    let last
    for(const [k,width,shift=0] of points){
      const left=place(k,x+shift-width),right=place(k,x+shift+width)
      if(last)f.face(last[0],last[1],right,left,M.glass,color,[glow*.76,glow,glow*1.21,glow*.81])
      last=[left,right]
    }
  }
  const wobble=.061*sin(seed*.921)
  for(const turn of [0,8]){
    const a=turn+2.21+wobble,b=turn+5.58-wobble
    flare(a,[[5.49,.014],[6,.086],[6.28,.023,.031]],0xfffcf3,1.42)
    flare(b,[[6.73,.009],[7,.104],[7.13,.1,.012],[7.32,.014,.038]],0xfffcdf,1.6)
    flare(a+.16,[[14.11,.02],[14.975,.027,.055]],0xf7fcf5,1.52)
    flare(b+.33,[[14.145,.009],[14.657,.025,-.025]],0xfffef0,1.84)
    flare(a+.13,[[15.05,.017],[16,.112],[17,.05],[17.916,.026]],0xf7fdf0,1.45)
    flare(b,[[18,.127],[19,.097,.047],[19.13,.079,.045]],0xe9f1f4,1.5)
    flare(a,[[1,.096],[1.93,.124],[2.7,.025]],0xf7f5df,1.39)
  }
}

// A shallow punt is left above the load-bearing edge. Half-sector fans
// close both ends without placing coplanar decals over the barrel.
function disc(f,r,y,mid,col,n=16){
  const p=j=>[r*sin(j*TAU/n),y,-r*cos(j*TAU/n)]
  const direction=y===0?-1:1
  for(let i=0;i<n;i+=2)f.face([0,mid,0],p(direction*i),p(direction*(i+1)),p(direction*(i+2)),M.glass,col,.88)
}

function lid(f,r,h,lite,open,empty){
  if(open){
    const n=lite?12:16
    const rim=[.477,.358,.34,.409],rise=[1,1,.924,.779]
    const p=(i,k)=>[r*rim[k]*sin(i*TAU/n),h*rise[k],-r*rim[k]*cos(i*TAU/n)]
    for(let i=0;i<n;i++)for(let k=0;k<3;k++)
      f.face(p(i,k),p(i+1,k),p(i+1,k+1),p(i,k+1),M.glass,
        [0xf3f1dc,0x84988d,0x647a71][k],k?[1.19,1.06,.62,.69]:1.21+.24*cos(i*2.4))
    disc(f,.409*r,h*.779,h*.777,empty?0x454d43:0xc8b994,n)
    return
  }
  const n=lite?8:42
  const p=(i,k)=>{
    const a=TAU*i/n
    const flute=!lite&&i%2
    const rho=r*(k===0?(flute?.471:.501):k===1?.457:.402)
    return [rho*sin(a),h*[flute?.965:.967,.994,1][k],-rho*cos(a)]
  }
  for(let i=0;i<n;i++)for(let k=0;k<2;k++)
    f.face(p(i,k),p(i+1,k),p(i+1,k+1),p(i,k+1),M.glass,
      k?0x258659:i%2?0x1e7441:0x0d5234,[.64,.91,i%13===3?2.21:1.33,1.03])
  // Four vertices of the crown ring already form the inscription panel.
  // Fill the arcs from that same printed green so the edge of the stamp
  // stays invisible even in a close view down into the drinks cooler.
  const corners=lite?[1,3,5,7,9]:[5,16,26,37,47]
  const [m,c,uv]=ink(f,seal),edge=ink(f,seal,.05,.055,0,0)[2]
  const top=i=>p(i%n,2)
  for(let side=0;side<4;side++){
    const a=corners[side],b=corners[side+1]
    for(let i=a+1;i<b;i+=2)
      f.face(top(a),top(i),top(i+1),top(Math.min(i+2,b)),m,c,1,edge)
  }
  f.face(top(corners[3]),top(corners[0]),top(corners[1]),top(corners[2]),m,c,1,uv)
}

export default function weiyi(f,options={}){
  const {w=size.w,h=size.h*(w/size.w),seed=1,lite=false,empty=false,open=empty}=options
  const r=w/2,n=lite?12:16,profile=stations(lite,empty,open)
  body(f,profile,n,r,h,1.99+.17*sin(seed*31),open,empty)
  if(!lite)glints(f,profile,n,r,h,seed)
  lid(f,r,h,lite,open,empty)
  disc(f,r*(lite?.829:.81),0,.006*h,0x737965,n)
}
