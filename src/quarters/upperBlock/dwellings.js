import { M, PI, sin, cos, mix, tint, scales } from '../../math.js'
import { residue } from './services.js'

const iron=0x504539, brick=0x8e6f59, cement=0x867f70
const choice=(r,a)=>a[Math.floor(r(0,a.length))]
const facade=[0xb1a68e,0xaca18a,0x856854,0x896b57]

// Keep the mortar courses continuous across corners and window openings.
function wall(f,id,shift) {
  const m=id<2?M.render:M.brick
  const hue=facade[id], scale=scales[m]
  const shade=(x,y)=>.92+.093*sin(shift+.86*x+.34*y)+.048*cos(shift+2.51*x-.88*y)
  return (a,b,y,h,foot,head)=>{
    f.panel((a+b)/2,(y+h)/2,0,b-a,h-y,m,hue,
      [foot*shade(a,y),foot*shade(b,y),head*shade(b,h),head*shade(a,h)],
      [shift+a/scale,y/scale,(b-a)/scale,(h-y)/scale])
  }
}

// The four storeys share the load-bearing walls. Repairs to the joinery,
// kitchen ventilation and improvised clothes rails belong to separate homes.
export function tenement(f,id,len,centres,base,pitch,r) {
  const shift=r(-4,4), fill=wall(f,id,shift)
  for(let k=0;k<4;k++){
    const bottom=base+k*pitch, top=bottom+pitch
    let last=-len/2
    for(const [i,p] of centres.entries()){
      const stairs=id===0 && i===1, kitchen=id===1 && i===1
      const x=p*len, width=stairs?.921:kitchen?1.16:id===0?1.697:1.474
      const y=bottom+(stairs?.47:kitchen?1.134:.876), h=stairs?1.84:kitchen?1.209:1.466
      const l=x-width/2, u=x+width/2
      fill(last,l,bottom,top,.888,.855)
      fill(l,u,bottom,y,.94,.71)
      fill(l,u,y+h,top,.94,.86)
      const g=f.child(x,y,0)
      reveal(g,id,width,h,stairs,kitchen,k,i,r)
      if(!stairs)residue(f,id,x,y,width,r,shift)
      last=u
    }
    fill(last,len/2,bottom,top,.911,.83)
    if(k>0&&id<2)f.panel(0,bottom-.046,-.007,len,.086,M.concrete,cement,.86)
  }
}

function reveal(f,id,w,h,stairs,kitchen,k,i,r) {
  const depth=.177, half=w/2
  const c=choice(r,[0x5b4939,0x496052,0x514237,0x483e33])
  for(const x of [-half,half])
    f.face([x,0,0],[x,0,depth],[x,h,depth],[x,h,0],M.peel,cement,[.89,.41,.37,.75])
  f.floor(0,h,depth/2,w,depth,M.concrete,cement,.49)
  f.floor(0,0,depth/2,w,depth,M.concrete,cement,[.95,.91,.54,.62])
  const glow=!stairs && ((i+2*k+id)%5===0)
  const pane=glow?choice(r,[0xb68e57,0x957759,0x8a806b]):choice(r,[0x3e4947,0x343737,0x292a28,0x4e5956])
  f.panel(0,h/2,depth,w,h,glow?M.night:M.glass,pane,[.86,.79,.54,.49])
  const frame=stairs?iron:r()<.26?0xaaa697:c
  const parts=stairs?2:kitchen?2:3
  const head=stairs?h*.67:h-.325
  const caged=!stairs&&id<2&&(k===0||(i+k+id)%3===0)
  if(id<2){
    f.panel(0,head,.128,w,.057,M.wood,frame)
    f.panel(half*(2/parts-1),h/2,.133,.052,h,M.wood,frame,.94)
    f.panel(0,-.048,-.087,w+.193,.096,M.concrete,cement,.89)
    f.w.detail(1,()=>{
      for(const y of [0,-.096])f.floor(0,y,-.0435,w+.193,.087,M.concrete,cement,y? .64:.93)
      for(const x of [-half-.0965,half+.0965])f.face([x,-.096,0],[x,-.096,-.087],[x,0,-.087],[x,0,0],M.concrete,cement,.79)
    })
  }
  f.w.detail(1,()=>{
    if(id>=2){
      f.panel(0,head,.121,w,.053,M.wood,frame)
      f.panel(half*(2/parts-1),h/2,.127,.052,h,M.wood,frame,.92)
      f.box(0,-.037,-.041,w+.156,.074,.082,M.concrete,cement,.88,1)
    }
    const saw=w/parts
    const open=!stairs && r()<.41 && id<2
    const swung=open&&!caged&&(i+k)%2===0
    for(let n=0;n<=parts;n++) {
      if(n===1)continue
      const x=(n/parts-.5)*(w-.037)
      f.box(x,h*.5,.136,.041,h,.049,M.wood,frame,.88,7)
    }
    for(const y of [.023,h-.019])
      f.panel(0,y,.109,w,.043,M.wood,frame)
    if(stairs){
      for(let n=0;n<8;n++)f.panel((n-3.5)*w/8,h*.5,.068,.028,h,M.metal,iron)
      for(let n=1;n<5;n++)f.panel(0,h*n/5,.055,w,.026,M.metal,iron)
      f.panel(.176,.529,.171,.422,.82,M.peel,0x846d56,.66)
      return
    }
    if(open) {
      f.panel(-half+saw*.5,head/2,.164,saw-.033,head-.039,M.plain,0x262523,.78)
      if(swung){
        const panel=f.child(-half+.018,0,.121,id===0?.991:.69).child(saw/2,0,0)
        panel.panel(0,head/2,0,saw-.037,head-.067,M.glass,0x526259,.88)
        for(const x of [-1,1])panel.box(x*(saw*.5-.021),head*.5,-.003,.033,head,.03,M.wood,c,1,7)
        for(const y of [.039,head*.43,head-.037])panel.panel(0,y,-.018,saw,.043,M.wood,c)
      }
    }
    if(!kitchen&&r()<.63) {
      const cloth=choice(r,[0xa49079,0x858171,0x777e71,0xbba88a,0x805e4b,0x83766b])
      const right=half-.023,left=half-saw*r(.84,1.54)
      const edge=(u,y)=>[mix(left,right,u)+.052*(1-y)*(1-u),.029+y*(head-.028),.16+.008*sin(u*14)-.035*y]
      for(let j=0;j<7;j++){
        const a=j/7,b=(j+1)/7
        f.face(edge(a,0),edge(b,0),edge(b,1),edge(a,1),M.cloth,cloth,[.68+.16*cos(a*19),.68+.16*cos(b*19),.57,.58])
      }
    }
    if(frame!==0xaaa697)f.panel(0,head*.46,.105,w,.031,M.wood,c,.89)
    f.box(0,h+.058,-.017,w+.23,.116,.034,M.concrete,cement,[.77,.74,.96,.92],1)
    f.panel(0,-.112,-.006,w+.078,.047,M.concrete,0x736855,.81)
  })
  const hasHood=!stairs&&(id===0||id===1)&&!((i+k*3+id)%7===2)
  if(hasHood)hood(f.child(0,h+.149,0),w,id,r)
  if(caged)grille(f,w,h,id,r)
}

function hood(f,w,id,r){
  const half=w*.5+.137, reach=id===1?r(.405,.532):r(.502,.738)
  const dye=choice(r,[0x68736a,0x686254,0x526775,0x546975,0x867563,0x607370])
  const drop=r(.197,.343)
  const point=(u,t)=>[(2*u-1)*half,.014-drop*t,-reach*t]
  f.face(point(0,1),point(1,1),point(1,0),point(0,0),M.metal,dye,[1,.98,.71,.75])
  f.w.detail(2,()=>{
    for(let i=0;i<8;i++){
      const a=point(i/8,1),b=point(i/8+.125,1)
      const hem=p=>[p[0],p[1]-.082-.027*sin(p[0]*7)-.014*cos(13*p[0]),p[2]-.008]
      f.face(hem(a),hem(b),b,a,M.cloth,tint(dye,.84))
      if(i%2===1) {
        const lo=a[0],hi=lo+.022
        f.face([lo,a[1]-.05,a[2]-.01],[hi,a[1]-.047,a[2]-.01],
          [hi,.011,0],[lo,.011,0],M.metal,tint(dye,.76))
      }
    }
    for(const u of [0,1]){
      const q=point(u,1),x=q[0]
      f.face([x,-.37,0],[x,q[1]-.068,q[2]],q,[x,.014,0],M.cloth,tint(dye,.89))
      f.bar([x*.91,-.516,0],[x*.91,q[1]-.024,q[2]],.012,M.metal,iron,3)
    }
  })
}

function grille(f,w,h,id,r){
  const half=w*.5+.044,z=id===1?-.302:r(-.412,-.234),c=choice(r,[0x494843,0x68503f,0x625649])
  f.w.detail(2,()=>{
    for(const y of [0,.356,h*.739,h]){
      f.panel(0,y,z-.005,w+.119,.026,M.metal,c)
      for(const x of [-half,half])f.face([x,y,0],[x,y,z],[x,y+.022,z],[x,y+.022,0],M.metal,c)
    }
    for(let i=0;i<=12;i++)f.panel((i/6-1)*half,h*.5,z,.019,h+.034,M.metal,c)
    for(const x of [-half+.006,half-.006])for(const t of [.3,.66,.987])
      f.face([x,0,z*t],[x,0,z*t+.019],[x,h,z*t+.019],[x,h,z*t],M.metal,c)
    f.floor(0,-.011,z*.5,half*2,-z,M.metal,0x655b4b,.81)
    f.panel(0,-.026,z-.003,half*2,.041,M.metal,c)
  })
}

export function roofing(f,w,d,r){
  const x=w/2, mid=d*.51, rise=1.17
  const h=z=>rise*(z<mid?z/mid:(d-z)/(d-mid))
  const run=[-.354,mid,d+.145]
  for(const side of [-1,1]){
    const x0=x*side
    f.face([x0,0,0],[x0,0,d],[x0,rise,mid],[x0,rise,mid],M.brick,brick,.93,[0,0,d/2.45,rise/2.45])
    const wall=f.child(x0,0,mid,-side*PI/2)
    wall.panel(0,.532,-.006,.557,.342,M.metal,iron,.91)
    for(let j=-1;j<=1;j++)wall.panel(j*.161,.532,-.011,.094,.289,M.plain,0x24231f,.77)
  }
  for(let k=0;k<2;k++){
    const a=run[k],b=run[k+1],l=-x-.146,u=x+.22
    const count=13
    for(let j=0;j<count;j++){
      const p=mix(l,u,j/count),q=mix(l,u,(j+1)/count)
      const shade=choice(r,[0x67645d,0x615e56,0x5b5b54,0x706b5e,0x58574e])
      f.face([p,h(a),a],[q,h(a),a],[q,h(b),b],[p,h(b),b],M.roof,shade,.96,[0,0,(q-p)/1.56,(b-a)/1.56])
      f.w.detail(1,()=>{
        f.face([p,h(a),a],[p+.023,h(a)+.039,a],[p+.023,h(b)+.039,b],[p,h(b),b],M.metal,0x716654)
        if(r()<.33){
          const z=mix(a,b,.23+((j*5+k)%7)*.073),v=z+r(.27,.79)
          f.face([p+.062,h(z)+.005,z],[q-.037,h(z)+.005,z],[q-.04,h(v)+.009,v],
            [p+.075,h(v)+.009,v],M.metal,choice(r,[0x79776c,0x736358,0x62594b]))
        }
      })
    }
    for(const edge of [l,u])
      f.face([edge,h(a)-.074,a],[edge,h(b)-.074,b],[edge,h(b),b],[edge,h(a),a],M.wood,iron)
  }
  f.box(.037,rise+.018,mid,w+.377,.107,.196,M.roof,0x5e574c)
  for(const z of [run[0],run[2]])f.box(.04,h(z)-.036,z,w+.367,.096,.053,M.wood,iron)
}
