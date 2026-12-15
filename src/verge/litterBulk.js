import { M, TAU, sin, cos, mix, tint, clamp } from '../math.js'
import { crease } from './litterShade.js'

// Millimetres in the fragment's own plane, as in litterGoods.js.

// A white polystyrene snack box, the clamshell torn half off its hinge.
// Chilli oil has soaked into the bead foam of the tray, and the lid,
// trodden flat on one corner, lies open on the stone beside it.
export function foam(f,r,site,p){
  const L=r(118,134),W=r(98,112),H=r(31,42),flare=r(6,10)
  const grime=1-.22*(site.moisture??.5),white=tint(0xe9e6da,grime*r(.93,1.02))
  const soiled=tint(0xcbbf9f,grime),oil=r()<.5?0x9c4a25:0x8a6a3a
  const dent=r(.3,.75),bite=r(0,1)<.5?1:-1
  crease(f,p,-L*.5,0,L*.55,W*.55)
  crease(f,p,L*.5,0,L*.5,W*.5)
  // The tray sits to the -x side of the hinge, the lid on the +x side.
  const tray=(u,v,t,grow=1)=>{
    const s=(1+t*flare/L*2)*grow
    const x=-L*.5+u*L*.5*s,z=v*W*.5*s
    const crush=t*Math.max(0,u*bite*.5+v*.5-.2)*dent
    return p(x,z,.6+t*H*(1-crush*.62)+(grow>1?.4:0))
  }
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
  const floor=corners.map(([u,v])=>tray(u,v,0))
  const rim=corners.map(([u,v])=>tray(u,v,1))
  f.face(floor[0],floor[1],floor[2],floor[3],M.plain,soiled,.86)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    f.face(floor[i],floor[j],rim[j],rim[i],M.plain,white,[.8,.82,.97,.95][i])
  }
  // A narrow flange stands proud of the rim on every side.
  const lip=corners.map(([u,v])=>tray(u,v,1,1.07))
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    f.face(rim[i],rim[j],lip[j],lip[i],M.plain,tint(white,1.03),.99)
  }
  // Leftover oil pooled in the heel of the tray.
  const spot=(u,v,s)=>tray(u*s,v*s,0).map((c,k)=>k===1?c+.0007:c)
  const n=7,center=spot(-.2,.1,0)
  for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+1)/n,k=r(.34,.52)
    f.face(center,spot(cos(a)-.2,sin(a)*.8+.1,k),spot(cos(b)-.2,sin(b)*.8+.1,k),
      spot(cos(b)-.2,sin(b)*.8+.1,k),M.cloth,oil,.7)
  }
  // The lid, upside down. Its domed top rests on the paving.
  const lid=(u,v,t)=>{
    const lift=t*r(.9,1)*H*.62
    return p(L*.5+u*L*.5*(1+(1-t)*flare/L*2),v*W*.5*(1+(1-t)*flare/L*2),.55+lift*(1-.38*Math.max(0,-u*v)))
  }
  const top=corners.map(([u,v])=>lid(u,v,0)),edge=corners.map(([u,v])=>lid(u,v,1))
  f.face(top[0],top[1],top[2],top[3],M.plain,tint(white,.94),.9)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    f.face(top[i],top[j],edge[j],edge[i],M.plain,white,[.86,.8,.95,.98][i])
  }
  // A torn strip still joins the two halves along the hinge.
  const a=tray(1,-.6,1),b=tray(1,.6,1),c=lid(-1,.55,1),d=lid(-1,-.55,1)
  f.face(a,b,c,d,M.plain,tint(white,.9),.92)
}

// A crushed PET drink bottle with a printed sleeve and its cap still on.
export function bottle(f,r,site,p){
  const L=r(168,212),R=r(28,33),squash=r(.42,.8),twist=r(-.6,.6)
  const label=[0xc2382c,0x2f7b45,0xe0b83a,0x2a5ea8,0xd0602a][Math.floor(r(0,5))]
  const body=tint(0xcfd9d6,1-.1*(site.moisture??.5)),cap=r()<.5?0x2b63ad:0xd8d4c8
  crease(f,p,0,0,L*.5,R*.9)
  const n=10,stations=[0,.06,.16,.3,.5,.7,.82,.88,.93,1]
  const radius=t=>t>.86?R*mix(1,.42,clamp((t-.86)/.07)):t<.04?R*.86:R
  let prev
  for(const [j,t] of stations.entries()){
    const x=L*(t-.5),rad=radius(t),flat=mix(1,squash,Math.max(0,1-Math.abs(t-.45)*2.1))
    const row=[]
    for(let i=0;i<=n;i++){
      const a=TAU*i/n+twist*t
      const y=(R+rad*sin(a))*flat+.5,z=rad*cos(a)*(1+(1-flat)*.42)
      row.push(p(x,z,y))
    }
    if(prev)for(let i=0;i<n;i++){
      const sleeve=t>.28&&t<=.71
      const light=.84+.16*sin(TAU*(i+.5)/n)
      f.face(prev[i],prev[i+1],row[i+1],row[i],sleeve?M.cloth:M.plain,sleeve?label:body,light)
    }
    prev=row
  }
  // Base and cap.
  const base=p(-L*.5-1,0,R*.86+.5)
  for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+1)/n,k=R*.86
    f.face(base,p(-L*.5,k*cos(a),k*(1+sin(a))+.5),p(-L*.5,k*cos(b),k*(1+sin(b))+.5),
      p(-L*.5,k*cos(b),k*(1+sin(b))+.5),M.plain,tint(body,.9),.8)
  }
  const c0=L*.5,c1=L*.5+r(11,14),cr=R*.48,cy=R
  for(let i=0;i<8;i++){
    const a=TAU*i/8,b=TAU*(i+1)/8
    const q=(x,t)=>p(x,cr*cos(t),cy+cr*sin(t))
    f.face(q(c0,a),q(c0,b),q(c1,b),q(c1,a),M.plain,cap,.86+.12*sin(a))
    f.face(q(c1,a),q(c1,b),p(c1+.5,0,cy),p(c1+.5,0,cy),M.plain,tint(cap,.92),.9)
  }
}
