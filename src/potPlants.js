import { plantClearance } from './plantClearance.js'
import { afterCrossings } from './figTree.js'
import { outside } from './terrain.js'
import { M, PI, TAU, cos, sin, min, max, abs, floor, sqrt, clamp, mix, tint, plus, times, dot, cross, unit } from './math.js'

const pick=(q,list)=>list[floor(q(0,list.length))]
function choose(q,table){
  const keys=Object.keys(table)
  let t=q(0,keys.reduce((s,k)=>s+table[k],0))
  for(const k of keys)if((t-=table[k])<=0)return k
  return keys[0]
}
const ring=(n,r,h,shade,q,dent=0)=>({shade,v:Array.from({length:n},()=>[r*(1+(dent?q(-dent,dent):0)),h])})
const vertex=(x,y,z,n,ring,i)=>{
  const [r,h]=ring.v[i%n],a=TAU*i/n
  return [x+r*cos(a),y+h,z+r*sin(a)]
}
// A surface of revolution with its own radius and height at every vertex,
// so that a tin can be dented and a basin can lose a bite of its rim.
function shell(f,x,y,z,n,rings,mat,paint,skip){
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
    if(skip?.(i,j))continue
    const a=rings[j],b=rings[j+1],slope=(b.v[i][0]-a.v[i][0])/max(.001,b.v[i][1]-a.v[i][1])
    const normal=k=>f.dir(unit([cos(TAU*k/n),-slope,sin(TAU*k/n)]))
    f.w.emit(...[vertex(x,y,z,n,a,i),vertex(x,y,z,n,a,i+1),vertex(x,y,z,n,b,i+1),vertex(x,y,z,n,b,i)].map(p=>f.at(...p)),
      mat,paint(i,j),[a.shade,a.shade,b.shade,b.shade],undefined,[normal(i),normal(i+1),normal(i+1),normal(i)])
  }
}
function disc(f,x,y,z,r,n,col){
  for(let i=0;i<n;i+=2){
    const p=k=>[x+r*cos(TAU*k/n),y,z+r*sin(TAU*k/n)]
    f.face([x,y,z],p(i),p(i+1),p(i+2),M.stone,col,.8)
  }
}

// Households grow kitchen herbs and cuttings in whatever holds soil: a
// clay pot, a dented paint tin, a chipped enamel basin, a fish box.
export function planter(f,x,y,z,size,h,c,q){
  const w=f.w,kind=choose(q,{clay:30,tin:17,basin:15,foam:14,bucket:10,jar:14})
  const earth=pick(q,[0x312921,0x3a2f24,0x2c2a20,0x433628])
  if(kind==='clay'){
    f.bar([x,y,z],[x,y+h,z],size*.69,M.concrete,c,9,size)
    f.bar([x,y+h*.87,z],[x,y+h*1.03,z],size*1.04,M.concrete,tint(c,1.15),9)
    // Thick fired lip, recessed soil and a dark inner edge.
    w.detail(2,()=>{
      const at=(a,h0,r0)=>[x+size*r0*cos(a),y+h*h0,z+size*r0*sin(a)]
      for(let i=0;i<9;i++){
        const a=TAU*i/9,b=TAU*(i+1)/9
        const p=at(a,1.03,1.04),s=at(b,1.03,1.04)
        const u=at(a,1.028,.896),v=at(b,1.028,.896)
        f.face(p,s,v,u,M.concrete,tint(c,1.19+.1*cos(i+z)),[.91,.91,.74,.74])
        f.face(u,v,at(b,.986,.889),at(a,.986,.889),M.concrete,c,[.64,.64,.34,.34])
      }
    })
    f.bar([x,y+h*.97,z],[x,y+h,z],size*.97,M.stone,0x312921,9,size*.97,1)
    return {kind,base:y,soil:y+h,radius:size*.84,rim:y+h*1.03,outer:size*1.04}
  }
  if(kind==='tin'){
    // A paint or milk-powder tin. The printed label has faded to paper.
    const R=size*.76,H=min(h*.8,size*1.4),n=10
    const col=pick(q,[0x8e3b2e,0x3b5874,0x5c7350,0xb9b3a0,0x6f6a5c,0xa88a3a])
    const label=q()<.6?pick(q,[0xc2b38c,0xb7a27a,0xd1c7a8,0x9fb0a8]):col
    const rings=[[0,.72,0],[.22,.86,.04],[.7,1,.04],[1,1,0]].map(([t,s,d])=>ring(n,R,H*t,s,q,d))
    shell(f,x,y,z,n,rings,M.metal,(i,j)=>tint(j===1?label:col,q(.9,1.06)))
    f.bar([x,y+H-.007,z],[x,y+H+.003,z],R*1.04,M.metal,tint(col,.82),n)
    disc(f,x,y+H-.022,z,R*.98,n,earth)
    return {kind,base:y,soil:y+H-.022,radius:R*.88,rim:y+H,outer:R*1.04}
  }
  if(kind==='basin'){
    // An enamel washbasin, chipped through to the black iron. Old ones
    // crack where the rim was knocked, and a bite of it falls away.
    const R=size,H=size*.5,n=12
    const enamel=pick(q,[0xe4e1d6,0xdcd6c3,0xc9d6cc,0xc5d0d8,0xe6dcc8])
    const band=pick(q,[0x2b4766,0x8c2b24,0x2f5440,0x3a3a3a])
    const broken=q()<.45,g0=floor(q(0,n)),gn=2+floor(q(0,2.5))
    const gap=i=>broken&&(i-g0+n)%n<gn
    const rings=[[.62,0,.7,0],[.86,.55,.86,.025],[.98,.9,1,.02],[1.03,1,1,0]]
      .map(([r,t,s,d])=>ring(n,R*r,H*t,s,q,d))
    shell(f,x,y,z,n,rings,M.metal,(i,j)=>j===2?tint(band,q(.9,1.1)):
      q()<.13?pick(q,[0x2a2d33,0x5d3a22]):tint(enamel,q(.94,1.04)),(i,j)=>j>0&&gap(i))
    if(broken){
      const edge=Array.from({length:gn+1},(_,k)=>k===0||k===gn?H:H*q(.58,.84))
      for(let k=0;k<gn;k++){
        const i=g0+k,lift=(p,t)=>[p[0],y+t,p[2]]
        f.face(vertex(x,y,z,n,rings[1],i),vertex(x,y,z,n,rings[1],i+1),
          lift(vertex(x,y,z,n,rings[2],i+1),edge[k+1]),lift(vertex(x,y,z,n,rings[2],i),edge[k]),
          M.metal,q()<.6?0x2a2d33:tint(enamel,.93),[.86,.86,1,1])
      }
    }
    disc(f,x,y+H*.62,z,R*.87,n,earth)
    return {kind,base:y,soil:y+H*.62,radius:R*.78,rim:y+H,outer:R*1.03}
  }
  if(kind==='foam'){
    // A polystyrene fish or fruit box from the market below.
    const W=size*1.72,D=size*1.24,H=size*clamp(h/size*.62,.78,1.08),e=.018
    const col=pick(q,[0xd9d6c9,0xcfcab8,0xe0ddd2,0xc4bfae])
    f.box(x,y+H/2,z,W,H,D,M.plain,col,[.66,.66,1,1],6)
    const top=y+H,s=top-.03,iw=W/2-e,id=D/2-e
    const o=[[-W/2,-D/2],[W/2,-D/2],[W/2,D/2],[-W/2,D/2]],I=[[-iw,-id],[iw,-id],[iw,id],[-iw,id]]
    for(let k=0;k<4;k++){
      const a=o[k],b=o[(k+1)%4],c1=I[(k+1)%4],d=I[k]
      f.face([x+a[0],top,z+a[1]],[x+b[0],top,z+b[1]],[x+c1[0],top,z+c1[1]],[x+d[0],top,z+d[1]],M.plain,tint(col,1.05),1)
      f.face([x+d[0],top,z+d[1]],[x+c1[0],top,z+c1[1]],[x+c1[0],s,z+c1[1]],[x+d[0],s,z+d[1]],M.plain,tint(col,.8),[.9,.9,.55,.55])
    }
    f.face([x-iw,s,z-id],[x+iw,s,z-id],[x+iw,s,z+id],[x-iw,s,z+id],M.stone,earth,.8)
    return {kind,base:y,soil:s,radius:min(iw,id),half:[iw,id],rim:top,outer:max(W,D)/2}
  }
  if(kind==='bucket'){
    // A plastic bucket that cracked, cut down below the crack.
    const R=size*.92,H=clamp(h*.72,size*.9,size*1.25),n=10
    const col=pick(q,[0x9c2f28,0x2e5a86,0x3e6e4a,0x2b2b2b,0xd8d6cc,0xb07a2a])
    const rings=[[.74,0,.72],[.87,.6,.9],[1,1,1]].map(([r,t,s])=>ring(n,R*r,H*t,s,q))
    shell(f,x,y,z,n,rings,M.plain,()=>tint(col,q(.93,1.04)))
    f.bar([x,y+H-.012,z],[x,y+H+.004,z],R*1.045,M.plain,tint(col,.88),n)
    disc(f,x,y+H-.03,z,R*.93,n,earth)
    return {kind,base:y,soil:y+H-.03,radius:R*.84,rim:y+H,outer:R*1.045}
  }
  // A glazed pickle jar past use, often with its neck knocked off. The
  // foot was never dipped and stays bare clay.
  const R=size,H=h*1.02,n=10,broken=q()<.5
  const glaze=pick(q,[0x3b2a1f,0x4a3322,0x2a2522,0x6a4a26])
  const profile=broken?[[.6,0,.68],[.9,.3,.85],[.95,.56,1],[.84,.76,1]]:
    [[.6,0,.68],[.9,.3,.85],[.95,.56,1],[.8,.82,1],[.64,.92,1],[.69,1,1]]
  const rings=profile.map(([r,t,s])=>ring(n,R*r,H*t,s,q))
  if(broken)for(const v of rings[3].v)v[1]*=q(.84,1)
  shell(f,x,y,z,n,rings,M.stoneware,(i,j)=>j===0&&q()<.8?0x9a7d5c:tint(glaze,q(.88,1.1)))
  const top=broken?H*.62:H*.9
  disc(f,x,y+top,z,R*(broken?.88:.64),n,earth)
  return {kind,base:y,soil:y+top,radius:R*(broken?.78:.56),rim:y+H*(broken?.76:1),outer:R*.95}
}

const weights={
  clay:{bougainvillea:18,cactus:14,chili:14,spider:15,pothos:12,rosette:15,scallion:8,dead:4},
  tin:{scallion:18,cactus:22,pothos:18,chili:10,spider:12,garlic:10,rosette:6,dead:4},
  basin:{scallion:24,garlic:22,chili:18,pothos:8,bougainvillea:8,spider:8,rosette:6,dead:6},
  foam:{scallion:34,garlic:30,chili:16,pothos:6,rosette:6,dead:8},
  bucket:{chili:24,scallion:18,bougainvillea:16,garlic:14,pothos:14,rosette:10,dead:4},
  jar:{bougainvillea:22,cactus:20,pothos:20,spider:14,rosette:20,dead:4}
}
export const plantKind=(pot,q)=>choose(q,weights[pot.kind])

// The centre line of a blade arching out and down under its own weight,
// with the vectors across it and out of its upper face.
function arch(o,s){
  const L=o.len*s,ca=cos(o.az),sa=sin(o.az),cl=cos(o.lift),sl=sin(o.lift),lat=[-sa,0,ca]
  return o.rows.map(t=>{
    const c=[o.base[0]+ca*cl*L*t,o.base[1]+sl*L*t-o.droop*L*t*t,o.base[2]+sa*cl*L*t]
    const T=unit([ca*cl,sl-2*o.droop*t,sa*cl]),N=unit(cross(lat,T)),tw=(o.twist??0)*t
    return {c,side:plus(times(lat,cos(tw)),times(N,sin(tw))),up:plus(times(N,cos(tw)),times(lat,-sin(tw)))}
  })
}
function blade(f,o,s){
  const g=arch(o,s),W=o.width*s,rows=o.rows,uw=o.uw??.5,v0=o.v0??0,v1=o.v1??1,fold=o.fold??0
  const P=g.map(({c,side,up})=>[-1,0,1].map(k=>plus(plus(c,times(side,k*W)),times(up,fold*W*abs(k)))))
  for(let j=0;j<rows.length-1;j++){
    const va=v0+(v1-v0)*rows[j],vb=v0+(v1-v0)*rows[j+1]
    const la=.46+.6*rows[j]**.7,lb=.46+.6*rows[j+1]**.7
    const col=o.colors?o.colors[j]:o.color
    for(const k of [-1,1])f.face(P[j][1],P[j][1+k],P[j+1][1+k],P[j+1][1],o.mat??M.leaf,col,
      [la,la*.86,lb*.9,lb],[.5,va,uw*k,vb-va])
    if(o.stripe){
      const band=i=>[-1,1].map(k=>plus(plus(g[i].c,times(g[i].side,k*.28*W)),times(g[i].up,fold*.28*W+.0012)))
      const [a,b]=band(j),[c,d]=band(j+1)
      f.face(a,b,d,c,M.leaf,o.stripe,[la,la,lb,lb],[.5-.28*uw,va,.56*uw,vb-va])
    }
  }
}
// A papery bract or petal: base, two shoulders and a tip.
function kite(f,p,d,s,n,len,wide,cup,col,mat=M.flower){
  const mid=plus(p,times(d,len*.48))
  f.face(p,plus(plus(mid,times(s,len*wide)),times(n,len*cup)),plus(p,times(d,len)),
    plus(plus(mid,times(s,-len*wide)),times(n,len*cup)),mat,col,[.7,.9,1,.9])
}
function whorl(f,p,axis,count,len,tilt,cup,col,q,mat){
  const U=unit(cross(axis,abs(axis[1])>.9?[1,0,0]:[0,1,0])),V=cross(axis,U),phase=q(0,TAU)
  for(let i=0;i<count;i++){
    const a=phase+TAU*i/count+q(-.2,.2)
    const radial=plus(times(U,cos(a)),times(V,sin(a)))
    const d=unit(plus(times(axis,cos(tilt)),times(radial,sin(tilt))))
    const s=unit(cross(axis,radial)),n=cross(s,d)
    kite(f,p,d,s,n,len*q(.85,1.12),.36,cup,tint(col,q(.86,1.08)),mat)
  }
}

export function potPlant(f,x,z,size,pot,q,kind){
  const w=f.w,lean=w.compact,k=clamp(size/.2,.72,1.25),soil=pot.soil
  const organs=[]
  const add=(spine,r,draw,parent,scales)=>organs.push({spine,r,draw,parent,scales})-1
  const leaf=(o,parent)=>add(s=>arch(o,s).map(g=>g.c),o.width,s=>blade(f,o,s),parent)
  const spot=(m=0)=>{
    if(pot.half)return [x+q(-1,1)*(pot.half[0]-m),soil,z+q(-1,1)*(pot.half[1]-m)]
    const a=q(0,TAU),d=sqrt(q())*max(0,pot.radius-m)
    return [x+d*cos(a),soil,z+d*sin(a)]
  }
  // A path is cut back to its first clear stretch rather than shrunk.
  const cut=(pts,s)=>pts.slice(0,max(2,Math.round(pts.length*s)))
  const stem=(pts,r0,r1,mat,col,sides=3)=>{
    for(let i=1;i<pts.length;i++)f.bar(pts[i-1],pts[i],mix(r0,r1,(i-1)/(pts.length-1)),mat,col,sides,mix(r0,r1,i/(pts.length-1)))
  }
  const greens=[0x55884a,0x4c7d40,0x5f9150,0x4a7a45]
  // Distance from the centre to the outside of the wall in a direction.
  const edge=a=>pot.half?min((pot.half[0]+.02)/max(.001,abs(cos(a))),(pot.half[1]+.02)/max(.001,abs(sin(a)))):pot.outer

  if(kind==='scallion'){
    // Spring onions are cut a handful at a time, so blunt stubs stand
    // among whole leaves. Older leaves flop over and yellow at the tip.
    const clumps=lean?3:3+floor(q(0,3.5))
    for(let c=0;c<clumps;c++){
      const base=spot(.03),n=lean?3+floor(q(0,2)):4+floor(q(0,4)),g=pick(q,greens)
      for(let i=0;i<n;i++){
        const flop=q()<.18,snip=!flop&&q()<.22,len=(snip?q(.05,.12):q(.22,.4))*k
        const yellow=!snip&&!lean&&q()<.3,col=tint(g,q(.9,1.1))
        leaf({base:[base[0]+q(-.01,.01),soil,base[2]+q(-.01,.01)],az:q(0,TAU),
          lift:flop?q(.9,1.15):q(1.25,1.52),droop:flop?q(1,1.6):q(.03,.25),len,width:q(.005,.007),
          fold:.9,uw:.26,v0:.12,v1:snip?.55:1,twist:q(-.4,.4),rows:yellow?[0,.14,.72,1]:[0,.14,1],
          colors:yellow?[0xd2d6b4,col,0xa49a55]:[lean?0xa9b98a:0xd2d6b4,col]})
      }
    }
  }else if(kind==='garlic'){
    // Garlic shoots hold their flat leaves in two ranks above a pale,
    // sometimes purplish sheath. The outer ones bend away and yellow.
    const plants=lean?3+floor(q(0,2)):4+floor(q(0,4)),sheath=q()<.4?0xb7a0a2:0xc9c8aa
    for(let p=0;p<plants;p++){
      const base=spot(.035),az=q(0,TAU),n=lean?3:3+floor(q(0,3)),g=pick(q,[0x4b7a4a,0x55854f,0x46714a,0x5b8a52])
      for(let i=0;i<n;i++){
        const outer=n>1?i/(n-1):0,col=tint(g,q(.92,1.08))
        leaf({base,az:az+(i%2)*PI+q(-.25,.25),lift:mix(1.42,.95,outer)+q(-.1,.1),droop:q(.15,.5),
          len:q(.2,.34)*k*(.78+.22*outer),width:q(.009,.013),fold:.4,twist:q(-.6,.6),uw:.32,v0:.06,
          rows:lean?[0,.14,1]:[0,.12,.6,1],
          colors:lean?[sheath,col]:[sheath,col,outer>.6&&q()<.4?0x9a9450:col]})
      }
    }
  }else if(kind==='spider'){
    // Chlorophytum: a fountain of striped strap leaves, with runners that
    // arch over the rim and root small plantlets wherever they touch.
    const n=lean?7:9+floor(q(0,5)),phase=q(0,TAU),center=[x+q(-.01,.01),soil+.005,z+q(-.01,.01)]
    const green=pick(q,[0x6c9a3c,0x79a646,0x5f8d38]),cream=pick(q,[0xe3e2c0,0xdcdcb4])
    for(let i=0;i<n;i++){
      leaf({base:center,az:phase+i*2.39996+q(-.2,.2),lift:mix(.5,1.3,i/n)+q(-.1,.1),droop:q(.55,1),
        len:q(.22,.36)*k,width:q(.0085,.012),fold:.25,twist:q(-.5,.5),uw:.32,
        rows:lean?[0,.5,1]:[0,.3,.62,1],color:tint(green,q(.9,1.08)),stripe:lean?0:cream})
    }
    const runners=lean?0:1+floor(q(0,2.6))
    for(let i=0;i<runners;i++){
      const a=q(0,TAU),wall=edge(a)+.015,reach=max(q(.22,.4)*k,wall+.08),drop=min(q(.12,.3),soil-pot.base-.05)
      const over=clamp(wall/reach,.3,.85),crest=pot.rim+.03,low=soil-drop
      const pts=Array.from({length:8},(_,j)=>{
        const t=j/7,h=t<over?center[1]+(crest-center[1])*sin(PI/2*t/over):crest-(crest-low)*((t-over)/(1-over))**1.6
        return [center[0]+cos(a)*reach*t,h,center[2]+sin(a)*reach*t]
      })
      const bloom=q()<.5,plantlet=Array.from({length:5},()=>[q(0,TAU),q(.2,.9),q(.04,.07)*k,q(.6,1.1)])
      add(s=>cut(pts,s),.01,s=>{
        const path=cut(pts,s),end=path[path.length-1]
        stem(path,.0022,.0018,M.wood,0xb5b06a,3)
        for(const [az,lift,len,droop] of plantlet)
          blade(f,{base:end,az,lift,droop,len,width:len*.13,fold:.3,uw:.32,rows:[0,1],color:tint(green,1.06)},1)
        if(bloom)w.detail(2,()=>whorl(f,path[min(3,path.length-1)],[0,1,0],3,.009,1.2,.1,0xf1f0e6,q))
      })
    }
  }else if(kind==='pothos'){
    // Pothos cuttings root in any tin. Vines spill over the rim with the
    // leaves turned out to the light; some leaves carry yellow streaks.
    const col=()=>q()<.25?pick(q,[0x8f9f3c,0x7f9a35]):tint(pick(q,[0x3d7a2a,0x468532,0x2f6a24,0x55902f]),q(.92,1.08))
    const vines=lean?1+floor(q(0,2)):2+floor(q(0,3))
    for(let v=0;v<vines;v++){
      const a=q(0,TAU),out=[cos(a),0,sin(a)],rim=edge(a)+.012
      const hang=min(q(.15,.5)*k,pot.rim-pot.base-.04),steps=max(2,Math.round(hang/.05))
      const pts=[[x+out[0]*pot.radius*.55,soil+.01,z+out[2]*pot.radius*.55],[x+out[0]*rim,pot.rim+.014,z+out[2]*rim]]
      for(let j=1;j<=steps;j++){
        const p=pts[pts.length-1],sway=q(-.012,.012)
        pts.push([p[0]+out[0]*.008-out[2]*sway,pot.rim+.014-hang*j/steps,p[2]+out[2]*.008+out[0]*sway])
      }
      const leaves=pts.map((p,j)=>[j,a+(j%2?.7:-.7)+q(-.4,.4),q(-.95,-.25),q(.07,.11)*k,col()])
      add(s=>cut(pts,s),.02,s=>{
        const path=cut(pts,s)
        stem(path,.0028,.0022,M.wood,0x5f7a36,3)
        for(const [j,az,lift,len,c] of leaves){
          if(j<1||j>=path.length||(lean&&j%2))continue
          const p=path[j]
          blade(f,{base:[p[0]+cos(az)*.008,p[1],p[2]+sin(az)*.008],az,lift,droop:.25,len,width:len*.42,
            fold:.22,twist:q(-.3,.3),rows:lean?[0,1]:[0,.5,1],color:c},1)
        }
      })
    }
    const n=lean?4:5+floor(q(0,5))
    for(let i=0;i<n;i++){
      const b=spot(.03),lift=q(.04,.14)*k,top=[b[0],soil+lift,b[2]],len=q(.075,.12)*k
      const o={base:top,az:q(0,TAU),lift:q(.15,.8),droop:.45,len,width:len*.42,fold:.22,twist:q(-.3,.3),
        rows:lean?[0,1]:[0,.5,1],color:col()}
      add(s=>[b,...arch(o,s).map(g=>g.c)],o.width,s=>{f.bar(b,top,.0022,M.wood,0x6a8a3a,3);blade(f,o,s)})
    }
  }else if(kind==='chili'){
    // A pepper plant tied to a bamboo stake. Long Erjingtiao fruits hang,
    // the small facing-heaven kind stand up; they redden through summer.
    const H=q(.26,.4)*k,b0=[x+q(-.02,.02),soil,z+q(-.02,.02)],fork=[b0[0]+q(-.02,.02),soil+H*q(.25,.36),b0[2]+q(-.02,.02)]
    const upright=q()<.35,ripe=q(.2,.85),leafy=pick(q,[0x2f5a24,0x3a6a2a,0x2c5222])
    const trunk=add(()=>[b0,fork],.006,()=>stem([b0,fork],.0045,.0038,M.wood,0x55663a,4),undefined,[1])
    const stake=[b0[0]+.022,soil-.01,b0[2]],tip=[stake[0]+q(-.03,.03),soil+H*.8,stake[2]+q(-.03,.03)]
    add(()=>[stake,tip],.004,()=>f.bar(stake,tip,.0035,M.wood,0xa98d58,4,.003),undefined,[1])
    const twig=(p,d,len,depth,parent)=>{
      const pts=[p]
      for(let i=1;i<=3;i++){
        d=unit(plus(d,[q(-.2,.2),.05,q(-.2,.2)]))
        pts.push(plus(pts[i-1],times(d,len/3)))
      }
      const az0=Math.atan2(d[2],d[0])
      const nodes=pts.slice(1).map((p,i)=>({p,leaves:Array.from({length:2+floor(q(0,2.5))},(_,m)=>
        [az0+(m%2?1:-1)*q(.5,2.2)+q(-.4,.4),q(-.15,.45),q(.05,.08)*k,tint(leafy,q(.88,1.12))]),
        fruit:q()<.5?[q(-.3,.3),q(-.3,.3),upright?q(.03,.045):q(.045,.085)*k,upright?q(.005,.007):q(.0055,.008),
          q()<ripe?pick(q,[0xb2241a,0x9e1f18,0xc23a1c,0xc8501e]):pick(q,[0x3c6b2a,0x47782f,0x34522a])]:null}))
      const id=add(s=>cut(pts,s),.012,s=>{
        const path=cut(pts,s)
        stem(path,.0032*(depth?.7:1),.0018,M.wood,0x4f6a32,3)
        for(const [i,node] of nodes.entries()){
          if(i+1>=path.length)break
          for(const [az,lift,len,c] of node.leaves)
            blade(f,{base:node.p,az,lift,droop:.3,len,width:len*.26,fold:.3,twist:q(-.4,.4),rows:[0,1],color:c},1)
          if(node.fruit){
            const [dx,dz,len,r,c]=node.fruit,dir=unit([dx,upright?1:-1,dz])
            f.bar(node.p,plus(node.p,times(dir,len)),r,M.flower,c,4,r*.2)
          }
        }
      },parent)
      if(depth<1)for(let m=0;m<2;m++)twig(pts[1+m],unit(plus(d,[q(-.9,.9),.1,q(-.9,.9)])),len*q(.55,.8),depth+1,id)
    }
    const arms=3+floor(q(0,1.6))
    for(let i=0;i<arms;i++){
      const a=TAU*i/arms+q(-.5,.5),el=q(.55,1.05)
      twig(fork,[cos(a)*sin(el),cos(el),sin(a)*sin(el)],H*q(.45,.7),0,trunk)
    }
  }else if(kind==='bougainvillea'){
    // A potted bougainvillea: a short woody trunk, arching canes, and the
    // coloured bracts in threes at the ends of the shoots.
    const base=[x+q(-.015,.015),soil,z+q(-.015,.015)],top=[base[0]+q(-.02,.02),soil+q(.06,.12)*k,base[2]+q(-.02,.02)]
    const bract=pick(q,[0xc4206e,0xb5195f,0xd23a84,0xc4206e,0xe07aa0,0xd5452e,0xb03050])
    const trunk=add(()=>[base,top],.014,()=>stem([base,top],.014*k,.01*k,M.bark,0x6b5a45,5),undefined,[1])
    const canes=lean?4:4+floor(q(0,4))
    for(let i=0;i<canes;i++){
      const a=q(0,TAU),el=q(.3,.95),L=q(.38,.75)*k,droop=q(.12,.42)
      const d=[cos(a)*sin(el),cos(el),sin(a)*sin(el)]
      const pts=Array.from({length:7},(_,j)=>{const t=j/6;return [top[0]+d[0]*L*t,top[1]+d[1]*L*t-droop*L*t*t,top[2]+d[2]*L*t]})
      const leaves=Array.from({length:lean?6:8+floor(q(0,5))},(_,j)=>[1.5+j*4.5/(lean?6:12),a+(j%2?1:-1)*q(.6,1.3),q(-.1,.6),q(.04,.065)*k,
        tint(pick(q,[0x3f6a2a,0x4a7530,0x365f26]),q(.9,1.1))])
      const clusters=[6,...Array.from({length:2+floor(q(0,3))},()=>q(2.5,5.7))]
      add(s=>cut(pts,s),.02,s=>{
        const path=cut(pts,s)
        stem(path,.006*k,.0025,M.bark,0x6e5c45,3)
        for(const [t,az,lift,len,c] of leaves){
          const j=floor(t)
          if(j+1>=path.length)continue
          const p=plus(path[j],times(plus(path[j+1],times(path[j],-1)),t-j))
          blade(f,{base:p,az,lift,droop:.3,len,width:len*.32,fold:.25,twist:q(-.4,.4),rows:[0,1],color:c},1)
        }
        for(const t of clusters){
          const j=min(floor(t),path.length-1),p=path[j]
          const axis=j?unit(plus(p,times(path[j-1],-1))):[0,1,0]
          whorl(f,p,unit(plus(axis,[0,.6,0])),3,q(.028,.04)*k,q(.55,.8),.22,bract,q)
        }
      },trunk)
    }
  }else if(kind==='cactus'){
    // Prickly pear pads branch from the rims of older pads. The oldest at
    // the soil turn corky, and the newest are a paler, fresher green.
    const mat=lean?M.leaf:M.plain,uv=lean?[.6,.42,.1,.16]:undefined
    const flowering=q()<.45
    const pad=(attach,U,V,a,tier,parent)=>{
      const b=a*q(.6,.75),t=a*.17,N=unit(cross(U,V)),C=plus(attach,times(U,a))
      const rim=Array.from({length:8},(_,i)=>{const th=TAU*i/8,r=q(.94,1.06);return plus(C,plus(times(U,a*r*cos(th)),times(V,b*r*sin(th))))})
      const col=tier?pick(q,[0x5b8843,0x669148,0x557f40]):pick(q,[0x4b7036,0x557a3c])
      const cork=!tier&&q()<.6,dots=Array.from({length:6},()=>[q(-.6,.6),q(-.6,.6),q()<.5?1:-1])
      const flower=flowering&&tier===2||flowering&&tier===1&&q()<.4?q(-.7,.7):null
      const id=add(()=>[attach,C,rim[0]],b*.6,()=>{
        for(const side of [1,-1]){
          const F=plus(C,times(N,t*side))
          for(let i=0;i<8;i+=2){
            const shade=i===2||i===4?.78:1,col1=cork&&(i===2||i===4)?0x8b7d5a:tint(col,q(.94,1.06))
            const quad=side>0?[F,rim[i],rim[i+1],rim[(i+2)%8]]:[F,rim[(i+2)%8],rim[i+1],rim[i]]
            f.face(...quad,mat,col1,[1,shade,shade,shade],uv)
          }
        }
        w.detail(2,()=>{
          for(const [u,v,side] of dots){
            const p=plus(plus(C,times(U,a*u)),plus(times(V,b*v),times(N,side*(t*(1-u*u-v*v)+.0012))))
            const e=.0028,su=times(U,e),sv=times(V,e)
            f.face(plus(p,su),plus(p,sv),plus(p,times(su,-1)),plus(p,times(sv,-1)),M.plain,0xd3cba6,1)
          }
        })
        if(flower!==null){
          const top=plus(C,plus(times(U,a*cos(flower)),times(V,b*sin(flower))))
          whorl(f,top,unit(plus(U,times(V,flower*.5))),5,.024*k,.85,.3,pick(q,[0xe9c53a,0xf0d24a]),q)
        }
      },parent)
      if(tier<2){
        const kids=tier?floor(q(0,2.2)):1+floor(q(0,2.6))
        for(let i=0;i<kids;i++){
          const th=q(-1.1,1.1),at=plus(C,plus(times(U,a*cos(th)),times(V,b*sin(th))))
          const U2=unit(plus(plus(times(U,cos(th*.8)),times(V,sin(th*.8))),times(N,q(-.5,.5))))
          const V2=unit(cross(N,U2))
          const V3=unit(plus(V2,times(N,q(-.6,.6))))
          pad(at,U2,unit(plus(V3,times(U2,-dot(V3,U2)))),a*q(.7,.95),tier+1,id)
        }
      }
    }
    const stems=1+floor(q(0,1.7))
    for(let i=0;i<stems;i++){
      const U=unit([q(-.35,.35),1,q(-.35,.35)]),yaw=q(0,TAU)
      const V=unit(cross(U,[cos(yaw),0,sin(yaw)]))
      pad(spot(.04),U,V,q(.055,.09)*k,0)
    }
  }else if(kind==='dead'){
    // Left to dry out in a hot summer: bare stalks and curled leaves.
    for(let i=0;i<2+floor(q(0,4));i++){
      const b=spot(.02),a=q(0,TAU),el=q(0,.5),L=q(.08,.22)*k
      const tip=[b[0]+cos(a)*sin(el)*L,soil+cos(el)*L,b[2]+sin(a)*sin(el)*L]
      add(()=>[b,tip],.004,()=>f.bar(b,tip,.003,M.wood,pick(q,[0x6e5c40,0x7d6a4c,0x5e5038]),3,.0015),undefined,[1])
    }
    for(let i=0;i<2+floor(q(0,3));i++){
      const b=spot(.03),len=q(.03,.06)
      leaf({base:[b[0],soil+.004,b[2]],az:q(0,TAU),lift:q(-.05,.12),droop:.6,len,width:len*.3,fold:.7,
        twist:q(-.8,.8),rows:[0,1],color:pick(q,[0x8a7048,0x6f5a3c,0x9a8452])})
    }
  }
  // Weeds seed themselves at the edge of the soil in most pots.
  if(kind==='dead'||q()<.4){
    for(let i=0;i<2+floor(q(0,4));i++){
      const len=q(.03,.08)*k
      leaf({base:spot(.012),az:q(0,TAU),lift:q(.9,1.4),droop:q(.3,.9),len,width:q(.0025,.0035),fold:.3,uw:.3,
        rows:[0,1],color:pick(q,[0x6c8f3c,0x7c9a45,0x5f8236])})
    }
  }
  afterCrossings(w,()=>{
    const [px,py,pz]=f.at(x,pot.base,z)
    const reach=.9*k
    const blocks=(w.mapBlocks??[]).filter(b=>outside(b,px,pz)<reach+.2&&
      py>b.door[1]-2.48&&py<b.door[1]+b.levels*2.82+.27)
    if(blocks.some(b=>outside(b,px,pz)<.038))return
    const clear=plantClearance(w,px,py,pz,reach,-.05,reach+.4)
    // Nothing may pass through the wall of the container below its rim.
    const wall=p=>{
      const dx=p[0]-x,dz=p[2]-z
      if(p[1]>pot.rim+.008||p[1]<pot.base)return false
      if(pot.half){
        const ox=abs(dx)<pot.half[0]+.026&&abs(dz)<pot.half[1]+.026,ix=abs(dx)<pot.half[0]-.004&&abs(dz)<pot.half[1]-.004
        return ox&&!(ix&&p[1]>soil-.015)
      }
      const d=Math.hypot(dx,dz)
      return d<pot.outer+.006&&!(d<pot.radius*1.04&&p[1]>soil-.015)
    }
    const hits=(pts,r)=>{
      if(pts.some(wall))return true
      const path=pts.map(p=>f.at(...p))
      for(let i=0;i<path.length;i++){
        if(blocks.some(b=>outside(b,path[i][0],path[i][2])<.049))return true
        if(i&&!clear(path[i-1],path[i],r))return true
      }
      return false
    }
    for(const o of organs){
      if(o.parent!==undefined&&organs[o.parent].lost){o.lost=true;continue}
      const s=(o.scales??[1,.72,.48]).find(s=>!hits(o.spine(s),o.r))
      if(s===undefined){o.lost=true;continue}
      o.draw(s)
    }
  })
}
