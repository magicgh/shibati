import { M, TAU, cos, sin, tint, rng, PI, mix, blend, plus, clamp, unit, sub, cross } from '../math.js'
import { flex } from './leafFlex.js'

const tones=[
  [0x547040,0x63843a,0x75934b,0x527337],
  [0x48603e,0x607449,0x607c56,0x6e874b],
  [0x627549,0x748345,0x667a45,0x536844],
  [0x365d33,0x476e37,0x47582f,0x547443],
  [0x50764d,0x476335,0x567a58,0x426748]
]
const pick=(r,a)=>a[Math.floor(r(0,a.length))]

// A spider plant has a folded blade and a pale stripe in the lamina.
// Older leaves clear the lip, then turn down towards the paving. New ones
// unfold from the centre and face in slightly different directions.
function spider(f,r,g){
  const {R,dx,dz,up,h,season,growth}=g
  const initial=r(-PI,PI)
  const ivory=r()>.46?0xafc37d:0xd4d29d
  const n=15
  for(let i=0;i<n;i++){
    const a=initial+2.403*i+r(-.195,.17),bend=r(-.53,.52)
    const outer=i/n,phase=r(0,TAU)
    const w=R*r(.076,.118),arch=Math.sin(outer*1.93)
    const long=Math.min(dx*.89,R*2.26)*r(.82,.99)*(.26+arch*.74)
    const wide=Math.min(dz*.902,R*1.68)*r(.89,1.01)*(.29+arch*.71)
    const height=Math.min(up*.79,R*2.09)*r(.81,1.13)*growth
    const dry=i>n*.76&&r()<(season===0?.74:.12)
    const green=pick(r,tones[0])
    const color=tint(dry?0x987743:green,r(.94,1.23))
    const end=Math.max(-h*.71,height*(1-outer*1.82))
    const stripe=(r()<.83&&!dry)?ivory:tint(color,1.147)
    const seg=5
    let prev,previousV
    for(let j=0;j<=seg;j++){
      const t=j/seg,b=a+bend*t
      const k=.073+.924*t**1.37
      const x=long*k*cos(b),z=wide*k*sin(b)
      const fall=mix(height*t,end*t,t)+height*1.34*t*(1-t)*arch
      // Both ends of a chord must clear the clay before it can descend.
      // A test of the tip alone would let a low arc cut through the rim.
      const over=prev&&prev.every(([u,,v])=>Math.hypot(u,v)>R*1.12)
      const beyondLip=over?clamp((Math.hypot(x,z)/R-1.06)*4):0
      const y=Math.max(fall,mix(.222*h*Math.min(1,t*4),-.72*h,beyondLip))
      const curl=sin(t*4.28+phase)*(.15+.39*t)
      const width=w*(.59+.45*sin(t*PI))*(j===seg?.039:1)
      const row=[-1,-.15,.15,1].map(s=>[x-width*sin(b)*s,y+width*(s*curl-Math.abs(s)*.29),z+width*cos(b)*s])
      const v=flex(.48*t,dx,dz,row)
      if(prev)for(let side=0;side<3;side++){
        const shade=.58+.49*Math.sqrt(t)
        const col=side===1?stripe:side?tint(color,1.074):color
        const hi=shade*1.03,lo=shade*.83
        const u=[.342,.48,.52,.658]
        f.face(prev[side],prev[side+1],row[side+1],row[side],M.leaf,
          col,side===0?[lo*.91,hi*.92,hi,lo]:[hi*.97,lo*.96,lo,hi],
          [u[side],previousV,u[side+1]-u[side],v-previousV])
      }
      prev=row;previousV=v
    }
  }
  // A young rosette hangs by a pale runner late in the growing season.
  if(season!==2&&season!==3)return
  const dir=r()<.5?-1:1
  let previous=[0,0,0]
  const tip=[dx*.846*dir,-h*.204,-dz*.31]
  for(let j=1;j<=5;j++){
    const t=j/5,pt=[tip[0]*t,tip[1]*t+1.43*R*sin(t*PI),tip[2]*t]
    f.bar(previous,pt,.012*R,M.ficus,0x9ca055,3,.009*R)
    previous=pt
  }
  for(let i=0;i<7;i++){
    const a=i*2.401,k=R*r(.19,.32),width=R*.031
    const mid=plus(tip,[k*cos(a)*.53,k,k*sin(a)*.56])
    const end=plus(tip,[k*cos(a),k*r(-.21,.67),k*sin(a)])
    const l=plus(mid,[-width*sin(a),0,width*cos(a)])
    const m=plus(mid,[width*sin(a),0,-width*cos(a)])
    f.face(tip,m,end,l,M.ficus,pick(r,tones[0]),[.64,1.09,.96,1.32])
  }
}

// Pale lenticular spots are most conspicuous on young aloe leaves. Draw
// each one in barycentric coordinates inside one real leaf triangle so it
// follows the curl. The tiny normal offset prevents flicker on close views.
function aloeSpeckles(f,r,a,b,c,older){
  const normal=unit(cross(sub(b,a),sub(c,a)))
  const mid=r(.27,.57),height=r(.16,.76-mid)
  const w=r(.047,.133),h=r(.013,.047)
  const on=(u,v)=>a.map((x,i)=>x+(b[i]-x)*u+(c[i]-x)*v+normal[i]*.00031)
  f.face(on(mid-w,height),on(mid,height-h),on(mid+w,height+.2*h),on(mid+.018,height+h),
    M.ficus,older?0x98ac64:0xc5d994,[.81,1.01,.93,.84])
}

// Cross section of a fleshy leaf. A shallow groove on its upper face
// opposes a much deeper rounded keel. The free margins carry small teeth.
function aloe(f,r,g){
  const {R,dx,dz,h,up,season}=g
  const a0=r(-PI,PI),young=season===1||season===2
  const n=11,spots=rng(Math.floor(a0*1e8)^0x16ac25)
  for(let i=0;i<n;i++){
    const a=a0+i*2.399+r(-.13,.13),outer=i/n
    const k=r(.87,1.08)*(i<3&&!young?.83:1)
    const H=Math.min(R*2.338,up*.822)*k
    const len=R*(.24+outer*1.77)*k
    const reach=Math.hypot(cos(a)/dx,sin(a)/dz)
    const span=Math.min(.836/reach,len)
    const curl=r(-.314,.296),thick=R*r(.171,.258)
    const base=pick(r,tones[1])
    const col=tint(base,(1.22-.31*outer)*(season===0?.89:1))
    const dry=i>8&&(season===0||r()<.17)
    const steps=[0,.193,.398,.616,.834,1]
    let prev
    for(let j=0;j<steps.length;j++){
      const t=steps[j],b=a+curl*t
      const forward=span*(.17+.822*t**1.39)
      const y=H*(t-outer*.87*t*t+t*(1-t)*outer*.68)
      const width=thick*(1-t**1.47)*(.73+.37*sin(PI*t))+.00016
      const lean=outer*.82*t
      const pt=(side,v)=>{
        const d=forward+width*v
        return [d*cos(b)-side*width*sin(b),y-width*v*lean,d*sin(b)+side*width*cos(b)]
      }
      const row=[pt(-1,0),pt(0,.144),pt(1,0),pt(0,.953)]
      if(prev){
        for(let a=0;a<4;a++){
          const b=(a+1)%4,scale=[.966,1.128,1.018,.81]
          const lower=(j===1?.52:.836)+t*.155
          f.face(prev[a],prev[b],row[b],row[a],M.ficus,dry&&j===5?0xa6844e:col,
            [scale[a]*lower,scale[b]*lower,scale[b]*1.129,scale[a]*1.09],
            [.09+.199*a,steps[j-1],.19,t-steps[j-1]])
        }
        if(!dry&&j<5&&j>1)f.w.detail(3,()=>{
          for(let k=0;k<2;k++){
            if(spots()<(young?.86:.56))aloeSpeckles(f,spots,prev[k],prev[k+1],row[k+1],i>6)
            if(spots()<(young?.63:.38))aloeSpeckles(f,spots,row[k+1],row[k],prev[k],i>6)
          }
        })
        if(i>3&&j>1&&j<5)f.w.detail(3,()=>{
          for(const side of [0,2]){
            const mid=blend(prev[side],row[side],.61)
            const sp=(side===0?-1:1)*R*.031
            const tip=plus(mid,[-sin(b)*sp,R*.031,cos(b)*sp])
            f.face(blend(prev[side],row[side],.52),blend(prev[side],row[side],.72),tip,tip,M.plain,0xceb984,.94)
          }
        })
      }
      prev=row
    }
  }
}

// Leaves share white basal sheaths. A cut end is hollow, not a pointed
// cone. Older leaves bend or split at the point where they were pinched.
function scallions(f,r,g){
  const {R,dx,dz,up,growth,season}=g
  for(let i=0;i<5;i++){
    const a=i*2.386+r(-.38,.29)
    const d=i?R*r(.33,.55):0
    const start=[d*cos(a),-R*.093,d*sin(a)]
    const joint=[start[0]+R*.162*cos(a),R*r(.196,.415),start[2]+R*.113*sin(a)]
    const root=blend(start,joint,.446)
    f.bar(start,root,R*.076,M.ficus,0xd3cba2,5,R*.088)
    f.bar(root,joint,R*.088,M.ficus,0xb6b77a,5,R*.049)
    const peel=plus(root,[.032*R,-R*.019,.124*R])
    f.face(start,plus(start,[.098*R,0,0]),peel,plus(joint,[.061*R,.115*R,-R*.071]),M.ficus,0xbc9a5c,[.82,.41,.66,.95])
    for(let j=0;j<(i===2?2:3);j++){
      const green=tint(pick(r,tones[4]),r(1,1.28))
      const tall=Math.min(up*.946,R*3.65)*r(.46,.99)*growth
      const theta=a+(j-1)*.89+r(-.45,.36)
      const reach=r(.26,.86)
      const clipped=r()<(season===0?.74:.26)
      const fallen=(j===0&&i%2===1)
      const split=r(-.47,.53)
      let centre=joint,last
      for(let k=0;k<=3;k++){
        const t=k/3,q=t**1.7
        const lift=fallen&&k===3?.491:t
        const pt=[mix(joint[0],dx*cos(theta+split*t)*reach,q),mix(joint[1],tall,lift),
          mix(joint[2],dz*sin(theta+split*t)*reach,q)]
        // All three lengths share the oval section at the bend.
        const dir=k?unit(sub(pt,centre)):[0,1,0]
        const u=unit(cross(dir,[1,0,0])),v=cross(dir,u)
        const radius=k===3&&!clipped?.00015:R*(.049-k*.007)
        const ring=[u,v,u.map(x=>-x),v.map(x=>-x)].map(n=>({
          point:f.at(...plus(pt,n.map(x=>x*radius))),normal:f.dir(n)
        }))
        if(last){
          const color=k===3&&fallen?0x94824d:k===1?tint(green,1.18):green
          for(let s=0;s<4;s++){
            const b=(s+1)%4,row=[last[s],last[b],ring[b],ring[s]]
            f.w.emit(...row.map(x=>x.point),M.ficus,color,[.84,.93,1.13,1.08],[s/4,(k-1)/3,.25,.33],row.map(x=>x.normal))
          }
        }
        if(k===3&&clipped)f.w.emit(...ring.map(x=>x.point),M.plain,0x253b21,.82)
        last=ring
        centre=pt
      }
    }
  }
}

function pricklyPear(f,r,g){
  const {R,up,dx,dz,season}=g
  const height=Math.min(up*.912,R*2.63)
  const axis=r(-.28,.28),flip=r()>.5?-1:1
  const lean=r(-.138,.12)
  for(let i=0;i<3;i++){
    const size=i===0?.63:i===1?.507:[.225,.274,.392,.369][season]
    const a=i===0?lean:i===1?flip*r(.202,.521):flip*r(-.879,-.449)
    const join=height*(i===1?.433:.334)
    const off=(i===1?1:-1)*flip*.216*R+sin(lean)*join
    const base=i===0?[0,-R*.113,0]:[off*cos(axis),join,-off*sin(axis)]
    const w=Math.min(R*(i===0?.591:i===1?.457:.358),dx*.35)
    const color=tint(pick(r,tones[2]),i===2?1.24:i===0?.87:1.12)
    const tilt=i===0?axis:i===1?r(-.7,-.14):r(.229,.741)
    const frame=f.child(...base,tilt)
    const ca=cos(a),sa=sin(a)
    const cp=(t,theta)=>{
      const k=.001+sin(t*PI)**.51*(.73+.441*t)
      const v=w*k*cos(theta),u=height*size*t
      const offset=.1*(.6-t)
      const n=unit([.37*cos(theta)*ca-sa*cos(t*PI)*.53,.53*-ca*cos(t*PI)-.37*cos(theta)*sa,sin(theta)])
      const p=[u*sa+v*ca+offset*w*t*t,u*ca-v*sa,Math.min(dz*.46,w*.369)*k*sin(theta)]
      return {p,n:frame.dir(n)}
    }
    const n=8,turns=[0,.051,.167,.316,.519,.694,.853,.964,1]
    const rows=turns.map(t=>Array.from({length:n},(_,i)=>cp(t,i*TAU/n)))
    for(let j=1;j<turns.length;j++)for(let m=0;m<n;m++){
      const next=(m+1)%n,t=turns[j-1],s=turns[j]
      const face=[rows[j-1][m],rows[j-1][next],rows[j][next],rows[j][m]]
      frame.w.emit(...face.map(v=>frame.at(...v.p)),M.ficus,color,
        [.69+t*.44,.69+t*.44,.69+s*.44,.69+s*.44],[m/n,t,1/n,s-t],face.map(v=>v.n))
      if(j>1&&j<8&&m>=4&&(m+j)%4!==2){
        // Place the woolly areole on a real triangle of the curved skin.
        const [A,B,C,D]=face.map(v=>v.p)
        const middle=blend(A,C,.55)
        const center=blend(middle,j%2?D:B,r(.13,.42))
        const tip=plus(center,[cos((m+.5)*TAU/n)*.063*R,.079*R,-.092*R])
        const L=plus(center,[-.023*R,-.014*R,0]),T=plus(center,[.026*R,.006*R,0])
        frame.face(L,T,tip,tip,M.plain,0xdbbf81,[.91,1.04,1.23,1.23])
        f.w.detail(3,()=>{
          frame.face(plus(center,[0,.024*R,-.002*R]),T,plus(center,[0,-.021*R,-.001*R]),L,M.ficus,0xd3ba83)
        })
      }
    }
  }
}

// A zonal pelargonium has a coloured band just inside each lobed edge.
// Its open flowers sit on one umbel at different stages of unfurling.
function geranium(f,r,g){
  const {R,dx,dz,up,growth,season}=g
  const H=Math.min(up*.783,R*2.41)
  const joint=[R*.118,H*.419,-R*.058]
  f.bar([0,-R*.067,0],joint,R*.066,M.bark,0x796747,5,R*.038)
  const n=season===0?5:6
  for(let i=0;i<n;i++){
    const a=i*2.398+r(-.36,.35),d=r(.3,.568)
    const root=blend([0,0,0],joint,.237+.106*i)
    const p=[dx*d*cos(a),H*(.108+i*.092+r(.115,.21))*growth,dz*d*sin(a)]
    f.bar(root,p,.022*R,M.ficus,0x798348,3,.015*R)
    const green=tint(pick(r,tones[3]),r(.98,1.17))
    const size=Math.min(R*r(.402,.636)*growth,dx-Math.abs(p[0])-.002,dz-Math.abs(p[2])-.002)
    const arcs=16,angle=r(-.27,.26),slant=r(.26,.623)
    const draw=(j,fringe)=>{
      const t=j/arcs*TAU
      const b=angle+a+t
      const d=.952+.038*sin(3*t+a)-.533*Math.max(0,1-Math.abs(t-PI)*1.51)
      const k=(fringe?(j%2===0?.92:1):.685)*size*d
      return plus(p,[cos(b)*k,k*(.12+slant*sin(b)+.071*sin(4*b)),sin(b)*k*.842])
    }
    for(let j=0;j<arcs;j++){
      const edge=draw(j,true),lip=draw(j+1,true),spot=draw(j,false),other=draw(j+1,false)
      f.face(p,spot,other,other,M.ficus,green,[1.37,.76,.83,.83],[.5,.02,.061,.69])
      f.face(spot,edge,lip,other,M.ficus,green,[.681,1.15,1.24,.63],[.5,.681,.1,.274])
    }
  }
  const blossoms=[0,7,4,6][season]
  if(!blossoms)return
  const crown=[-.17*R,.912*H,-.052*R]
  f.bar(joint,crown,.025*R,M.ficus,0x798646,4,.016*R)
  const pigment=pick(r,[0xb23d35,0xb03a49,0xb64a41])
  for(let i=0;i<blossoms;i++){
    const a=i*2.398,d=R*(i===0?.026:.377),bulb=plus(crown,[d*cos(a),R*(i===0?.36:r(.105,.32)),d*sin(a)])
    f.bar(crown,bulb,.012*R,M.ficus,0x758045,3,.008*R)
    const tilt=r(.274,1.166)
    for(let j=0;j<5;j++){
      const t=a+j*TAU/5,w=R*r(.135,.204)
      const edge=(o,d)=>plus(bulb,[cos(t+o)*w*d,sin(t+o)*w*d,-w*(.44+tilt*sin(t+o))])
      const col=tint(pigment,r(.98,1.26))
      const left=edge(-.562,.912),right=edge(.54,.92)
      f.face(bulb,left,edge(.038,1.057),right,M.ficus,col,[.653,1.16,1.03,1.2])
      f.face(left,edge(-.32,1.308),edge(.333,1.253),right,M.ficus,col,[1.16,1.286,1.226,1.2])
    }
  }
}

export function foliage(f,seed,season,type,settings){
  const r=rng(seed^0x372f234f)
  const growth=[.724,.962,1,.89][season]*(.94+.04*settings.wet+.02*settings.shade)
  const g={...settings,R:settings.radius,growth,season}
  if(type===4)scallions(f,r,g)
  else if(type===3)geranium(f,r,g)
  else if(type===2)pricklyPear(f,r,g)
  else if(type===1)aloe(f,r,g)
  else spider(f,r,g)
}
