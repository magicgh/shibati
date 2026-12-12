// Alterations left on the rail. Front, facing, pocket and fasteners share
// the same sampled folds. A button sits on cloth even when a coat twists.
import { M, PI, sin, cos, tint, mix, floor, min } from '../math.js'

const metal=0xb28c53, dark=0x413930
const inset=(p,d)=>[p[0],p[1],p[2]-d]

// Returned bolts on the shelves have a compressed fold facing outwards.
// The paper keeper wraps over this fold and continues across the top.
export function foldedLength(f,w,h,c,band,index){
  const rows=[[-.5,-.165,.48],[-.255,-.186,.71],[.314,-.188,1.04],[.5,-.164,1],[.5,.188,.75]]
  const at=(u,j,offset=0)=>{
    const [v,z]=rows[j]
    return [u*w,v*h+(j>=3?offset:0),z+(j<4?.012*u*sin(index):0)-offset]
  }
  for(let j=0;j<4;j++){
    const l=rows[j][2],t=rows[j+1][2]
    f.face(at(-.5,j),at(.5,j),at(.5,j+1),at(-.5,j+1),M.cloth,c,[l,l*.96,t,t*.971])
  }
  for(const u of [-.5,.5]){
    const p=j=>at(u,j)
    f.face(p(0),[u*w,-h*.5,.188],p(4),p(3),M.cloth,c,.79)
    f.w.detail(1,()=>f.face(p(0),p(1),p(2),p(3),M.cloth,c,.84))
  }
  f.w.detail(1,()=>{
    if(band){
      const x=.289*sin(index*3.611)
      for(let j=0;j<4;j++){
        const p=(k,t)=>at(x+.061*t+.01*k,k,.001)
        f.face(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1),M.cloth,0xd4c5a3,rows[j+1][2])
      }
    }
    const tone=index%3?tint(c,.57):0xbab297
    const line=(u,t)=>{
      const p=at(u,1,.001)
      return [p[0],p[1]+h*t,p[2]-.0005]
    }
    const a=.22+.152*sin(index)
    f.face(line(-.5,a),line(.5,a+.051),line(.5,a+.101),line(-.5,a+.039),M.cloth,tone)
  })
}

function support(f,c){
  const hook=[[-.014,-.011],[-.021,.006],[-.014,.016],[0,.021],[.018,.016],[.022,0],[.014,-.016],[.002,-.028],[0,-.078]]
  for(let i=0;i<hook.length-1;i++){
    const p=j=>[hook[j][0],hook[j][1],.001]
    f.bar(p(i),p(i+1),.0023,M.metal,0xbda780,3)
  }
  for(const k of [-1,1])f.bar([0,-.077,.001],[k*.18,-.186,0],.008,M.wood,c,4,.011)
  f.bar([-.18,-.186,0],[.18,-.186,0],.004,M.metal,dark,3)
}

function button(f,[x,y,z],r,col){
  // Rolled rim with the two dark perforations bridged by a pale stitch.
  f.bar([x,y,z],[x,y,z-.003],r,M.plain,col,7,r*.85,1)
  const q=r*.418
  f.panel(x,y,z-.0034,q*1.44,q*.5,M.cloth,0xe2d6bd)
  for(const s of [-1,1])f.panel(x+q*s,y,z-.00365,q*.687,q*.778,M.plain,0x43392e)
}

function zip(f,place,h){
  const edge=(j,u,d)=>place(u,j,d)
  const size=min(104,floor(.85*h/.0052)),top=.133
  for(let i=0;i<size;i++){
    const t=top+(.957-top)*i/size,b=t+.55*(.957-top)/size
    for(const s of [-1,1]){
      const q=s<0?.004:0
      f.face(edge(t+q,s*.012,.0035),edge(t+q,-s*.0005,.0035),
        edge(b+q,-s*.0005,.0035),edge(b+q,s*.012,.0035),
        M.metal,(i+2)%11?0xb7a782:0x776557,[.81,1.14,1,.67])
    }
  }
  const [x,y,z]=place(0,top+.002,.004),slider=f.child(x,y,z,.13)
  slider.box(0,-.004,.001,.016,.017,.006,M.metal,0x857458,.92,1)
  slider.bar([0,-.002,-.001],[0,-.003,-.009],.0034,M.glass,0x9c8b72,5)
  for(const s of [-1,1]){
    slider.bar([s*.004,-.003,-.007],[s*.005,-.027,-.008],.0018,M.metal,0xc1aa83,4)
    slider.box(0,-.015+s*.012,-.007,.012,.005,.004,M.glass,0xafa283,.95,1)
  }
}

export function tailored(f,colour,h,hem,shift,mode,long,uv){
  const phase=1.724*mode
  const jacket=mode===6||mode===0,coat=mode===3
  const deep=coat||jacket
  const width=deep?.425:.373
  // Keep a curved hem and varying fullness around the chest. At the
  // collar, the back rises to the nape while the front opens into a V.
  const sample=(u,t,rear=false)=>{
    const shoulder=-.125-.262*u*u+.032*(1-2*Math.abs(u))*(rear?1:-1)
    const edge=1-4*u*u
    const x=(width+t*(coat?.023:.008))*u+shift*t
    const y=mix(shoulder,-.134-h-hem*u+.007*sin(12*u+phase),t)
    const fold=.013*sin(23*u+t*1.82+phase)-.006*cos(11*u-3*t+phase)
    const z=fold+.015*sin(4.2*t+phase)-.027*t+(rear?1:-1)*(.009+(deep?.047:.032)*edge)
    return [x,y,z]
  }
  const n=10,m=5
  const front=Array.from({length:m+1},(_,j)=>Array.from({length:n+1},(_,i)=>sample(i/n-.5,j/m)))
  const at=(u,t,d=0)=>{
    const x=(u+.5)*n,y=t*m,i=min(n-1,floor(x)),j=min(m-1,floor(y))
    const a=front[j][i],b=front[j][i+1],c=front[j+1][i+1],e=front[j+1][i]
    const s=x-i,v=y-j
    // Respect the actual two triangles in each quad around the crease.
    return inset(a.map((p,k)=>s+v<=1?p+(b[k]-p)*s+(e[k]-p)*v:
      c[k]+(b[k]-c[k])*(1-v)+(e[k]-c[k])*(1-s)),d)
  }
  const patch=(a,b,c,d,u,v,w,h,shade=1)=>{
    if(!uv)f.face(a,b,c,d,M.cloth,colour,shade)
    else f.face(a,b,c,d,M.sign,0xffffff,shade,[uv[0]+u*uv[2],uv[1]+v*uv[3],uv[2]*w,uv[3]*h])
  }
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const l=.946+.106*sin(i*1.63+phase),b=.918+.115*cos(i*.58+phase)
    patch(front[j+1][i],front[j+1][i+1],front[j][i+1],front[j][i],
      i/n,1-(j+1)/m,1/n,1/m,[l,b,b*.947,l*.948])
  }
  const rear=(i,j)=>sample(i/n-.5,j/m,true)
  for(let i=0;i<n;i++){
    f.face(front[0][i],front[0][i+1],rear(i+1,0),rear(i,0),M.cloth,colour,.92)
    f.face(front[m][i],front[m][i+1],rear(i+1,m),rear(i,m),M.cloth,colour,.67)
    for(let j=0;j<m;j++)f.face(rear(i,j),rear(i+1,j),rear(i+1,j+1),rear(i,j+1),M.cloth,colour,.81)
  }
  for(const s of [-1,1]){
    const k=s<0?0:n
    for(let j=0;j<m;j++)f.face(front[j][k],rear(k,j),rear(k,j+1),front[j+1][k],M.cloth,colour,.71)
    const elbow=long?.442:.283,cuff=long?(coat?.799:.726):.382
    const ring=(level,i)=>{
      const t=i*PI/4
      const row=[[width*.5-.024,.187,.043,0],[width*.5+.006,elbow,.059,-.022],
        [width*.5-.012,cuff-.038,.047,-.068],[width*.5-.015,cuff,.046,-.066]][level]
      return [s*(row[0]+row[2]*cos(t)), -row[1]+(level===0?-.019:.018)*cos(t), row[3]+row[2]*sin(t)]
    }
    for(let i=0;i<8;i++){
      for(let j=0;j<2;j++)patch(ring(j+1,i),ring(j+1,i+1),ring(j,i+1),ring(j,i),
        i/8,.57-.32*j,1/8,.32,[.82,.97,1,.89])
      f.face(ring(2,i),ring(2,i+1),ring(3,i+1),ring(3,i),M.cloth,tint(colour,1.13))
      f.face(ring(0,i),ring(0,i+1),[s*(width*.5-.039),-.162,0],[s*(width*.5-.039),-.162,0],M.cloth,colour,.98)
      f.face(ring(3,i),ring(3,i+1),[s*(width*.5-.016),-cuff+.014,-.066],[s*(width*.5-.016),-cuff+.014,-.066],M.cloth,colour,.31)
    }
    if(uv){
      f.face(at(.18*s,0,.003),at(.15*s,.08,.007),at(.023*s,.13,.007),at(0,.057,.006),M.cloth,0xe4bd9a)
    }else{
      const peak=at(.183*s,deep?.134:.102,.014)
      f.face(at(.16*s,0,.003),at(.263*s,.026,.002),peak,at(.008*s,.069,.009),
        M.cloth,tint(colour,coat?1.21:1.105),[1,.85,1.01,1.16])
      f.face(at(.16*s,0,.003),at(.008*s,.069,.009),at(0,.023,.006),[.059*s,-.087,0],M.cloth,colour,.72)
    }
  }
  for(let j=0;j<m;j++){
    const t=j/m,v=(j+1)/m
    for(const s of [-1,1]){
      const e=s*(jacket?.025:.032)
      f.face(at(0,t,.0024),at(e,t,.002),at(e,v,.002),at(0,v,.0024),M.cloth,
        jacket?0x373a36:tint(colour,s<0?.81:1.08))
    }
  }
  f.w.detail(2,()=>{
    if(jacket)zip(f,at,h)
    else {
      const num=long?6:5
      for(let i=0;i<num;i++)button(f,at(0,.163+i*.716/(num-1),.0026),coat?.0088:.0064,
        coat?0x513e2d:uv?0xecd1b7:0xd6c7a8)
    }
    if(uv)return
    for(const s of (jacket||coat?[-1,1]:[1])){
      const top=coat?.585:.191,depth=coat?.17:.138
      const a=.11*s,b=.321*s
      for(const t of [0,1,2]){
        const x=mix(a,b,t/3),y=mix(a,b,(t+1)/3)
        f.face(at(x,top,.005),at(y,top,.005),at(y,top+depth,.003),at(x,top+depth,.003),
          M.cloth,tint(colour,1.13))
        f.face(at(x,top,.007),at(y,top,.007),at(y,top+.016,.007),at(x,top+.016,.007),
          M.cloth,tint(colour,.74))
      }
      if(jacket)button(f,at(.2*s,top+.036,.007),.0052,metal)
    }
  })
  f.w.detail(1,()=>support(f,0x97714c))
}

export function trouserDetails(f,c){
  for(const s of [-1,1]){
    for(const v of [.065,.147])f.box(v*s,-.227,-.021,.014,.056,.008,M.cloth,tint(c,1.04),1,1)
    f.box(.128*s,-.188,-.003,.026,.031,.059,M.wood,0x998267,.87,1)
    f.box(.128*s,-.191,-.035,.032,.008,.012,M.metal,0x776451,.91,1)
    f.face([s*.146,-.241,-.01],[s*.152,-.243,-.01],[s*.079,-.353,-.017],[s*.067,-.359,-.017],
      M.cloth,tint(c,1.39))
  }
  f.panel(.009,-.317,-.003,.035,.162,M.cloth,tint(c,.71))
  f.panel(.009,-.313,-.005,.029,.163,M.cloth,tint(c,1.1))
  button(f,[.007,-.224,-.019],.0074,0x967a4e)
}
